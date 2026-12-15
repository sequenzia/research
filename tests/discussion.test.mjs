import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

// Real PostgreSQL roles, constraints, column grants and RLS. Only Supabase's
// auth schema and the authenticated request identity are supplied by the test.
test("discussion isolation and authorship", async t => {
  const db = new PGlite();
  t.after(() => db.close());
  const owner = "10000000-0000-4000-8000-000000000001";
  const reader = "10000000-0000-4000-8000-000000000002";
  const outside = "10000000-0000-4000-8000-000000000003";
  const migration = await readFile(new URL("../supabase/migrations/202612150001_discussion.sql", import.meta.url),"utf8");
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as
      $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to authenticated, anon;
    insert into auth.users values ('${owner}'), ('${reader}'), ('${outside}');
    ${migration}
    insert into discussion_members(id,display_name) values ('${owner}','Owner'), ('${reader}','Reader');
  `);
  async function as(id) {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id ?? ""]);
    await db.exec(id ? "set role authenticated" : "set role anon");
  }
  const read = async (sql, params) => (await db.query(sql,params)).rows;
  const insert = (body, parentId = null, article = "sr-001") =>
    read("insert into comments(article_id,body,parent_id) values ($1,$2,$3) returning *",[article,body,parentId]);
  await as(owner);
  const [root] = await insert("Question?");
  assert.equal(root.author_id,owner);
  await t.test("anonymous access fails even through direct queries", async () => {
    await as();
    await assert.rejects(read("select * from comments"), /permission denied/);
    await assert.rejects(read("select * from discussion_members"), /permission denied/);
    await assert.rejects(insert("not invited"), /permission denied/);
  });
  await t.test("an authenticated nonmember cannot join, read or post", async () => {
    await as(outside);
    assert.deepEqual(await read("select * from comments"),[]);
    assert.deepEqual(await read("select * from discussion_members"),[]);
    await assert.rejects(read("insert into discussion_members values(auth.uid(),'Guest',true)"),/permission denied/);
    await assert.rejects(insert("uninvited"), /row-level security/);
  });
  await t.test("members can reply in the same article and edit their own words only", async () => {
    await as(reader);
    const [reply] = await insert("First answer", root.id);
    assert.equal(reply.author_id, reader);
    assert.equal(reply.parent_id, root.id);
    assert.equal((await read("select * from comments")).length,2);
    await assert.rejects(insert("wrong article",root.id,"sr-002"),/foreign key/);
    await assert.rejects(insert("   \n"),/check constraint/);
    await assert.rejects(insert("x".repeat(4001)),/check constraint/);
    await assert.rejects(read("insert into comments (author_id,article_id,body) values ($1,'sr-001','forged')",[owner]),/permission denied/);
    await assert.rejects(read("update comments set author_id = auth.uid()"),/permission denied/);
    await assert.rejects(read("update comments set article_id = 'sr-003'"),/permission denied/);
    await assert.rejects(read("delete from comments"),/permission denied/);
    const edited = await read("update comments set body = 'Edited answer' returning *");
    assert.equal(edited.length,1);
    assert.equal(edited[0].id,reply.id);
    assert.ok(edited[0].edited_at);
    await as(owner);
    assert.deepEqual(await read("update comments set body='Override' where id=$1 returning id",[reply.id]),[]);
    assert.equal((await read("select body from comments where id=$1",[root.id]))[0].body,"Question?");
  });
  await t.test("revocation stops reads and writes with the same identity", async () => {
    await db.exec("reset role");
    await db.query("update discussion_members set active=false where id=$1",[reader]);
    await as(reader);
    assert.deepEqual(await read("select * from comments"),[]);
    assert.deepEqual(await read("update comments set body='stale edit' returning id"),[]);
    await assert.rejects(insert("again"),/row-level security/);
    await assert.rejects(read("update discussion_members set active=true"),/permission denied/);
  });
});

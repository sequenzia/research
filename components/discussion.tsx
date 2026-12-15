"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LockKeyhole, RefreshCw } from "lucide-react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { useAccess } from "./access";

type Comment = {
  id: string;
  body: string;
  author_id: string;
  parent_id: string | null;
  created_at: string;
  edited_at: string | null;
  author: { display_name: string } | null;
};

function Thread({ db, articleId, me }: { db: SupabaseClient; articleId: string; me: string }) {
  const [comments, setComments] = useState<Comment[] | null>(null);
  const [body, setBody] = useState("");
  const [edit, setEdit] = useState<Comment>();
  const [reply, setReply] = useState<Comment>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const field = useRef<HTMLTextAreaElement>(null);
  const request = useRef(0);
  const load = useCallback(async () => {
    const seq = ++request.current;
    const { data, error } = await db.from("comments")
      .select("id, body, parent_id, author_id, created_at, edited_at, author:discussion_members(display_name)")
      .eq("article_id", articleId).order("created_at").order("id").returns<Comment[]>();
    if (seq !== request.current) return;
    setComments(error ? null : data);
    setError(error ? "Discussion couldn’t load. Check your connection and access, then refresh." : "");
  }, [db, articleId]);
  useEffect(() => {
    const timer = setTimeout(load, 0);
    window.addEventListener("focus", load);
    return () => { clearTimeout(timer); window.removeEventListener("focus", load); };
  }, [load]);

  function compose(mode?: "edit" | "reply", comment?: Comment) {
    setEdit(mode === "edit" ? comment : undefined);
    setReply(mode === "reply" ? comment : undefined);
    setBody(mode === "edit" ? comment!.body : "");
    setError("");
    field.current?.focus();
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!body.trim() || busy) return;
    setBusy(true);
    const result = edit
      ? await db.from("comments").update({ body: body.trim() }).eq("id", edit.id)
        .eq("author_id", me).eq("article_id", articleId).select("id").single()
      : await db.from("comments").insert({ article_id: articleId, body: body.trim(), parent_id: reply?.id ?? null }).select("id").single();
    if (result.error) {
      setError("Couldn’t save your comment. Check your access or try again.");
    } else {
      compose();
      await load();
    }
    setBusy(false);
  }
  const names = new Map(comments?.map(item => [item.id, item.author?.display_name]));
  return (
    <div className="thread">
      <button className="refresh" onClick={load} disabled={busy}><RefreshCw size={14}/>Refresh</button>
      {comments?.map(c => <article key={c.id} id={"comment-"+c.id} className="comment">
        <strong>{c.author?.display_name || "Member"}</strong>
        <time dateTime={c.created_at}>{new Date(c.created_at).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })}{c.edited_at && " · edited"}</time>
        {c.parent_id && <a className="reply" href={"#comment-"+c.parent_id}>In reply to {names.get(c.parent_id) || "a member"}</a>}
        <p>{c.body}</p>
        <button disabled={busy} onClick={() => compose("reply", c)}>Reply</button>
        {c.author_id === me && <button disabled={busy} onClick={() => compose("edit", c)}>Edit</button>}
      </article>)}
      {comments?.length === 0 && <p>Start the discussion with a question or observation.</p>}
      {!comments && !error && <p role="status">Loading discussion…</p>}
      {error && <p role="alert">{error}</p>}
      {comments && <form onSubmit={submit}>
        <label htmlFor="comment">{edit ? "Edit your comment" : reply ? "Reply to " + reply.author?.display_name : "Your comment"}</label>
        <textarea id="comment" ref={field} rows={4} required maxLength={4000} disabled={busy}
          value={body} onChange={e => setBody(e.target.value)} />
        <button className="primary" type="submit" disabled={busy || !body.trim()}>{busy ? "Saving…" : edit ? "Save changes" : reply ? "Post reply" : "Post comment"}</button>
        {(edit || reply) && <button type="button" disabled={busy} onClick={() => compose()}>Cancel</button>}
      </form>}
    </div>
  );
}

export function Discussion({ id }: { id: string }) {
  const { user, db, open, state } = useAccess();
  return (
    <section id="discussion" className="discussion" aria-labelledby="discussion-heading">
      <div><h2 id="discussion-heading">Discussion</h2><span><LockKeyhole size={14}/>Private</span></div>
      {state === "member" && user && db ?
        <Thread key={id+user.id} db={db} articleId={id} me={user.id}/> :
        <div className="notice">
          {state === "offline" && <p>Discussion is private to invited readers. It isn’t connected on this site yet.</p>}
          {state === "loading" && <p>Checking discussion access…</p>}
          {state === "guest" && <><p>Only invited readers can read and join this discussion.</p><button className="outline" onClick={open}>Sign in to discuss</button></>}
          {state === "denied" && <p>This account doesn’t have discussion access. Contact the site owner for an invitation.</p>}
          {state === "error" && <p>Couldn’t verify your access. Refresh the page to try again.</p>}
        </div>}
    </section>
  );
}

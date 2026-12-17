import test from "node:test";
import assert from "node:assert/strict";
import { featured, libraryResults, pageNumbers, programs, retiredIds, studies, STUDIES_PER_PAGE } from "../lib/catalog.ts";

const ids = list => list.map(s => s.id);
const synthetic = count => Array.from({ length: count }, (_, index) => ({
  ...featured, id: "fixture-" + index, slug: "fixture-" + index,
  title: "Example " + (index % 2 === 0 ? "even" : "odd") + " " + index,
  tags: [index % 3 === 0 ? "Group A" : "Group B"],
}));

test("every piece says what agents did, what the owner did and what was checked", () => {
  for (const study of studies) {
    assert.deepEqual(Object.keys(study.credits), ["agents", "owner", "checked"], study.id);
    for (const part of Object.values(study.credits)) assert.match(part, /^\S.*\.$/, study.id);
  }
});

test("retired IDs are never reused", () => {
  assert.deepEqual(retiredIds, ["sr-002", "sr-003", "sr-004"]);
  for (const study of studies) assert.ok(!retiredIds.includes(study.id), study.id);
});

test("every piece states its basis once and can be found by its program", () => {
  for (const study of studies) {
    assert.ok(study.basis.length > 0, study.id);
    assert.equal(new Set(study.basis).size, study.basis.length, study.id);
    assert.equal(libraryResults([study], { query: programs[study.program] }).total, 1, study.id);
  }
  for (const program of Object.keys(programs)) {
    assert.ok(studies.some(s => s.program === program), program);
  }
});

test("the hero features the software factories Deep Dive", () => {
  assert.equal(featured.id, "sr-005");
});

test("the default library includes every published study exactly once in catalog order", () => {
  const { pages } = libraryResults(studies);
  const visible = Array.from({ length: pages }, (_, index) =>
    libraryResults(studies, { page: index + 1 }).results).flat();
  assert.deepEqual(ids(visible), ids(studies));
  assert.equal(new Set(ids(visible)).size, studies.length);
  assert.equal(visible.filter(s => s.id === featured.id).length, 1);
  assert.deepEqual(libraryResults(studies, { query: "   " }).results, libraryResults(studies).results);
});

test("search and topic filters find the feature and clear back to the complete first page", () => {
  for (const study of studies) {
    assert.deepEqual(libraryResults(studies, { query: study.title.toUpperCase() }).results, [study]);
    for (const tag of study.tags) {
      assert.deepEqual(libraryResults(studies, { tag }).results,
        studies.filter(s => s.tags.includes(tag)).slice(0, STUDIES_PER_PAGE));
    }
  }
  assert.deepEqual(libraryResults(studies, { query: "ecosystem", tag: "Codex" }).results,
    [studies.find(s => s.id === "sr-001")]);
  assert.deepEqual(libraryResults(studies, { query: "factories", tag: "Codex" }).results, []);
  const empty = libraryResults(studies, { query: "no such study" });
  assert.equal(empty.total, 0);
  assert.deepEqual(pageNumbers(empty.current, empty.pages), []);
  assert.deepEqual(libraryResults(studies, { query: "", tag: "" }).results, studies.slice(0, STUDIES_PER_PAGE));
});

test("four or eight studies need no pagination, nine produce a second page", () => {
  for (const count of [0, 4, 8, 9, 16, 17, 213]) {
    const collection = synthetic(count);
    const first = libraryResults(collection);
    assert.equal(first.total, count);
    assert.equal(first.pages, Math.ceil(count / STUDIES_PER_PAGE));
    assert.equal(first.current, 1);
    assert.equal(pageNumbers(first.current, first.pages).length === 0, count <= STUDIES_PER_PAGE);
    const visible = [];
    for (let page = 1; page <= first.pages; page++) {
      const chunk = libraryResults(collection, { page });
      assert.equal(chunk.current, page);
      assert.ok(chunk.results.length > 0 && chunk.results.length <= STUDIES_PER_PAGE);
      visible.push(...ids(chunk.results));
    }
    assert.deepEqual(visible, ids(collection));
  }
  const nine = synthetic(9);
  assert.equal(libraryResults(nine).results.length, 8);
  assert.deepEqual(libraryResults(nine, { page: 2 }).results, [nine[8]]);
});

test("query and topic are applied before slicing, with safe bounds on stale pages", () => {
  const collection = synthetic(100);
  const filter = { query: "example even", tag: "Group A" };
  const matches = collection.filter((_, n) => n % 6 === 0);
  const second = libraryResults(collection, { ...filter, page: 2 });
  assert.equal(second.total, matches.length);
  assert.equal(second.pages, 3);
  assert.deepEqual(second.results, matches.slice(8, 16));
  assert.deepEqual(libraryResults(collection, { ...filter, page: 999 }).results, matches.slice(16));
  for (const page of [-99, 0, 1.5, NaN, Infinity]) {
    assert.deepEqual(libraryResults(collection, { page }).results, collection.slice(0, 8));
  }
  const empty = libraryResults(collection, { query: "unmatched", page: 3 });
  assert.equal(empty.current, 1);
  assert.equal(empty.pages, 0);
  assert.deepEqual(empty.results, []);
});

test("Deep Dives are a searchable format across topics and Saved, before pagination", () => {
  const collection = synthetic(60).map((s, i) => ({
    ...s, format: i % 2 === 0 ? "deep-dive" : "study",
  }));
  const dives = collection.filter(s => s.format === "deep-dive");
  const selected = dives.filter(s => s.tags.includes("Group A"));
  const filter = { format: "deep-dive", query: "example", tag: "Group A" };
  assert.equal(libraryResults(collection, filter).total, 10);
  assert.deepEqual(libraryResults(collection, { ...filter, page: 2 }).results, selected.slice(8));
  assert.deepEqual(libraryResults(collection, { query: "DEEP Dive", tag: "Group A" }).results, selected.slice(0, 8));
  assert.deepEqual(libraryResults(collection, { format: "study", query: "deep dive" }).results, []);
  const saved = ids(collection.slice(0, 10));
  assert.deepEqual(libraryResults(collection, filter, saved).results, [collection[0], collection[6]]);
  assert.deepEqual(libraryResults(collection, { format: "" }, saved).results, collection.slice(0, 8));
});

test("Saved respects IDs, filtering and shrinking collections", () => {
  assert.deepEqual(libraryResults(studies, {}, [featured.id, "unknown"]).results, [featured]);
  assert.deepEqual(libraryResults(studies, { query: "ecosystem" }, []).results, []);
  const collection = synthetic(20);
  const saved = ids(collection).slice(0, 9);
  assert.deepEqual(libraryResults(collection, { page: 2 }, saved).results, [collection[8]]);
  const updated = libraryResults(collection, { page: 2 }, saved.slice(0, 8));
  assert.equal(updated.current, 1);
  assert.deepEqual(updated.results, collection.slice(0, 8));
});

test("long page ranges stay compact with current, first and last pages in order", () => {
  assert.deepEqual(pageNumbers(1, 2), [1, 2]);
  for (const pages of [7, 8, 30, 500]) {
    for (let current = 1; current <= pages; current++) {
      const range = pageNumbers(current, pages);
      assert.ok(range.length <= 7);
      assert.equal(range[0], 1);
      assert.equal(range.at(-1), pages);
      assert.ok(range.includes(current));
      const numbers = range.filter(n => n !== null);
      assert.deepEqual(numbers, [...new Set(numbers)].sort((a, b) => a - b));
    }
  }
});

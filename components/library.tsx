"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import {
  formats, libraryResults, pageNumbers, studies, STUDIES_PER_PAGE, type LibraryView, type Study,
} from "@/lib/catalog";
import { Save, useSaved } from "./saved";
import { thumbnail } from "./cover-title";

const tags = Array.from(new Set(studies.flatMap(s => s.tags)));
const publishedFormats = Array.from(new Set(studies.map(s => s.format)));

// Keep the first page pre-rendered and restore the URL on hydration and history traversal.
function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("library-change", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("library-change", update);
  };
}

function setView({ query, tag, format, page }: LibraryView, push = false) {
  const url = new URL(window.location.href);
  const params = url.searchParams;
  if (query) params.set("q", query);
  else params.delete("q");
  if (tag) params.set("tag", tag);
  else params.delete("tag");
  if (format) params.set("format", format);
  else params.delete("format");
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  // Restoring a paginated link should open at the library, even on a fresh load.
  if (push && !url.hash) url.hash = "library-title";
  if (url.href === window.location.href) return;
  if (push) window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("library-change"));
}

function Card({ study }: { study: Study }) {
  return (
    <article className="card" data-art={study.art} data-format={study.format}>
      <div className={"paper " + study.art} style={{ backgroundImage: "url(" + thumbnail(study.art) + ")" }} />
      <Save id={study.id} title={study.title} />
      <div className="card-line">
        <span>{study.format === "deep-dive" ? formats[study.format] : study.tags[0]}</span>
        <span>{study.minutes} min read</span>
      </div>
      <h3><Link href={"/studies/" + study.slug}><span>{study.title}</span><ArrowUpRight size={20}/></Link></h3>
      <p>{study.summary}</p>
    </article>
  );
}

type PaginationProps = { current: number; pages: number; onPage: (page: number) => void };

function Pagination({ current, pages, onPage }: PaginationProps) {
  if (pages <= 1) return null;
  return (
    <nav className="pagination" aria-label="Study pages">
      <button type="button" aria-label="Previous page" disabled={current === 1} onClick={() => onPage(current - 1)}>
        <ChevronLeft size={17}/><span>Previous</span>
      </button>
      {pageNumbers(current, pages).map((n, index) => n === null
        ? <span key={"gap-" + index} aria-hidden="true">…</span>
        : <button key={n} type="button" aria-label={"Page " + n}
            aria-current={n === current ? "page" : undefined} onClick={() => onPage(n)}>{n}</button>
      )}
      <button type="button" aria-label="Next page" disabled={current === pages} onClick={() => onPage(current + 1)}>
        <span>Next</span><ChevronRight size={17}/>
      </button>
    </nav>
  );
}

export function Library({ savedOnly = false }: { savedOnly?: boolean }) {
  const saved = useSaved();
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const query = params.get("q") ?? "";
  const tag = tags.find(t => t === params.get("tag")) ?? "";
  const format = publishedFormats.find(f => f === params.get("format")) ?? "";
  const page = Number(params.get("page") ?? 1);
  const { all, results, total, current, pages } = libraryResults(
    studies, { query, tag, format, page }, savedOnly ? saved : undefined,
  );
  const input = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const Heading = savedOnly ? "h1" : "h2";

  useEffect(() => {
    // A bookmark can disappear from the last page, or a shared URL can be stale.
    if (page !== current) setView({ query, tag, format, page: current });
  }, [page, current, query, tag, format]);

  useEffect(() => {
    function focusSearch(e: KeyboardEvent) {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !document.querySelector("dialog[open]") &&
        !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function goToPage(next: number) {
    setView({ query, tag, format, page: next }, true);
    heading.current?.focus({ preventScroll: true });
    heading.current?.scrollIntoView({
      block: "start",
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  function filter(nextQuery: string, nextTag: string, nextFormat: LibraryView["format"] = format) {
    setView({ query: nextQuery, tag: nextTag, format: nextFormat, page: 1 });
  }

  return (
    <section id="library" className="wrap library" aria-labelledby="library-title">
      <div className="library-top">
        <Heading ref={heading} tabIndex={-1} id="library-title">{savedOnly ? "Saved studies" : "Research library"}</Heading>
        {all.length > 0 && <div className="search">
          <Search size={19} />
          <input ref={input} type="search" aria-label="Search research" placeholder="Search research…" value={query}
            onChange={e => filter(e.target.value, tag)} onKeyDown={e => { if (e.key === "Escape") filter("", tag); }}/>
          {query ? <button aria-label="Clear search" onClick={() => { filter("", tag); input.current?.focus(); }}><X size={17}/></button> : <kbd>/</kbd>}
        </div>}
      </div>
      {savedOnly && <p className="hint">Bookmarks stay in this browser. You can save studies without signing in.</p>}
      {all.length > 0 && <div className="filters" role="group" aria-label="Filter research">
        {["", ...tags].map(t => <button key={t} aria-pressed={tag === t} onClick={() => filter(query, t === tag ? "" : t)}>{t || "All topics"}</button>)}
        {publishedFormats.length > 1 && <span className="format-filter">
          <select aria-label="Filter by format" value={format}
            onChange={e => filter(query, tag, publishedFormats.find(f => f === e.target.value) ?? "")}>
            <option value="">All formats</option>
            {publishedFormats.map(f => <option key={f} value={f}>{formats[f]}</option>)}
          </select>
          <ChevronDown size={16} aria-hidden="true"/>
        </span>}
      </div>}
      <span className="sr" role="status">
        {total} {total === 1 ? "study" : "studies"} found{pages > 1 && `, page ${current} of ${pages}`}
      </span>
      <div className="grid">{results.map(s => <Card key={s.id} study={s} />)}</div>
      <Pagination current={current} pages={pages} onPage={goToPage}/>
      {!savedOnly && studies.length > STUDIES_PER_PAGE && <noscript>
        <h3>More studies</h3>
        <ul>{studies.slice(STUDIES_PER_PAGE).map(s => <li key={s.id}><a href={"/studies/" + s.slug}>{s.title}</a></li>)}</ul>
      </noscript>}
      {results.length === 0 && <div className="empty">
        {all.length === 0 ? <><h2>No saved studies yet</h2><Link className="inline" href="/#library">Explore the library</Link></>
          : <><h2>No matching studies</h2><button className="inline" onClick={() => { filter("", "", ""); input.current?.focus(); }}>Clear search and filters</button></>}
      </div>}
      {!savedOnly && <p className="hint publication-note">
        Researched with AI agents and checked against public sources. <Link href="/about#method">How I publish</Link>
      </p>}
    </section>
  );
}

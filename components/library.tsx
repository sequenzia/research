"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import { studies, type Study } from "@/lib/catalog";
import { Save, useSaved } from "./saved";

const tags = Array.from(new Set(studies.flatMap(s => s.tags)));
function Card({ study }: { study: Study }) {
  return (
    <article className="card">
      <div className={"paper " + study.art} style={{ backgroundImage: "url(/art/" + study.art + ")" }} />
      <Save id={study.id} title={study.title} />
      <div className="card-line"><span>{study.tags[0]}</span><span>{study.minutes} min read</span></div>
      <h3><Link href={"/studies/" + study.slug}>{study.title}<ArrowUpRight size={20}/></Link></h3>
      <p>{study.summary}</p>
    </article>
  );
}

export function Library({ savedOnly = false }: { savedOnly?: boolean }) {
  const saved = useSaved();
  const [tag, chooseTag] = useState("");
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const Heading = savedOnly ? "h1" : "h2";
  const all = studies.filter(s => !savedOnly || saved.includes(s.id));
  const words = query.trim().toLowerCase().split(/\s+/);
  const results = all.filter(s => {
    const haystack = [s.title, s.summary, s.question, s.finding, ...s.tags, ...s.outline, ...s.sources.map(([name]) => name)].join(" ").toLowerCase();
    return (!tag || s.tags.includes(tag)) && words.every(w => haystack.includes(w));
  });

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

  return (
    <section id="library" className="wrap library" aria-label={savedOnly ? "Saved studies" : "Research library"}>
      <div className="library-top">
        <Heading>{savedOnly ? "Saved studies" : "Research library"}</Heading>
        <div className="search">
          <Search size={19} />
          <input ref={input} type="search" aria-label="Search research" placeholder="Search research…" value={query}
            onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Escape") setQuery(""); }}/>
          {query ? <button aria-label="Clear search" onClick={() => { setQuery(""); input.current?.focus(); }}><X size={17}/></button> : <kbd>/</kbd>}
        </div>
      </div>
      {savedOnly && <p className="hint">Bookmarks stay in this browser. You can save studies without signing in.</p>}
      <div className="filters" role="group" aria-label="Filter by topic">
        {["", ...tags].map(t => <button key={t} aria-pressed={tag === t} onClick={() => chooseTag(t === tag ? "" : t)}>{t || "All"}</button>)}
      </div>
      <span className="sr" role="status">{results.length} {results.length === 1 ? "study" : "studies"} found</span>
      <div className="grid">{results.map(s => <Card key={s.id} study={s} />)}</div>
      {results.length === 0 && <div className="empty">
        {all.length === 0 ? <><h2>No saved studies yet</h2><Link className="inline" href="/#library">Explore the library</Link></>
          : <><h2>No matching studies</h2><button className="inline" onClick={() => { chooseTag(""); setQuery(""); input.current?.focus(); }}>Clear search and filters</button></>}
      </div>}
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { featured, studies, formats, type Study } from "@/lib/catalog";
import { Save } from "@/components/saved";
import Link from "./link";
import { Artwork } from "./particles";

const covers = [featured, ...studies.filter(s => s.id !== featured.id)];
const pad = (value: number) => String(value).padStart(2, "0");

// Accent the same word on the cover and the article. Other titles work as-is.
const phrases: Partial<Record<Study["art"], string>> = { factory: "Factories", codex: "Codex" };

export function AccentTitle({ title, art }: Pick<Study, "title" | "art">) {
  const phrase = phrases[art];
  if (!phrase) return title;
  const start = title.indexOf(phrase);
  if (start === -1) return title;
  return <>{title.slice(0, start)}<em>{phrase}</em>{title.slice(start + phrase.length)}</>;
}

export function Cover() {
  const [index, setIndex] = useState(0);
  const start = useRef<[number, number] | null>(null);
  const study = covers[index];
  const format = study.format === "study" ? "study" : formats[study.format];
  function change(delta: number) { setIndex(current => (current + covers.length + delta) % covers.length); }
  return (
    <section className="feature cover" aria-labelledby="featured-title" data-art={study.art}
      onTouchStart={e => {
        const touch = e.touches[0];
        start.current = e.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
      }}
      onTouchCancel={() => { start.current = null; }}
      onTouchEnd={e => {
        if (!start.current) return;
        const [x, y] = start.current;
        start.current = null;
        const dx = e.changedTouches[0].clientX-x;
        const dy = e.changedTouches[0].clientY-y;
        if (Math.abs(dx) > Math.max(55, 2*Math.abs(dy))) change(dx < 0 ? 1 : -1);
      }}>
      <div className="wrap stage">
        <div className="cover-copy" aria-live="polite">
          <div className="cover-info">
            <p>{index === 0 ? "Featured " + format : formats[study.format]}</p>
            <span><Clock3 size={14}/>{study.minutes} min read</span>
          </div>
          <h1 id="featured-title" key={study.id}><AccentTitle title={study.title} art={study.art}/></h1>
          <p className="deck" key={study.slug}>{study.summary}</p>
          <div className="actions">
            <Link className="primary" href={"/studies/"+study.slug}>Read {format} <ArrowRight size={19}/></Link>
            <Save label id={study.id} title={study.title}/>
          </div>
        </div>
        <Artwork art={study.art} cover/>
        {covers.length > 1 && <div className="reel" role="group" aria-label="Study covers"
          onKeyDown={e => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            change(e.key === "ArrowRight" ? 1 : -1);
          }}>
          <span>{pad(index+1)}</span>
          <div>{covers.map((item, i) =>
            <button key={item.id} aria-label={"Show " + item.title} aria-pressed={i === index}
              onClick={() => setIndex(i)}/>)}</div>
          <span>{pad(covers.length)}</span>
          <button aria-label="Previous study" onClick={() => change(-1)}><ArrowLeft size={19}/></button>
          <button aria-label="Next study" onClick={() => change(1)}><ArrowRight size={19}/></button>
        </div>}
      </div>
    </section>
  );
}

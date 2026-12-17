"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Clock3 } from "lucide-react";
import { featured, studies, formats } from "@/lib/catalog";
import { Save } from "@/components/saved";
import Link from "next/link";
import { AccentTitle } from "./cover-title";
import { StudyMark } from "./study-mark";

const covers = [featured, ...studies.filter(s => s.id !== featured.id)];
const pad = (value: number) => String(value).padStart(2, "0");

export function Cover() {
  const [index, setIndex] = useState(0);
  const start = useRef<[number, number] | null>(null);
  const study = covers[index];
  const format = study.format === "study" ? "study" : formats[study.format];
  function change(delta: number) { setIndex(current => (current + covers.length + delta) % covers.length); }
  return (
    <section className="feature" aria-labelledby="featured-title" data-art={study.art}
      onTouchStart={e => {
        const touch = e.touches[0];
        start.current = covers.length > 1 && e.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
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
        <div className="cover-copy" aria-live="polite" aria-atomic="true">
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
        <StudyMark key={study.art} art={study.art}/>
        {covers.length > 1 && <div className="reel" role="group" aria-label="Study covers"
          onKeyDown={e => {
            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
            e.preventDefault();
            change(e.key === "ArrowRight" ? 1 : -1);
          }}>
          <span aria-hidden="true">{pad(index+1)}</span>
          <div className="positions">{covers.map((item, i) =>
            <button key={item.id} aria-label={"Show " + item.title} aria-pressed={i === index}
              onClick={() => setIndex(i)}/>)}</div>
          <span aria-hidden="true">{pad(covers.length)}</span>
          <button aria-label="Previous study" onClick={() => change(-1)}><ArrowLeft size={19}/></button>
          <button aria-label="Next study" onClick={() => change(1)}><ArrowRight size={19}/></button>
        </div>}
      </div>
    </section>
  );
}

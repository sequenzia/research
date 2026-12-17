"use client";

import { useEffect, useRef, useState } from "react";

// Scroll only the outline. A long list can extend well below the viewport.
function revealSection(container: HTMLElement | null) {
  const link = container?.querySelector('[aria-current="location"]');
  if (!container || !link) return;
  const bounds = container.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  if (item.top < bounds.top) container.scrollTop += item.top - bounds.top;
  else if (item.bottom > bounds.bottom) container.scrollTop += item.bottom - bounds.bottom;
}

export function Outline({ headings, deepDive }: { headings: string[]; deepDive: boolean }) {
  const [current, setCurrent] = useState("");
  const desktop = useRef<HTMLElement>(null);
  useEffect(() => {
    if (deepDive) revealSection(desktop.current);
  }, [current, deepDive]);
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".prose h2[id], #made, #references, #discussion");
    function locate() {
      let active = "";
      for (const section of sections) {
        if (section.getBoundingClientRect().top > 0.25 * window.innerHeight) break;
        active = section.id;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        active = "discussion";
      }
      setCurrent(active);
    }
    locate();
    window.addEventListener("scroll", locate, { passive: true });
    window.addEventListener("resize", locate);
    return () => {
      window.removeEventListener("scroll", locate);
      window.removeEventListener("resize", locate);
    };
  }, [headings]);

  const sections = [
    ...headings.map((title, i) => ({ id: "section-" + (i + 1), title })),
    { id: "made", title: "About this piece" },
    { id: "references", title: "Public sources" },
    { id: "discussion", title: "Discussion" },
  ];
  const active = sections.find(section => section.id === current);
  const links = (
    <ol>
      {sections.map(({ id, title }) => (
        <li key={id}><a href={"#" + id} aria-current={current === id ? "location" : undefined}
          onClick={event => {
            if (deepDive) event.currentTarget.closest("details")?.removeAttribute("open");
          }}>{title}</a></li>
      ))}
    </ol>
  );
  return (
    <>
      <aside className="outline-nav">
        <nav aria-label="On this page" ref={desktop}>
          <p className="eyebrow">On this page</p>
          {links}
        </nav>
      </aside>
      <details className="mobile-outline" onToggle={event => {
        if (deepDive && event.currentTarget.open) revealSection(event.currentTarget.querySelector("ol"));
      }} onKeyDown={event => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.currentTarget.open = false;
          event.currentTarget.querySelector("summary")?.focus();
        }
      }}>
        <summary>On this page{deepDive && active && <span>{active.title}</span>}</summary>
        {links}
      </details>
    </>
  );
}

"use client";

import { useEffect, useState } from "react";

export function Outline({ headings }: { headings: string[] }) {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>(".prose h2[id], #references, #discussion");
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
    { id: "references", title: "Public sources" },
    { id: "discussion", title: "Discussion" },
  ];
  const links = (
    <ol>
      {sections.map(({ id, title }) => (
        <li key={id}><a href={"#" + id} aria-current={current === id ? "location" : undefined}>{title}</a></li>
      ))}
    </ol>
  );
  return (
    <>
      <aside className="outline-nav">
        <nav aria-label="On this page">
          <p className="eyebrow">On this page</p>
          {links}
        </nav>
      </aside>
      <details className="mobile-outline"><summary>On this page</summary>{links}</details>
    </>
  );
}

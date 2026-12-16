"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";

// Keep real fragment links for static readers. A shared dialog lets readers
// consult a source without losing their place in a long report.
export function SourcePreview({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [source, setSource] = useState<{ label: string; href: string; number: string }>();

  function preview(event: MouseEvent) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (!(event.target instanceof Element)) return;
    const cite = event.target.closest<HTMLAnchorElement>('sup a[href^="#ref-"]');
    if (!cite || !dialog.current?.showModal) return;
    const link = document.getElementById(cite.hash.slice(1))?.querySelector("a");
    if (!link) return;
    event.preventDefault();
    setSource({ label: cite.title, href: link.href, number: cite.hash.slice(5) });
  }

  useEffect(() => {
    if (source) dialog.current?.showModal();
  }, [source]);

  return (
    <>
      <div onClick={preview}>{children}</div>
      <dialog className="source-preview" aria-labelledby="source-title" ref={dialog} onClose={() => setSource(undefined)}>
        <button className="close" aria-label="Close source" onClick={() => dialog.current?.close()}><X size={19}/></button>
        {source && <>
          <span className="eyebrow">Source {source.number}</span>
          <h2 id="source-title">{source.label}</h2>
          <p>{new URL(source.href).hostname}</p>
          <a className="primary" href={source.href} target="_blank" rel="noopener noreferrer">
            Open source <span className="sr">in new tab</span><ArrowUpRight size={17}/>
          </a>
          <button className="inline" onClick={() => dialog.current?.close()}>Back to reading</button>
        </>}
      </dialog>
    </>
  );
}

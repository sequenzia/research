"use client";

import { createContext, useContext, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ArrowLeft, Atom, Box, Boxes, Check, Dna, Droplets, GalleryHorizontal, Layers, Orbit, SlidersHorizontal, SquareTerminal, Waves, X } from "lucide-react";
import { studies } from "@/lib/catalog";
import {
  Illustration, illustrations, isIllustration, hasIllustration, defaultPrint, printNames, printStyles,
  type IllustrationForm, type PrintSelection, type PrintStyle,
} from "./illustrations";
import type { Palette, Form, Structure } from "./sculptures";

const presets = [
  { palette: "spectrum", form: "particles", icon: Orbit },
  { palette: "lagoon", form: "filaments", icon: Waves },
  { palette: "ember", form: "cubes", icon: Box },
  { palette: "pearl", form: "liquid", icon: Droplets },
] as const;
const structures = [
  { name: "original", icon: Boxes },
  { name: "frame", icon: Box },
  { name: "layers", icon: Layers },
  { name: "helix", icon: Dna },
  { name: "orbit", icon: Atom },
  { name: "glyphs", icon: SquareTerminal },
] as const;
const pair = (style: PrintStyle): PrintSelection => ({ factory:style, codex:style });
type Choice = { palette: Palette; form: Form | IllustrationForm; structure: Structure; prints: PrintSelection };
const Settings = createContext<Choice & { enabled: boolean }>({
  ...presets[0], structure:"original", enabled:false, prints:pair(defaultPrint),
});

function model({form, structure}: Choice) {
  if (isIllustration(form)) return "particles";
  return form === "cubes" && structure !== "original" ? structure : form;
}

export function useStudio() {
  const choice = useContext(Settings);
  return { ...choice, model: model(choice) };
}

function subscribe(update: () => void) {
  window.addEventListener("popstate", update);
  window.addEventListener("studio-change", update);
  return () => {
    window.removeEventListener("popstate", update);
    window.removeEventListener("studio-change", update);
  };
}

export function applyChoice(url: URL, { palette, form, structure, prints }: Choice) {
  url.searchParams.set("studio", "1");
  url.searchParams.set("palette", palette);
  url.searchParams.set("form", form);
  if (form === "cubes" && structure !== "original") url.searchParams.set("structure", structure);
  else url.searchParams.delete("structure");
  for (const key of ["print", "factoryPrint", "codexPrint"]) url.searchParams.delete(key);
  if (prints.factory !== prints.codex) {
    url.searchParams.set("factoryPrint", prints.factory);
    url.searchParams.set("codexPrint", prints.codex);
  } else if (form === "print" || prints.factory !== defaultPrint) {
    url.searchParams.set("print", prints.factory);
  }
}

function setGallery(value: "1" | "prints" | null) {
  const url = new URL(window.location.href);
  if (value) url.searchParams.set("gallery", value);
  else url.searchParams.delete("gallery");
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("studio-change"));
}

function choose(choice: Choice) {
  const url = new URL(window.location.href);
  url.searchParams.delete("gallery");
  applyChoice(url, choice);
  window.history.replaceState(null, "", url);
  window.dispatchEvent(new Event("studio-change"));
}

export function StudioToggle() {
  const { enabled } = useStudio();
  return <button className="studio-toggle" onClick={() => {
    const url = new URL(window.location.href);
    if (enabled) {
      for (const key of ["studio", "palette", "form", "structure", "gallery", "print", "factoryPrint", "codexPrint"]) url.searchParams.delete(key);
    } else {
      url.searchParams.set("studio", "1");
    }
    window.history.replaceState(null, "", url);
    window.dispatchEvent(new Event("studio-change"));
    if (!enabled) {
      window.scrollTo(0, 0);
      requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".presets [aria-pressed=true]")?.focus());
    }
  }}>
    {enabled ? <><ArrowLeft size={16}/><span>Exit Studio</span></> : <><SlidersHorizontal size={16}/>Synapse Studio</>}
  </button>;
}

function PrintPicker({ initial, apply }: { initial: PrintSelection; apply: (value: PrintSelection) => void }) {
  const [selection, select] = useState(initial);
  return <>
    <h2 id="gallery-title">Compare screen prints</h2>
    <p>Choose one image for each study or preview a matching pair.</p>
    <div className="print-grid">
      {printNames.map(name => <div key={name} className="print-set">
        <h3>{printStyles[name].label}</h3>
        {studies.map(({ id, art, title }) => hasIllustration(art) &&
          <button key={id} className="print-pick" aria-pressed={selection[art] === name}
            aria-label={printStyles[name].label + " for " + title}
            onClick={() => select({ ...selection, [art]:name })}>
            <Illustration art={art} form="print" print={name} small/>
            {selection[art] === name && <Check size={17} aria-hidden="true"/>}
          </button>)}
        <button className="use-pair" aria-label={"Preview pair, " + printStyles[name].label}
          onClick={() => apply(pair(name))}>Preview pair</button>
      </div>)}
    </div>
    <div className="print-footer">
      <div aria-live="polite">
        <span>Factories · {printStyles[selection.factory].label}</span>
        <span>Codex · {printStyles[selection.codex].label}</span>
      </div>
      <button className="primary" onClick={() => apply(selection)}>Apply prints</button>
    </div>
  </>;
}

export function Studio({ children }: { children: React.ReactNode }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => "");
  const params = new URLSearchParams(search);
  const enabled = params.get("studio") === "1";
  const preset = enabled ? presets.find(p => p.palette === params.get("palette")) ?? presets[0] : presets[0];
  const palette = preset.palette;
  const requested = params.get("form");
  const form = enabled ? [...presets, ...illustrations].find(p => p.form === requested)?.form
    ?? (params.has("palette") ? preset.form : "miniature") : preset.form;
  const illustrated = isIllustration(form);
  const structure = structures.find(s => s.name === params.get("structure"))?.name ?? "original";
  const printParam = (key: string) => printNames.find(name => name === params.get(key));
  const sharedPrint = printParam("print") ?? defaultPrint;
  const prints = {
    factory: printParam("factoryPrint") ?? sharedPrint,
    codex: printParam("codexPrint") ?? sharedPrint,
  };
  const selection = { palette, form, structure, prints, enabled };
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const gallery = useRef<HTMLDialogElement>(null);
  const compare = enabled ? params.get("gallery") : null;
  useEffect(() => {
    const dialog = gallery.current;
    if (!dialog) return;
    if (compare !== "1" && compare !== "prints") dialog.close();
    else if (dialog.open) dialog.querySelector<HTMLButtonElement>(".close")?.focus();
    else dialog.showModal();
  }, [compare]);
  return (
    <Settings.Provider value={selection}>
      <div className={enabled ? "studio" : undefined} data-palette={palette} data-form={form}
        style={{ "--sheet": "url(/covers/studio/" + palette + "-" + model(selection) + ".webp)" } as React.CSSProperties}>
        {enabled && <aside className="studio-controls" aria-label="Synapse design options"
          onKeyDown={e => {
            if (open && e.key === "Escape") { setOpen(false); toggle.current?.focus(); }
          }}>
          <div className="studio-bar">
            <StudioToggle/>
            <div role="group" aria-label="Presets" className="presets">
              {presets.map(p => <button key={p.palette} aria-pressed={palette === p.palette && (illustrated || form === p.form)}
                aria-label={p.palette === "spectrum" ? "Classic" : p.palette}
                title={illustrated ? p.palette : p.palette + " · " + p.form}
                onClick={() => choose({ ...selection, palette: p.palette, form: illustrated ? form : p.form })}>
                <i data-swatch={p.palette}/>{p.palette === "spectrum" ? "Classic" : p.palette}
              </button>)}
            </div>
            <button className="mix" ref={toggle} aria-expanded={open} aria-controls="studio-mix"
              aria-label="Mix & match" onClick={() => setOpen(!open)}>
              {open ? <X size={16}/> : <SlidersHorizontal size={16}/>}<span>Mix &amp; match</span>
            </button>
          </div>
          <div className="art-options" role="group" aria-label="Cover artwork">
            {illustrations.map(({ form: choice, label, icon: Icon }) =>
              <button key={choice} aria-pressed={choice === form} onClick={() => choose({ ...selection, form:choice })}>
                <Icon size={16}/>{label}
              </button>)}
            <button aria-pressed={!illustrated} onClick={() => choose({ ...selection, form:preset.form })}>
              <Orbit size={16}/>Sculpture
            </button>
            <button className="compare-art" aria-haspopup="dialog" onClick={() => setGallery("1")}>
              <GalleryHorizontal size={16}/>Compare
            </button>
          </div>
          {form === "print" && <div className="print-options" role="group" aria-label="Screen print pairs">
            {printNames.map(name => <button key={name} aria-pressed={prints.factory === name && prints.codex === name}
              onClick={() => choose({ ...selection, prints:pair(name) })}>{printStyles[name].label}</button>)}
            <button className="all-prints" aria-haspopup="dialog" onClick={() => setGallery("prints")}>All prints</button>
          </div>}
          <div id="studio-mix" hidden={!open}>
            <div role="group" aria-label="Color palette">
              <strong>Palette</strong>
              {presets.map(p => <button key={p.palette} aria-pressed={p.palette === palette}
                onClick={() => choose({ ...selection, palette:p.palette })}><i data-swatch={p.palette}/>{p.palette}</button>)}
            </div>
            <div role="group" aria-label="Hero artwork">
              <strong>Artwork</strong>
              {presets.map(({ form: choice, icon: Icon }) =>
                <button key={choice} aria-pressed={choice === form} onClick={() => choose({ ...selection, form:choice })}>
                  <Icon size={16}/>{choice}
                </button>)}
            </div>
          </div>
          {form === "cubes" && <div className="cube-options" role="group" aria-label="Cube structure">
            <strong>Cubes</strong>
            {structures.map(({ name, icon: Icon }) =>
              <button key={name} aria-pressed={name === structure} onClick={() => choose({ ...selection, structure:name })}>
                <Icon size={16}/>{name}
              </button>)}
          </div>}
        </aside>}
        <div className="synapse">
          {children}
          {enabled && <dialog className="art-gallery" aria-labelledby="gallery-title" ref={gallery}
            onClose={() => { if (compare) setGallery(null); }}>
            <button className="close" aria-label="Close comparison" onClick={() => gallery.current?.close()}><X size={20}/></button>
            {compare === "prints" ? <PrintPicker initial={prints}
              apply={next => choose({ ...selection, form:"print", prints:next })}/> : <>
            <h2 id="gallery-title">Compare artwork</h2>
            <p>Choose a pair to preview it on the page.</p>
            <div className="art-pairs">
              {illustrations.map(({ form: choice, label }) =>
                <button key={choice} aria-pressed={choice === form} onClick={() => choose({ ...selection, form:choice })}>
                  <span>{label}</span>
                  {studies.map(({ id, art, title }) => hasIllustration(art) &&
                    <span className="sample" key={id} data-art={art} title={title}>
                      <Illustration art={art} form={choice} print={prints[art]} small/>
                    </span>)}
                </button>)}
            </div>
            <button className="browse-prints" onClick={() => setGallery("prints")}>Browse all screen prints</button>
            </>}
          </dialog>}
        </div>
      </div>
    </Settings.Provider>
  );
}

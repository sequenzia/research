"use client";

import { useSyncExternalStore } from "react";
import { Bookmark } from "lucide-react";

const key = "sequenzia:reading-list";
const empty = () => "";
let inMemory: string | undefined;
function value() {
  try { return inMemory ?? localStorage.getItem(key) ?? ""; }
  catch { return inMemory ?? ""; }
}
function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("reading-list", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("reading-list", update);
  };
}

export function useSaved() {
  return useSyncExternalStore(subscribe, value, empty).split(",").filter(Boolean);
}

export function Save({ id, title, label = false }: { id: string; title: string; label?: boolean }) {
  const list = useSaved();
  const saved = list.includes(id);
  const action = saved ? "Remove from saved" : "Save for later";
  function toggle() {
    const next = (saved ? list.filter(x => x !== id) : [...list, id]).join(",");
    try { localStorage.setItem(key, next); inMemory = undefined; }
    catch { inMemory = next; }
    window.dispatchEvent(new Event("reading-list"));
  }
  return (
    <button className={label ? "save labeled" : "save"} title={action} aria-label={action + " — " + title} aria-pressed={saved} onClick={toggle}>
      <Bookmark size={18} fill={saved ? "currentColor" : "none"} />{label && (saved ? "Saved" : "Save")}
    </button>
  );
}

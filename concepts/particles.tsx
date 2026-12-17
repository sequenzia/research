"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Plus } from "lucide-react";
import type { Study } from "@/lib/catalog";
import { loop, palettes, shapes, variants, type Model } from "./sculptures";
import { hasIllustration, Illustration, isIllustration } from "./illustrations";
import { useStudio } from "./studio";

function compile(gl: WebGL2RenderingContext, model: Model) {
  const shape = shapes[model];
  const program = gl.createProgram()!;
  for (const [type, source] of [[gl.VERTEX_SHADER, shape.vertex], [gl.FRAGMENT_SHADER, shape.fragment]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error(gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error(gl.getProgramInfoLog(program));
    gl.deleteProgram(program);
    return;
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  return { program, shape, resolution:uniform("resolution"), pointer:uniform("pointer"),
    phase:uniform("phase"), variant:uniform("variant"), scheme:uniform("scheme") };
}

function animate(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  const programs = new Map<Model, ReturnType<typeof compile>>();
  let scene: ReturnType<typeof compile>;
  let frame = 0, last = 0, time = 0, x = 0, y = 0, dx = 0, dy = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false, playing = !motion.matches;
  const area = canvas.parentElement!;
  const toggle = area.querySelector<HTMLButtonElement>(".motion")!;
  function draw(now: number) {
    if (now && now - last < 30) {
      frame = requestAnimationFrame(draw);
      return;
    }
    if (last) time += Math.min(50, now - last) / 1000;
    last = now;
    x += (dx-x)*.075;
    y += (dy-y)*.075;
    if (!scene) return;
    gl!.clear(gl!.COLOR_BUFFER_BIT | gl!.DEPTH_BUFFER_BIT);
    gl!.uniform2f(scene.pointer, x, y);
    gl!.uniform1f(scene.phase, time);
    const { primitive, vertices, instances } = scene.shape;
    gl!.drawArraysInstanced(gl![primitive], 0, vertices, instances);
    canvas.style.opacity = "1";
    if (visible && playing) frame = requestAnimationFrame(draw);
  }
  function refresh() {
    cancelAnimationFrame(frame);
    last = 0;
    const model = canvas.dataset.model as Model;
    const scheme = Number(canvas.dataset.scheme);
    if (!programs.has(model)) programs.set(model, compile(gl!, model));
    scene = programs.get(model);
    if (!scene) {
      canvas.removeAttribute("style");
      toggle.hidden = true;
      return;
    }
    gl!.useProgram(scene.program);
    if (scene.shape.transparent) {
      gl!.disable(gl!.DEPTH_TEST);
      gl!.enable(gl!.BLEND);
      gl!.blendFuncSeparate(gl!.SRC_ALPHA, scheme === 3 ? gl!.ONE_MINUS_SRC_ALPHA : gl!.ONE, gl!.ONE, gl!.ONE_MINUS_SRC_ALPHA);
    } else {
      gl!.enable(gl!.DEPTH_TEST);
      gl!.disable(gl!.BLEND);
    }
    gl!.uniform2f(scene.resolution, canvas.width, canvas.height);
    gl!.uniform1i(scene.variant, Number(canvas.dataset.variant));
    gl!.uniform1i(scene.scheme, scheme);
    toggle.setAttribute("aria-label", playing ? "Pause animation" : "Play animation");
    toggle.hidden = false;
    if (visible) draw(0);
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = canvas.clientWidth * ratio;
    canvas.height = canvas.clientHeight * ratio;
    gl!.viewport(0, 0, canvas.width, canvas.height);
    refresh();
  }
  function move(e: PointerEvent) {
    const rect = area.getBoundingClientRect();
    dx = (e.clientX - rect.left) / rect.width * 2 - 1;
    dy = (e.clientY - rect.top) / rect.height * 2 - 1;
  }
  function leave() { dx = dy = 0; }
  function pause() { playing = !playing; refresh(); }
  function preference() { playing = !motion.matches; refresh(); }
  const bounds = new ResizeObserver(resize);
  const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; refresh(); });
  bounds.observe(area);
  intersection.observe(area);
  area.addEventListener("pointermove", move);
  area.addEventListener("pointerleave", leave);
  motion.addEventListener("change", preference);
  toggle.addEventListener("click", pause);
  function dispose() {
    cancelAnimationFrame(frame);
    bounds.disconnect();
    intersection.disconnect();
    area.removeEventListener("pointermove", move);
    area.removeEventListener("pointerleave", leave);
    motion.removeEventListener("change", preference);
    toggle.removeEventListener("click", pause);
    for (const model of programs.values()) if (model) gl!.deleteProgram(model.program);
  }
  return { refresh, dispose };
}

const nodes: Partial<Record<Study["art"], [string, string][]>> = {
  codex: [
    ["Agents API", "OpenAI runs the Codex loop. Your application chooses where commands run."],
    ["Agents SDK", "The SDK runs the agent loop inside your application."],
    ["Responses API", "Your application runs the loop and can use hosted orchestration."],
  ],
  factory: [
    ["Worker", "A coding agent proposes a revision for the requested change."],
    ["Checks", "An independent check can send the revision back for repair."],
    ["Release", "Approval applies to the revision that passed the checks."],
  ],
};

function Pins({ art }: Pick<Study, "art">) {
  const [active, setActive] = useState(-1);
  return <div onKeyDown={e => { if (e.key === "Escape") setActive(-1); }}>
    {nodes[art]?.map(([name, info], i) => <div className={"pin pin-"+i} key={name}>
      <button aria-expanded={active === i} aria-controls={"detail-" + i}
        onClick={() => setActive(active === i ? -1 : i)}><Plus size={12}/>{name}</button>
      <p id={"detail-" + i} hidden={active !== i}>{info}</p>
    </div>)}
  </div>;
}

type ArtProps = Pick<Study, "art"> & { cover?: boolean; card?: boolean };

export function Artwork({ art, cover, card }: ArtProps) {
  const { form, prints } = useStudio();
  if (isIllustration(form) && hasIllustration(art)) {
    return <div key={art + form} className={card ? "paper story-thumbnail" : "story-art"}>
      <Illustration art={art} form={form} print={prints[art]} small={card}/>
    </div>;
  }
  if (card) return <div className={"paper " + art}/>;
  return <Particles art={art} cover={cover}/>;
}

function Particles({ art, cover }: ArtProps) {
  const { form, model, palette } = useStudio();
  const canvas = useRef<HTMLCanvasElement>(null);
  const animation = useRef<ReturnType<typeof animate>>(undefined);
  useEffect(() => {
    const scene = animate(canvas.current!);
    animation.current = scene;
    return scene?.dispose;
  }, []);
  // Redraw even when paused without restarting the animation or replacing the WebGL context.
  useEffect(() => animation.current?.refresh(), [art, model, palette]);
  return <div className="orbit">
    <canvas ref={canvas} data-form={form} data-model={model} data-scheme={palettes.indexOf(palette)}
      data-variant={cover && art === "codex" ? loop : variants[art] ?? loop} aria-hidden="true"/>
    {cover && <Pins key={art} art={art}/>}
    <button hidden className="motion" aria-label="Pause animation"><Pause size={14}/><Play size={14}/></button>
  </div>;
}

import Image from "next/image";
import {
  Check, CircleDot, Cloud, Container, Factory, Map as MapIcon,
  Layers2, Terminal, Wrench, type LucideIcon,
} from "lucide-react";
import type { Study } from "@/lib/catalog";

export const illustrations = [
  { form: "miniature", label: "Miniature", icon: Factory },
  { form: "print", label: "Screen print", icon: Layers2 },
  { form: "map", label: "Route map", icon: MapIcon },
] as const;
export type IllustrationForm = typeof illustrations[number]["form"];
export function isIllustration(form: string): form is IllustrationForm {
  return illustrations.some(item => item.form === form);
}

const descriptions = {
  factory: {
    miniature: "A robotic arm puts a code tile on a conveyor. A checked tile emerges from the inspection gate.",
    map: "Vercel AI SDK issue #17898 led to three merges. Main was #18033, v6 was #18035 and v5 was #18036 after a conflict was fixed.",
  },
  codex: {
    miniature: "A desktop terminal connected by a luminous cable to a cloud server.",
    map: "In the issue investigator example, the application receives the issue and posts the report. OpenAI runs the Codex loop, and the team’s container runs the commands.",
  },
};
export type Subject = keyof typeof descriptions;
export function hasIllustration(art: Study["art"]): art is Subject {
  return Object.hasOwn(descriptions, art);
}

export const printStyles = {
  cutaway: {
    label: "Cutaway",
    factory: "A factory cutaway reveals a robotic arm and a code inspection line.",
    codex: "A cutaway computer reveals an isolated processor inside a transparent enclosure.",
  },
  night: {
    label: "Night shift",
    factory: "An engineer watches two robotic arms work on a glowing code module.",
    codex: "A programmer sits between server racks encircled by a ribbon of light.",
  },
  wayfinding: {
    label: "Wayfinding",
    factory: "A locomotive at a railway junction where three tracks lead to three factories.",
    codex: "A path on a folded map leads from a terminal through the mountains to server towers.",
  },
  original: {
    label: "Original",
    factory: "A reviewer stamps a check mark on a paper strip of code changes.",
    codex: "A hand holds a plug between sockets on a local computer and a cloud.",
  },
} satisfies Record<string, Record<Subject | "label", string>>;
export type PrintStyle = keyof typeof printStyles;
export type PrintSelection = Record<Subject, PrintStyle>;
export const printNames = Object.keys(printStyles) as PrintStyle[];
export const defaultPrint: PrintStyle = "cutaway";

export function Illustration({ art, form, print = defaultPrint, small = false }: {
  art: Subject; form: IllustrationForm; print?: PrintStyle; small?: boolean;
}) {
  const label = form === "print" ? printStyles[print][art] : descriptions[art][form];
  const file = form === "print" && print !== "original" ? "print-" + print : form;
  if (form !== "map") return (
    <Image className="illustration" src={`/covers/illustrations/${file}-${art}.webp`}
      width={1536} height={1024} unoptimized loading={small ? "lazy" : "eager"} alt={small ? "" : label}/>
  );
  return (
    <svg className="illustration route-map" viewBox="0 0 600 400" role="img" aria-hidden={small}
      aria-label={label} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {art === "factory" ? <Merges small={small}/> : <Investigator small={small}/>}
    </svg>
  );
}

// A pair of rails and a moving highlight trace each route once on entry.
function Track({ d, color }: { d: string; color: string }) {
  return <g stroke={color}>
    <path d={d} strokeWidth="26" opacity=".09"/>
    <path d={d} strokeWidth="10"/>
    <path d={d} strokeWidth="3" stroke="var(--base)" opacity=".65"/>
    <path className="trace" d={d} strokeWidth="6" pathLength="1"/>
  </g>;
}

function Stop({ x, y, icon: Icon, color, r = 38 }: {
  x: number; y: number; icon: LucideIcon; color: string; r?: number;
}) {
  const size = r * 1.02;
  return <g transform={`translate(${x} ${y})`} color={color}>
    <circle r={r+9} fill="currentColor" opacity=".12"/>
    <circle r={r} fill="var(--base)" stroke="currentColor" strokeWidth="4"/>
    <Icon x={-size/2} y={-size/2} size={size}/>
  </g>;
}

// One feature across three release lines, as listed in the first article table.
function Merges({ small }: { small: boolean }) {
  const branches = [
    { y: 70, name: "main", pr: "18033", color: "var(--rail-a)", path: "M90 200H148Q166 200 180 186L282 84Q296 70 315 70H420" },
    { y: 200, name: "v6", pr: "18035", color: "var(--rail-b)", path: "M90 200H420" },
    { y: 330, name: "v5", pr: "18036", color: "var(--rail-c)", path: "M90 200H148Q166 200 180 214L282 316Q296 330 315 330H420" },
  ];
  return <g transform={small ? "translate(45 -12) scale(1.07)" : undefined}>
    {branches.map(({ y, name, pr, color, path }) => <g key={name}>
      <Track d={path} color={color}/>
      <Stop x={420} y={y} icon={Check} color={color} r={29}/>
      {!small && <g transform={`translate(472 ${y})`}>
        <text className="route-name" y="-3">{name}</text>
        <text className="route-detail" y="28">#{pr}</text>
      </g>}
    </g>)}
    <Stop x={90} y={200} icon={CircleDot} color="var(--ink)" r={45}/>
    <Stop x={241} y={275} icon={Wrench} color="var(--rail-c)" r={23}/>
    {!small && <>
      <text className="route-name" x="90" y="99" textAnchor="middle">Issue</text>
      <text className="route-detail" x="90" y="132" textAnchor="middle">#17898</text>
      <text className="route-detail" x="245" y="354" textAnchor="end">Fix conflict</text>
    </>}
  </g>;
}

// The Agents API example separates the hosted loop from command execution.
function Investigator({ small }: { small: boolean }) {
  return <>
    <Track color="var(--rail-a)" d="M100 200H145Q164 200 181 183L273 91Q292 72 317 72H356"/>
    <Track color="var(--rail-b)" d="M356 72H484Q526 72 526 114V286Q526 328 484 328H356"/>
    <Track color="var(--rail-c)" d="M356 328H317Q292 328 273 309L181 217Q164 200 145 200H100"/>
    <Stop x={100} y={200} icon={Terminal} color="var(--rail-a)" r={48}/>
    <Stop x={356} y={72} icon={Cloud} color="var(--rail-b)" r={44}/>
    <Stop x={356} y={328} icon={Container} color="var(--rail-c)" r={44}/>
    {!small && <>
      <text className="route-name" x="100" y="105" textAnchor="middle">Your app</text>
      <text className="route-detail" x="100" y="302" textAnchor="middle">Issue in</text>
      <text className="route-detail" x="100" y="332" textAnchor="middle">Report out</text>
      <g textAnchor="middle">
        <text className="route-name" x="356" y="155">Agents API</text>
        <text className="route-detail" x="356" y="186">Hosted loop</text>
        <text className="route-name" x="356" y="236">Your container</text>
        <text className="route-detail" x="356" y="267">Runs commands</text>
      </g>
    </>}
  </>;
}

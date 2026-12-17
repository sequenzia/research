import type { Study } from "@/lib/catalog";

// A detail from the study's subject, projected onto the same axes as the
// library plates. The larger explanatory figure and caption stay in the text.
export function StudyMark({ art }: Pick<Study, "art">) {
  const details = {
    factory: (
      <>
        <path d="M-32 23V-23H32V23M0-23V23" strokeWidth="4"/>
        <circle cy="-23" r="11" fill="currentColor"/>
        {[-32,0,32].map(x => <circle key={x} cx={x} cy="23" r="9" fill="white" strokeWidth="4"/>)}
      </>
    ),
    codex: (
      <>
        <path d="M-33 -16 -12 3 -33 22 M1 22H29" strokeWidth="7"/>
        <path d="M-51 -32H51"/>
        {[-40,-31,-22].map(x => <circle key={x} cx={x} cy="-42" r="2" fill="currentColor"/>)}
      </>
    ),
    workflow: (
      <>
        <path d="M0 -21V0 M-30 22V0H30V22 M0 0V22" strokeWidth="3"/>
        {[-30,0,30].map(x => <rect key={x} x={x-8} y="20" width="16" height="16" fill="currentColor"/>)}
        <rect x="-11" y="-39" width="22" height="22" fill="currentColor"/>
      </>
    ),
    chat: (
      <>
        <path d="M-36 -28H36V19H-9L-27 35V19H-36Z" strokeWidth="3"/>
        {[-18,0,18].map(x => <circle key={x} cx={x} cy="-4" r="4" fill="currentColor"/>)}
      </>
    ),
    bridge: (
      <path d="M-36 -15H33L17 -31 M36 15H-33L-17 31" strokeWidth="6"/>
    ),
    tuning: (
      <>
        {[-30,-15,0,15,30].map(x => <path key={x} d={`M${x} -36V36`} strokeWidth="2.5"/>)}
        <rect x="-42" y="-8" width="84" height="16" fill="currentColor"/>
      </>
    ),
  };
  return (
    <svg className="study-mark" viewBox="0 0 280 190" fill="none" stroke="currentColor" strokeLinejoin="round" aria-hidden="true">
      <defs>
        <pattern id="ribs" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 4L4 0" strokeWidth=".8"/>
        </pattern>
      </defs>
      <g opacity=".5" strokeDasharray="3 5">
        <path d="M10 72 214 164 M10 110 214 18 M270 72 66 164 M270 110 66 18 M140 8V182"/>
      </g>
      <g transform="translate(140 79)">
        <path d="M-106 0 0 48 106 0V15L0 63 -106 15Z" fill="url(#ribs)"/>
        <path d="M0 48 106 0V15L0 63Z" fill="currentColor" fillOpacity=".55"/>
        <g transform="matrix(1 .45 -1 .45 0 0)">
          <rect x="-53" y="-53" width="106" height="106" fill="white" strokeWidth="1.6"/>
          <rect x="-53" y="-53" width="106" height="106" fill="currentColor" fillOpacity=".08"/>
          {details[art]}
        </g>
      </g>
      <path d="M34 101V118L140 166 246 118V101 M140 143V166" strokeDasharray="3 4"/>
      {[34,140,246].map(x=><circle key={x} cx={x} cy={x===140?166:118} r="2.5" fill="white"/>)}
    </svg>
  );
}

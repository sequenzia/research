// Original vector plates. Each board is drawn in its own square coordinate
// system, then projected onto the same pair of isometric axes.
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join("");

const path = (d: string, width = 1, extra = "") =>
  `<path d="${d}" stroke-width="${width}" ${extra}/>`;
const dot = (x: number, y: number, r = 2.5, fill = "currentColor") =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const rect = (x: number, y: number, w: number, h: number, fill: string, radius = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}"/>`;
const group = (transform: string, children: string, attrs = "") =>
  `<g transform="${transform}" ${attrs}>${children}</g>`;
const plane = (x: number, y: number, children: string) =>
  group(`matrix(1 .45 -1 .45 ${x} ${y})`, children);
const turn = (draw: (i: number) => string) =>
  repeat(4, i => group(`rotate(${i * 90})`, draw(i)));
const dashed = 'stroke-dasharray="3 5"';
const white = "#fff";
const ink = "currentColor";
const shade = "url(#shade)";
const hatch = "url(#hatch)";

function sheet(x: number, y: number, half: number, depth: number, face: string, surface: string) {
  const w = half * 2, h = Math.round(half * .9);
  const sides = `M${-w} 0 0 ${h} ${w} 0v${depth}L0 ${h + depth} ${-w} ${depth}Z`;
  return group(`translate(${x} ${y})`,
    path(sides, 1.1, 'fill="white"') + path(sides, 1.1, 'fill="url(#hatch)"') +
    path(`M0 ${h} ${w} 0v${depth}L0 ${h + depth}Z`, 1, 'fill="currentColor" fill-opacity=".62"') +
    plane(0, 0, rect(-half,-half,w,w,face) + surface)
  );
}

function circuitry(size: number, inner: number) {
  return turn(side =>
    repeat(12, i => {
      const x = i * 7 - 39, y = -size + 8 + ((i + side * 2) % 4) * 4;
      const offset = i < 6 ? -9 : 9;
      const end = x + offset, mid = -inner - 6 - (i < 6 ? i : 11 - i) * 3;
      return path(`M${x} ${-inner}V${mid}l${offset} -9V${y}`, i % 4 ? .9 : 1.7) +
        dot(end, y, i % 3 ? 1.5 : 2.3, i % 3 ? ink : white);
    }) +
    rect(-size + 6, -size + 6, 13, 13, white, 2) + dot(-size + 12.5, -size + 12.5, 3) +
    repeat(6, i => rect(-size + 25 + i * 4, -size + 5, 1.6, 7, ink)) +
    path(`M${-size + 10} ${-size + 23}v6l26 26h12`, 1.2)
  );
}

function terminal() {
  return rect(-54,-48,108,96,white,6) + rect(-54,-48,108,96,shade,6)
    + path("M-54 -30H54", 1.5) + repeat(3,i => dot(i*9-43,-39,2))
    + path("M-26 -12 -9 5 -26 22M1 22H25", 7, 'stroke-linecap="square"');
}

function chip() {
  return turn(() => repeat(13,i => rect(-42 + 6.6*i,-52,3,13,white))) +
    rect(-41,-41,82,82,ink,3) + rect(-35,-35,70,70,hatch) +
    rect(-29,-29,58,58,ink) + dot(-22,-22,2,white) +
    repeat(6,i=>path(`M-16 ${i*4-9}h${i%2?26:32}`,1.2,'stroke="white"'));
}

function lattice(size: number) {
  return repeat(9, j => repeat(9, i => {
    const x = (i-4)*size, y = (j-4)*size;
    return (i<8 ? path(`M${x} ${y}h${size}`,.75) : "") +
      (j<8 ? path(`M${x} ${y}v${size}`,.75) : "") +
      (i<8 && j<8 && (i+j)%3 ? path(`M${x} ${y}l${size} ${size}`,.6) : "") +
      dot(x,y,(i+j)%2 ? 2.3 : 4,(i*j)%3? white : ink);
  }));
}

function stack() {
  const background = plane(0,0,turn(i =>
    repeat(5,j=>{
      const x = j*15-38, end = 123 + (j * 19 + 27 * i) % 60;
      return path(`M${x} -93v-12l18 -18V${-end}`,.8) +
        dot(x+18,-end,2,j%2?ink:white);
    })));
  return group("translate(0 350)", background, 'opacity=".58"') +
    sheet(0,350,98,8,shade,lattice(21)) +
    wires(240) + sheet(0,240,98,12,shade,circuitry(98,43)) +
    sheet(0,233,45,8,white,chip()) +
    wires(130) + sheet(0,130,98,7,shade,circuitry(98,51)) +
    sheet(0,114,55,13,white,terminal());
}

function wires(y: number) {
  return repeat(2, i=>group(`scale(${i ? -1 : 1} 1)`,
    [175,150,114,67,22].map((x,k)=>{
      const yy = y + (196-x)*.45;
      return path(`M${x} ${yy}v111`,k===0?1.6:1, k%2 ? dashed : "") +
        dot(x,yy+111,2.5,white) + (k%2 ? "" : dot(x,yy+42,2.5));
    }).join("")));
}

function guideLines() {
  return repeat(2,i=>group(`scale(${i ? -1 : 1} 1)`,
    path("M196 74V394 M0 9V458 M-241 21 266 249M-241 131 266 359M-241 241 244 459",.7,dashed) +
    [130,240,350].map(y=>path(`M196 ${y}l103 -46`,.75)).join("") +
    [[227,65],[248,291],[148,410],[102,42],[275,200]].map(([x,y])=>
      path(`M${x-5} ${y}h10m-5 -5v10`,1.2)).join("")));
}

function mapPlate(compact: boolean) {
  return group(compact ? "translate(219 0)" : "translate(290 0)", group("", guideLines(),'opacity=".38"') + stack() +
    ["Interfaces","Agent harness","Model access"].map((name,i) =>
      group(`translate(196 ${130+i*110})`, dot(0,0,3,white) +
        path("M3 0h12l24 -24h9",1) + dot(48,-24,2) +
        `<text x="58" y="-19" fill="currentColor" stroke="none" font-size="${compact?19:14}" font-family="ui-monospace, monospace">${name}</text>`)
    ).join(""));
}

function orchestration() {
  const edges = [-130,0,130].map(x => path(`M0 62v23H${x}v43`,2) +
    path(`M${x+5} 107l-5 5 -5 -5`,2)).join("");
  const worker = (x:number,y:number) => sheet(x,y,24,12,white,rect(-13,-13,26,26,hatch));
  return edges + sheet(0,43,32,13,shade,rect(-20,-20,40,40,ink)) +
    [-130,0,130].map(x => worker(x,130) + worker(x,119)).join("");
}
function chat() {
  const window = (fill:string) => rect(-76,-51,152,102,fill,6) +
    path("M-76 -31H76",1.6) + repeat(3,i=>dot(-65+9*i,-41,2));
  return group("matrix(1 -.4 0 1 -32 90)",window(hatch) + rect(-60,-18,89,22,white,4)) +
    group("matrix(1 -.4 0 1 14 110)",window(white)+
      rect(-62,-18,92,24,shade,5) + rect(-19,15,81,23,ink,5) +
      path("M-52 -6H17",2) + repeat(3,i=>dot(i*9+14,26,2,white)));
}
function bridge() {
  return [-1,1].map(s=>group(`scale(${s} 1)`,
    repeat(4,i=>group(`matrix(1 -.45 0 1 ${105-i*23} 84)`,
      rect(-43,-47,86,94,white,2) + rect(-43,-47,86,94,i===3 ? shade : hatch,2) +
      rect(-28,-32,56,64,white) + repeat(6,j=>path(`M-17 ${j*8-21}h34`,1.6)))))).join("");
}
// A change on the main branch and the two backports it feeds.
function factory() {
  const branch = (x: number, y: number) =>
    sheet(x,y,26,10,white,rect(-18,-18,36,36,hatch)) +
    sheet(x,y-11,26,7,shade,dot(0,0,15,ink) + path("M-8 0l6 6L9 -6",3,'stroke="white"'));
  const diff = rect(-24,-24,48,48,white,2) +
    path("M-24 -13H24 M-16 -4h8m-4 -4v8 M-16 7h8 M-3 -4h18M-3 7h11M-3 15h14",2) +
    repeat(3,i=>dot(i*5-18,-18,1));
  return path("M-94 126V58H94V126 M0 58V115",2,dashed) +
    path("M-94 126 0 168 94 126",1.5) + dot(0,168,4,white) +
    sheet(0,58,36,13,shade,diff) + branch(-94,125) + branch(94,125) + branch(0,155);
}

// The article diagram uses the same revision marker for checking and approval.
function factoryFlow() {
  const label = (x:number,y:number,s:string,size=19) =>
    `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="600" text-anchor="middle" fill="currentColor" stroke="none">${s}</text>`;
  const steps = ["Claim request", "Propose change", "Run checks", "Approve", "Release", "Monitor"];
  const sequence = steps.map((s,i) => {
    const y = 33 + i*58, revision = i===2 || i===3;
    return rect(16,y-18,204,36,white,6) + label(revision ? 86 : 118,y+6,s) +
      (revision ? rect(151,y-12,60,24,"#e2f4fa",4) + label(181,y+6,"rev 7",17) : "") +
      (i<5 ? path(`M118 ${y+18}v20m-5 -6 5 6 5 -6`,1.7) : "");
  }).join("");
  return sequence + label(151,183,"Pass",16) +
    path("M220 149H328V118m-5 6 5 -6 5 6 M252 91H222m6 -5-6 5 6 5 M328 149v55m-5 -6 5 6 5 -6",1.7) +
    dot(328,149,3) + label(254,141,"Fail",16) +
    rect(252,66,152,50,"#c7eaf5",6) + label(328,86,"Repair within",17) + label(328,105,"budget",17) +
    rect(252,207,152,50,"#c7eaf5",6) + label(328,228,"Stop for a",17) + label(328,247,"human decision",17) +
    label(347,182,"or",16) +
    path("M220 323h31m-6 -5 6 5 -6 5",1.7,dashed) + label(331,329,"Roll back",16);
}

// The article diagram puts each route's loop in the column where it runs.
function codexRoutes() {
  const text = (x:number,y:number,s:string,size=14,anchor="middle") =>
    `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="600" text-anchor="${anchor}" fill="currentColor" stroke="none">${s}</text>`;
  const [application, service, environment] = [72, 210, 348];
  const pill = (x:number,y:number,s:string,width:number,style: "loop" | "optional" | "plain") => {
    const icon = x - (width + 18) / 2 + 6;
    return `<rect x="${x-60}" y="${y-14}" width="120" height="28" rx="14" stroke-width="1.5" fill="${style === "loop" ? "#d5e2ff" : white}" ${style === "optional" ? dashed : ""}/>` +
      (style === "plain" ? text(x,y+5,s) :
        path(`M${icon+6} ${y}A6 6 0 1 1 ${icon} ${y-6}m-3.5 -3.5 3.5 3.5 -3.5 3.5`,1.8,'stroke-linecap="round"') +
        text(icon+12,y+5,s,14,"start"));
  };
  const routes: [string, string][] = [
    ["Agents API", pill(service,0,"Codex loop",79,"loop") + path("M272 0h13m-5 -5 5 5 -5 5",1.7) + pill(environment,0,"Commands",0,"plain")],
    ["Agents SDK", pill(application,0,"Loop",35,"loop")],
    ["Responses API", pill(application,0,"Loop",35,"loop") + pill(service,0,"Optional",57,"optional")],
    ["Scripted Codex", pill(environment,0,"Codex loop",79,"loop")],
  ];
  return path("M141 10V320M279 10V320",1,dashed + ' opacity=".45"') +
    ["Your application","OpenAI’s service","Environment"].map((s,i) => text([application,service,environment][i],24,s)).join("") +
    routes.map(([name,marks],i) => {
      const y = 40 + i*72;
      return text(8,y+15,name,15,"start") +
        `<rect x="6" y="${y+24}" width="408" height="38" rx="8" fill="white" stroke-opacity=".4"/>` +
        group(`translate(0 ${y+43})`,marks);
    }).join("");
}

// A frozen stack of weights and the small update trained above it.
function tuning() {
  const layer = (y: number, top: boolean) => sheet(0, y, 40, 9, top ? shade : white,
    top ? repeat(5, i => path(`M${-24 + i * 12} -30V30`, 1.3)) : rect(-32,-32,64,64,hatch));
  const update = sheet(0, 46, 20, 7, white, rect(-14,-4,28,8,ink) + rect(-4,-14,8,28,ink));
  return layer(128,false) + layer(117,false) + layer(106,true) +
    path("M0 71V106",1.8,dashed) + dot(0,106,3.5,white) + update;
}

// The article diagram reads each failure across to its first intervention and evidence.
// A rule separates the fixes that leave the weights unchanged from those that train.
function tuningSignals() {
  const text = (x:number,y:number,s:string,size:number,weight=600,anchor="start",extra="") =>
    `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="currentColor" stroke="none" ${extra}>${s}</text>`;
  const rows = [
    ["Needs a new release", "or a live record", "Retrieve evidence", "or call an API", "Improves when the", "right record is given"],
    ["Knows the answer,", "emits invalid JSON", "Constrained", "decoding", "Parse failures apart", "from wrong values"],
    ["Has the facts, repeats", "a procedural error", "SFT on corrected", "trajectories", "Experts can", "demonstrate it"],
    ["Two valid answers,", "one more useful", "DPO on", "preference pairs", "Reviewers agree on", "the better response"],
    ["Many paths lead to", "a testable outcome", "RLVR with", "verifiable rewards", "A cheap test scores", "fresh attempts"],
    ["An expensive teacher", "solves the task", "Distill into a", "smaller model", "The teacher leads", "on target cases"],
    ["Specialized language", "defeats examples", "CPT, then", "task SFT", "A large permitted", "corpus exists"],
  ];
  const row = ([f1,f2,i1,i2,e1,e2]: string[], index: number) => {
    const y = index < 2 ? 42 + index * 50 : 76 + index * 50, trains = index > 1;
    return `<rect x="6" y="${y}" width="408" height="44" rx="8" fill="white" stroke-opacity=".4"/>` +
      text(14,y+19,f1,11.5) + text(14,y+34,f2,11.5) + path(`M150 ${y+22}h6m-4 -4 4 4 -4 4`,1.5) +
      `<rect x="158" y="${y+5}" width="118" height="34" rx="8" stroke-width="1.3" fill="${trains ? "#d7edcf" : white}" ${trains ? "" : dashed}/>` +
      text(217,y+19,i1,11.5,600,"middle") + text(217,y+33,i2,11.5,600,"middle") +
      text(285,y+19,e1,11,450) + text(285,y+34,e2,11,450);
  };
  return text(14,16,"Observed failure",11,500,"start",'fill-opacity=".75"') +
    text(217,16,"First intervention",11,500,"middle",'fill-opacity=".75"') +
    text(285,16,"Evidence",11,500,"start",'fill-opacity=".75"') +
    text(14,34,"Leave the weights unchanged",11,650) +
    path("M6 150H414",1.2,dashed) + text(14,168,"Train the model",11,650) +
    rows.map(row).join("");
}

function domainLanes() {
  const text = (x:number,y:number,s:string,size:number,weight=600,anchor="start",extra="") =>
    `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="currentColor" stroke="none" ${extra}>${s}</text>`;
  const columns = [6, 111, 216, 321], width = 93, height = 56, last = columns[3] + width / 2;
  const lanes: [string, string[][]][] = [
    ["Astronomy", [["Preprints,", "Wikipedia,", "textbooks"], ["Synthetic", "questions"],
      ["A grading model;", "8.8M pairs kept"], ["Multiple-choice", "questions"]]],
    ["Chip design", [["Internal code", "and documents;", "GitHub Verilog"], ["Training text;", "teacher-written", "Verilog"],
      ["A testbench, for", "the RL subset"], ["Expert questions,", "simulated code"]]],
    ["Guidance, navigation and control", [["Solvers and", "rule-based", "pilots"], ["Demonstrations"],
      ["The program that", "generated them"], ["Closed-loop", "simulation"]]],
  ];
  const lane = ([name, cells]: [string, string[][]], index: number) => {
    const y = 48 + index * 86, final = index === lanes.length - 1;
    return text(10,y-8,name,11,650) + cells.map((lines, column) => {
      const x = columns[column], top = y + height / 2 + 4 - (lines.length - 1) * 7;
      // The third column is what vouched for the data, so it carries the fill.
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="8" fill="${column === 2 ? "#d7edcf" : white}" stroke-opacity=".4"/>` +
        lines.map((line, row) => text(x + width / 2, top + row * 14, line, 10, 550, "middle")).join("") +
        (column < 3 ? path(`M${x + width + 2.5} ${y + height / 2}h7m-4 -4 4 4 -4 4`,1.4) : "");
    }).join("") + path(`M${last} ${y + height}V${final ? 304 : y + 86}`,1.2,final ? "" : dashed) +
      (final ? path(`M${last - 4} 299l4 5 4 -5`,1.4) : "");
  };
  return ["Raw material", "Made into", "Vouched for by", "Checked by"].map((heading, column) =>
      text(columns[column] + 4,14,heading,10.5,500,"start",'fill-opacity=".75"')).join("") +
    lanes.map(lane).join("") +
    `<rect x="6" y="304" width="408" height="46" rx="8" fill="#d7edcf" stroke-width="1.3"/>` +
    text(210,323,"The check I recommend: the tuned model against",11,650,"middle") +
    text(210,339,"its own untuned base, under the same conditions",11,650,"middle");
}

export const drawings = ["map", "compact", "workflow", "chat", "bridge", "codex", "codex-routes", "factory", "factory-flow", "tuning", "tuning-signals", "autonomy", "domains", "trials"] as const;
export type Drawing = typeof drawings[number];

export function illustration(name: Drawing) {
  if (name === "autonomy") return schedulingSearch();
  if (name === "trials") return researchAndEvaluation();
  const color = {map:"#204ce0",compact:"#204ce0",codex:"#204ce0","codex-routes":"#204ce0",workflow:"#693cc1",chat:"#007b70",bridge:"#ae551e",factory:"#006589","factory-flow":"#075678",tuning:"#2f6d23","tuning-signals":"#2a6320",domains:"#2a6320"}[name];
  const hero = name === "map" || name === "compact";
  const art = name === "factory-flow" ? factoryFlow() : name === "codex-routes" ? codexRoutes() : name === "tuning-signals" ? tuningSignals() :
    name === "domains" ? domainLanes() :
    hero ? mapPlate(name === "compact") :
    group("translate(210 10)",group("translate(0 -6) scale(.75 .46)",guideLines(),'opacity=".38"') +
      (name === "workflow" ? orchestration() : name === "chat" ? chat() :
        name === "bridge" ? bridge() : name === "factory" ? factory() : name === "tuning" ? tuning() :
          group("translate(0 -4) scale(.42)",stack())));
  const size = name === "compact" ? "635 474" : hero ? "695 474" : name === "factory-flow" ? "420 355" :
    name === "codex-routes" ? "420 326" : name === "tuning-signals" ? "420 428" : name === "domains" ? "420 358" : "420 210";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size}" color="${color}" stroke="currentColor" fill="none" stroke-linejoin="round">
    <defs>
      <pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 3L3 0" stroke-width=".85"/>
      </pattern>
      <linearGradient id="shade" x2="1" y2="1">
        <stop stop-color="white"/><stop offset="1" stop-color="${color}" stop-opacity=".16"/>
      </linearGradient>
    </defs>${art}</svg>`;
}

function schedulingSearch() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 576" width="640" height="576" role="img" aria-labelledby="name description">
  <title id="name">From candidate rules to a working scheduler</title>
  <desc id="description">AlphaEvolve proposes changes to a scoring rule and receives feedback from simulations of past workloads. Google’s team checks the selected rule on unseen workloads, rolls it out, then measures the computing capacity recovered.</desc>
  <defs>
    <pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse">
      <path d="M0 5 5 0" stroke="currentColor" stroke-opacity=".5"/>
    </pattern>
    <g id="sheet" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
      <path d="M-75 0 0 34 75 0v9L0 43-75 9Z" fill="#161625"/>
      <path d="M0 34 75 0v9L0 43Z" fill="url(#hatch)"/>
      <path d="M-75 0 0-34 75 0 0 34Z" fill="#211f33"/>
    </g>
    <g id="rack" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
      <path d="M-48-2 0-24 48-2 0 20Z" fill="#262738"/>
      <path d="M-48-2 0 20v12L-48 10Z" fill="#12131e"/>
      <path d="M0 20 48-2V10L0 32Z" fill="url(#hatch)"/>
      <path d="M-40 8-23 16m6 3 3 1.5m4 2 3 1.5" stroke-width="3"/>
    </g>
    <path id="tip" d="M-10-7 0 0-10 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
  </defs>
  <rect width="640" height="576" rx="14" fill="#11111e"/>
  <g font-family="IBM Plex Mono, Menlo, monospace" font-size="21" letter-spacing="1">
    <text x="30" y="44" fill="#c3adff">01 / SEARCH</text>
    <text x="610" y="44" text-anchor="end" fill="#e3e1f1">AlphaEvolve</text>
    <text x="30" y="359" fill="#8de2ce">02 / CHECKS</text>
    <text x="610" y="359" text-anchor="end" fill="#e3e1f1">Google’s team</text>
  </g>
  <g stroke="#37364c"><path d="M30 60H610M30 375H610"/></g>
  <g color="#c3adff">
    <g transform="translate(142 133)">
      <use href="#sheet" y="12"/>
      <use href="#sheet" y="-6"/>
      <g transform="matrix(1 .45 -1 .45 0 -32)" stroke="currentColor" stroke-width="3">
        <path d="M8 9H39M16 19H50M16 29H39M8 39H47" />
        <path d="M10 49h19" stroke="#f9f8ff"/>
      </g>
    </g>
    <g transform="translate(493 132)">
      <use href="#sheet" y="10"/>
      <g transform="matrix(1 .45 -1 .45 0 -24)" fill="none" stroke="currentColor">
        <path d="M9 15H60M9 30H60M9 45H60M9 60H60" opacity=".5"/>
        <path d="M9 15H27M33 15H44M9 30H19M24 30H56M9 45H32M38 45H51M9 60H23" stroke-width="8"/>
      </g>
    </g>
    <g fill="none" stroke="currentColor" stroke-width="2.5">
      <path d="M240 120H396"/>
      <path d="M396 160H240" stroke-dasharray="6 5"/>
    </g>
    <use href="#tip" transform="translate(396 120)"/>
    <use href="#tip" transform="translate(240 160) rotate(180)"/>
    <text font-family="Geist, Arial, sans-serif" x="318" y="189" font-size="22" text-anchor="middle" fill="#c3adff">Feedback</text>
  </g>
  <g font-family="Geist, Arial, sans-serif" font-size="24" text-anchor="middle" fill="#faf9ff">
    <text x="142" y="224">Propose a rule</text>
    <text x="493" y="224">Simulate past jobs</text>
  </g>
  <g color="#8de2ce">
    <path d="M493 242V268Q493 282 479 282H154Q140 282 140 296V315" stroke="currentColor" stroke-width="2.5" fill="none"/>
    <use href="#tip" transform="translate(140 315) rotate(90)"/>
    <rect x="232" y="263" width="176" height="38" fill="#11111e"/>
    <text x="320" y="290" font-size="23" fill="#8de2ce" text-anchor="middle" font-family="Geist, Arial, sans-serif">Selected rule</text>
    <g transform="translate(113 438)">
      <use href="#sheet" transform="scale(.85) translate(0 15)"/>
      <use href="#sheet" transform="scale(.85)"/>
      <path d="M-24 0-7 10 25-8" stroke="currentColor" stroke-width="5" fill="none"/>
    </g>
    <g transform="translate(320 440)">
      <use href="#rack" y="12"/><use href="#rack" y="-6"/><use href="#rack" y="-24"/>
    </g>
    <g transform="translate(527 445)">
      <use href="#sheet" transform="scale(.85)"/>
      <path d="M-33 0-22 5-9 0 2 5 18-2 24 1 38-5M-23 11-11 16 8 8 15 11 44-2" stroke="currentColor" stroke-width="3" fill="none" stroke-linejoin="round"/>
      <circle cx="33" cy="-19" r="19" fill="#171a29" stroke="currentColor" stroke-width="2.5"/>
      <path d="M46-6 61 9M22-19H44M33-30V-8" stroke="currentColor" stroke-width="3"/>
    </g>
    <path d="M191 443H256M384 443H449" stroke="currentColor" stroke-width="2.5" fill="none"/>
    <use href="#tip" transform="translate(256 443)"/><use href="#tip" transform="translate(449 443)"/>
  </g>
  <g font-family="Geist, Arial, sans-serif" font-size="23" text-anchor="middle" fill="#faf9ff">
    <text x="113" y="514">Compare on<tspan x="113" dy="28">unseen jobs</tspan></text>
    <text x="320" y="514">Roll out<tspan x="320" dy="28">across the fleet</tspan></text>
    <text x="527" y="514">Measure capacity<tspan x="527" dy="28">recovered</tspan></text>
  </g>
</svg>`;
}

function researchAndEvaluation() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="778" viewBox="0 0 640 778" role="img" aria-labelledby="title description">
  <title id="title">Which results can the research agent see?</title>
  <desc id="description">The research agent proposes one change. A candidate assistant calls a tool and can use its reply to call again. A development grader sends the trace, score and cost back to the researcher. After selection, a separate evaluator compares the frozen original and candidate on fresh projects. Only the owner receives the final comparison.</desc>
  <defs>
    <marker id="violet" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1 6 4 1 7" fill="none" stroke="#c2a9ff" stroke-width="1.4"/></marker>
    <marker id="mint" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M1 1 6 4 1 7" fill="none" stroke="#8de2ce" stroke-width="1.4"/></marker>
    <pattern id="stripe" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" stroke="#ada4cf" opacity=".5"/></pattern>
  </defs>
  <rect width="640" height="778" rx="14" fill="#11111e"/>
  <g font-family="Menlo,monospace" font-size="21" letter-spacing="1">
    <text x="30" y="44" fill="#c2a9ff">01 / DEVELOPMENT</text>
    <text x="30" y="548" fill="#8de2ce">02 / INDEPENDENT CHECK</text>
  </g>
  <g stroke-width="2.2" fill="none" stroke-linejoin="round">
    <rect x="32" y="68" width="490" height="76" rx="10" stroke="#c2a9ff" fill="#242039"/>
    <path d="M277 144 V180" stroke="#c2a9ff" marker-end="url(#violet)"/>
    <rect x="32" y="184" width="490" height="143" rx="10" stroke="#8373a6" stroke-dasharray="6 5"/>
    <path d="M197 259h164" stroke="#8de2ce" marker-end="url(#mint)"/>
    <path d="M361 288H197" stroke="#8de2ce" marker-end="url(#mint)"/>
    <path d="M277 328 V363" stroke="#c2a9ff" marker-end="url(#violet)"/>
    <rect x="32" y="367" width="490" height="76" rx="10" stroke="#c2a9ff" fill="#242039"/>
    <path d="M523 405h49V106h-46" stroke="#c2a9ff" marker-end="url(#violet)"/>
    <path d="M277 443v28h-83" stroke="#8de2ce"/>
    <path d="M194 471H16v140h15" stroke="#8de2ce" marker-end="url(#mint)"/>
    <rect x="35" y="575" width="570" height="82" rx="10" stroke="#8de2ce" fill="#172931"/>
    <path d="M320 657v38" stroke="#8de2ce" marker-end="url(#mint)"/>
  </g>
  <path fill="url(#stripe)" d="M31 503h576v8H31z"/>
  <g font-family="Arial, sans-serif" fill="#f5f3ff" font-size="24" text-anchor="middle">
    <text x="277" y="100" font-weight="bold">Research agent</text>
    <text x="277" y="128" font-size="22">Choose one change</text>
    <text x="277" y="220" font-size="22" fill="#d1c8e6">One development task</text>
    <text x="114" y="281" font-weight="bold">Assistant</text>
    <text x="431" y="281" font-weight="bold">Tool</text>
    <g fill="#8de2ce" font-size="20">
      <text x="278" y="251">call</text><text x="278" y="312">reply</text>
    </g>
    <text x="277" y="398" font-weight="bold">Grade the answer</text>
    <text x="277" y="427" font-size="22">Record trace, score and cost</text>
    <text transform="translate(606 256) rotate(-90)" fill="#c2a9ff" font-size="21">Feedback for the next trial</text>
    <text x="293" y="492" fill="#8de2ce" font-size="21">If selected, freeze both versions</text>
    <text x="320" y="608" font-weight="bold">Separate evaluator</text>
    <text x="320" y="638" font-size="22">Original and candidate on fresh projects</text>
    <text x="320" y="727" font-weight="bold">Owner decides</text>
    <text x="320" y="755" font-size="22" fill="#8de2ce">Adopt · Reject · Inconclusive</text>
  </g>
</svg>`;
}

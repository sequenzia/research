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
export const drawings = ["map", "compact", "workflow", "chat", "bridge", "codex"] as const;
export type Drawing = typeof drawings[number];

export function illustration(name: Drawing) {
  const color = {map:"#204ce0",compact:"#204ce0",codex:"#204ce0",workflow:"#693cc1",chat:"#007b70",bridge:"#ae551e"}[name];
  const hero = name === "map" || name === "compact";
  const art = hero ? mapPlate(name === "compact") :
    group("translate(210 10)",group("translate(0 -6) scale(.75 .46)",guideLines(),'opacity=".38"') +
      (name === "workflow" ? orchestration() : name === "chat" ? chat() :
        name === "bridge" ? bridge() : group("translate(0 -4) scale(.42)",stack())));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${name === "compact" ? "635 474" : hero ? "695 474" : "420 210"}" color="${color}" stroke="currentColor" fill="none" stroke-linejoin="round">
    <defs>
      <pattern id="hatch" width="3" height="3" patternUnits="userSpaceOnUse">
        <path d="M0 3L3 0" stroke-width=".85"/>
      </pattern>
      <linearGradient id="shade" x2="1" y2="1">
        <stop stop-color="white"/><stop offset="1" stop-color="${color}" stop-opacity=".16"/>
      </linearGradient>
    </defs>${art}</svg>`;
}

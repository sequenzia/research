// Positions are in view space, in units of half the height of the artwork.
// Each layout sets the center, side length, local rotations and light of a
// block. Limit the viewing angle so the defining gaps survive pointer motion.
const frame = {
  instances: 171,
  code: `
vec2 perimeter(int id) {
  float x = float(id%10)*.2-1.;
  int side=id/10;
  if(side==0) return vec2(x,1.);
  if(side==1) return vec2(1.,-x);
  if(side==2) return vec2(-x,-1.);
  return vec2(-1.,x);
}

// Give corners their own instances, so each belongs to exactly one beam.
void cage(int id, int cells, float span, vec3 anchor, vec3 rotation) {
  angles=rotation;
  vec3 point;
  if(id<8) {
    point=vec3(id%2,(id/2)%2,id/4)*2.-1.;
    size=span*.31;
    flare=.64;
  } else {
    int beam=(id-8)/cells;
    float along=float((id-8)%cells+1)*2./float(cells+1)-1.;
    point=vec3(along, float(beam%2)*2.-1., float((beam/2)%2)*2.-1.);
    if(beam>=8) point=point.yzx;
    else if(beam>=4) point=point.zxy;
    size=1.81*span/float(cells+1);
    flare=pow(.5+.5*cos(4.*along-phase*1.9+float(beam)),9.);
  }
  center=anchor+spin(point*span,angles);
}
void place(int id) {
  float t=phase*.35;
  vec3 view=vec3(.365+.05*sin(t)+.07*pointer.x,-.416+.045*cos(t)+.06*pointer.y,0.);
  if(variant==1) {
    // Three floating assembly floors, with a light passing through each.
    if(id>=123) return;
    float floorID=float(id/41)-1.;
    int part=id%41;
    angles=vec3(.75+.14*sin(t+floorID)+.16*pointer.x,-.26+.05*pointer.y,0.);
    if(part==40) {
      center=vec3(0.,floorID*.534,0.);
      size=.212;
      angles.x+=t;
      flare=.82;
    } else {
      vec2 edge=perimeter(part)*.534;
      center=spin(vec3(edge.x,0.,edge.y),angles)+vec3(0.,floorID*.534,0.);
      size=part%10==0?.137:.093;
      flare=pow(.5+.5*cos(tau*float(part)/40.-phase+floorID),16.);
    }
  } else if(variant==2 || variant==3) {
    // A hierarchy of three agents or a pair of conversation endpoints.
    int group=id/57;
    int part=id%57;
    bool pair=variant==3;
    if(pair && group==2) return;
    float side=float(group)*2.-1.;
    vec3 root=pair ? vec3(side*.489,-side*.217,0.) :
      (group==2 ? vec3(0.,.455,0.) : vec3(side*.49,-.356,0.));
    root.y+=.034*sin(t*2.+float(group)*2.4);
    if(group==1) view.x*=-1.;
    if(part==56) {
      center=root;
      size=pair?.216:.176;
      angles=view+vec3(t,-.19,0.);
      flare=.78;
    } else cage(part,4,pair?.257:.223,root,view);
  } else if(variant==4) {
    // Three open square gates connected by a travelling chain.
    if(id>=135) return;
    if(id>=120){
      float x=(float(id-120)+fract(t)-7.5)*.13;
      center=vec3(x,x*.28,0.);
      angles=view;
      size=.061;
      flare=.85;
    } else {
      float gate=float(id/40)-1.;
      vec2 edge=perimeter(id%40)*.495;
      angles=vec3(.40+.07*sin(t+gate)+.08*pointer.x,-.34,.0);
      center=spin(vec3(0.,edge.y,edge.x),angles)+vec3(.614*gate,.171*gate,0.);
      size=id%10==0?.133:.092;
      flare=.46+.37*cos(phase*2.-gate);
    }
  } else {
    // The Codex core floats inside a completely empty chassis.
    if(variant==5) view.z=.32+.08*sin(t);
    if(id<116) cage(id,9,variant==5?.472:.498,vec3(0.),view);
    else if(id<124) {
      angles=view+vec3(t*.74+.33,-.11,.12*sin(t));
      vec3 bit=vec3(id%2,(id/2)%2,(id-116)/4)*2.-1.;
      center=spin(bit*(.076+.009*cos(phase)),angles);
      size=.122;
      flare=.55+.23*sin(t*3.+float(id));
    }
  }
}`,
};

// Three thin planes, with a projection angle shallow enough that the layers
// stay separate. Only the small signal cubes travel between planes.
const layers = {
  instances: 3*121+12,
  code: `
void place(int id){
  float t=.36*phase;
  float deck=float(id/121)-1.;
  vec2 tile=vec2(id%11,(id/11)%11)-5.;
  float radius=max(abs(tile.x),abs(tile.y));
  float pitch=variant==1?.126:.134;
  float lift=.576+.018*sin(2.*t);
  float yaw=.68+.09*sin(t)+.13*pointer.x;
  angles=vec3(yaw,-.21+.019*pointer.y,0.);
  if(id>=363){
    if(variant==2 || variant==3 || variant==4) return;
    int link=id-363;
    float row=float(link/3);
    float z=mod(row,2.)==0. ? 1. : -1.;
    float x=row<2. ? -1. : 1.;
    float f=fract((float(link%3)+.5)/3.+t*.4);
    float y=lift*(f-(x<0.?1.:0.));
    center=spin(vec3(x*3.*pitch,y,z*3.*pitch),angles);
    size=.034+.012*sin(tau*f);
    flare=.94;
    return;
  }
  float reach=4.;
  if(variant==1) reach=4.-deck;
  if(variant==5) {
    angles.x+=deck*.33;
    if(radius<2.) return;
  }
  if(radius>reach) return;
  vec3 anchor=vec3(0.,deck*lift,0.);
  if(variant==2){
    // Upright parallel panes.
    angles=vec3(.266+.045*pointer.x,-.31+.08*pointer.y,-.09);
    anchor=vec3(deck*.631,deck*.11,0.);
    center=anchor+spin(vec3(0.,tile.y,tile.x)*pitch,angles);
  } else {
    if(variant==3){
      if(deck==0.)return;
      anchor=vec3(.18*deck,deck*.368,0.);
      angles.y=-.265+.04*pointer.y;
    }
    if(variant==4){
      if(abs(tile.x)>2. || abs(tile.y)>3.)return;
      angles=vec3(.37+.07*pointer.x,-.42+.05*pointer.y,0.);
      anchor=vec3(deck*.60,deck*.35,0.);
    }
    center=anchor+spin(vec3(tile.x,0.,tile.y)*pitch,angles);
  }
  float pulse=pow(.5+.5*cos(phase*1.4-.72*tile.x-.48*tile.y+deck),6.);
  hue=.5+.298*deck+.022*tile.y+.012*tile.x;
  size=.88*pitch;
  flare=.44*pulse;
  if(radius<1.5 || (radius==reach && abs(tile.x)==abs(tile.y))){
    size=.95*pitch;
    flare=.68+.3*pulse;
  }
}`,
};

const helix = {
  instances: 144,
  code: `
void place(int id) {
  int band=id/36;
  bool rung=band>1 && variant!=3 && variant!=4;
  float u=(float(id%36)+.5)/36.;
  if(rung) u=(float((id-72)/9)*5.+.5)/36.;
  float x=u*2.-1.;
  float t=.54*phase;
  float theta=7.45*u+t+.58;
  float rad=.386;
  float roll=-.44;
  float lengthX=.94;
  if(variant==1){theta=9.42*u+t; rad=.32; roll=-.21;}
  if(variant==2){theta=6.28*u+t;rad=.44*(1.-.46*abs(x));roll=.34;}
  if(variant==3){theta=5.32*u+t;rad=.404;roll=-.23;}
  if(variant==4){theta=8.55*u+t;rad=.25;roll=.06;}
  if(variant==5){theta=8.28*u+t;rad=.324;roll=.66;lengthX=.85;}
  float strand=band%2==0 ? 1.:-1.;
  bool inner=band>1;
  float r=rad*strand;
  if(inner) r*=.54;
  if(rung) r=rad*float((id-72)%9-4)*.19;
  theta+=.47*pointer.y;
  vec3 p=vec3(lengthX*x,r*cos(theta),r*sin(theta));
  if(variant==4) p.y+=.448*(1.-2.*x*x)-.021;
  angles=vec3(.55+.22*sin(theta),-.48+.12*cos(t),roll);
  center=spin(p,vec3(.17+.2*pointer.x,.06,roll+.075*pointer.x));
  float depth=smoothstep(-.42,.42,p.z);
  float wave=pow(.5+.5*cos(14.*u-2.*phase*strand),10.);
  size=(rung?.034:(inner?.059:.095))*(.87+.23*depth+.08*wave);
  flare=.12+.72*wave;
  hue=.5+.265*(r/rad)+.18*x;
  power=.62+.49*depth;
}`,
};

const orbit = {
  instances: 104,
  code: `
void place(int id) {
  float t=.29*phase;
  int band=id/48;
  float radius=band==0?.814:.525;
  int count=band==0?48:32;
  if(variant==3) {
    // Separate two smaller rings for the conversation.
    radius=.404;
    count=26;
  }
  if(id>=96){
    int core=id-96;
    if(variant==3 && core<2){
      center=vec3(core==0?-.485:.485,core==0?.184:-.184,0.);
      size=.184;
    } else if(variant!=3){
      angles=vec3(.62+t,-.42,.09*sin(t));
      vec3 bit=vec3(core%2,(core/2)%2,core/4)*2.-1.;
      center=spin(bit*(.084+.009*cos(phase)),angles);
      size=.132;
    }
    flare=.81;
    return;
  }
  int i=id%48;
  if(i>=count) return;
  float signR=band==0?1.:-1.;
  float a=tau*float(i)/float(count)+signR*t*.63;
  vec2 unit=vec2(cos(a),sin(a));
  vec3 incline=vec3(.16*pointer.x,.28*signR+.12*pointer.y,.27);
  if(variant==1) {
    // Rounded squares, with a quarter turn between the two belts.
    unit/=pow(dot(unit*unit,unit*unit),.25);
    radius*=.86;
    incline.z=.42+signR*.05*sin(t);
  }
  if(variant==2) {
    radius=band==0?.825:.721;
    incline=vec3(.81*signR+.1*pointer.x,.6+.16*pointer.y,.0);
  }
  if(variant==4){
    incline=vec3(.05,.91*signR+.15*pointer.y,-.54*signR);
    radius=.887;
  }
  if(variant==5){incline.x=.43;incline.y=signR*.46;}
  center=spin(vec3(radius*unit,0.),incline);
  if(variant==3) center+=vec3(-signR*.485,signR*.184,0.);
  float beat=pow(.5+.5*cos(3.*a-signR*phase*1.6),8.);
  angles=vec3(.59+.31*sin(a),-.5+.15*cos(a+t),-a);
  size=(variant==3?.079:.093)*(.84+.22*beat+.13*center.z);
  if(i%8==0) size*=1.27;
  hue=.49+.39*unit.y+.10*signR;
  power=.86+.24*center.z;
  flare=.08+.86*beat;
}`,
};

// Draw the subject of each study as a pixel icon, one cube per occupied cell.
// A plus marks a lit cell. Dots are negative space, including at small sizes.
const icons = [
  [
    ".###############.",
    "#...............#",
    "#.+.+.+.........#",
    "#...............#",
    "#################",
    "#...............#",
    "#..++...........#",
    "#...++..........#",
    "#....++.........#",
    "#...++..........#",
    "#..++...+++++...#",
    "#...............#",
    ".###############.",
  ],
  [
    ".............+...",
    "..............++.",
    "............+....",
    "............####.",
    "............#..#.",
    "....##....###..#.",
    "..##.#..##.##..#.",
    "##...###...##..#.",
    "#..............#.",
    "#.++.++.++.++..#.",
    "#.++.++.++.++..#.",
    "#..............#.",
    "################.",
  ],
  [
    ".......+.......",
    ".......+...+...",
    "..........+....",
    "..##.........++",
    "..####.........",
    "..######.......",
    "..########.....",
    "..##########...",
    "..#######......",
    "..###..###.....",
    "..##....###....",
    "..#......##....",
  ],
  [
    ".##########......",
    "#..........#.....",
    "#..+..+..+.#.....",
    "#..........#####.",
    "#..........#....#",
    ".###..#####.....#",
    "...#.#..........#",
    "...##...+..+..+.#",
    ".....#..........#",
    "......#####..###.",
    "...........#.#...",
    "............##...",
  ],
  [
    "...........##....",
    "............##...",
    "..#############..",
    "..##############.",
    "............###..",
    "...........###...",
    ".................",
    "...###...........",
    "..###............",
    ".##############..",
    "..#############..",
    "...##............",
    "....##...........",
  ],
  [
    ".........++......",
    "....##...++...##.",
    "...##....++..##..",
    "..##....++..##...",
    ".##.....++...##..",
    "..##....++....##.",
    "...##..++....##..",
    "....##.++...##...",
    ".......++........",
  ],
];
const width = 17, height = 13;
const rows = icons.flatMap(icon => Array.from({length:height},(_,y) => {
  const row = icon[y-Math.floor((height-icon.length)/2)] ?? "";
  return row.padStart(Math.floor((width+row.length)/2),".").padEnd(width,".");
}));
function masks(character){
  return rows.map(row=>[...row].reduce((mask,pixel,x)=>pixel===character ? mask|(1<<x) : mask,0)).join(",");
}
const glyphs = {
  instances: width*height,
  code: `
const int blocks[] = int[](${masks("#")});
const int lights[] = int[](${masks("+")});
void place(int id){
  int col=id%17;
  int row=id/17 + variant*13;
  bool lamp=(lights[row] & (1<<col))!=0;
  if(!lamp && (blocks[row] & (1<<col))==0) return;
  vec3 cell=vec3(float(col-8),float(6-id/17),0.);
  float wave=.5+.5*sin(phase*1.45-.57*cell.x-.45*cell.y);
  angles=vec3(.36+.085*sin(.36*phase)+pointer.x*.16,-.235+.12*pointer.y,-.11);
  cell.z=lamp?.68:.19*wave;
  float pitch=variant<=1?.107:.119;
  center=spin(cell*pitch,angles);
  size=pitch*(lamp?.86:.905);
  flare=lamp?.89:.63*pow(wave,6.);
  hue=lamp?.88:.45+.054*cell.y+.018*cell.x;
}`,
};

export const layouts = { frame, layers, helix, orbit, glyphs };

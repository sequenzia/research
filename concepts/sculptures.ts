import { layouts } from "./cube-layouts.mjs";
import type { Study } from "@/lib/catalog";

// All treatments use the same camera controls and palette index.
export const palettes = ["spectrum", "lagoon", "ember", "pearl"] as const;
// Keep the original shader numbers. Studio sheets contain just the loop
// and the active article sculptures, in this order (see studio.css).
export const variants: Partial<Record<Study["art"], number>> = { factory: 1, codex: 5 };
export const loop = 0;
export type Palette = typeof palettes[number];
export type Form = "particles" | "filaments" | "cubes" | "liquid";
export type Structure = "original" | keyof typeof layouts;

export const pigments = `
uniform int scheme;
vec3 gradient(float k) {
  vec3 a = vec3(.09,.85,1.), b = vec3(.33,.14,1.), c = vec3(1.,.2,.87);
  if (scheme == 1) {
    a=vec3(.025,.3,1.); b=vec3(.02,.92,.84); c=vec3(.7,1.,.34);
  } else if (scheme == 2) {
    a=vec3(.95,.035,.29); b=vec3(1.,.29,.055); c=vec3(1.,.86,.38);
  } else if (scheme == 3) {
    a=vec3(.0,.36,1.); b=vec3(.31,.08,.89); c=vec3(1.,.28,.72);
  }
  return mix(mix(a,b,smoothstep(.02,.55,k)),c,smoothstep(.5,.99,k));
}
`;

// The point grid wraps around a twisting tube. Closer points are larger.
// A small fraction scatter off its surface to leave a halo of loose particles.
const vertex = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float phase;
uniform int variant;
${pigments}
out vec4 color;
const float turn = 6.2831853;
float hash(float n) { return fract(sin(mod(n, 5219.0)*31.337)*17453.15); }
mat2 rot(float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)); }

void main() {
  float i = float(gl_VertexID);
  float u = turn * mod(i, 840.0)/840.0;
  float v = turn * floor(i/840.0)/196.0;
  float t = phase * .19;
  float r = hash(i);
  float spray = pow(hash(i * .43 + 10.4), 10.0);
  float twist = 3.0 * u + t;
  v += .6*sin(twist) + t * .45 + 2.0*u;
  float wave = sin(3.0*v + 2.0*u + t);
  float radius = .33 + .072*wave + .05*cos(5.0*v - twist);
  radius += (r-.5)*(.012 + 1.25*spray);
  float ring = .69 + .105*cos(twist) + radius*cos(v);
  vec3 p = vec3(ring*cos(u), ring*sin(u), radius*sin(v) + .19*sin(twist));
  // Each article uses the point surface from its library cover.
  if(variant == 1) p = vec3(1.8*cos(u)*cos(v),.59*sin(u)+.22*cos(5.*v),.76*sin(v));
  if(variant == 2) p = vec3(1.08*cos(u)+.46*cos(v),.76*sin(2.*u)+.28*sin(v),sin(u));
  if(variant == 3) p = vec3(cos(u)*cos(v)+.6*sign(sin(u)),sin(u)*cos(v),.84*sin(v));
  if(variant == 4) p = vec3(1.6*sin(u), .46*cos(u*3.+v)+.32*cos(2.*u), .6*cos(u));
  if(variant == 5) {
    float a = u*2. + t*.4;
    float tube = .9 + .36*cos(3.*u) + .21*cos(v);
    p = vec3(tube*cos(a),tube*sin(a),.6*sin(3.*u)+.23*sin(v));
  }
  if (variant > 0) {
    p += (r-.5)*spray*vec3(cos(7.*v),sin(4.*u),sin(v));
    p.z += .07*sin(4.*u+t);
  }
  p.xz *= rot(.22 + .15*sin(t) + pointer.x*.32);
  p.yz *= rot(-.55 + .16*cos(t) + pointer.y*.35);
  p.xy *= rot(.45 - .1*sin(t*.6));
  if (variant > 0) p *= .86;
  vec2 xy = p.xy / (1.0 - .15*p.z);
  float k = smoothstep(-1.,1.,xy.x*.7 + xy.y + .3*sin(u-t));
  vec3 tint = mix(vec3(.11,.73,1.), vec3(.33,.17,1.), smoothstep(.05,.5,k));
  tint = mix(tint,vec3(.93,.31,1.),smoothstep(.5,1.,k));
  if (variant == 1) tint = mix(vec3(1.,.22,.1),vec3(1.,.68,.23),k);
  if (variant == 2) tint = mix(vec3(.38,.12,1.),vec3(.93,.4,1.),k);
  if (variant == 3) tint = mix(vec3(.1,.45,1.),vec3(.07,1.,.85),k);
  if (variant == 4) tint = mix(vec3(.25,.26,1.),vec3(1.,.21,.55),k);
  if (scheme != 0) tint=gradient(k);
  float filament = pow(.5+.5*sin(v*12.+3.*u+t),6.);
  float pulse = pow(.5+.5*cos(4.*u+v-phase),14.);
  float glint = step(.984,r);
  float front = smoothstep(-.7,.52,p.z);
  float light = .13 + .39*front + .43*filament + .54*pulse;
  vec3 shine=scheme==3 ? vec3(.01,.0,.24) : vec3(.88,.92,1.);
  color = vec4(mix(tint,shine,.32*filament+.45*glint+.28*pulse),
    (.44+.63*r)*light*(.92-.54*spray));
  gl_PointSize = max(1.,(1.18+front*.92+glint*1.6+spray)*resolution.y/540.);
  if (variant == 2 || variant == 3 || variant == 5) xy *= .92;
  gl_Position = vec4(xy*vec2(resolution.y/resolution.x,1.)*.776 - vec2(0,.025),0.,1.);
}`;
const fragment = `#version 300 es
precision highp float;
in vec4 color;
out vec4 pixel;
void main() {
  float d = length(gl_PointCoord-.5);
  pixel = vec4(color.rgb, color.a * (1.-smoothstep(.1,.5,d)));
}`;

const space = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 pointer;
uniform float phase;
uniform int variant;
const float tau = 6.283185307;
mat2 rotate(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float hash(float x){return fract(sin(81.7*x+42.8)*35483.047);}
vec3 turn(vec3 p) {
  p.xz *= rotate(.24*sin(.23*phase) + .42*pointer.x);
  p.yz *= rotate(.22*cos(.18*phase) + .37*pointer.y);
  return p;
}
vec4 project(vec3 p) {
  float zoom = min(1.,resolution.x/resolution.y * .75);
  return vec4(p.xy * vec2(resolution.y/resolution.x,1.) * zoom, -p.z*.32, 1.);
}
${pigments}
`;
const paint = `#version 300 es
precision highp float;
precision highp int;
${pigments}
out vec4 pixel;
`;

// One thin strip per fibre. Nearby strands follow a common path, but rotate
// around the path at slightly different speeds and carry moving pulses of light.
const filaments = {
  vertex: space + `
out vec4 ink;
out float edge;
vec3 strand(float u, float v, float seed){
  float t = .18*phase;
  float m = sin(v+3.*u+t);
  float n = cos(v+3.*u+t);
  float r = .68+.22*cos(3.*u+t*.6)+.22*m;
  vec3 p=vec3(r*cos(2.*u),r*sin(2.*u),.47*sin(3.*u+t*.6)+.21*n);
  if(variant==1) {
    // An expanding set of parallel coils.
    float a=2.*u+v*.3;
    float d=.57+.21*sin(3.*v+t)+.06*m;
    p=vec3(d*cos(a), .66*sin(v)+.18*sin(a+t),d*sin(a));
    p.xy *= rotate(.76);
  } else if(variant==2) {
    p=vec3(.91*cos(u)+.21*m, .52*sin(2.*u)+.27*n, .43*sin(u)+.22*m);
  } else if(variant==3) {
    float side=seed>.5?1.:-1.;
    p=vec3(.4*side+(.52+.16*n)*cos(u),(.58+.18*n)*sin(u),.22*m);
    p.yz*=rotate(.7*side+.25*sin(t));
    p.xy*=rotate(-.28);
  } else if(variant==4) {
    p=vec3(.71*cos(u)+.31*cos(v), .53*sin(u+v)+.16*n,.51*sin(v)+.16*m);
    p.xy*=rotate(.35);
  } else if(variant==5){
    float a=u+t*.45;
    r=.61+.18*sin(5.*u)+.18*m;
    p=vec3(r*cos(a),r*sin(a),.43*cos(5.*u)+.22*n);
  }
  p.xy*=rotate(.2+.13*sin(t));
  return turn(p)*vec3(.98,.79,.86);
}
void main(){
  float strandID=float(gl_InstanceID);
  float seed=hash(strandID);
  float v=tau*strandID/136.;
  float u=tau*float(gl_VertexID/2)/416.;
  vec3 p=strand(u,v,seed);
  vec2 tangent=strand(u+.002,v,seed).xy-p.xy;
  edge=float(gl_VertexID%2)*2.-1.;
  float width=(.73+.56*seed)*max(1.,resolution.y/510.);
  gl_Position=project(p);
  gl_Position.xy += normalize(vec2(-tangent.y,tangent.x))*edge*width*2./resolution;
  float k=clamp(.51+.44*p.y+.23*p.x+.16*sin(v),0.,1.);
  float pulse=pow(.5+.5*cos(5.*u+.65*v-phase*1.2),15.);
  float glow=.32+.68*smoothstep(-.69,.58,p.z);
  float alpha=(.12+.33*seed+.45*pulse)*glow;
  vec3 dye=gradient(k);
  if(scheme==3) dye*=.89;
  ink=vec4(mix(dye,vec3(1.),pulse*.62),alpha);
}`,
  fragment: paint + `
in vec4 ink;
in float edge;
void main(){pixel=vec4(ink.rgb,ink.a*(1.-smoothstep(.09,1.,abs(edge))));}`,
  vertices: 834, instances: 136, transparent: true,
};

// The same 36 vertices describe a six-sided block in every cube design.
const boxVertex = space + `
out vec2 uv;
flat out vec3 faceColor;
flat out vec3 rimColor;
flat out float detail;
void box(out vec3 offset,out vec3 normal){
  int i=gl_VertexID%6;
  int side=gl_VertexID/6;
  uv=vec2((i==1||i==2||i==4)?1.:-1.,(i==2||i==4||i==5)?1.:-1.);
  float s=side%2==0?1.:-1.;
  offset=vec3(uv,s);
  normal=vec3(0.,0.,s);
  if(side/2==1){offset=offset.zxy;normal=normal.zxy;}
  if(side/2==2){offset=offset.yzx;normal=normal.yzx;}
}
`;

const cubes = {
  vertex: boxVertex + `
vec3 view(vec3 p){
  p.xz*=rotate(.72+.12*sin(.24*phase)+.48*pointer.x);
  p.yz*=rotate(-.55+.09*cos(.19*phase)+.36*pointer.y);
  return p;
}
void main(){
  int index=gl_InstanceID;
  float seed=hash(float(index));
  vec3 cell=vec3(index%10,(index/10)%10,index/100)-4.5;
  float pulse=.5+.5*sin(phase*.8+cell.y*.9);
  vec3 center=cell*.123;
  float extent=.054;
  float radius=length(cell);
  if(variant==0||variant==5){
    center+=sign(cell)*(.039+.023*pulse);
    center.y+=sign(cell.y)*.08;
    if(variant==5) center.xz*=rotate(.16*cell.y+.04*sin(phase));
  }
  if(variant==1){
    center.y+=.082*floor((cell.y+1.)/2.);
    center.x+=sin(.6*cell.y+phase*.33)*.115;
    extent=.052;
  }
  if(variant==2){
    if(radius>5.2) extent=0.;
    center*=1.32;
    center+=normalize(cell)*(.04+.09*pulse);
  }
  if(variant==3){
    center.yz*=.94;
    center.x+=.226*sign(cell.x);
    center.y-=sign(cell.x)*.13;
    center.z+=sign(cell.x)*.14;
  }
  if(variant==4){
    center.x*=1.5;
    center.y+=.22*sin(.58*cell.x+phase*.48);
    center.yz*=.73;
    extent=.043;
  }
  if(seed>.942 && radius>4.8){
    center+=normalize(cell)*(.115+.19*pulse);
    extent*=.26+seed*.22;
  }
  if(extent==0.){gl_Position=vec4(2.);return;}
  vec3 offset,normal;
  box(offset,normal);
  vec3 p=view(center+offset*extent);
  gl_Position=project(p*vec3(.85,.72,.76));
  float lit=.42+.44*dot(normal,normalize(vec3(-.42,.83,.36)));
  float signal=pow(.5+.5*cos(.74*cell.x-.52*cell.z+.86*cell.y+phase*.92),9.);
  float k=clamp(.5+.34*p.y+.22*p.x+.22*(seed-.5),.01,.99);
  vec3 dye=gradient(k);
  vec3 metal=mix(vec3(.035,.035,.052),dye,.24+.46*lit);
  faceColor=metal*(.22+lit*.86+.29*seed);
  if(scheme==3)faceColor=mix(dye*.61,vec3(.83,.89,1.),lit*.68+seed*.22);
  float energy=clamp((5.7-radius)*.37,0.,1.);
  faceColor+=dye*(signal*.23+energy*.61);
  if(seed>.908||energy>.75)faceColor=mix(dye,vec3(1.),.20+.50*signal);
  rimColor=mix(dye,vec3(1.),.18+.56*signal)*(.62+.56*lit);
  detail=seed;
}`,
  fragment: paint + `
in vec2 uv;
flat in vec3 faceColor;
flat in vec3 rimColor;
flat in float detail;
void main(){
  float d=max(abs(uv.x),abs(uv.y));
  float edge=smoothstep(.87,.99,d);
  float line=(1.-smoothstep(.02,.09,abs(d-.68)))*step(.62,detail);
  vec3 color=mix(faceColor,rimColor,edge+.45*line);
  color+=.048*uv.y+.03*uv.x;
  pixel=vec4(color,1.);
}`,
  vertices:36, instances:1000, transparent:false,
};

// A closed parametric surface with a procedural studio reflection. Estimate the
// tangent frame before projection to keep the highlights continuous as it turns.
const liquid = {
  vertex: space + `
out vec3 normal;
out vec3 pos;
out float fold;
vec3 shell(float u,float v){
  float t=phase*.21;
  float f=3.+float(variant%3);
  float a=f*u+t;
  float w=v+2.*u+.65*sin(a);
  float sweep=.68+.13*cos(a);
  float tube=.316+.079*cos(3.*w+.44*sin(a+t));
  float r=sweep+tube*cos(v);
  vec3 p=vec3(r*cos(u),r*sin(u),tube*sin(v)+.21*sin(a));
  if(variant==1){
    float m=pow(abs(cos(u)),.63)*sign(cos(u));
    float n=pow(abs(sin(u)),.63)*sign(sin(u));
    p.xy=vec2(m,n)*(.64+.29*cos(v)+.045*cos(7.*v+t));
    p.z=.41*sin(v)+.16*sin(2.*u);
    p.xy*=rotate(.32);
  }
  if(variant==2){
    float s=.24+.05*cos(4.*v+3.*u+t);
    p=vec3(.87*cos(u)+s*cos(v),.46*sin(2.*u)+s*sin(v),.44*sin(u)+s*cos(v));
  }
  if(variant==3){
    float r=.51+.12*cos(2.*u+t)+.36*cos(v);
    p=vec3(r*cos(u),r*sin(u),.42*sin(v)+.25*sin(3.*u+t));
    p.x*=1.21;
  }
  if(variant==4){
    float a=u*2.+.4*t;
    float d=.61+.22*cos(3.*u)+.213*cos(v);
    p=vec3(d*cos(a),d*sin(a),.46*sin(3.*u)+.213*sin(v));
  }
  if(variant==5) p.xy*=rotate(.4);
  p.yz*=rotate(-.54+.087*sin(t));
  p.xy*=rotate(.53+.18*sin(t));
  return turn(p)*.775;
}
void main(){
  float u=tau*float(gl_VertexID/2)/288.;
  float v=tau*float(gl_InstanceID+gl_VertexID%2)/144.;
  pos=shell(u,v);
  vec3 a=shell(u+.001,v)-shell(u-.001,v);
  vec3 b=shell(u,v+.001)-shell(u,v-.001);
  normal=normalize(cross(a,b));
  gl_Position=project(pos);
  fold=sin(3.*v+4.*u+.19*phase);
}`,
  fragment: paint + `
in vec3 normal;
in vec3 pos;
in float fold;
float strip(float d,float width,float blur){
  return 1.-smoothstep(width,width+blur,abs(d));
}
void main(){
  vec3 n=normalize(normal);
  vec3 eye=normalize(vec3(-pos.xy*.14,1.));
  if(dot(n,eye)<0.)n=-n;
  vec3 r=reflect(-eye,n);
  float rim=pow(1.-max(0.,dot(n,eye)),2.4);
  float k=.52+.32*pos.y+.18*pos.x+.22*r.x+.11*fold;
  vec3 tint=gradient(k);
  float light=.5+.5*dot(n,normalize(vec3(-.49,.81,.35)));
  float horizon=r.y+.23*r.x+.24*sin(3.*r.z);
  float shadow=strip(horizon+.13,.105,.23);
  float sky=smoothstep(.04,.8,horizon);
  float key=strip(horizon-.49,.048,.19)*smoothstep(-.6,.85,r.z);
  float glint=strip(horizon+.43,.018,.046);
  float soft=strip(r.x+.5*r.z+.22,.035,.31)*smoothstep(-.45,.9,r.y);
  float white=.43*sky+.35*rim+.9*key+.87*glint+.73*soft;
  vec3 base=tint*(.26+.75*light+.15*fold);
  base=mix(base,vec3(.023,.018,.09),shadow*.78);
  base+=gradient(1.-k)*(.06+.27*rim+.24*sky);
  base+=vec3(.32,.40,.49)*strip(horizon+.7,.006,.08);
  base=mix(base,vec3(.99,1.,1.),min(1.,white));
  base*=.74+.26*smoothstep(.17,.91,length(pos.xy));
  pixel=vec4(base,1.);
}`,
  vertices:578, instances:144, transparent:false,
};

// Each layout uses a smaller, explicit set of blocks. Keep geometry, shading
// and projection identical between the interactive scene and static posters.
function blocks(layout: { instances: number; code: string }) {
  return {
    vertex: boxVertex + `
vec3 center=vec3(0.);
vec3 angles=vec3(.61,-.43,0.);
float size=0., power=1., flare=0., hue=-1.;
vec3 spin(vec3 p,vec3 rotation){
  p.xz*=rotate(rotation.x);
  p.yz*=rotate(rotation.y);
  p.xy*=rotate(rotation.z);
  return p;
}
${layout.code}
void main(){
  place(gl_InstanceID);
  if(size<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
  vec3 offset,normal;
  box(offset,normal);
  normal=spin(normal,angles);
  vec3 p=center+spin(offset,angles)*size*.5;
  gl_Position=project(p);
  detail=hash(float(gl_InstanceID));
  float k=hue<0. ? .5+.46*center.y+.14*center.x : hue;
  vec3 dye=gradient(k+.10*(detail-.5));
  float light=.41+.55*dot(normal,normalize(vec3(-.58,.78,.18)));
  float spec=pow(max(0.,dot(normal,normalize(vec3(-.58,.75,.32)))),14.);
  vec3 metal=dye*(.14+light*.94)+.017;
  if(scheme==3) metal=mix(.45*dye,vec3(.75,.84,1.),.70*light);
  vec3 hot=mix(dye,vec3(1.),.10+.45*light)*(.67+.52*light);
  faceColor=(mix(metal,hot,flare)+.20*spec)*power;
  rimColor=mix(dye,vec3(1.),.10+.36*light+.31*flare);
}`,
    fragment: paint + `
in vec2 uv;
flat in vec3 faceColor;
flat in vec3 rimColor;
flat in float detail;
void main(){
  float d=max(abs(uv.x),abs(uv.y));
  float px=clamp(fwidth(d),.035,.29);
  float edge=smoothstep(1.-1.12*px,1.,d);
  float inset=step(.6,detail)*(1.-smoothstep(.0,px,abs(d-.71)));
  vec3 color=mix(faceColor,rimColor,edge+.34*inset);
  pixel=vec4(color+.045*uv.y+.018*uv.x,1.);
}`,
    vertices:36, instances:layout.instances, transparent:false, primitive:"TRIANGLES",
  } as const;
}

export const shapes = {
  particles: { vertex, fragment, vertices:840*196, instances:1, transparent:true, primitive:"POINTS" },
  filaments: { ...filaments, primitive:"TRIANGLE_STRIP" },
  cubes: { ...cubes, primitive:"TRIANGLES" },
  liquid: { ...liquid, primitive:"TRIANGLE_STRIP" },
  frame: blocks(layouts.frame),
  layers: blocks(layouts.layers),
  helix: blocks(layouts.helix),
  orbit: blocks(layouts.orbit),
  glyphs: blocks(layouts.glyphs),
} as const;

export type Model = keyof typeof shapes;

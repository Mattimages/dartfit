/**
 * The picture of the visitor's hand holding their dart: WebGL 2 without a library. Metal and skin are lit by
 * the same studio as the drawn darts (../draw/dart-photo.ts). Everything is worked out on the phone itself.
 */
import {
  crossCutAt,
  cutAt,
  FLIGHT,
  FLIGHT_RGB,
  METAL_RGB,
  paintAt,
  POINT_MM,
  radiusOf,
  SHAFT_MM,
  type DartLook,
} from '../draw/barrel-look';
import type { Skin } from './mesh';
import { add, cross, dot, mul, sub, THUMB_BACK, unit, type Pose, type V3 } from './pose';

const HEAD = '#version 300 es\nprecision highp float;\nprecision highp sampler2DShadow;\n';

const SKIN_VS = `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec3 aPlace;
layout(location=4) in vec3 aPosB; layout(location=5) in vec3 aNormalB; uniform float uMix;
uniform mat4 uView, uProj, uShadow;
out vec3 vPos, vNormal, vPlace; out vec4 vShadow;
void main(){ vec3 p=mix(aPos,aPosB,uMix), n=normalize(mix(aNormal,aNormalB,uMix)); vPos=p; vNormal=n; vPlace=aPlace; vShadow=uShadow*vec4(p+n*0.5,1.); gl_Position=uProj*uView*vec4(p,1.); }`;

/** Shared by both materials: the studio, the shadow of the lamp, soft shadows between fingers and dart. */
const COMMON = `
uniform vec3 uEye, uLamp, uUp, uSide, uFront;
uniform sampler2DShadow uShadowMap;
uniform vec3 uStickA[20], uStickB[20]; uniform float uStickR[20]; uniform int uSticks;
float studio(vec3 d){
  float y=dot(d,uUp), z=dot(d,uFront), x=dot(d,uSide);
  return .16 + .12*smoothstep(-.2,.6,z) + 1.95*smoothstep(.34,.6,y+.12*x)*(1.-.55*smoothstep(.9,1.,y))
    + .12*smoothstep(.02,.2,y) + .5*smoothstep(.3,.75,-y) + .35*smoothstep(.55,.9,-x);
}
float lampAt(vec4 s){
  vec3 p=s.xyz/s.w*.5+.5; float sum=0.; float t=1./1024.;
  // Nothing outside the map casts a shadow.
  float rim=max(max(abs(p.x-.5),abs(p.y-.5)),abs(p.z-.5)); if(rim>.496) return 1.;
  for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) sum+=texture(uShadowMap,vec3(p.xy+vec2(i,j)*t*1.7,p.z-.0016));
  return sum/25.;
}
/** How much of the room a rounded stick hides from a point. */
float hides(vec3 p, vec3 n, vec3 a, vec3 b, float r){
  vec3 pa=p-a, ba=b-a; float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.); vec3 d=ba*h-pa; float l=length(d);
  return max(0., dot(n,d)/l)*(r*r)/(l*l);
}
vec3 screen(vec3 v){ v=max(v,0.); v=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14); return pow(min(v,1.),vec3(1./2.2)); }
`;

const SKIN_FS = `${HEAD}${COMMON}
in vec3 vPos, vNormal, vPlace; in vec4 vShadow; out vec4 color;
uniform vec3 uSkin; uniform vec3 uTip[5], uTipDir[5], uTipUp[5]; uniform vec3 uJoint[10];
uniform vec3 uBarrelA, uBarrelB; uniform float uBarrelR; uniform float uFadeY, uFadeH;
float hash(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float noise(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
  return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z); }
/** Height of the skin: pores, fine lines that run across the fingers, and the creases at the joints. */
float relief(vec3 q){
  float h=.05*noise(q*2.4)+.09*noise(q*.9)+.05*noise(vec3(q.x*.7,q.y*3.2,q.z*.7));
  for(int i=0;i<10;i++){ vec3 d=q-uJoint[i]; float near=exp(-dot(d,d)/170.);
    float w=noise(q*.35+float(i))*1.6; h-=near*(.34*exp(-pow((d.y+w)/.55,2.))+.2*exp(-pow((d.y+w-2.6)/.5,2.))+.2*exp(-pow((d.y+w+2.4)/.5,2.))); }
  return h;
}
/** How near a point of the palm is to one of its lines (0 far … 1 on it). */
float seg(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.)); }
float lines(vec3 q){
  vec2 p=q.xy+1.6*vec2(noise(q*.22)-.5,noise(q*.22+9.)-.5);
  float a=min(min(seg(p,vec2(37,57),vec2(22,63)),seg(p,vec2(22,63),vec2(4,68))),seg(p,vec2(4,68),vec2(-9,79)));
  float b=min(min(seg(p,vec2(-24,61),vec2(-8,57)),seg(p,vec2(-8,57),vec2(10,48))),seg(p,vec2(10,48),vec2(25,36)));
  float c=min(min(seg(p,vec2(-24,61),vec2(-10,48)),seg(p,vec2(-10,48),vec2(-3,31))),seg(p,vec2(-3,31),vec2(-5,10)));
  float d=min(a,min(b,c)); return exp(-d*d/1.1)+.35*exp(-d*d/14.);
}
void main(){
  vec3 n=normalize(vNormal), v=normalize(uEye-vPos), q=vPlace;
  float nail=0., rim=0., moon=0.; vec3 nailN=n;
  for(int i=0;i<5;i++){
    vec3 d=q-uTip[i]; float l=dot(d,uTipDir[i]); float up=dot(d,uTipUp[i]); vec3 s=cross(uTipDir[i],uTipUp[i]); float w=dot(d,s);
    float half_=i==0?6.4:(i==4?4.3:5.3), long_=i==0?6.6:5.4; float cx=i==0?1.6:3.2;
    float e=pow(abs(w)/half_,2.6)+pow(abs(l-cx)/long_,3.4);
    if(up>.5&&up<13.&&e<1.35){ nail=max(nail,1.-smoothstep(.9,1.,e)); rim=max(rim,smoothstep(.8,1.02,e)*(1.-smoothstep(1.02,1.35,e))); moon=max(moon,smoothstep(.55,.95,(cx-l)/long_)*(1.-smoothstep(.75,.95,e))); }
  }
  float inPalm=smoothstep(-6.,-11.,q.z)*smoothstep(2.,12.,q.y)*(1.-smoothstep(80.,88.,q.y)); float line=inPalm>0.?lines(q)*inPalm:0.;
  vec3 dx=dFdx(vPos), dy=dFdy(vPos); float h=relief(q)-.24*line;
  vec3 r1=cross(dy,n), r2=cross(n,dx); float det=dot(dx,r1);
  vec3 grad=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);
  vec3 bumped=normalize(abs(det)*n-1.*grad);
  float px=length(fwidth(q));
  // Where the skin is folded up, its fine lines would only sparkle.
  float folded=smoothstep(1.3,2.2,px/max(length(fwidth(vPos)),1e-4));
  vec3 m=normalize(mix(bumped,n,max(max(nail,folded),smoothstep(.5,1.6,px))));
  float lamp=lampAt(vShadow);
  float open=1.; for(int i=0;i<uSticks;i++){ vec3 a=uStickA[i], b=uStickB[i]; vec3 ba=b-a; float t=clamp(dot(vPos-a,ba)/dot(ba,ba),0.,1.); float dist=length(vPos-a-ba*t);
    // Not the finger this skin is on.
    float other=smoothstep(uStickR[i]*1.12,uStickR[i]*1.5,dist); open*=1.-.75*other*min(1.,hides(vPos,n,a,b,uStickR[i])); }
  open*=1.-.7*min(1.,hides(vPos,n,uBarrelA,uBarrelB,uBarrelR)*1.3);
  float l=dot(m,uLamp);
  // Light sinks into skin: red goes furthest, so the edge of a shadow is warm.
  vec3 wrap=vec3(.42,.2,.13); vec3 soft=clamp((l+wrap)/(1.+wrap),0.,1.);
  vec3 lit=soft*mix(vec3(lamp),vec3(pow(lamp,.55),pow(lamp,.85),lamp),.8);
  float sky=.5+.5*dot(m,uUp);
  vec3 room=mix(vec3(.30,.27,.25),vec3(.46,.48,.52),sky)*mix(vec3(open),vec3(pow(open,.7),open,open),.6);
  vec3 fill=vec3(.26,.27,.30)*clamp(dot(m,normalize(uFront*.9-uSide*.6)),0.,1.)*open;
  // Knuckles, fingertips and the ball of the thumb hold more blood.
  float blood=0.; for(int i=0;i<5;i++) blood+=exp(-dot(q-uTip[i],q-uTip[i])/150.); for(int i=0;i<10;i++) blood+=.45*exp(-dot(q-uJoint[i],q-uJoint[i])/90.);
  float spots=noise(q*.16)*.5+noise(q*.5)*.3;
  vec3 skin=uSkin*mix(vec3(1.),vec3(1.06,.86,.82),clamp(blood*.75+.35*spots,0.,1.));
  skin*=(.94+.12*noise(q*1.7))*mix(1.,.8,smoothstep(.45,.9,uSkin.r));
  skin*=mix(vec3(1.),vec3(.80,.62,.58),min(1.,line*.55));
  // The palm is lighter than the back.
  skin=mix(skin,mix(skin,vec3(.62,.40,.31),.28),smoothstep(-2.,-12.,q.z)*(1.-smoothstep(.02,.3,uSkin.r)*.6));
  float pale=smoothstep(.1,.6,uSkin.r); vec3 nailC=mix(mix(uSkin,vec3(.78,.47,.40),mix(.3,.45,pale)),vec3(.86,.70,.64),mix(.25,.5,pale)*moon);
  skin=mix(skin,nailC,nail); skin*=1.-.38*rim;
  vec3 c=skin*(1.75*lit+room+fill);
  vec3 hv=normalize(uLamp+v); float nh=max(dot(m,hv),0.), nv=max(dot(m,v),0.);
  float fres=.035+.965*pow(1.-max(dot(hv,v),0.),5.);
  float rough=mix(.44,.16,nail); float a2=pow(rough,4.); float dn=nh*nh*(a2-1.)+1.;
  float spec=a2/(3.1416*dn*dn)*fres/max(.18,4.*mix(max(l,0.),1.,.4)*nv);
  c+=vec3(1.,.98,.95)*spec*max(l,0.)*lamp*1.1;
  c+=studio(reflect(-v,m))*mix(.018,.075,nail)*open*(1.+3.*pow(1.-max(dot(n,v),0.),3.));
  // The arm leaves the picture softly.
  float fade=smoothstep(uFadeY-uFadeH,uFadeY,vPos.y);
  color=vec4(screen(c*.86),1.)*fade;
}`;

const DART_VS = `${HEAD}
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aNormal; layout(location=2) in vec4 aColor; layout(location=3) in float aKind;
layout(location=4) in vec3 aPosB; layout(location=5) in vec3 aNormalB; uniform float uMix;
uniform mat4 uView, uProj, uShadow; uniform vec3 uFly; out vec3 vPos, vNormal; out vec4 vColor, vShadow; flat out float vKind;
void main(){ vec3 p=mix(aPos,aPosB,uMix)+uFly, n=normalize(mix(aNormal,aNormalB,uMix)); vPos=p; vNormal=n; vColor=aColor; vKind=aKind; vShadow=uShadow*vec4(p+n*.25,1.); gl_Position=uProj*uView*vec4(p,1.); }`;
const DART_FS = `${HEAD}${COMMON}
in vec3 vPos, vNormal; in vec4 vColor, vShadow; flat in float vKind; out vec4 color;
void main(){
  vec3 v=normalize(uEye-vPos), n=normalize(vNormal); if(dot(n,v)<0.) n=-n;
  float open=1.; for(int i=0;i<uSticks;i++) open*=1.-.8*min(1.,hides(vPos,n,uStickA[i],uStickB[i],uStickR[i]));
  float lamp=lampAt(vShadow); float rim=pow(1.-max(dot(n,v),0.),5.); vec3 r=reflect(-v,n);
  float room=studio(r);
  // What the metal mirrors is partly the hand itself: warm and darker.
  float hand=0.; for(int i=0;i<uSticks;i++){ vec3 d=(uStickA[i]+uStickB[i])*.5-vPos; float l=length(d); hand=max(hand,smoothstep(.55,.95,dot(d/l,r))*smoothstep(46.,14.,l)); }
  vec3 c;
  if(vKind<.5){ vec3 see=mix(vec3(room)*(.45+.55*lamp),vec3(.34,.19,.13),.75*hand); c=(vColor.rgb+(1.-vColor.rgb)*rim*.5)*see*(.35+.65*open)*vColor.a; }
  else if(vKind<1.5){ c=vColor.rgb+.05*pow(room,1.4)*open+.1*rim; }
  else { float l=dot(n,uLamp); float through=max(-l,0.)*.35; c=vColor.rgb*(1.25*(max(l,0.)*lamp+through)+.42*(.6+.4*dot(n,uUp)))*(.5+.5*open)+vColor.a*.3; c+=.05*room+.25*pow(max(dot(r,uLamp),0.),24.)*lamp; }
  color=vec4(screen(c*.92),1.);
}`;
const DEPTH_VS = `${HEAD}layout(location=0) in vec3 aPos; layout(location=4) in vec3 aPosB; uniform float uMix; uniform vec3 uFly; uniform mat4 uShadow; void main(){ gl_Position=uShadow*vec4(mix(aPos,aPosB,uMix)+uFly,1.); }`;
const DEPTH_FS = `${HEAD}void main(){}`;

type M4 = Float32Array;
const m4 = (rows: number[][]): M4 => {
  const m = new Float32Array(16);
  rows.forEach((r, i) => r.forEach((v, j) => (m[4 * j + i] = v)));
  return m;
};
const times = (a: M4, b: M4): M4 => {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[4 * c + r]! += a[4 * k + r]! * b[4 * c + k]!;
  return o;
};
const lookAt = (eye: V3, at: V3, up: V3) => {
  const f = unit(sub(eye, at));
  const s = unit(cross(up, f));
  const u = cross(f, s);
  return {
    m: m4([
      [...s, -dot(s, eye)],
      [...u, -dot(u, eye)],
      [...f, -dot(f, eye)],
      [0, 0, 0, 1],
    ]),
    s,
    u,
    f,
  };
};

/** The dart as triangles, its axis through `grip`, `front` mm of barrel before it. */
function dartMesh(d: DartLook, grip: V3, axis: V3, front: number) {
  const e1 = unit(cross([0, 0, 1], axis));
  const e2 = cross(axis, e1);
  /** From the dart's own directions (along, and two across) to the hand's. */
  const way = (x: number, y: number, z: number): V3 => add(add(mul(axis, x), mul(e1, y)), mul(e2, z));
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const kind: number[] = [];
  const idx: number[] = [];
  /** `s`: mm from the front of the barrel, towards the flight. */
  const at = (s: number, y: number, z: number): V3 => add(grip, way(front - s, y, z));
  const metal = METAL_RGB[d.metal];
  const turned = (
    from: number,
    to: number,
    step: number,
    around: number,
    r: (s: number) => number,
    paint: (s: number, angle: number) => [number, number, number, number],
    k: number,
    square?: (s: number, angle: number) => number,
  ) => {
    const n = Math.ceil((to - from) / step);
    const start = pos.length / 3;
    for (let i = 0; i <= n; i++) {
      const s = from + ((to - from) * i) / n;
      const e = 0.06;
      const slope = clampTo((r(Math.min(to, s + e)) - r(Math.max(from, s - e))) / (2 * e), 1.6);
      const l = Math.hypot(1, slope);
      for (let j = 0; j <= around; j++) {
        const a = (2 * Math.PI * j) / around;
        const R = r(s) - (square?.(s, a) ?? 0);
        pos.push(...at(s, R * Math.cos(a), R * Math.sin(a)));
        nor.push(...way(slope / l, Math.cos(a) / l, Math.sin(a) / l));
        col.push(...paint(s, a));
        kind.push(k);
        if (i < n && j < around) {
          const p = start + i * (around + 1) + j;
          idx.push(p, p + 1, p + around + 1, p + 1, p + around + 2, p + around + 1);
        }
      }
    }
  };
  const L = d.lengthMm;
  const steel: [number, number, number, number] = [0.5, 0.5, 0.52, 1];
  turned(
    -POINT_MM,
    0,
    0.8,
    24,
    (s) => Math.min(1.12, 0.1 + (s + POINT_MM) * 0.085),
    () => steel,
    0,
  );
  const fine = Math.round(d.grip) === 4 && !d.paint;
  const paint = (s: number, a: number): [number, number, number, number] => {
    const own = paintAt(s, d);
    if (own) return [...own, 1];
    const cut = Math.max(cutAt(s, d) / 0.3, crossCutAt(s, a, d) / 0.24);
    return [...metal, 1 - 0.72 * Math.min(1, cut)];
  };
  turned(
    0,
    L,
    0.11,
    fine ? 200 : 72,
    (s) => radiusOf(s, d),
    paint,
    0,
    fine ? (s, a) => crossCutAt(s, a, d) : undefined,
  );
  const nylon: [number, number, number, number] = [...(d.shaft ?? ([0.02, 0.02, 0.022] as const)), 1];
  const shaft = (s: number) => {
    const u = s - L;
    if (u < 3.2) return 3;
    if (u < 3.8) return 2.3;
    const body = 2.55 - (0.45 * u) / SHAFT_MM;
    return u > SHAFT_MM - 9 && u < SHAFT_MM - 7 ? body + 0.3 : body;
  };
  turned(L, L + SHAFT_MM + 2, 0.4, 32, shaft, () => nylon, 1);

  // Four wings, a little off upright so that both pairs show.
  const paper = d.flight ?? FLIGHT_RGB[d.tone]!;
  const edge = (u: number) => {
    if (u < FLIGHT.bend)
      return 1.6 + (FLIGHT.shoulder - 1.6) * ((u - FLIGHT.from) / (FLIGHT.bend - FLIGHT.from)) ** 1.25;
    const corner = Math.max(0, u - (FLIGHT.to - 2));
    return (
      FLIGHT.shoulder +
      (FLIGHT.high - FLIGHT.shoulder) *
        Math.sin((((u - FLIGHT.bend) / (FLIGHT.to - FLIGHT.bend)) * Math.PI) / 2) -
      (2 - Math.sqrt(Math.max(0, 4 - corner * corner)))
    );
  };
  for (let w = 0; w < 4; w++) {
    const a = (w * Math.PI) / 2 + 0.5;
    const [cy, cz] = [Math.cos(a), Math.sin(a)];
    const start = pos.length / 3;
    const across = 14;
    const along = 60;
    for (let i = 0; i <= along; i++) {
      const u = FLIGHT.from + ((FLIGHT.to - FLIGHT.from) * i) / along;
      const top = edge(u);
      for (let j = 0; j <= across; j++) {
        // Past the end of the shaft the wings meet.
        const inner = u > 1.5 ? 0 : 1.2;
        const h = inner + (top - inner) * (j / across);
        const bow = 0.5 * Math.sin((j / across) * Math.PI);
        pos.push(...at(L + SHAFT_MM + u, h * cy - bow * cz, h * cz + bow * cy));
        const tilt = 0.12 * Math.cos((j / across) * Math.PI);
        nor.push(...way(0, -cz - tilt * cy, cy - tilt * cz));
        const band = u > 1.4 && u < 2.8 ? 1 : 0;
        col.push(...paper, band);
        kind.push(2);
        if (i < along && j < across) {
          const p = start + i * (across + 1) + j;
          idx.push(p, p + 1, p + across + 1, p + 1, p + across + 2, p + across + 1);
        }
      }
    }
  }
  return {
    pos: new Float32Array(pos),
    nor: new Float32Array(nor),
    col: new Float32Array(col),
    kind: new Float32Array(kind),
    idx: new Uint32Array(idx),
  };
}
const clampTo = (x: number, m: number) => Math.max(-m, Math.min(m, x));

/** #rrggbb → linear light. */
const linear = (hex: string): V3 =>
  [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 2.2) as V3;

/** One way of holding the dart. */
export interface Hold {
  skin: Skin;
  pose: Pose;
  /** Where on the barrel the fingers are, mm from its front. */
  holdAtMm: number;
}
export interface SceneInput {
  /** The way it is held at first: folded into the hand. */
  hold: Hold;
  dart: DartLook;
  /** Skin tone, #rrggbb. */
  tone: string;
  leftHanded: boolean;
  /** The model's own joints: for nails and creases. */
  joints: V3[];
}
export interface Scene {
  /** The hand opened up, for `draw`'s `open`. */
  opened(hold: Hold): void;
  /**
   * Turn: around the upright axis and up or down, radians, from the usual view. `open`: 0 folded … 1 open.
   * `flown`: how far the dart has left the hand, mm along its point.
   */
  draw(turn: number, tip: number, open: number, flown?: number): void;
  /** Where a place is in the last picture: shares of its width and height, from the top left. */
  at(p: V3): [number, number];
  dispose(): void;
}

/** Null when this browser has no WebGL 2. */
export function handScene(canvas: HTMLCanvasElement, input: SceneInput): Scene | null {
  const gl = canvas.getContext('webgl2', {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;
  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? 'program');
    const where = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!where.has(name)) where.set(name, gl.getUniformLocation(p, name));
      return where.get(name)!;
    };
    return { p, u };
  };
  let skinP: ReturnType<typeof program>;
  let dartP: ReturnType<typeof program>;
  let depthP: ReturnType<typeof program>;
  try {
    skinP = program(SKIN_VS, SKIN_FS);
    dartP = program(DART_VS, DART_FS);
    depthP = program(DEPTH_VS, DEPTH_FS);
  } catch (e) {
    console.warn('hand picture:', e);
    return null;
  }
  const mesh = (parts: Array<[number, Float32Array, number]>, corners: Uint32Array) => {
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const put = (slot: number, data: Float32Array, size: number) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(slot);
      gl.vertexAttribPointer(slot, size, gl.FLOAT, false, 0, 0);
    };
    for (const [slot, data, size] of parts) put(slot, data, size);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return {
      draw: () => {
        gl.bindVertexArray(vao);
        gl.drawElements(gl.TRIANGLES, corners.length, gl.UNSIGNED_INT, 0);
      },
      /** Where every point goes when the hand opens. */
      to: (position: Float32Array, normal: Float32Array) => {
        gl.bindVertexArray(vao);
        put(4, position, 3);
        put(5, normal, 3);
        gl.bindVertexArray(null);
      },
    };
  };
  const { skin } = input.hold;
  const handMesh = mesh(
    [
      [0, skin.position, 3],
      [1, skin.normal, 3],
      [2, skin.place, 3],
    ],
    skin.corners,
  );
  const dartOf = ({ pose: p, holdAtMm }: Hold) => dartMesh(input.dart, p.grip, p.axis, holdAtMm);
  const D = dartOf(input.hold);
  const theDart = mesh(
    [
      [0, D.pos, 3],
      [1, D.nor, 3],
      [2, D.col, 4],
      [3, D.kind, 1],
    ],
    D.idx,
  );

  const size = 1024;
  const map = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, map);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, size, size);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, map, 0);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const L = input.dart.lengthMm;
  /** What the picture needs to know of a hold besides its points. */
  const facts = ({ pose: p, holdAtMm }: Hold) => {
    const on = (mm: number) => add(p.grip, mul(p.axis, mm));
    // In the picture: the dart from point to flight, and the hand down to the wrist.
    const show: Array<{ p: V3; r: number }> = [
      { p: on(holdAtMm + POINT_MM), r: 2 },
      { p: on(holdAtMm - L - SHAFT_MM - FLIGHT.to), r: FLIGHT.high * 0.9 },
      ...p.moves.map((m, i) => ({ p: m.to, r: i ? 13 : 24 })),
    ];
    return { grip: p.grip, show, sticks: p.sticks, barrel: [on(holdAtMm), on(holdAtMm - L)] as const };
  };
  const folded = facts(input.hold);
  let open = folded;
  const between = (a: V3, b: V3, k: number): V3 => add(a, mul(sub(b, a), k));
  /** The facts part of the way from folded to open. */
  const now = (k: number): typeof folded => ({
    grip: between(folded.grip, open.grip, k),
    show: folded.show.map(({ p, r }, i) => ({ p: between(p, open.show[i]!.p, k), r })),
    sticks: folded.sticks.map((s, i) => {
      const o = open.sticks[i]!;
      return { a: between(s.a, o.a, k), b: between(s.b, o.b, k), r: s.r };
    }),
    barrel: [between(folded.barrel[0], open.barrel[0], k), between(folded.barrel[1], open.barrel[1], k)],
  });
  handMesh.to(skin.position, skin.normal);
  theDart.to(D.pos, D.nor);

  const skinTone = linear(input.tone);
  let seen: M4 | null = null;
  const axes = { folded: input.hold.pose.axis, open: input.hold.pose.axis };
  const draw = (turn: number, tip: number, k: number, flown = 0) => {
    const fly = mul(unit(between(axes.folded, axes.open, k)), flown);
    const { grip, show, sticks, barrel } = now(k);
    // From the player's other side: the point to the left, the palm and thumb towards us, the arm down.
    // Folded, you see it best a little from the side of the thumb.
    const t = turn + 0.4 - 0.8 * k;
    const e = 0.16 + tip;
    const dist = 620;
    const lean = 0.2;
    const up: V3 = [Math.sin(lean), Math.cos(lean), 0];
    const side: V3 = [-Math.cos(lean), Math.sin(lean), 0];
    const from = unit(
      add(
        add(mul([0, 0, -1], Math.cos(t) * Math.cos(e)), mul(side, Math.sin(t) * Math.cos(e))),
        mul(up, Math.sin(e)),
      ),
    );
    const { s: right, u: high } = lookAt(from, [0, 0, 0], up);
    /** The middle of everything along `d`, and how much room it takes. */
    const span = (d: V3) => {
      const lo = Math.min(...show.map(({ p, r }) => dot(p, d) - r));
      const hi = Math.max(...show.map(({ p, r }) => dot(p, d) + r));
      return { mid: (lo + hi) / 2, half: (hi - lo) / 2 };
    };
    const [x, y] = [span(right), span(high)];
    const centre = add(grip, add(mul(right, x.mid - dot(grip, right)), mul(high, y.mid - dot(grip, high))));
    const eye = add(centre, mul(from, dist));
    const view = lookAt(eye, centre, up);
    const w = canvas.width;
    const h = canvas.height;
    // With some air around it; the arm may run out of the picture.
    const scale = Math.min(w / (2.16 * x.half), h / (2.1 * y.half));
    const flip = input.leftHanded ? -1 : 1;
    const [n, f] = [200, 1100];
    const proj = m4([
      [(flip * 2 * dist * scale) / w, 0, 0, 0],
      [0, (2 * dist * scale) / h, 0, 0],
      [0, 0, -(f + n) / (f - n), (-2 * f * n) / (f - n)],
      [0, 0, -1, 0],
    ]);
    seen = times(proj, view.m);
    const lamp = unit(add(add(mul(view.u, 0.86), mul(view.f, 0.62)), mul(view.s, -0.42)));
    const shade = lookAt(add(centre, mul(lamp, 300)), centre, view.s);
    const box = 125;
    const ortho = m4([
      [1 / box, 0, 0, 0],
      [0, 1 / box, 0, 0],
      [0, 0, -1 / 260, -300 / 260],
      [0, 0, 0, 1],
    ]);
    const shadow = times(ortho, shade.m);

    gl.enable(gl.DEPTH_TEST);
    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.viewport(0, 0, size, size);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(depthP.p);
    gl.uniformMatrix4fv(depthP.u('uShadow'), false, shadow);
    gl.uniform1f(depthP.u('uMix'), k);
    gl.uniform3fv(depthP.u('uFly'), [0, 0, 0]);
    handMesh.draw();
    gl.uniform3fv(depthP.u('uFly'), fly);
    theDart.draw();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindTexture(gl.TEXTURE_2D, map);
    for (const P of [skinP, dartP]) {
      gl.useProgram(P.p);
      gl.uniformMatrix4fv(P.u('uView'), false, view.m);
      gl.uniformMatrix4fv(P.u('uProj'), false, proj);
      gl.uniformMatrix4fv(P.u('uShadow'), false, shadow);
      gl.uniform3fv(P.u('uEye'), eye);
      gl.uniform3fv(P.u('uLamp'), lamp);
      gl.uniform3fv(P.u('uUp'), view.u);
      gl.uniform3fv(P.u('uSide'), view.s);
      gl.uniform3fv(P.u('uFront'), view.f);
      gl.uniform1i(P.u('uShadowMap'), 0);
      gl.uniform1f(P.u('uMix'), k);
      gl.uniform1i(P.u('uSticks'), sticks.length);
      gl.uniform3fv(
        P.u('uStickA'),
        sticks.flatMap((s) => s.a),
      );
      gl.uniform3fv(
        P.u('uStickB'),
        sticks.flatMap((s) => s.b),
      );
      gl.uniform1fv(
        P.u('uStickR'),
        sticks.map((s) => s.r),
      );
    }
    gl.useProgram(skinP.p);
    gl.uniform3fv(skinP.u('uSkin'), skinTone);
    const { tips, dirs, ups, creases } = marks(input.joints);
    gl.uniform3fv(skinP.u('uTip'), tips.flat());
    gl.uniform3fv(skinP.u('uTipDir'), dirs.flat());
    gl.uniform3fv(skinP.u('uTipUp'), ups.flat());
    gl.uniform3fv(skinP.u('uJoint'), creases.flat());
    gl.uniform3fv(skinP.u('uBarrelA'), add(barrel[0], fly));
    gl.uniform3fv(skinP.u('uBarrelB'), add(barrel[1], fly));
    gl.uniform1f(skinP.u('uBarrelR'), input.dart.diameterMm / 2);
    gl.uniform1f(skinP.u('uFadeY'), -40);
    gl.uniform1f(skinP.u('uFadeH'), 45);
    gl.useProgram(dartP.p);
    gl.uniform3fv(dartP.u('uFly'), fly);
    theDart.draw();
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(skinP.p);
    handMesh.draw();
  };
  return {
    draw,
    at: ([x, y, z]) => {
      const m = seen;
      if (!m) return [0.5, 0.5];
      const c = (r: number) => m[r]! * x + m[4 + r]! * y + m[8 + r]! * z + m[12 + r]!;
      return [(1 + c(0) / c(3)) / 2, (1 - c(1) / c(3)) / 2];
    },
    opened: (hold) => {
      open = facts(hold);
      axes.open = hold.pose.axis;
      handMesh.to(hold.skin.position, hold.skin.normal);
      const d = dartOf(hold);
      theDart.to(d.pos, d.nor);
    },
    dispose: () => gl.getExtension('WEBGL_lose_context')?.loseContext(),
  };
}

/** The nails and the creases at the finger joints, as places on the open hand. */
function marks(j: V3[]) {
  const fingers = [
    [2, 3, 4],
    [7, 8, 9],
    [12, 13, 14],
    [17, 18, 19],
    [22, 23, 24],
  ] as const;
  const dirs = fingers.map(([, a, b]) => unit(sub(j[b]!, j[a]!)));
  const ups = dirs.map((d, i) => {
    const u: V3 = i === 0 ? THUMB_BACK : [0, 0, 1];
    return unit(sub(u, mul(d, dot(u, d))));
  });
  return {
    tips: fingers.map(([, , b]) => j[b]!),
    dirs,
    ups,
    creases: fingers.flatMap(([a, b]) => [j[a]!, j[b]!]),
  };
}

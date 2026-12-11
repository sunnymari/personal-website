// Inferno by the Bay: San Francisco folded into Dante's funnel.
// Scroll drives a camera down nine terraced circles, one SF landmark per circle,
// from a red-hot Golden Gate to Sutro Tower frozen in the ice at the bottom.
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const CHAPTERS = [
  { n: 'Vestibule', t: 'The Golden Gate', q: 'Abandon all hope, ye who cross. The toll is collected by license plate, for eternity.' },
  { n: 'Circle I · Limbo', t: "Fisherman's Wharf", q: 'Tourists in shorts, forever fifty-four degrees, forever in line for chowder. Not punished, just never warm.' },
  { n: 'Circle II · Lust', t: 'Lombard Street', q: 'Blown down eight switchbacks for eternity, brake lights burning, never reaching the bottom.' },
  { n: 'Circle III · Gluttony', t: 'The Ferry Building', q: 'Cerberus guards the farmers market. The clock runs backwards and the toast is still nineteen dollars.' },
  { n: 'Circle IV · Greed', t: 'Transamerica Pyramid', q: 'Hoarders and spenders roll boulders of equity up Nob Hill, then down again.' },
  { n: 'Circle V · Wrath', t: 'The N-Judah stop', q: 'The sullen wait beside the Styx. Next train: ∞ min.' },
  { n: 'Circle VI · Heresy', t: 'The Painted Ladies', q: 'Burning tombs in pastel. Their heresy: saying Los Angeles was nicer.' },
  { n: 'Circle VII · Violence', t: 'California Street', q: 'A river of fire runs down Nob Hill. The cable car only goes down.' },
  { n: 'Circle VIII · Fraud', t: 'Salesforce Tower', q: 'Ten ditches of pitch decks. The crown that once showed art now shows only flame.' },
  { n: 'Circle IX · Treachery', t: 'Sutro Tower, in the ice', q: 'At the bottom, Karl the Fog freezes solid. Three-pronged Sutro stands locked in the lake, blinking.' },
  { n: 'Exit', t: 'To see the stars again', q: '"And thence we came forth to see again the stars." Inferno, Canto XXXIV' },
];

// ---------- YOUR HAND-DRAWN ART ----------
// Drop transparent PNGs (or WebPs) into /public/art/inferno/ and list them here.
// chapter: which stop the drawing lives at (0 = Golden Gate, 1-8 = circles I-VIII, 9 = Sutro in the ice, 10 = the sky at the exit).
// at: [x, y, z] offset from that landmark, in scene units (a Painted Lady house is about 3 wide and 6 tall; +y is up).
// height: how tall the drawing stands. face: 'camera' turns it to always face the viewer, 'fixed' keeps it flat like a cut-out.
// glow: 0 keeps your colours as drawn, 1 or more makes them burn (bloom).
// sway: gentle bob and rock, so flat drawings feel alive.
// Missing files are skipped quietly, so you can list drawings before you have scanned them.
const DRAWINGS = [
  // { src: '/art/inferno/devil.png',      chapter: 0,  at: [0, 70, -270], height: 30, face: 'camera', glow: 0.4, sway: 1 },
  // { src: '/art/inferno/tourist.png',    chapter: 1,  at: [-6, 0, 6],    height: 4,  face: 'camera', glow: 0,   sway: 1 },
  // { src: '/art/inferno/cerberus.png',   chapter: 3,  at: [8, 0, 5],     height: 6,  face: 'fixed',  glow: 0.2, sway: 0.5 },
  // { src: '/art/inferno/lucifer.png',    chapter: 9,  at: [0, 4, 0],     height: 18, face: 'camera', glow: 0.3, sway: 0.3 },
  // { src: '/art/inferno/stars.png',      chapter: 10, at: [-40, 160, -220], height: 120, face: 'camera', glow: 1, sway: 0 },
];

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const canvas = document.getElementById('scene');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) {
  document.getElementById('nogl').style.display = 'grid';
  document.getElementById('load').classList.add('done');
  throw e;
}
const DPR = Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 1.75);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x2a0904, 0.005);
scene.background = new THREE.Color(0x2a0904);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.5, 2000);

const hemi = new THREE.HemisphereLight(0x3a0d08, 0xff5a1a, 1.1);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xff8a50, 0.9);
sun.position.set(-80, 120, -60);
scene.add(sun);
const pitLight = new THREE.PointLight(0x7fb8ff, 0, 140, 1.4);
pitLight.position.set(0, -70, 0);
scene.add(pitLight);

const U = { time: { value: 0 } };
const tmpFace = new THREE.Vector3();

// ---------- small helpers ----------
const rand = (a, b) => a + Math.random() * (b - a);
const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const clamp01 = (t) => Math.max(0, Math.min(1, t));

function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const glowTex = canvasTex(64, 64, (g, w) => {
  const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,220,160,.8)');
  r.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, w);
});
const fireTex = canvasTex(64, 128, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h * 0.7, 2, w / 2, h * 0.62, h * 0.55);
  r.addColorStop(0, 'rgba(255,250,210,1)'); r.addColorStop(0.2, 'rgba(255,190,70,.95)');
  r.addColorStop(0.55, 'rgba(255,70,10,.55)'); r.addColorStop(1, 'rgba(120,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const cloudTex = canvasTex(256, 256, (g, w) => {
  for (let i = 0; i < 40; i++) {
    const x = rand(60, 196), y = rand(80, 176), rr = rand(20, 60);
    const r = g.createRadialGradient(x, y, 0, x, y, rr);
    r.addColorStop(0, 'rgba(255,255,255,.22)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, w);
  }
});
function windowTex(cols, rows, lit = 0.55, hue = '255,170,90') {
  return canvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    const cw = w / cols, rh = h / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      if (Math.random() > lit) continue;
      g.fillStyle = `rgba(${hue},${rand(0.4, 1)})`;
      g.fillRect(x * cw + cw * 0.2, y * rh + rh * 0.25, cw * 0.6, rh * 0.5);
    }
  });
}
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0.05, ...o });
const glowMat = (color, i = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(i), toneMapped: false });
function rod(a, b, r, m) {
  const d = new THREE.Vector3().subVectors(b, a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), 8);
  const mesh = new THREE.Mesh(g, m);
  mesh.position.copy(a).addScaledVector(d, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return mesh;
}
function box(w, h, d, m, x = 0, y = 0, z = 0) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  b.position.set(x, y, z);
  return b;
}

// fires and blinking lights are animated each frame
const fires = [];
function fire(parent, x, y, z, s = 3) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: 0xffffff }));
  sp.position.set(x, y + s * 0.6, z);
  sp.scale.set(s, s * 2, 1);
  sp.userData = { s, ph: Math.random() * 10, y: y + s * 0.6 };
  parent.add(sp);
  fires.push(sp);
  return sp;
}
const blinkers = [];
function blinker(parent, x, y, z, color = 0xff2010, size = 2.2) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
  sp.position.set(x, y, z); sp.scale.setScalar(size);
  sp.userData.ph = Math.random() * 6;
  parent.add(sp); blinkers.push(sp);
}

// ---------- the funnel ----------
const RINGS = 9;
const R = (i) => 150 - 14 * i;          // outer radius of ring i (R(9) = pit edge, 24)
const Y = (i) => -10 * i;               // terrace height of ring i
const PIT_Y = -96;
const hillAmp = (i) => (i < 8 ? 7 - i * 0.45 : 1.5);
function hillN(x, z) {
  const h = 0.5 * (Math.sin(x * 0.09) + Math.sin(z * 0.11 + 1.3)) + 0.35 * Math.sin((x + z) * 0.21) + 0.2 * Math.sin(x * 0.43 - z * 0.37);
  return (h + 1.55) / 3.1;
}
function terrainY(r, x, z) {
  for (let i = 0; i < RINGS; i++) {
    if (r <= R(i) && r > R(i + 1)) {
      const f = (R(i) - r) / (R(i) - R(i + 1));
      return Y(i) + hillAmp(i) * hillN(x, z) * Math.sin(Math.PI * clamp01(f * 1.05));
    }
  }
  return PIT_Y;
}

{
  const prof = []; // {r, y, kind}
  prof.push({ r: 190, y: -8, kind: 'shore' }, { r: 156, y: -6, kind: 'shore' }, { r: 151, y: -3, kind: 'foot' });
  for (let i = 0; i < RINGS; i++) {
    const n = 12;
    for (let k = 0; k <= n; k++) {
      const r = R(i) - (k / n) * (R(i) - R(i + 1) - 0.8);
      prof.push({ r, y: Y(i), kind: 'top' });
    }
    const wy0 = Y(i), wy1 = i === RINGS - 1 ? PIT_Y : Y(i + 1);
    for (let k = 1; k <= 4; k++) prof.push({ r: R(i + 1) + 0.4 - k * 0.05, y: wy0 + (wy1 - wy0) * (k / 4), kind: k === 4 ? 'foot' : 'wall' });
  }
  prof.push({ r: 0.01, y: PIT_Y, kind: 'pit' });
  const geo = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.r, p.y)), 320);
  const pos = geo.attributes.position;
  const glow = new Float32Array(pos.count);
  const np = prof.length;
  for (let v = 0; v < pos.count; v++) {
    const p = prof[v % np];
    const x = pos.getX(v), z = pos.getZ(v);
    const ang = Math.atan2(x, z);
    let g = 0;
    if (p.kind === 'top') {
      pos.setY(v, terrainY(p.r, x, z));
      const crack = Math.sin(x * 0.35 + 2 * Math.sin(z * 0.13)) * Math.sin(z * 0.29 + 1.7 * Math.sin(x * 0.11));
      g = Math.max(0, crack - 0.86) * 6;
    } else if (p.kind === 'wall') {
      const drip = Math.sin(ang * 23 + p.y * 0.05) * Math.sin(ang * 7 + 1);
      g = 0.12 + 1.1 * Math.pow(Math.max(0, drip), 3);
    } else if (p.kind === 'foot' || p.kind === 'shore') g = p.y < -80 ? 0 : 1.3;
    glow[v] = g;
  }
  geo.setAttribute('glow', new THREE.BufferAttribute(glow, 1));
  geo.computeVertexNormals();
  const m = mat(0x2a1612, { roughness: 0.95, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.vertexShader = 'attribute float glow;\nvarying float vGlow;\nvarying vec3 vWp;\n' + s.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;\nvWp = (modelMatrix * vec4(position, 1.0)).xyz;');
    s.fragmentShader = 'uniform float uTime;\nvarying float vGlow;\nvarying vec3 vWp;\n' + s.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
      float fl = 0.72 + 0.28 * sin(uTime * 1.7 + vWp.x * 0.21 + vWp.z * 0.17);
      totalEmissiveRadiance += vec3(1.0, 0.27, 0.04) * vGlow * fl * 2.2;`);
  };
  scene.add(new THREE.Mesh(geo, m));
}

// ---------- the lava bay ----------
const lavaMat = new THREE.ShaderMaterial({
  fog: true,
  uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTime: { value: 0 } }]),
  vertexShader: `
    varying vec3 vWp;
    #include <fog_pars_vertex>
    void main(){
      vWp = (modelMatrix * vec4(position,1.0)).xyz;
      vec4 mvPosition = modelViewMatrix * vec4(position,1.0);
      gl_Position = projectionMatrix * mvPosition;
      #include <fog_vertex>
    }`,
  fragmentShader: `
    uniform float uTime;
    varying vec3 vWp;
    #include <fog_pars_fragment>
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
      return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    float fbm(vec2 p){ float s=0.0, a=0.5; for(int k=0;k<5;k++){ s+=a*n(p); p*=2.03; a*=0.5; } return s; }
    void main(){
      vec2 p = vWp.xz * 0.025;
      float t = uTime * 0.05;
      float a = fbm(p + vec2(t, -t * 0.7));
      float b = fbm(p * 1.7 + a * 1.6 - vec2(t * 0.6, t));
      float vein = pow(1.0 - abs(b * 2.0 - 1.0), 10.0);
      vec3 crust = mix(vec3(0.05,0.008,0.004), vec3(0.32,0.05,0.01), a);
      vec3 col = crust + vec3(2.6,0.75,0.12) * vein + vec3(0.9,0.18,0.02) * pow(a, 3.0);
      gl_FragColor = vec4(col, 1.0);
      #include <fog_fragment>
    }`,
});
{
  const lava = new THREE.Mesh(new THREE.RingGeometry(149, 900, 128, 1), lavaMat);
  lava.rotation.x = -Math.PI / 2;
  lava.position.y = -4;
  scene.add(lava);
}

// ---------- landmarks ----------
const STOP_ANG = (i) => Math.PI + 0.55 + i * 0.85; // ring i landmark angle (spirals down)
const landmarks = [];
function place(ring, build, cfg) {
  const ang = STOP_ANG(ring);
  const rc = (R(ring) + R(ring + 1)) / 2 + (cfg.dr || 0);
  const x = rc * Math.sin(ang), z = rc * Math.cos(ang);
  const g = new THREE.Group();
  g.position.set(x, terrainY(rc, x, z) - 0.3, z);
  g.rotation.y = ang + Math.PI; // local +z faces the pit
  build(g);
  scene.add(g);
  landmarks.push({ ring, ang, rc, pos: g.position.clone(), cfg, g });
  return g;
}

// Golden Gate: the gate of hell, spanning the lava strait
const updaters = [];
{
  const red = mat(0xb3341f, { emissive: 0xff2a08, emissiveIntensity: 0.35, roughness: 0.6 });
  const g = new THREE.Group();
  const DECK = 12, Z0 = -390, Z1 = -158, TA = -330, TB = -215, TOP = 62;
  g.add(box(14, 1.6, Z1 - Z0, red, 0, DECK, (Z0 + Z1) / 2));
  for (const tz of [TA, TB]) {
    for (const sx of [-6.5, 6.5]) {
      g.add(box(2.6, TOP + 4, 2.6, red, sx, (TOP + 4) / 2 - 4, tz));
      fire(g, sx, TOP, tz, 4);
    }
    for (const py of [DECK + 8, 30, 44, 56, TOP]) g.add(box(15, 2, 1.6, red, 0, py, tz));
    blinker(g, 0, TOP + 3, tz, 0xff2010, 4);
  }
  const cableMat = glowMat(0xff4a12, 1.6);
  for (const sx of [-6.5, 6.5]) {
    const pts = [];
    const segs = [[Z0, DECK + 2, TA, TOP], [TA, TOP, TB, TOP], [TB, TOP, Z1, DECK + 2]];
    for (const [za, ya, zb, yb] of segs) {
      const main = za === TA;
      for (let k = 0; k <= 30; k++) {
        const f = k / 30;
        const sag = main ? (1 - Math.pow(2 * f - 1, 2)) * (TOP - DECK - 4) : Math.sin(f * Math.PI) * 4;
        pts.push(new THREE.Vector3(sx, ya + (yb - ya) * f - sag, za + (zb - za) * f));
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.45, 6), cableMat));
    const sv = [];
    for (let k = 0; k <= 120; k++) {
      const p = curve.getPoint(k / 120);
      if (p.y - DECK > 2.5) sv.push(p.x, p.y, p.z, p.x, DECK + 0.8, p.z);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sv, 3));
    g.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xff7a40, transparent: true, opacity: 0.55 })));
  }
  // headland on the Marin side
  const head = new THREE.Mesh(new THREE.ConeGeometry(70, 34, 24), mat(0x2a1410));
  head.position.set(-10, 4, -440); head.scale.z = 0.6;
  g.add(head);
  // car taillights crawling across forever
  const cars = new THREE.Group(); g.add(cars);
  for (let k = 0; k < 22; k++) {
    const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: k % 2 ? 0xff2a1a : 0xffd090, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    c.scale.setScalar(1.6); c.userData = { lane: k % 2 ? 2.5 : -2.5, off: Math.random() };
    cars.add(c);
  }
  updaters.push((t) => {
    for (const c of cars.children) {
      const f = (c.userData.off + t * 0.012 * (c.userData.lane > 0 ? 1 : -1) + 10) % 1;
      c.position.set(c.userData.lane, DECK + 1.6, Z0 + (Z1 - Z0) * f);
    }
  });
  scene.add(g);
  landmarks.unshift({ ring: -1, gate: true, g });
}

// Circle I: Fisherman's Wharf, the crab wheel and the piers
place(0, (g) => {
  const wood = mat(0x4a2a1c), neon = glowMat(0xff6a20, 2.2);
  g.add(box(1, 12, 1, wood, -5.5, 6, 0), box(1, 12, 1, wood, 5.5, 6, 0));
  const wheel = new THREE.Group(); wheel.position.set(0, 13.5, 0); g.add(wheel);
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(5, 0.45, 8, 48), neon));
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.22, 8, 40), glowMat(0x7fd2ff, 1.4)));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2;
    wheel.add(rod(new THREE.Vector3(0, 0, 0), new THREE.Vector3(Math.cos(a) * 6.2, Math.sin(a) * 6.2, 0), 0.18, neon));
  }
  const crab = new THREE.Mesh(new THREE.SphereGeometry(1.8, 16, 10), glowMat(0xff3010, 2));
  crab.scale.set(1.2, 0.7, 0.5); wheel.add(crab);
  updaters.push((t) => { wheel.rotation.z = t * 0.25; });
  for (let k = -1; k <= 1; k++) g.add(box(3.5, 0.8, 14, wood, k * 9, 0.4, -9));
  // the eternal chowder line
  for (let k = 0; k < 14; k++) {
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.35, 1, 3, 6), mat(0x140805));
    p.position.set(-10 + k * 1.3, 0.9, 5 + Math.sin(k) * 0.6); g.add(p);
  }
  fire(g, -12, 0, 2, 3); fire(g, 12, 0, -1, 3.5);
}, { look: 10, up: 12, back: 26, side: -0.22 });

// Circle II: Lombard Street, eight switchbacks of brake lights
place(1, (g) => {
  const slope = Math.atan2(8.5, 18);
  const ramp = box(13, 1.2, 21, mat(0x2c1a12), 0, 4.4, -1); ramp.rotation.x = slope; g.add(ramp);
  const pts = [];
  for (let k = 0; k <= 8; k++) {
    const z = -10 + (k / 8) * 18;
    pts.push(new THREE.Vector3(k % 2 ? 4 : -4, 9.6 - (z + 10) * Math.tan(slope), z));
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.9);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 200, 0.7, 6), mat(0x120806, { emissive: 0x5a0a04, emissiveIntensity: 0.6 })));
  const lights = [];
  for (let k = 0; k < 10; k++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff1a0a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    s.scale.setScalar(1.8); s.userData.off = k / 10; g.add(s); lights.push(s);
  }
  updaters.push((t) => {
    for (const s of lights) s.position.copy(curve.getPoint((s.userData.off + t * 0.03) % 1)).add(new THREE.Vector3(0, 0.9, 0));
  });
  for (const [x, z] of [[-9, 2], [9, -3], [-8, 8]]) fire(g, x, 0, z, 3);
}, { look: 5, up: 13, back: 24, side: -0.25 });

// Circle III: the Ferry Building, its clock running backwards
place(2, (g) => {
  const stone = mat(0xb49a7e, { emissive: 0x3a0a02, emissiveIntensity: 0.4 });
  const fb = box(24, 4.5, 5, stone, 0, 2.25, 0); g.add(fb);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(23, 1.4), new THREE.MeshBasicMaterial({ map: windowTex(16, 1, 0.9), toneMapped: false, color: 0xffffff }));
  strip.position.set(0, 2.5, 2.52); g.add(strip);
  g.add(box(3, 15, 3, stone, 0, 7.5, 0), box(3.6, 3, 3.6, stone, 0, 15.5, 0));
  const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4, 4), stone);
  cap.position.y = 19; cap.rotation.y = Math.PI / 4; g.add(cap);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.25, 32), glowMat(0xffc070, 1.8));
  face.position.set(0, 15.5, 1.82); g.add(face);
  const hand = (len) => { const h = box(0.18, len, 0.05, new THREE.MeshBasicMaterial({ color: 0x1a0500 })); h.geometry.translate(0, len / 2, 0); h.position.set(0, 15.5, 1.86); g.add(h); return h; };
  const hm = hand(1.05), hh = hand(0.7);
  updaters.push((t) => { hm.rotation.z = t * 2.4; hh.rotation.z = t * 0.2; });
  for (const x of [-10, -5, 5, 10]) fire(g, x, 4.5, 0, 2.2);
  blinker(g, 0, 21.5, 0, 0xff3010, 2);
}, { look: 9, up: 11, back: 24, side: -0.2 });

// Circle IV: the Transamerica Pyramid
place(3, (g) => {
  const wt = windowTex(10, 40, 0.5);
  wt.wrapS = wt.wrapT = THREE.RepeatWrapping;
  const pm = mat(0xd8cfc4, { emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 1.3 });
  const pyr = new THREE.Mesh(new THREE.ConeGeometry(4.6, 40, 4, 1), pm);
  pyr.rotation.y = Math.PI / 4; pyr.position.y = 20; g.add(pyr);
  g.add(box(2.2, 7, 7.6, pm, 0, 30, 0));
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.4, 7, 4), pm);
  spire.position.y = 43; g.add(spire);
  blinker(g, 0, 46.8, 0, 0xff2010, 3);
  // boulders of equity
  const rocks = [];
  for (let k = 0; k < 5; k++) {
    const r = new THREE.Mesh(new THREE.IcosahedronGeometry(1.4, 0), mat(0x5a3a20, { emissive: 0xffaa30, emissiveIntensity: 0.25, metalness: 0.6, roughness: 0.4 }));
    r.userData.ph = k * 1.3; g.add(r); rocks.push(r);
  }
  updaters.push((t) => rocks.forEach((r, k) => {
    const f = (Math.sin(t * 0.4 + r.userData.ph) + 1) / 2;
    r.position.set(-9 + k * 4.5, 1.4 + f * 2.5, 7 - f * 6); r.rotation.x = t * 0.6 * (k % 2 ? 1 : -1);
  }));
  fire(g, -7, 0, -4, 3); fire(g, 8, 0, -2, 3.5);
}, { look: 20, up: 16, back: 44, side: -0.3 });

// Circle V: the N-Judah stop on the Styx
place(4, (g) => {
  const body = mat(0xd8c9a8, { roughness: 0.6 });
  const car = new THREE.Group(); car.position.set(-2, 0, -2); g.add(car);
  car.add(box(11, 3, 3, body, 0, 2.2, 0), box(11, 0.6, 3.05, mat(0x9a1a14), 0, 1.2, 0));
  const win = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.1), new THREE.MeshBasicMaterial({ map: windowTex(9, 1, 1, '255,220,150'), toneMapped: false }));
  win.position.set(0, 2.8, 1.53); car.add(win);
  car.add(box(0.2, 0.2, 0.2, glowMat(0xffeeaa, 3), 5.6, 2.6, 0));
  const rails = glowMat(0xff5018, 1.5);
  g.add(box(30, 0.15, 0.2, rails, 0, 0.3, -2.8), box(30, 0.15, 0.2, rails, 0, 0.3, -1.2));
  // stop sign: next train in infinity minutes
  g.add(box(0.25, 6, 0.25, mat(0x333333), 7, 3, 2));
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.2), new THREE.MeshBasicMaterial({
    toneMapped: false, map: canvasTex(256, 112, (c, w, h) => {
      c.fillStyle = '#100402'; c.fillRect(0, 0, w, h);
      c.strokeStyle = '#ff7a20'; c.lineWidth = 4; c.strokeRect(4, 4, w - 8, h - 8);
      c.fillStyle = '#ffb040'; c.font = 'bold 40px monospace'; c.textBaseline = 'middle';
      c.fillText('N', 22, h / 2); c.fillText('∞ min', 96, h / 2);
    }),
  }));
  sign.position.set(7, 6.8, 2.15); g.add(sign);
  // the sullen, waiting in a Styx of their own
  for (let k = 0; k < 9; k++) {
    const p = new THREE.Mesh(new THREE.CapsuleGeometry(0.4, 1.1, 3, 6), mat(0x120604));
    p.position.set(-4 + k * 1.2, 1, 4 + (k % 3) * 0.5); p.rotation.z = (k % 2 ? 1 : -1) * 0.08; g.add(p);
  }
  fire(g, -11, 0, 3, 3);
}, { look: 4, up: 9, back: 20, side: -0.2 });

// Circle VI: the Painted Ladies, burning tombs in pastel
place(5, (g) => {
  const cols = [0xe8b4c8, 0xa8d8c8, 0xf2d48b, 0xb8c6ec, 0xe9a37a, 0xc9e3a1, 0xd9b3e6];
  cols.forEach((c, k) => {
    const x = -11 + k * 3.7;
    const m = mat(c, { emissive: 0x401006, emissiveIntensity: 0.5 });
    g.add(box(3.3, 5.5, 4, m, x, 2.75, 0));
    const roof = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.8, 4), mat(0x2a1a1a));
    roof.position.set(x, 6.9, 0); roof.rotation.y = Math.PI / 4; roof.scale.z = 0.9; g.add(roof);
    const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), glowMat(0xff8a30, 1.6));
    w.position.set(x, 3, 2.02); g.add(w);
    fire(g, x, 7.4, 0, 2.6 + (k % 3) * 0.5);
  });
  const hill = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x24140e));
  hill.scale.y = 0.45; hill.position.set(0, -1, -12); g.add(hill);
}, { look: 5, up: 9, back: 22, side: -0.18 });

// Circle VII: California Street, a cable car that only goes down
place(6, (g) => {
  const slope = Math.atan2(10, 22);
  const ramp = box(7, 1.2, 24, mat(0x2a1812), 0, 5, -1); ramp.rotation.x = slope; g.add(ramp);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(2, 24), glowMat(0xff4a10, 1.8));
  river.rotation.x = -Math.PI / 2 + slope; river.position.set(-2.4, 5.7, -1); g.add(river);
  const car = new THREE.Group(); g.add(car);
  car.add(box(2.8, 2.6, 5.5, mat(0x7a1c12, { roughness: 0.5 }), 0, 1.3, 0), box(3.1, 0.3, 6, mat(0x1a0a06), 0, 2.75, 0));
  const w = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 0.9), new THREE.MeshBasicMaterial({ map: windowTex(5, 1, 1, '255,210,140'), toneMapped: false, side: THREE.DoubleSide }));
  w.rotation.y = Math.PI / 2; w.position.set(1.42, 1.8, 0); car.add(w);
  car.add(box(0.4, 0.4, 0.2, glowMat(0xfff0c0, 3), 0, 1.6, 2.8));
  updaters.push((t) => {
    const f = (t * 0.06) % 1;
    const zz = -11 + f * 20;
    car.position.set(1.4, 5.7 - Math.tan(slope) * zz + 0.1, zz);
    car.rotation.x = slope;
  });
  fire(g, -6, 0, 6, 3); fire(g, 6, 0, -6, 3.5);
}, { look: 6, up: 12, back: 26, side: -0.25 });

// Circle VIII: Salesforce Tower, crown of flame
place(7, (g) => {
  const wt = windowTex(12, 60, 0.4, '255,190,120');
  const tm = mat(0xbfc6cc, { metalness: 0.5, roughness: 0.35, emissive: 0xffffff, emissiveMap: wt, emissiveIntensity: 1.1 });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.8, 72, 40), tm);
  tower.position.y = 36; tower.scale.z = 0.78; g.add(tower);
  const crownMat = glowMat(0xff5010, 2.2);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(3.5, 3.6, 7, 40, 1, true), crownMat);
  crown.position.y = 75.5; crown.scale.z = 0.78; g.add(crown);
  updaters.push((t) => crownMat.color.setRGB(2.2 + Math.sin(t * 7) * 0.5, 0.5 + Math.sin(t * 3.1) * 0.2, 0.08));
  for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; fire(g, Math.cos(a) * 2.5, 78, Math.sin(a) * 2, 4); }
  // pitch decks, burning in their ditches
  for (let k = 0; k < 8; k++) {
    const d = box(2.2, 1.4, 0.1, glowMat(0xffe0b0, 1.2), rand(-10, 10), rand(1, 4), rand(2, 8));
    d.rotation.set(rand(-0.5, 0.5), rand(0, 3), rand(-0.5, 0.5)); g.add(d);
    updaters.push((t) => { d.position.y += Math.sin(t + k) * 0.004; d.rotation.y += 0.004; });
  }
}, { look: 52, up: 34, back: 36, side: -0.28 });

// Circle IX: Sutro Tower, locked in the frozen lake
const ice = new THREE.Group();
{
  ice.position.y = PIT_Y + 0.3;
  const lake = new THREE.Mesh(new THREE.CircleGeometry(24.5, 64), mat(0x9fc7e6, { roughness: 0.12, metalness: 0.2, emissive: 0x16385a, emissiveIntensity: 0.8 }));
  lake.rotation.x = -Math.PI / 2; ice.add(lake);
  const shard = mat(0xbfe2ff, { roughness: 0.1, transparent: true, opacity: 0.8, emissive: 0x2a5a8a, emissiveIntensity: 0.6 });
  for (let k = 0; k < 34; k++) {
    const a = rand(0, Math.PI * 2), r = rand(10, 23), h = rand(2, 9);
    const c = new THREE.Mesh(new THREE.ConeGeometry(rand(0.6, 1.6), h, 5), shard);
    c.position.set(Math.cos(a) * r, h / 2 - 0.5, Math.sin(a) * r); c.rotation.set(rand(-0.3, 0.3), 0, rand(-0.3, 0.3));
    ice.add(c);
  }
  const steel = mat(0xc23a2a, { metalness: 0.4, roughness: 0.5, emissive: 0x401010, emissiveIntensity: 0.5 });
  const white = mat(0xe8e8f0, { metalness: 0.3, roughness: 0.4 });
  const base = [], waist = [], tops = [];
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2 + 0.4;
    base.push(new THREE.Vector3(Math.cos(a) * 9, -2, Math.sin(a) * 9));
    waist.push(new THREE.Vector3(Math.cos(a) * 2.6, 30, Math.sin(a) * 2.6));
    tops.push(new THREE.Vector3(Math.cos(a) * 7.5, 47, Math.sin(a) * 7.5));
  }
  for (let k = 0; k < 3; k++) {
    for (let s = 0; s < 4; s++) {
      const a = base[k].clone().lerp(waist[k], s / 4), b = base[k].clone().lerp(waist[k], (s + 1) / 4);
      ice.add(rod(a, b, 0.7 - s * 0.1, s % 2 ? white : steel));
    }
    ice.add(rod(waist[k], tops[k], 0.4, steel));
    ice.add(rod(tops[k], tops[(k + 1) % 3], 0.25, white));
    ice.add(rod(waist[k], waist[(k + 1) % 3], 0.3, white));
    const mid = base[k].clone().lerp(waist[k], 0.5), mid2 = base[(k + 1) % 3].clone().lerp(waist[(k + 1) % 3], 0.5);
    ice.add(rod(mid, mid2, 0.25, white));
    blinker(ice, tops[k].x, tops[k].y + 0.8, tops[k].z, 0xff2010, 3.2);
    blinker(ice, waist[k].x * 1.4, waist[k].y, waist[k].z * 1.4, 0xff2010, 2.2);
  }
  scene.add(ice);
}

// ---------- hang the drawings ----------
{
  const loader = new THREE.TextureLoader();
  const anchorFor = (ch) => (ch <= 8 ? landmarks[ch].g : ch === 9 ? ice : scene);
  for (const d of DRAWINGS) {
    loader.load(d.src, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      const aspect = tex.image.width / tex.image.height;
      const h = d.height || 6, w = h * aspect;
      const glow = d.glow || 0;
      const m = new THREE.MeshBasicMaterial({
        map: tex, transparent: true, alphaTest: 0.04, side: THREE.DoubleSide, depthWrite: false,
        color: new THREE.Color(1, 1, 1).multiplyScalar(1 + glow * 1.5), toneMapped: glow === 0,
      });
      const geo = new THREE.PlaneGeometry(w, h); geo.translate(0, h / 2, 0); // stand on its feet
      const mesh = new THREE.Mesh(geo, m);
      const [x, y, z] = d.at || [0, 0, 0];
      mesh.position.set(x, y, z);
      mesh.renderOrder = 2;
      anchorFor(d.chapter ?? 1).add(mesh);
      const base = mesh.position.y, ph = Math.random() * 6, sway = d.sway ?? 1;
      updaters.push((t) => {
        if (d.face !== 'fixed') {
          mesh.parent.worldToLocal(tmpFace.copy(camera.position));
          mesh.rotation.y = Math.atan2(tmpFace.x - mesh.position.x, tmpFace.z - mesh.position.z);
        }
        if (!reduced && sway) {
          mesh.position.y = base + Math.sin(t * 1.3 + ph) * 0.15 * h * 0.1 * sway;
          mesh.rotation.z = Math.sin(t * 0.9 + ph) * 0.04 * sway;
        }
      });
    }, undefined, () => console.info(`Inferno: skipped ${d.src} (not found)`));
  }
}

// ---------- Karl the Fog ----------
const fogs = [];
function fogPuff(x, y, z, s, tint) {
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex, color: tint, transparent: true, opacity: 0.55, depthWrite: false }));
  sp.position.set(x, y, z); sp.scale.set(s, s * 0.55, 1);
  sp.userData = { x, z, sp: rand(0.5, 1.5) };
  scene.add(sp); fogs.push(sp);
}
for (let k = 0; k < 40; k++) fogPuff(rand(-120, 120), rand(4, 22), rand(-460, -170), rand(40, 80), 0x7a3a2a);
for (let i = 0; i < RINGS; i++) {
  for (let k = 0; k < 5; k++) {
    const a = rand(0, Math.PI * 2), r = R(i) - rand(2, 12);
    fogPuff(r * Math.sin(a), Y(i) + rand(6, 16), r * Math.cos(a), rand(26, 48), i > 6 ? 0x5a6a80 : 0x6a2a1a);
  }
}
for (let k = 0; k < 10; k++) { const a = rand(0, 6.3), r = rand(4, 20); fogPuff(Math.cos(a) * r, PIT_Y + rand(3, 12), Math.sin(a) * r, rand(20, 34), 0x9ab4d0); }

// ---------- embers, snow, stars ----------
function points(n, fn, color, size, blend = THREE.AdditiveBlending, fog = true) {
  const p = new Float32Array(n * 3), v = new Float32Array(n);
  for (let k = 0; k < n; k++) { const q = fn(k); p.set(q, k * 3); v[k] = rand(0.5, 1.5); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const m = new THREE.PointsMaterial({ map: glowTex, color, size, transparent: true, depthWrite: false, blending: blend, fog, sizeAttenuation: true });
  const pts = new THREE.Points(g, m);
  pts.userData.v = v; scene.add(pts);
  return pts;
}
const emberSpawn = () => { const a = rand(0, Math.PI * 2), r = Math.sqrt(Math.random()) * 220; return [Math.sin(a) * r, rand(-95, 60), Math.cos(a) * r - (Math.random() < 0.3 ? 200 : 0)]; };
const embers = points(innerWidth < 700 ? 1400 : 2600, emberSpawn, new THREE.Color(1.6, 0.55, 0.15), 1.1);
const snow = points(700, () => { const a = rand(0, 6.3), r = rand(0, 24); return [Math.cos(a) * r, rand(PIT_Y, PIT_Y + 45), Math.sin(a) * r]; }, 0xcfe6ff, 0.7, THREE.NormalBlending);
const stars = points(1800, () => {
  const u = rand(0.15, 1), a = rand(0, Math.PI * 2), r = 900;
  return [Math.cos(a) * Math.sqrt(1 - u * u) * r, u * r, Math.sin(a) * Math.sqrt(1 - u * u) * r];
}, 0xfff4e8, 3.2, THREE.AdditiveBlending, false);
stars.material.opacity = 0;

// ---------- camera path ----------
const stops = [];
stops.push({ cam: new THREE.Vector3(-58, 26, -430), look: new THREE.Vector3(0, 30, -265) });
for (const L of landmarks) {
  if (L.gate) continue;
  const { ang, rc, pos, cfg } = L;
  const a = ang + cfg.side, r = rc - cfg.back;
  stops.push({
    cam: new THREE.Vector3(r * Math.sin(a), pos.y + cfg.up, r * Math.cos(a)),
    look: pos.clone().add(new THREE.Vector3(0, cfg.look, 0)),
  });
}
{
  const a = STOP_ANG(8);
  stops.push({ cam: new THREE.Vector3(22 * Math.sin(a), PIT_Y + 32, 22 * Math.cos(a)), look: new THREE.Vector3(0, PIT_Y + 16, 0) });
  stops.push({ cam: new THREE.Vector3(0, 24, 30), look: new THREE.Vector3(-60, 260, -320) });
}
const camCurve = new THREE.CatmullRomCurve3(stops.map((s) => s.cam), false, 'centripetal');
const lookCurve = new THREE.CatmullRomCurve3(stops.map((s) => s.look), false, 'centripetal');
const N = stops.length; // 11, one per chapter

// per-chapter atmosphere: fog colour, density, hemisphere sky, ground
const ATM = [
  [0x2a0904, 0.0042], [0x2c0a05, 0.0055], [0x300b05, 0.006], [0x320b05, 0.0062], [0x340b05, 0.0064],
  [0x2e0904, 0.0068], [0x2a0804, 0.007], [0x260704, 0.0072], [0x1e0705, 0.0068], [0x0d1a2a, 0.011], [0x05030a, 0.0012],
].map(([c, d]) => ({ c: new THREE.Color(c), d }));

// ---------- post ----------
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth / 2, innerHeight / 2), 0.95, 0.55, 0.62);
composer.addPass(bloom);
composer.addPass(new OutputPass());

// ---------- HUD ----------
const rail = document.getElementById('rail');
rail.innerHTML = CHAPTERS.map((c, i) => `<button data-i="${i}" aria-label="${c.n}: ${c.t}">${c.n}</button>`).join('');
const railBtns = [...rail.querySelectorAll('button')];
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
rail.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return;
  scrollTo({ top: (b.dataset.i / (N - 1)) * maxScroll(), behavior: reduced ? 'auto' : 'smooth' });
});
const card = document.getElementById('card'), cn = document.getElementById('cn'), ct = document.getElementById('ct'), cq = document.getElementById('cq');
const hint = document.getElementById('hint'), bar = document.getElementById('bar');
let shown = 0, swapT;
function showChapter(i) {
  if (i === shown) return;
  shown = i;
  railBtns.forEach((b, k) => b.classList.toggle('on', k === i));
  clearTimeout(swapT);
  card.classList.add('swap');
  swapT = setTimeout(() => {
    cn.textContent = CHAPTERS[i].n; ct.textContent = CHAPTERS[i].t; cq.textContent = CHAPTERS[i].q;
    card.classList.remove('swap');
  }, reduced ? 0 : 350);
}
railBtns[0].classList.add('on');

// ---------- sound: a low infernal drone, synthesized ----------
let audio = null;
const soundBtn = document.getElementById('sound');
soundBtn.addEventListener('click', async () => {
  try {
    if (!audio) {
      const ctx = new AudioContext();
      const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; lp.connect(master);
      for (const f of [55, 55.6, 82.4]) {
        const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.value = 0.12; o.connect(g).connect(lp); o.start();
      }
      const len = ctx.sampleRate * 4, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let k = 0; k < len; k++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[k] = last * 3.5 + (Math.random() < 0.0004 ? rand(-0.8, 0.8) : 0); }
      const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
      const ng = ctx.createGain(); ng.gain.value = 0.9; src.connect(ng).connect(master); src.start();
      audio = { ctx, master, lp, on: false };
    }
    audio.on = !audio.on;
    if (audio.on) await audio.ctx.resume();
    audio.master.gain.setTargetAtTime(audio.on ? 0.5 : 0, audio.ctx.currentTime, 0.4);
    soundBtn.textContent = audio.on ? 'Sound on' : 'Sound off';
    soundBtn.setAttribute('aria-pressed', String(audio.on));
  } catch (e) { soundBtn.textContent = 'No sound here'; }
});

// ---------- loop ----------
let u = 0, uTarget = 0;
const readScroll = () => { uTarget = clamp01(scrollY / Math.max(1, maxScroll())) * (N - 1); };
addEventListener('scroll', readScroll, { passive: true });
readScroll(); u = uTarget;
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); composer.setSize(innerWidth, innerHeight);
  readScroll();
});

const tmpL = new THREE.Vector3(), fogC = new THREE.Color(), cold = new THREE.Color(0x0d1a2a);
const clock = new THREE.Clock();
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  U.time.value = t; lavaMat.uniforms.uTime.value = t;
  u += (uTarget - u) * (reduced ? 1 : 1 - Math.pow(0.0015, dt));
  const seg = Math.min(N - 2, Math.floor(u)), f = u - seg;
  const e = smooth(clamp01((f - 0.18) / 0.64));
  const p = (seg + e) / (N - 1);
  camera.position.copy(camCurve.getPoint(p));
  tmpL.copy(lookCurve.getPoint(p));
  if (!reduced) camera.position.y += Math.sin(t * 0.7) * 0.25;
  camera.lookAt(tmpL);

  // atmosphere follows the descent
  const A = ATM[seg], B = ATM[seg + 1];
  fogC.copy(A.c).lerp(B.c, e);
  scene.fog.color.copy(fogC); scene.background.copy(fogC);
  scene.fog.density = A.d + (B.d - A.d) * e;
  const chill = clamp01((-camera.position.y - 70) / 20) * (seg >= 9 ? 1 - e : 1);
  pitLight.intensity = chill * 140;
  hemi.color.copy(new THREE.Color(0x3a0d08)).lerp(cold, chill);
  stars.material.opacity = seg === 9 ? e : 0;
  bar.style.width = `${(u / (N - 1)) * 100}%`;
  hint.style.opacity = u > 0.15 ? 0 : 1;
  showChapter(Math.round(u));
  if (audio && audio.on) audio.lp.frequency.setTargetAtTime(chill > 0.5 ? 140 : 260 + seg * 25, audio.ctx.currentTime, 0.5);

  if (!reduced) {
    const ep = embers.geometry.attributes.position, ev = embers.userData.v;
    for (let k = 0; k < ep.count; k++) {
      let y = ep.getY(k) + ev[k] * 5 * dt;
      if (y > 70) { const q = emberSpawn(); ep.setXYZ(k, q[0], -60 + Math.random() * 40, q[2]); continue; }
      ep.setY(k, y); ep.setX(k, ep.getX(k) + Math.sin(t + k) * dt * 0.8);
    }
    ep.needsUpdate = true;
    const sp = snow.geometry.attributes.position, sv = snow.userData.v;
    for (let k = 0; k < sp.count; k++) {
      let y = sp.getY(k) - sv[k] * 2.2 * dt;
      if (y < PIT_Y) y = PIT_Y + 45;
      sp.setY(k, y); sp.setX(k, sp.getX(k) + Math.sin(t * 0.5 + k) * dt * 0.4);
    }
    sp.needsUpdate = true;
    for (const fz of fogs) fz.position.x = fz.userData.x + Math.sin(t * 0.05 * fz.userData.sp + fz.userData.z) * 12;
  }
  for (const fi of fires) {
    const { s, ph, y } = fi.userData;
    const k = 0.85 + 0.2 * Math.sin(t * 9 + ph) + 0.1 * Math.sin(t * 23 + ph * 2);
    fi.scale.set(s * (0.9 + 0.1 * Math.sin(t * 6 + ph)), s * 2 * k, 1);
    fi.position.y = y + (k - 1) * s * 0.5;
  }
  for (const b of blinkers) b.material.opacity = Math.sin(t * 2.2 + b.userData.ph) > 0.2 ? 1 : 0.08;
  for (const fn of updaters) fn(t, dt);

  composer.render(dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(() => {
  frame();
  document.getElementById('load').classList.add('done');
});

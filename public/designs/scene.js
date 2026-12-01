// Shared scene for the stile models: sky, light, ground, the oak, the fence and the grass.
// Each design page calls createScene(cfg), builds its own stile with the returned functions, then start(views).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { declutter } from './declutter.js';

export { THREE };

export function createScene(cfg = {}){
let seed = 20261130;
function rnd(){ seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
const TAU = Math.PI * 2;
const gauss = () => { let u = 0, v = 0; while (!u) u = rnd(); while (!v) v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };

const app = document.getElementById('app');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
app.appendChild(renderer.domElement);
const labelRenderer = new CSS2DRenderer();
labelRenderer.setSize(innerWidth, innerHeight);
Object.assign(labelRenderer.domElement.style, { position: 'absolute', top: '0', left: '0', pointerEvents: 'none' });
app.appendChild(labelRenderer.domElement);

const scene = new THREE.Scene();
const fogColor = new THREE.Color(0xd6dcda);
scene.fog = new THREE.Fog(fogColor, 14, 80);
const camera = new THREE.PerspectiveCamera(45, innerWidth / innerHeight, 0.02, 500);
camera.position.set(2.2, 1.45, 2.4);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0.35, 0.55, 0);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.495;
controls.minDistance = 0.35;
controls.maxDistance = 30;

// ---------- sky ----------
scene.add(new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { hor: { value: fogColor }, zen: { value: new THREE.Color(0x93a6ba) }, cloud: { value: new THREE.Color(0xeceeed) }, dark: { value: new THREE.Color(0x9aa1a3) } },
  vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `uniform vec3 hor; uniform vec3 zen; uniform vec3 cloud; uniform vec3 dark; varying vec3 vDir;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
    float fbm(vec2 p){ float s = 0., a = .5; for(int i=0;i<6;i++){ s += a*n(p); p *= 2.03; a *= .5; } return s; }
    void main(){
      float y = clamp(vDir.y, 0., 1.);
      vec3 c = mix(hor, zen, pow(y, 0.55));
      vec2 uv = vDir.xz / (vDir.y + 0.12) * 1.2;
      float cl = fbm(uv + vec2(4., 1.));
      float m = smoothstep(0.0, 0.22, y);
      c = mix(c, cloud, smoothstep(0.38, 0.72, cl) * 0.85 * m);
      c = mix(c, dark, smoothstep(0.62, 0.95, cl) * 0.4 * m);
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`
})));

// ---------- lights ----------
scene.add(new THREE.HemisphereLight(0xe4ebf0, 0x4d5a36, 1.35));
const sun = new THREE.DirectionalLight(0xfff1df, 2.1);
sun.position.set(4.3, 7.5, 5.2);
sun.target.position.set(0.2, 0, 0);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -3.2, right: 3.2, top: 3.2, bottom: -3.2, near: 1, far: 22 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.015;
sun.shadow.radius = 4;
scene.add(sun, sun.target);

// ---------- canvas textures ----------
function canvas(w, h){ const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, srgb = true){ const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); return t; }

function woodCanvas(base, dark, light){
  const [c, g] = canvas(1024, 256);
  g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 45; i++){ const y = rnd() * 256, hh = 3 + rnd() * 28; g.fillStyle = `rgba(${rnd() < .5 ? dark : light},${0.04 + rnd() * 0.07})`; g.fillRect(0, y, 1024, hh); }
  for (let i = 0; i < 300; i++){
    const y0 = rnd() * 256, amp = rnd() * 5, f = TAU * (1 + Math.floor(rnd() * 4)) / 1024, ph = rnd() * TAU;
    g.strokeStyle = `rgba(${dark},${0.05 + rnd() * 0.22})`; g.lineWidth = 0.4 + rnd() * 1.5; g.beginPath();
    for (let x = 0; x <= 1024; x += 8){ const y = y0 + Math.sin(x * f + ph) * amp; x ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  for (let k = 0; k < 3; k++){
    const kx = 60 + rnd() * 900, ky = 30 + rnd() * 196, kr = 4 + rnd() * 7;
    const gr = g.createRadialGradient(kx, ky, 0, kx, ky, kr * 2.6);
    gr.addColorStop(0, `rgba(${dark},.85)`); gr.addColorStop(.45, `rgba(${dark},.35)`); gr.addColorStop(1, `rgba(${dark},0)`);
    g.fillStyle = gr; g.beginPath(); g.ellipse(kx, ky, kr * 2.6, kr * 1.1, 0, 0, TAU); g.fill();
  }
  for (let i = 0; i < 9000; i++){ g.fillStyle = `rgba(${rnd() < .5 ? dark : light},${rnd() * 0.08})`; g.fillRect(rnd() * 1024, rnd() * 256, 1 + rnd() * 3, 1); }
  return c;
}
const timberCanvas = woodCanvas('186,176,128', '96,84,46', '236,228,190');   // tanalised pine
const greyCanvas = woodCanvas('132,128,118', '62,60,56', '196,192,182');     // weathered fence posts

function barkCanvas(){
  const [c, g] = canvas(512, 1024);
  g.fillStyle = '#6a6157'; g.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 2200; i++){ const v = 80 + rnd() * 60; g.fillStyle = `rgba(${v},${v - 6},${v - 14},.25)`; g.fillRect(rnd() * 512, rnd() * 1024, 6 + rnd() * 18, 14 + rnd() * 50); }
  const stroke = (x0, w, col, k, amp, ph) => {
    for (const off of [-512, 0, 512]){
      g.strokeStyle = col; g.lineWidth = w; g.beginPath();
      for (let y = 0; y <= 1024; y += 8){ const x = x0 + off + Math.sin(y * TAU * k / 1024 + ph) * amp + Math.sin(y * TAU * (k + 3) / 1024 + ph * 2) * amp * 0.4; y ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.stroke();
    }
  };
  for (let i = 0; i < 70; i++) stroke(rnd() * 512, 3 + rnd() * 8, `rgba(28,23,19,${0.55 + rnd() * 0.35})`, 1 + Math.floor(rnd() * 3), 4 + rnd() * 10, rnd() * TAU);
  for (let i = 0; i < 90; i++) stroke(rnd() * 512, 1 + rnd() * 2.5, `rgba(150,142,128,${0.25 + rnd() * 0.3})`, 1 + Math.floor(rnd() * 3), 3 + rnd() * 8, rnd() * TAU);
  for (let i = 0; i < 260; i++){ const x = rnd() * 512, y = rnd() * 1024, w = 6 + rnd() * 22; g.strokeStyle = `rgba(25,20,16,${0.3 + rnd() * 0.4})`; g.lineWidth = 1 + rnd() * 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + (rnd() - .5) * 6); g.stroke(); }
  for (let i = 0; i < 160; i++){ const x = rnd() * 512, y = rnd() * 1024, r = 3 + rnd() * 16; g.fillStyle = rnd() < .6 ? `rgba(140,156,118,${0.25 + rnd() * 0.3})` : `rgba(190,196,170,${0.2 + rnd() * 0.25})`; g.beginPath(); g.ellipse(x, y, r, r * (0.5 + rnd()), rnd() * 3, 0, TAU); g.fill(); }
  return c;
}

function groundCanvas(){
  const [c, g] = canvas(1024, 1024);
  g.fillStyle = '#4f6a31'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2500; i++){
    const x = rnd() * 1024, y = rnd() * 1024, r = 6 + rnd() * 50;
    const col = new THREE.Color().setHSL(0.2 + rnd() * 0.09, 0.3 + rnd() * 0.25, 0.18 + rnd() * 0.16);
    for (const dx of [-1024, 0, 1024]) for (const dy of [-1024, 0, 1024]){ g.fillStyle = `#${col.getHexString()}26`; g.beginPath(); g.arc(x + dx, y + dy, r, 0, TAU); g.fill(); }
  }
  for (let i = 0; i < 60000; i++){
    const x = rnd() * 1024, y = rnd() * 1024, a = rnd() * TAU, l = 2 + rnd() * 6;
    const col = new THREE.Color().setHSL(0.17 + rnd() * 0.12, 0.3 + rnd() * 0.3, 0.15 + rnd() * 0.3);
    g.strokeStyle = `#${col.getHexString()}`; g.globalAlpha = 0.5; g.lineWidth = 1;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  g.globalAlpha = 1;
  return c;
}

function patchCanvas(rgb, a){
  const [c, g] = canvas(256, 256);
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(.55, `rgba(${rgb},${a * 0.7})`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 1600; i++){ g.fillStyle = `rgba(0,0,0,${rnd() * 0.35})`; g.beginPath(); g.arc(rnd() * 256, rnd() * 256, 1 + rnd() * 6, 0, TAU); g.fill(); }
  return c;
}

function meshCanvas(){
  const [c, g] = canvas(128, 128);
  g.strokeStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.moveTo(0, 64); g.lineTo(64, 0); g.lineTo(128, 64); g.lineTo(64, 128); g.closePath(); g.stroke();
  for (const [x, y] of [[0,0],[128,0],[0,128],[128,128]]){ g.beginPath(); g.arc(x, y, 14, 0, TAU); g.stroke(); }
  return c;
}

function leafCanvas(){
  const [c, g] = canvas(128, 96);
  g.translate(10, 48);
  const pts = [];
  for (let i = 0; i <= 60; i++){
    const t = i / 60, w = Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.05)), 0.75) * 30 * (0.72 + 0.28 * Math.cos(t * TAU * 3.5 + 1.2));
    pts.push([t * 108, w]);
  }
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, 0);
  for (const [x, w] of pts) g.lineTo(x, -w);
  for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1] * 0.95);
  g.closePath(); g.fill();
  g.strokeStyle = 'rgba(120,110,100,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-8, 0); g.lineTo(104, 0); g.stroke();
  g.lineWidth = 1;
  for (let i = 1; i < 6; i++){ const x = i * 17; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 10, -18); g.moveTo(x, 0); g.lineTo(x + 10, 17); g.stroke(); }
  return c;
}

function webbingCanvas(){
  const [c, g] = canvas(64, 32);
  g.fillStyle = '#e8641c'; g.fillRect(0, 0, 64, 32);
  for (let x = 0; x < 64; x += 2){ g.fillStyle = `rgba(120,40,0,${0.15 + (x % 4 ? 0.1 : 0)})`; g.fillRect(x, 0, 1, 32); }
  g.fillStyle = 'rgba(40,20,10,.6)'; g.fillRect(0, 3, 64, 2); g.fillRect(0, 27, 64, 2);
  return c;
}

// ---------- materials ----------
const timberTexBase = tex(timberCanvas), greyTexBase = tex(greyCanvas);
const woodMats = new Map();
function woodMat(len, grey = false, vertical = false){
  const key = `${grey}|${vertical}|${len.toFixed(2)}`;
  if (woodMats.has(key)) return woodMats.get(key);
  const t = (grey ? greyTexBase : timberTexBase).clone(); t.needsUpdate = true;
  if (vertical){ t.center.set(.5, .5); t.rotation = Math.PI / 2; t.repeat.set(1, len / 1.1); }
  else t.repeat.set(len / 1.1, 1);
  t.offset.set(rnd(), rnd());
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: grey ? 0.95 : 0.82, bumpMap: t, bumpScale: 0.9 });
  woodMats.set(key, m);
  return m;
}
const barkTex = tex(barkCanvas());
barkTex.repeat.set(1, 1);
const barkMat = new THREE.MeshStandardMaterial({ map: barkTex, bumpMap: barkTex, bumpScale: 6, roughness: 0.97, color: 0xd8d2c8 });
const metalMat = new THREE.MeshStandardMaterial({ color: 0x7f8486, metalness: 0.75, roughness: 0.42 });
const darkMetal = new THREE.MeshStandardMaterial({ color: 0x4a4d4f, metalness: 0.6, roughness: 0.5 });
const wireMat = new THREE.MeshStandardMaterial({ color: 0x77706a, metalness: 0.65, roughness: 0.5 });
const pipeMat = new THREE.MeshStandardMaterial({ color: 0x2457b5, roughness: 0.45, metalness: 0.0, side: THREE.DoubleSide });
const tieMat = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.6 });
const meshTex = tex(meshCanvas(), false);
const antiSlipMat = new THREE.MeshStandardMaterial({ color: 0x9a9d9f, metalness: 0.6, roughness: 0.55, alphaMap: meshTex, alphaTest: 0.4, transparent: false, side: THREE.DoubleSide });

// ---------- ground ----------
const groundTex = tex(groundCanvas());
groundTex.repeat.set(70, 70);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ map: groundTex, roughness: 1 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);
function patch(rgb, a, x, z, sx, sz){
  const t = tex(patchCanvas(rgb, a)); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(sx, sz), new THREE.MeshStandardMaterial({ map: t, transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2 }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.002, z); m.receiveShadow = true; scene.add(m);
}
patch('62,52,38', 0.75, -0.55, -0.4, 2.6, 2.6);  // bare soil round the oak
for (const p of cfg.patches || []) patch(...p);

// ---------- the oak ----------
const CX = -0.55, CZ = -0.40;  // the oak sits on Side B, wires hard against its back edge
function trunkBase(th, y){
  const rb = 0.47 - 0.02 * y;
  const lobes = 1 + 0.05 * Math.sin(3 * th + 1) + 0.03 * Math.sin(5 * th + 2);
  const flare = 0.45 * Math.exp(-3.5 * y) * (0.6 + 0.4 * Math.max(0, Math.sin(4 * th + 0.5)));
  return rb * lobes * (1 + flare);
}
function trunkR(th, y){ return trunkBase(th, y) * (1 + 0.035 * Math.sin(31 * th + 0.6 * Math.sin(2.1 * y + 3 * th)) + 0.02 * Math.sin(73 * th + 1.3 * y)); }
{
  const R = 320, H = 130, y0 = -0.12, y1 = 3.9;
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= H; j++){
    const y = y0 + (y1 - y0) * j / H;
    const shrink = y > 3.0 ? 1 - (y - 3.0) * 0.28 : 1;
    for (let i = 0; i <= R; i++){
      const th = i / R * TAU, r = trunkR(th, y) * shrink;
      pos.push(CX + r * Math.cos(th), y, CZ + r * Math.sin(th));
      uv.push(i / R * 4, y / 1.25);
    }
  }
  for (let j = 0; j < H; j++) for (let i = 0; i < R; i++){ const a = j * (R + 1) + i, b = a + R + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  const trunk = new THREE.Mesh(geo, barkMat); trunk.castShadow = trunk.receiveShadow = true; scene.add(trunk);

  // bare winter limbs
  const parts = [];
  const up = new THREE.Vector3(0, 1, 0);
  function limb(start, dir, len, r, depth){
    const g = new THREE.CylinderGeometry(r * 0.72, r, len, Math.max(6, Math.round(r * 90)), 3, false);
    const uvA = g.attributes.uv; for (let k = 0; k < uvA.count; k++) uvA.setXY(k, uvA.getX(k) * Math.max(1, r * 9), uvA.getY(k) * len / 1.25);
    const q = new THREE.Quaternion().setFromUnitVectors(up, dir);
    const mid = start.clone().addScaledVector(dir, len / 2);
    g.applyMatrix4(new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1)));
    parts.push(g);
    if (depth <= 0) return;
    const end = start.clone().addScaledVector(dir, len * 0.97);
    const n = depth > 2 ? 2 : 3;
    for (let k = 0; k < n; k++){
      const d = dir.clone().add(new THREE.Vector3((rnd() - .5) * 1.3, (rnd() - .2) * 0.8, (rnd() - .5) * 1.3)).normalize();
      if (d.y < -0.15) d.y = -0.15;
      limb(end, d.normalize(), len * (0.62 + rnd() * 0.18), r * 0.62, depth - 1);
    }
  }
  const base = new THREE.Vector3(CX, 2.9, CZ);
  const dirs = [[0.9, 0.7, 0.3], [-0.8, 0.8, 0.4], [0.2, 0.75, -0.9], [-0.3, 0.9, -0.5], [0.1, 1, 0.1]];
  dirs.forEach(([x, y, z], k) => limb(base.clone().add(new THREE.Vector3(x * 0.12, k * 0.15, z * 0.12)), new THREE.Vector3(x, y, z).normalize(), 2.1 + rnd() * 0.6, k === 4 ? 0.3 : 0.23, 4));
  const limbs = new THREE.Mesh(mergeGeometries(parts), barkMat); limbs.castShadow = true; scene.add(limbs);
}


// ---------- timber (geometry built with long axis on x) ----------
function timber(len, h, w, { pos, rotY = 0, rotZ = 0, vertical = false, grey = false, add = true }){
  const geo = new RoundedBoxGeometry(len, h, w, 2, Math.min(0.006, h / 4, w / 4));
  const m = new THREE.Mesh(geo, woodMat(len, grey));
  if (vertical) m.rotation.z = Math.PI / 2; else m.rotation.set(0, rotY, rotZ, 'YXZ');
  m.position.set(...pos); m.castShadow = m.receiveShadow = true; if (add) scene.add(m); return m;
}
function post(x, z, top, { size = 0.1, depth = 0 } = {}){
  return timber(top + depth, size, size, { pos: [x, (top - depth) / 2, z], vertical: true });
}
function roundPost(r, y0, y1, x, z, grey){
  const g = new THREE.CylinderGeometry(r * 0.96, r, y1 - y0, 20, 1);
  const m = new THREE.Mesh(g, woodMat(y1 - y0, grey, true));
  m.position.set(x, (y0 + y1) / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
const boltGeo = new THREE.CylinderGeometry(0.013, 0.013, 0.009, 6);
const washerGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.003, 18);
function bolt(x, y, z, axis, s = 1){
  for (const [g, off] of [[washerGeo, 0], [boltGeo, 0.005]]){
    const m = new THREE.Mesh(g, metalMat); m.position.set(x, y, z);
    if (axis === 'x'){ m.rotation.z = Math.PI / 2; m.position.x += s * off; }
    else if (axis === 'z'){ m.rotation.x = Math.PI / 2; m.position.z += s * off; }
    else m.position.y += off;
    m.castShadow = true; scene.add(m);
  }
}
function antiSlip(w, d, x, y, z, rotY = 0){
  const t = meshTex.clone(); t.needsUpdate = true; t.repeat.set(w / 0.035, d / 0.035);
  const mat = antiSlipMat.clone(); mat.alphaMap = t;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
  m.rotation.set(-Math.PI / 2, 0, rotY); m.position.set(x, y + 0.0015, z); m.receiveShadow = true; scene.add(m);
}

// ---------- fence: posts, barbed wire, tubes ----------
// cfg.posts: stile posts that also carry the wire, between the oak and the next field post.
// cfg.cut(h, a, b): true where wire h is cut out of the span a..b.  cfg.flat(h, a): true where wire h runs over a rail (no sag).
// cfg.tubes: [{ h, x0, x1, r, color, slit }] sleeves over the wire.
const supports = [];
for (let x = -28; x <= -4; x += 3) supports.push(x);
supports.push(-1.15, -0.04, ...(cfg.posts || []));
for (let x = 2.9; x <= 30; x += 3) supports.push(x);
supports.sort((a, b) => a - b);
const WIRES = [0.98, 0.83, 0.64, 0.58];
const WZ = 0.07;
const cut = cfg.cut || (() => false);
const flat = cfg.flat || (() => false);
const tubes = cfg.tubes || [];
const spanOf = x => { for (let i = 0; i < supports.length - 1; i++) if (x >= supports[i] && x <= supports[i + 1]) return [supports[i], supports[i + 1]]; return null; };
function wireY(x, h){
  const s = spanOf(x); if (!s) return h;
  const [a, b] = s, t = (x - a) / (b - a);
  const sag = (a === -1.15 || flat(h, a)) ? 0 : 0.012 * (b - a);
  return h - sag * 4 * t * (1 - t);
}
for (const x of supports) if (x <= -4 || x >= 2.9){ const p = roundPost(0.058, -0.05, 1.12 + rnd() * 0.06, x, 0, true); p.rotation.set((rnd() - .5) * 0.05, rnd() * TAU, (rnd() - .5) * 0.05); }
const barbGeo = (() => {
  const a = new THREE.CylinderGeometry(0.0011, 0.0011, 0.03, 4); a.rotateX(Math.PI / 4);
  const b = new THREE.CylinderGeometry(0.0011, 0.0011, 0.03, 4); b.rotateX(-Math.PI / 4); b.translate(0.003, 0, 0);
  const c = new THREE.CylinderGeometry(0.0034, 0.0034, 0.01, 8); c.rotateZ(Math.PI / 2);
  return mergeGeometries([a, b, c]);
})();
const barbMats = [];
for (const h of WIRES){
  const geos = [];
  for (let i = 0; i < supports.length - 1; i++){
    const a = supports[i], b = supports[i + 1];
    if (cut(h, a, b)) continue;
    const n = Math.max(4, Math.ceil((b - a) / 0.1));
    const pts = []; for (let k = 0; k <= n; k++){ const x = a + (b - a) * k / n; pts.push(new THREE.Vector3(x, wireY(x, h), WZ)); }
    geos.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, 0.0019, 5, false));
  }
  scene.add(new THREE.Mesh(mergeGeometries(geos), wireMat));
  for (let x = -28 + rnd() * 0.1; x < 30; x += 0.12){
    if (x > -1.2 && x < 0.0) continue;
    const s = spanOf(x); if (s && cut(h, s[0], s[1])) continue;
    if (tubes.some(t => t.h === h && x > t.x0 - 0.03 && x < t.x1 + 0.03)) continue;
    barbMats.push(new THREE.Matrix4().compose(new THREE.Vector3(x, wireY(x, h), WZ), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), rnd() * TAU), new THREE.Vector3(1, 1, 1)));
  }
}
{ const im = new THREE.InstancedMesh(barbGeo, wireMat, barbMats.length); barbMats.forEach((m, i) => im.setMatrixAt(i, m)); scene.add(im); }
// sleeves over the wire: slit MDPE pipe (blue) or rubber hose (black), cable-tied
for (const { h, x0, x1, r = 0.025, color = 0x2457b5, slit = true, ties = 3 } of tubes){
  const mat = new THREE.MeshStandardMaterial({ color, roughness: color === 0x2457b5 ? 0.45 : 0.75, side: THREE.DoubleSide });
  const n = Math.max(6, Math.ceil((x1 - x0) / 0.05));
  const pts = []; for (let k = 0; k <= n; k++){ const x = x0 + (x1 - x0) * k / n; pts.push(new THREE.Vector3(x, wireY(x, h), WZ)); }
  const curve = new THREE.CatmullRomCurve3(pts);
  if (slit && flat(h, spanOf((x0 + x1) / 2)?.[0])){
    const gap = 0.55, g = new THREE.CylinderGeometry(r, r, x1 - x0, 32, 1, true, 1.5 * Math.PI + gap / 2, TAU - gap);
    const m = new THREE.Mesh(g, mat); m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, h, WZ); m.castShadow = true; scene.add(m);
  } else {
    const m = new THREE.Mesh(new THREE.TubeGeometry(curve, n * 2, r, 16, false), mat); m.castShadow = true; scene.add(m);
  }
  for (let k = 0; k < ties; k++){
    const x = x0 + 0.03 + (x1 - x0 - 0.06) * k / Math.max(1, ties - 1), y = wireY(x, h);
    const t = new THREE.Mesh(new THREE.TorusGeometry(r + 0.0012, 0.0019, 6, 28), tieMat); t.rotation.y = Math.PI / 2; t.position.set(x, y, WZ); scene.add(t);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.007), tieMat); head.position.set(x, y + r + 0.003, WZ); scene.add(head);
  }
}

// ---------- grass ----------
function bladeGeometry(){
  const segs = 4, pos = [], col = [], idx = [];
  for (let k = 0; k <= segs; k++){
    const t = k / segs, w = 0.5 * (1 - t * 0.92), z = 0.32 * t * t, c = 0.45 + 0.55 * t;
    if (k < segs){ pos.push(-w, t, z, w, t, z); col.push(c, c, c, c, c, c); } else { pos.push(0, t, z); col.push(c, c, c); }
  }
  for (let k = 0; k < segs - 1; k++){ const a = 2 * k; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  idx.push(2 * (segs - 1), 2 * (segs - 1) + 1, 2 * segs);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(pos.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3));
  g.setIndex(idx); return g;
}
const blade = bladeGeometry();
const grassMat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92 });
function inTrunk(x, z, pad = 0.02){ const dx = x - CX, dz = z - CZ, th = Math.atan2(dz, dx); return Math.hypot(dx, dz) < trunkBase(th, 0) + pad; }
function grassField(count, place){
  const ms = [], cs = [];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), s = new THREE.Vector3();
  let guard = 0;
  while (ms.length < count && guard++ < count * 4){
    const r = place(); if (!r) continue;
    e.set(r.tilt * (rnd() - .5), rnd() * TAU, r.tilt * (rnd() - .5), 'YXZ'); q.setFromEuler(e);
    p.set(r.x, 0, r.z); s.set(r.w, r.h, r.h);
    ms.push(m.clone().compose(p, q, s)); cs.push(r.c);
  }
  const im = new THREE.InstancedMesh(blade, grassMat, ms.length);
  ms.forEach((mm, i) => { im.setMatrixAt(i, mm); im.setColorAt(i, cs[i]); });
  im.receiveShadow = true; scene.add(im);
}
const underStile = cfg.underStile || (() => false);
const fenceGap = cfg.fenceGap || [0, 0];
grassField(110000, () => {
  const near = rnd() < 0.72, rr = near ? 3.4 * Math.sqrt(rnd()) : 3.4 + 9 * Math.sqrt(rnd()), a = rnd() * TAU;
  const x = 0.3 + rr * Math.cos(a), z = rr * Math.sin(a);
  if (inTrunk(x, z)) return null;
  let h = 0.03 + rnd() * 0.05;
  if (underStile(x, z)){ if (rnd() < 0.8) return null; h *= 0.5; }
  if (Math.hypot(x - CX, z - CZ) < 1.3 && rnd() < 0.6) return null;
  return { x, z, h, w: 0.004 + rnd() * 0.004, tilt: 0.7, c: new THREE.Color().setHSL(0.2 + rnd() * 0.08, 0.38 + rnd() * 0.2, 0.2 + rnd() * 0.12) };
});
grassField(16000, () => {
  const x = -14 + rnd() * 29, z = gauss() * 0.14;
  if (x > fenceGap[0] && x < fenceGap[1]) return null;
  if (inTrunk(x, z, 0.04)) return null;
  const dry = rnd() < 0.6;
  return { x, z, h: 0.12 + rnd() * 0.38, w: 0.005 + rnd() * 0.004, tilt: 1.1, c: dry ? new THREE.Color().setHSL(0.11 + rnd() * 0.04, 0.32 + rnd() * 0.15, 0.42 + rnd() * 0.15) : new THREE.Color().setHSL(0.19 + rnd() * 0.05, 0.3, 0.24 + rnd() * 0.08) };
});

// ---------- fallen oak leaves ----------
{
  const lt = tex(leafCanvas()); lt.wrapS = lt.wrapT = THREE.ClampToEdgeWrapping;
  const g = new THREE.PlaneGeometry(0.075, 0.055); g.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ map: lt, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.85 });
  const cols = ['#7a4a22', '#94602b', '#a5712f', '#6b4a2a', '#b8863a', '#5c3d1f', '#8a6a3a'];
  const list = [];
  for (let i = 0; i < 4200; i++){
    const a = rnd() * TAU, r = 0.45 + (-Math.log(rnd() + 1e-6)) * 1.5;
    const x = CX + r * Math.cos(a), z = CZ + r * Math.sin(a);
    if (inTrunk(x, z, 0.03)) continue;
    list.push([x, 0.006 + rnd() * 0.012, z]);
  }
  for (const [n, x, y, z, sx, sz] of cfg.treadLeaves || []) for (let i = 0; i < n; i++) list.push([x + (rnd() - .5) * sx, y + 0.002, z + (rnd() - .5) * sz]);
  const im = new THREE.InstancedMesh(g, mat, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  list.forEach(([x, y, z], i) => {
    e.set((rnd() - .5) * 0.5, rnd() * TAU, (rnd() - .5) * 0.5, 'YXZ'); q.setFromEuler(e);
    const s = 0.7 + rnd() * 0.6;
    im.setMatrixAt(i, m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s, s, s)));
    im.setColorAt(i, new THREE.Color(cols[Math.floor(rnd() * cols.length)]).offsetHSL(0, 0, (rnd() - .5) * 0.06));
  });
  im.receiveShadow = true; scene.add(im);
}

// ---------- distant trees and hedges ----------
function blob(detail, amt){
  const g = new THREE.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new THREE.Vector3();
  const s1 = rnd() * 9, s2 = rnd() * 9, s3 = rnd() * 9;
  for (let i = 0; i < p.count; i++){
    v.fromBufferAttribute(p, i);
    const n = Math.sin(v.x * 1.9 + s1) * Math.sin(v.y * 2.3 + s2) * Math.sin(v.z * 2.1 + s3) * 0.6 + Math.sin(v.x * 5.1 + s2) * Math.sin(v.z * 4.7 + s1) * 0.25 + (rnd() - .5) * 0.18;
    v.multiplyScalar(1 + amt * n); p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals(); return g;
}
const foliage = (h, s, l) => new THREE.MeshStandardMaterial({ color: new THREE.Color().setHSL(h, s, l), roughness: 1, flatShading: true });
const trunkFar = new THREE.MeshStandardMaterial({ color: 0x3e352c, roughness: 1 });
{
  const hedgeGeo = blob(2, 0.3), hm = foliage(0.17, 0.22, 0.16);
  const spots = [];
  for (let x = -60; x <= 60; x += 1.1) spots.push([x, -21 + Math.sin(x * 0.1) * 0.8]);
  for (let x = -60; x <= 60; x += 1.1) spots.push([x, 24 + Math.sin(x * 0.07) * 1.2]);
  for (let z = -21; z <= 24; z += 1.1) spots.push([-38, z]);
  const im = new THREE.InstancedMesh(hedgeGeo, hm, spots.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  spots.forEach(([x, z], i) => { const s = 0.6 + rnd() * 0.35; q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rnd() * TAU); im.setMatrixAt(i, m.compose(new THREE.Vector3(x, s * 0.6, z), q, new THREE.Vector3(s, s * 0.9, s))); im.setColorAt(i, new THREE.Color().setHSL(0.12 + rnd() * 0.1, 0.25, 0.14 + rnd() * 0.08)); });
  scene.add(im);
}

// ---------- labels ----------
const labels = [];
function label(text, x, y, z, cls = ''){
  const d = document.createElement('div'); d.className = 'lbl ' + cls;
  d.innerHTML = cls === 'side' ? `<span>${text}</span>` : `<i></i><span>${text}</span>`;
  const o = new CSS2DObject(d); o.position.set(x, y, z); o.center.set(cls === 'side' ? 0.5 : 0.04, 0.5);
  scene.add(o); labels.push(o);
}

// ---------- UI ----------
function start(views){
  const names = Object.keys(views);
  const first = views[names[0]];
  camera.position.set(...first.p); controls.target.set(...first.t);
  let anim = null;
  const vbox = document.getElementById('views');
  for (const name of names){
    const v = views[name];
    const b = document.createElement('button'); b.textContent = name;
    b.onclick = () => {
      vbox.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
      anim = { fp: camera.position.clone(), ft: controls.target.clone(), tp: new THREE.Vector3(...v.p), tt: new THREE.Vector3(...v.t), t0: performance.now(), d: 1200 };
    };
    if (name === names[0]) b.classList.add('on');
    vbox.appendChild(b);
  }
  const lblBtn = document.getElementById('lblBtn');
  let showLabels = true;
  lblBtn.onclick = () => { showLabels = !showLabels; lblBtn.classList.toggle('on', showLabels); labels.forEach(l => { l.visible = showLabels; l.element.style.display = showLabels ? '' : 'none'; }); };
  addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
  });
  renderer.setAnimationLoop(() => {
    if (anim){
      const k = Math.min(1, (performance.now() - anim.t0) / anim.d), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(anim.fp, anim.tp, e); controls.target.lerpVectors(anim.ft, anim.tt, e);
      if (k >= 1) anim = null;
    }
    controls.update();
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
    if (showLabels) declutter(labels);
  });
  window.__ready = true;
}

return { THREE, scene, rnd, TAU, timber, post, roundPost, bolt, antiSlip, label, wireY, WZ, WIRES, CX, CZ, inTrunk, metalMat, darkMetal, start };
}

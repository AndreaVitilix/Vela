// Modello procedurale di uno sloop da crociera di ~10,4 m.
// Coordinate in metri: x verso prua (0 = specchio di poppa), y verso l'alto
// (0 = linea di galleggiamento), z verso dritta.

import * as THREE from '../../vendor/three.module.js';
import { PARTS } from '../data/parts.js';

const DEG = Math.PI / 180;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const L = 10.4;
export const MAST_X = 6.3;
export const MAST_BASE_Y = 1.6;
export const MAST_LEN = 14;
export const TRAVERSO_X = 0.45 * L;
const GOOSE_Y = 2.4;
const BOOM_LEN = 4.4;
const BOW_FIT = V(10.22, 1.43, 0);
const STERN_FIT = V(0.1, 1.06, 0);
const CHAIN_X = 5.95;
const CD_X = 5.88; // centro di deriva didattico: con l'armo di base la barca risulta leggermente orziera

const COL = {
  antifouling: 0x9e2f2f,
  topsides: 0xf2f4f5,
  interior: 0xcfc6b2,
  deck: 0xd8d1bf,
  cabin: 0xf4f5f4,
  glass: 0x223241,
  cockpit: 0xc8c0ac,
  metal: 0xbac2c9,
  steel: 0x55616b,
  dark: 0x2c3136,
  keel: 0x30353b,
  sail: 0xf6f3ea,
  seam: 0xb9b4a6,
  batten: 0x8a8577,
  ropeMainHal: 0x2a63b8,
  ropeJibHal: 0xc0392b,
  ropeMainSheet: 0x2f7d5b,
  ropeJibSheet: 0xd08a1e,
  ropeTopping: 0x6c5ca8,
  ropeReef: 0xb5446e,
  ropeLazy: 0x9aa3aa,
  teak: 0xa8794a,
  bulkhead: 0xb58f5f,
  bilge: 0x4f8fa8,
  floor: 0x9b7650,
  storm: 0xff7a1a,
  genn: 0x2a9d8f,
  spi: 0x3a74c4,
  red: 0xd42a2a,
  green: 0x1fa64a,
  white: 0xfafafa,
};

// ——— Forma dello scafo ———
export function sheer(x) {
  const u = clamp(x / L, 0, 1);
  return 1.0 + 0.12 * u + 0.28 * u * u * u;
}
export function halfBeam(x) {
  const u = clamp(x / L, 0, 1);
  if (u < 0.45) return 1.45 + 0.3 * Math.sin((u / 0.45) * Math.PI / 2);
  const v = (u - 0.45) / 0.55;
  return 1.75 * Math.pow(Math.max(0, 1 - v * v), 0.75);
}
export function keelY(x) {
  const u = clamp(x / L, 0, 1);
  if (u < 0.55) return -0.08 - 0.47 * Math.sin((u / 0.55) * Math.PI / 2);
  const v = (u - 0.55) / 0.45;
  return -0.55 + (0.55 + sheer(L)) * Math.pow(v, 5);
}
function secN(x) {
  const u = clamp(x / L, 0, 1);
  if (u < 0.5) return 3.2 - 0.6 * (u / 0.5);
  return 2.6 - 1.0 * ((u - 0.5) / 0.5);
}
export function secPt(x, t) {
  const B = halfBeam(x), hs = sheer(x), kd = keelY(x), n = secN(x);
  const th = (t * Math.PI) / 2;
  return {
    z: B * Math.pow(Math.sin(th), 2 / n),
    y: hs - (hs - kd) * Math.pow(Math.cos(th), 2 / n),
  };
}
export function halfWidthAt(x, y) {
  const kd = keelY(x), hs = sheer(x);
  if (y <= kd) return 0;
  if (y >= hs) return halfBeam(x);
  let a = 0, b = 1;
  for (let k = 0; k < 28; k++) {
    const m = (a + b) / 2;
    if (secPt(x, m).y < y) a = m; else b = m;
  }
  return secPt(x, (a + b) / 2).z;
}
function tAtY(x, y) {
  let a = 0, b = 1;
  for (let k = 0; k < 28; k++) {
    const m = (a + b) / 2;
    if (secPt(x, m).y < y) a = m; else b = m;
  }
  return (a + b) / 2;
}

// ——— Helper geometrici ———
function rodGeo(a, b, r, seg = 8) {
  const len = Math.max(0.001, a.distanceTo(b));
  const g = new THREE.CylinderGeometry(r, r, len, seg, 1);
  g.translate(0, len / 2, 0);
  const q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q);
  g.translate(a.x, a.y, a.z);
  return g;
}
function polyCurve(points) {
  const cp = new THREE.CurvePath();
  for (let i = 0; i < points.length - 1; i++) {
    if (points[i].distanceTo(points[i + 1]) > 1e-4) cp.add(new THREE.LineCurve3(points[i], points[i + 1]));
  }
  return cp;
}
function tubeGeo(points, r, smooth = false, radial = 6) {
  const pts = points.filter((p, i) => i === 0 || p.distanceTo(points[i - 1]) > 1e-4);
  if (pts.length < 2) return null;
  const curve = smooth ? new THREE.CatmullRomCurve3(pts, false, 'centripetal') : polyCurve(pts);
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += pts[i].distanceTo(pts[i - 1]);
  const segs = clamp(Math.round(len * 6 + pts.length * 4), 8, 220);
  return new THREE.TubeGeometry(curve, segs, r, radial, false);
}
function boxGeo(w, h, d, x, y, z) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}
function quadGeo(a, b, c, d) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([...a.toArray(), ...b.toArray(), ...c.toArray(), ...d.toArray()], 3));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  g.computeVertexNormals();
  return g;
}
function mergeGeos(geos) {
  const pos = [], nor = [], idx = [];
  let off = 0;
  for (const g0 of geos) {
    if (!g0) continue;
    const g = g0.index ? g0 : g0;
    const p = g.attributes.position.array;
    if (!g.attributes.normal) g.computeVertexNormals();
    const n = g.attributes.normal.array;
    pos.push(...p);
    nor.push(...n);
    if (g.index) for (const i of g.index.array) idx.push(i + off);
    else for (let i = 0; i < p.length / 3; i++) idx.push(i + off);
    off += p.length / 3;
    g.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  out.setIndex(idx);
  return out;
}
function material(color, o = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: o.rough ?? 0.62,
    metalness: o.metal ?? 0,
    side: o.side ?? THREE.FrontSide,
    transparent: !!o.transparent,
    opacity: o.opacity ?? 1,
    depthWrite: o.depthWrite ?? true,
    emissive: o.emissive ?? 0x000000,
    emissiveIntensity: o.emissiveIntensity ?? 1,
    polygonOffset: !!o.polygonOffset,
    polygonOffsetFactor: o.polygonOffset ? -2 : 0,
    polygonOffsetUnits: o.polygonOffset ? -2 : 0,
  });
}

// ——— Geometrie dello scafo ———
function hullGeometry() {
  const NS = 96, NT = 24, cols = 2 * NT + 1;
  const pos = [], idx = [];
  const xs = [];
  for (let i = 0; i <= NS; i++) xs.push(L * Math.pow(i / NS, 0.82));
  for (const x of xs) {
    for (let j = 0; j < cols; j++) {
      const t = Math.abs(j - NT) / NT;
      const s = j < NT ? -1 : 1;
      const p = secPt(x, t);
      pos.push(x, p.y, s * p.z);
    }
  }
  const hullIdx = [];
  for (let i = 0; i < NS; i++) {
    for (let j = 0; j < cols - 1; j++) {
      const a = i * cols + j, b = a + cols;
      hullIdx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  // verifica orientamento: normale verso l'esterno a dritta
  const tri = (k, arr) => {
    const A = V(...pos.slice(arr[k] * 3, arr[k] * 3 + 3));
    const B = V(...pos.slice(arr[k + 1] * 3, arr[k + 1] * 3 + 3));
    const Cc = V(...pos.slice(arr[k + 2] * 3, arr[k + 2] * 3 + 3));
    return B.sub(A).cross(Cc.sub(A));
  };
  const probe = ((NS / 2) * (cols - 1) + (cols - 4)) * 6;
  if (tri(probe, hullIdx).z < 0) for (let k = 0; k < hullIdx.length; k += 3) [hullIdx[k + 1], hullIdx[k + 2]] = [hullIdx[k + 2], hullIdx[k + 1]];
  idx.push(...hullIdx);
  // specchio di poppa
  const base = pos.length / 3;
  const contour = [];
  for (let j = 0; j < cols; j++) {
    const t = Math.abs(j - NT) / NT;
    const s = j < NT ? -1 : 1;
    const p = secPt(0, t);
    contour.push(new THREE.Vector2(s * p.z, p.y));
    pos.push(0, p.y, s * p.z);
  }
  const tris = THREE.ShapeUtils.triangulateShape(contour, []);
  const tIdx = [];
  for (const t of tris) tIdx.push(base + t[0], base + t[1], base + t[2]);
  if (tri(0, tIdx).x > 0) for (let k = 0; k < tIdx.length; k += 3) [tIdx[k + 1], tIdx[k + 2]] = [tIdx[k + 2], tIdx[k + 1]];
  idx.push(...tIdx);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const COCK = { x0: 0.55, x1: 3.55, w: 1.0, floor: 0.62 };

function deckGeometry() {
  const NS = 90;
  const pts = [];
  for (let i = 0; i <= NS; i++) {
    const x = L * Math.pow(i / NS, 0.82);
    pts.push(new THREE.Vector2(x, halfBeam(x) * 0.997));
  }
  for (let i = NS - 1; i >= 0; i--) {
    const x = L * Math.pow(i / NS, 0.82);
    pts.push(new THREE.Vector2(x, -halfBeam(x) * 0.997));
  }
  const hole = [
    new THREE.Vector2(COCK.x0, -COCK.w), new THREE.Vector2(COCK.x1, -COCK.w),
    new THREE.Vector2(COCK.x1, COCK.w), new THREE.Vector2(COCK.x0, COCK.w),
  ];
  const tris = THREE.ShapeUtils.triangulateShape(pts, [hole]);
  const all = [...pts, ...hole];
  const pos = [];
  for (const p of all) pos.push(p.x, sheer(p.x) + 0.004, p.y);
  const idx = [];
  for (const t of tris) idx.push(t[0], t[1], t[2]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function foilLoft(sections, nc = 14) {
  // sections: [{le: Vector3 (bordo d'attacco), chord, thick}] dall'alto verso il basso
  const ring = [];
  for (let k = 0; k <= nc; k++) ring.push(k / nc);
  const half = (xi) => 5 * (0.2969 * Math.sqrt(xi) - 0.126 * xi - 0.3516 * xi * xi + 0.2843 * xi ** 3 - 0.1015 * xi ** 4);
  const pos = [], idx = [];
  const per = ring.length * 2 - 2;
  for (const s of sections) {
    const pts = [];
    for (const xi0 of ring) {
      const xi = 0.5 - 0.5 * Math.cos(xi0 * Math.PI);
      pts.push([s.le.x - xi * s.chord, s.le.y, s.le.z + half(xi) * s.thick * s.chord]);
    }
    for (let k = ring.length - 2; k >= 1; k--) {
      const xi = 0.5 - 0.5 * Math.cos(ring[k] * Math.PI);
      pts.push([s.le.x - xi * s.chord, s.le.y, s.le.z - half(xi) * s.thick * s.chord]);
    }
    for (const p of pts) pos.push(...p);
  }
  for (let i = 0; i < sections.length - 1; i++) {
    for (let k = 0; k < per; k++) {
      const a = i * per + k, b = i * per + ((k + 1) % per);
      const c = a + per, d = b + per;
      idx.push(a, c, b, b, c, d);
    }
  }
  // tappo inferiore
  const last = (sections.length - 1) * per;
  const center = pos.length / 3;
  const s = sections[sections.length - 1];
  pos.push(s.le.x - s.chord * 0.45, s.le.y, s.le.z);
  for (let k = 0; k < per; k++) idx.push(last + k, center, last + ((k + 1) % per));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function sectionShape(x, inset = 0.03, yTop = null) {
  const top = yTop ?? sheer(x) - 0.02;
  const pts = [];
  const N = 22;
  const tTop = yTop != null ? tAtY(x, yTop) : 1;
  for (let j = -N; j <= N; j++) {
    const t = (Math.abs(j) / N) * tTop;
    const p = secPt(x, t);
    const s = j < 0 ? -1 : 1;
    const z = Math.max(0, p.z - inset) * s;
    pts.push(new THREE.Vector2(z, Math.min(top, p.y + inset)));
  }
  return pts;
}

// Superficie velica generica (griglia con grasso e sventolio)
function sailSurface(o) {
  const { nH = 16, nC = 12 } = o;
  const count = (nH + 1) * (nC + 1);
  const pos = new Float32Array(count * 3);
  const idx = [];
  for (let i = 0; i < nH; i++) {
    for (let j = 0; j < nC; j++) {
      const a = i * (nC + 1) + j, b = a + nC + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  const draft = (t) => 5.65 * t * Math.pow(1 - t, 1.6);
  const point = (hv, t, time = 0, out = new THREE.Vector3()) => {
    const A = o.luff(hv), B = o.leech(hv);
    const c = B.clone().sub(A);
    const len = c.length();
    let n = V(c.z, 0, -c.x);
    if (n.lengthSq() < 1e-6) n = V(0, 0, 1);
    n.normalize().multiplyScalar(o.lee);
    let off = o.camber(hv) * len * draft(t);
    if (o.flap > 0) off += o.flap * len * 0.07 * Math.sin(time * 9 - t * 5 + hv * 2.4) * Math.pow(t, 0.7);
    if (o.bulge) off += o.bulge(hv, t);
    return out.copy(A).addScaledVector(c, t).addScaledVector(n, off);
  };
  const tmp = new THREE.Vector3();
  const update = (time = 0) => {
    let k = 0;
    for (let i = 0; i <= nH; i++) {
      const hv = i / nH;
      for (let j = 0; j <= nC; j++) {
        point(hv, j / nC, time, tmp);
        pos[k++] = tmp.x; pos[k++] = tmp.y; pos[k++] = tmp.z;
      }
    }
    g.attributes.position.needsUpdate = true;
    g.computeVertexNormals();
    g.computeBoundingSphere();
  };
  update(0);
  return { geo: g, point, update };
}

// ——— Classe principale ———
export class Boat {
  constructor() {
    this.root = new THREE.Group();
    this.root.name = 'boat';
    this.gHull = new THREE.Group();
    this.gDeck = new THREE.Group();
    this.gApp = new THREE.Group();
    this.gRig = new THREE.Group();
    this.gMarkers = new THREE.Group();
    this.root.add(this.gHull, this.gDeck, this.gApp, this.gRig, this.gMarkers);
    this.objects = []; // oggetti registrati (mesh/linee) con userData.partId
    this.rigObjects = [];
    this.anchors = new Map();
    this.rigAnchors = new Map();
    this.localClips = [];
    this.sails = [];
    this.layers = { scafo: true, interni: true, appendici: true, coperta: true, armo: true, correnti: true, vele: true, fanali: true, markers: false };
    this.selected = new Set();
    this.hovered = null;
    this.focus = false;
    this.xray = false;
    this.accent = new THREE.Color(0xb0246b);
    this.lightPoints = {};
    this.params = {
      rig: 'frazionato', jib: 'fiocco', rake: 1, bend: 0.35, reef: 0, mainHoist: 1, jibHoist: 1,
      vang: 0.6, boom: -6, jibAngle: 11, jibLee: -1, lee: -1, flap: 0, awa: -40,
      car: 0, jibSide: null,
    };
    this.time = 0;
    this.buildStatic();
    this.buildRig();
  }

  // ——— registrazione ———
  reg(obj, partId, layer, store = this.objects) {
    obj.userData.partId = partId;
    obj.userData.layer = layer;
    const m = obj.material;
    if (m) {
      obj.userData.base = {
        color: m.color?.getHex(),
        emissive: m.emissive?.getHex(),
        emissiveIntensity: m.emissiveIntensity,
        opacity: m.opacity,
        transparent: m.transparent,
        depthWrite: m.depthWrite,
      };
    }
    store.push(obj);
    return obj;
  }
  mesh(geo, mat, partId, layer, parent, store) {
    const m = new THREE.Mesh(geo, mat);
    this.reg(m, partId, layer, store);
    parent.add(m);
    return m;
  }
  rope(points, r, color, partId, layer, parent, store, smooth = false) {
    const g = tubeGeo(points, r, smooth);
    if (!g) return null;
    const m = this.mesh(g, material(color, { rough: 0.85 }), partId, layer, parent, store);
    m.userData.rope = true;
    const sg = tubeGeo(points, Math.max(0.07, r * 3), smooth, 6);
    const sm = new THREE.MeshBasicMaterial({ color: this.accent, transparent: true, opacity: 0.38, depthWrite: false });
    sm.visible = false;
    const s = new THREE.Mesh(sg, sm);
    s.userData.sleeve = true;
    this.reg(s, partId, layer, store);
    parent.add(s);
    return m;
  }
  sleeveSphere(pos, r, partId, layer, parent, store) {
    const sm = new THREE.MeshBasicMaterial({ color: this.accent, transparent: true, opacity: 0.35, depthWrite: false });
    sm.visible = false;
    const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), sm);
    s.position.copy(pos);
    s.userData.sleeve = true;
    this.reg(s, partId, layer, store);
    parent.add(s);
    return s;
  }
  anchor(id, v, rig = false) {
    (rig ? this.rigAnchors : this.anchors).set(id, v.clone());
  }

  // ——— parti fisse ———
  buildStatic() {
    const H = this.gHull, D = this.gDeck, A = this.gApp;
    const hull = hullGeometry();
    this.hullGeo = hull;
    const waterDown = new THREE.Plane(V(0, -1, 0), 0);
    const waterUp = new THREE.Plane(V(0, 1, 0), 0);
    const mViva = material(COL.antifouling, { rough: 0.7 });
    const mMorta = material(COL.topsides, { rough: 0.35 });
    const resolveHull = (local) => (local.y < 0 ? 'opera-viva' : 'opera-morta');
    const viva = this.mesh(hull, mViva, 'opera-viva', 'scafo', H);
    const morta = this.mesh(hull, mMorta, 'opera-morta', 'scafo', H);
    viva.userData.resolve = resolveHull;
    morta.userData.resolve = resolveHull;
    viva.userData.hull = morta.userData.hull = true;
    this.addLocalClip(mViva, [waterDown]);
    this.addLocalClip(mMorta, [waterUp]);
    const inner = this.mesh(hull, material(COL.interior, { side: THREE.BackSide, rough: 0.9 }), 'opera-morta', 'scafo', H);
    inner.userData.resolve = resolveHull;
    inner.userData.hull = true;
    inner.userData.inner = true;
    this.anchor('opera-viva', V(4.6, -0.32, halfWidthAt(4.6, -0.32) + 0.02));
    this.anchor('opera-morta', V(2.6, 0.55, halfWidthAt(2.6, 0.55) + 0.02));
    this.anchor('prua', V(10.25, 1.1, 0));
    this.anchor('poppa', V(0, 0.55, 0));

    // linea di galleggiamento (fascia)
    const wl = [];
    const wlPts = [];
    for (let i = 0; i <= 80; i++) {
      const x = L * Math.pow(i / 80, 0.82);
      const w = halfWidthAt(x, 0.0);
      if (keelY(x) < 0) wlPts.push([x, w]);
    }
    for (const [x, w] of wlPts) wl.push(V(x, 0.01, w + 0.006));
    for (let i = wlPts.length - 1; i >= 0; i--) wl.push(V(wlPts[i][0], 0.01, -wlPts[i][1] - 0.006));
    wl.push(wl[0].clone());
    this.rope(wl, 0.03, 0x1b3a5c, 'linea-galleggiamento', 'scafo', H);
    this.anchor('linea-galleggiamento', V(7.2, 0.02, halfWidthAt(7.2, 0) + 0.03));

    // sovrapposizioni per le zone dello scafo (visibili solo se selezionate)
    const overlay = (id, planes, color) => {
      const m = material(color ?? this.accent, { transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, side: THREE.DoubleSide, emissive: color ?? this.accent, emissiveIntensity: 0.35 });
      const o = this.mesh(hull, m, id, 'overlay', H);
      o.userData.overlay = true;
      o.visible = false;
      this.addLocalClip(m, planes);
      return o;
    };
    const px = (x, dir) => new THREE.Plane(V(dir, 0, 0), -dir * x);
    const pz = (z, dir) => new THREE.Plane(V(0, 0, dir), -dir * z);
    overlay('masconi', [px(TRAVERSO_X, 1), waterUp.clone()]);
    overlay('giardinetti', [px(TRAVERSO_X, -1), waterUp.clone()]);
    overlay('prua', [px(9.3, 1)]);
    overlay('poppa', [px(0.9, -1)]);
    overlay('traverso', [px(TRAVERSO_X - 0.12, 1), px(TRAVERSO_X + 0.12, -1)]);
    overlay('dritta', [pz(0, 1)], new THREE.Color(COL.green));
    overlay('sinistra', [pz(0, -1)], new THREE.Color(COL.red));
    this.anchor('masconi', V(7.6, 0.75, halfWidthAt(7.6, 0.75) + 0.05));
    this.anchor('giardinetti', V(1.6, 0.75, halfWidthAt(1.6, 0.75) + 0.05));
    this.anchor('dritta', V(5, 0.7, halfWidthAt(5, 0.7) + 0.05));
    this.anchor('sinistra', V(5, 0.7, -halfWidthAt(5, 0.7) - 0.05));
    this.anchor('traverso', V(TRAVERSO_X, 1.25, 3.6));
    // frecce del traverso
    const travMat = new THREE.MeshBasicMaterial({ color: this.accent, transparent: true, opacity: 0.8 });
    for (const s of [-1, 1]) {
      const rod = this.mesh(rodGeo(V(TRAVERSO_X, 1.25, s * 1.9), V(TRAVERSO_X, 1.25, s * 4.4), 0.03), travMat.clone(), 'traverso', 'overlay', H);
      rod.userData.overlay = true; rod.visible = false;
      const cone = new THREE.ConeGeometry(0.12, 0.35, 12);
      cone.rotateX(s * Math.PI / 2);
      cone.translate(TRAVERSO_X, 1.25, s * 4.55);
      const c = this.mesh(cone, travMat.clone(), 'traverso', 'overlay', H);
      c.userData.overlay = true; c.visible = false;
    }

    // coperta
    this.mesh(deckGeometry(), material(COL.deck, { side: THREE.DoubleSide, rough: 0.95 }), 'coperta', 'scafo', H);
    this.anchor('coperta', V(8.2, sheer(8.2) + 0.02, 0.6));

    // pozzetto
    const cf = COCK.floor;
    const cockGeos = [
      quadGeo(V(COCK.x0, cf, -COCK.w), V(COCK.x1, cf, -COCK.w), V(COCK.x1, cf, COCK.w), V(COCK.x0, cf, COCK.w)),
      quadGeo(V(COCK.x0, cf, -COCK.w), V(COCK.x0, cf, COCK.w), V(COCK.x0, sheer(COCK.x0), COCK.w), V(COCK.x0, sheer(COCK.x0), -COCK.w)),
      quadGeo(V(COCK.x1, cf, -COCK.w), V(COCK.x1, sheer(COCK.x1), -COCK.w), V(COCK.x1, sheer(COCK.x1), COCK.w), V(COCK.x1, cf, COCK.w)),
      quadGeo(V(COCK.x0, cf, COCK.w), V(COCK.x1, cf, COCK.w), V(COCK.x1, sheer(COCK.x1), COCK.w), V(COCK.x0, sheer(COCK.x0), COCK.w)),
      quadGeo(V(COCK.x0, cf, -COCK.w), V(COCK.x0, sheer(COCK.x0), -COCK.w), V(COCK.x1, sheer(COCK.x1), -COCK.w), V(COCK.x1, cf, -COCK.w)),
      boxGeo(1.85, 0.34, 0.42, 2.6, cf + 0.17, 0.79),
      boxGeo(1.85, 0.34, 0.42, 2.6, cf + 0.17, -0.79),
      boxGeo(2.0, 0.2, 0.06, 2.6, sheer(2.6) + 0.1, 1.05),
      boxGeo(2.0, 0.2, 0.06, 2.6, sheer(2.6) + 0.1, -1.05),
    ];
    this.mesh(mergeGeos(cockGeos), material(COL.cockpit, { side: THREE.DoubleSide, rough: 0.9 }), 'pozzetto', 'scafo', H);
    this.anchor('pozzetto', V(2.0, 0.85, 0));
    const teak = [];
    for (let k = 0; k < 9; k++) teak.push(boxGeo(2.9, 0.012, 0.05, 2.05, cf + 0.008, -0.8 + k * 0.2));
    this.mesh(mergeGeos(teak), material(COL.teak, { rough: 0.9 }), 'pozzetto', 'scafo', H);

    // tuga
    const sh = new THREE.Shape();
    sh.moveTo(3.55, 1.06);
    sh.lineTo(6.15, 0.94);
    sh.quadraticCurveTo(6.95, 0.75, 6.95, 0);
    sh.quadraticCurveTo(6.95, -0.75, 6.15, -0.94);
    sh.lineTo(3.55, -1.06);
    sh.lineTo(3.55, 1.06);
    const tg = new THREE.ExtrudeGeometry(sh, { depth: 0.48, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 2, curveSegments: 10 });
    tg.rotateX(-Math.PI / 2);
    tg.translate(0, 1.04, 0);
    this.mesh(tg, material(COL.cabin, { rough: 0.4 }), 'tuga', 'scafo', H);
    const win = [];
    for (const s of [-1, 1]) {
      win.push(boxGeo(1.6, 0.14, 0.02, 4.9, 1.36, s * 1.035));
      win.push(boxGeo(0.5, 0.12, 0.02, 6.0, 1.36, s * 0.955));
    }
    win.push(boxGeo(0.02, 0.38, 0.62, 3.495, 1.3, 0));
    win.push(boxGeo(0.6, 0.02, 0.5, 5.2, 1.593, 0));
    this.mesh(mergeGeos(win), material(COL.glass, { rough: 0.15, metal: 0.3 }), 'tuga', 'scafo', H);
    this.anchor('tuga', V(5.2, 1.62, 0.5));

    // interni: paratie, paglioli, sentina
    const bulkMat = material(COL.bulkhead, { side: THREE.DoubleSide, rough: 0.8 });
    const bulks = [];
    for (const x of [3.6, 6.3, 9.25]) {
      const pts = sectionShape(x, 0.035);
      const g = new THREE.ShapeGeometry(new THREE.Shape(pts));
      g.rotateY(-Math.PI / 2);
      g.translate(x, 0, 0);
      bulks.push(g);
    }
    this.mesh(mergeGeos(bulks), bulkMat, 'paratie', 'interni', H);
    this.anchor('paratie', V(6.3, 0.4, -0.6));
    const floorY = -0.18;
    const fPos = [], fIdx = [];
    const fx = [];
    for (let x = 3.65; x <= 9.0; x += 0.15) fx.push(x);
    fx.forEach((x, i) => {
      const w = Math.max(0.05, halfWidthAt(x, floorY) - 0.04);
      fPos.push(x, floorY, -w, x, floorY, w);
      if (i > 0) { const a = (i - 1) * 2; fIdx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    });
    const fg = new THREE.BufferGeometry();
    fg.setAttribute('position', new THREE.Float32BufferAttribute(fPos, 3));
    fg.setIndex(fIdx);
    fg.computeVertexNormals();
    this.mesh(fg, material(COL.floor, { side: THREE.DoubleSide, rough: 0.85 }), 'pagliolo', 'interni', H);
    this.anchor('pagliolo', V(5, floorY + 0.02, 0.3));
    // sentina: volume sotto i paglioli
    const sPos = [], sIdx = [];
    const NB = 12;
    const bx = [];
    for (let x = 3.8; x <= 8.8; x += 0.2) bx.push(x);
    bx.forEach((x, i) => {
      const tTop = tAtY(x, floorY - 0.01);
      for (let j = -NB; j <= NB; j++) {
        const t = (Math.abs(j) / NB) * tTop;
        const p = secPt(x, t);
        sPos.push(x, p.y + 0.03, (j < 0 ? -1 : 1) * Math.max(0, p.z - 0.03));
      }
      if (i > 0) {
        const per = 2 * NB + 1;
        for (let j = 0; j < per - 1; j++) {
          const a = (i - 1) * per + j, b = a + per;
          sIdx.push(a, b, a + 1, b, b + 1, a + 1);
        }
      }
    });
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sPos, 3));
    sg.setIndex(sIdx);
    sg.computeVertexNormals();
    this.mesh(sg, material(COL.bilge, { side: THREE.DoubleSide, transparent: true, opacity: 0.85, rough: 0.3 }), 'sentina', 'interni', H);
    this.anchor('sentina', V(6.0, -0.42, 0));

    // appendici
    const keel = foilLoft([
      { le: V(6.45, -0.3, 0), chord: 1.42, thick: 0.13 },
      { le: V(6.38, -0.9, 0), chord: 1.22, thick: 0.12 },
      { le: V(6.28, -1.5, 0), chord: 1.02, thick: 0.12 },
      { le: V(6.2, -1.86, 0), chord: 0.9, thick: 0.12 },
    ]);
    this.mesh(keel, material(COL.keel, { rough: 0.5, side: THREE.DoubleSide }), 'deriva', 'appendici', A);
    this.anchor('deriva', V(5.85, -1.15, 0.1));
    const bulb = new THREE.SphereGeometry(1, 28, 16);
    bulb.scale(1.0, 0.21, 0.25);
    bulb.translate(5.65, -1.98, 0);
    this.mesh(bulb, material(COL.dark, { rough: 0.45, metal: 0.2 }), 'bulbo', 'appendici', A);
    this.anchor('bulbo', V(4.9, -2.02, 0.22));
    const rudder = foilLoft([
      { le: V(1.26, -0.05, 0), chord: 0.5, thick: 0.12 },
      { le: V(1.24, -0.7, 0), chord: 0.46, thick: 0.12 },
      { le: V(1.2, -1.45, 0), chord: 0.36, thick: 0.12 },
    ]);
    this.mesh(rudder, material(COL.keel, { rough: 0.5, side: THREE.DoubleSide }), 'timone-pala', 'appendici', A);
    this.mesh(rodGeo(V(1.12, -0.1, 0), V(1.12, COCK.floor + 0.05, 0), 0.035), material(COL.metal, { metal: 0.6, rough: 0.3 }), 'timone-pala', 'appendici', A);
    this.anchor('timone-pala', V(1.0, -0.95, 0.05));
    // piede saildrive ed elica
    const leg = foilLoft([
      { le: V(3.08, -0.3, 0), chord: 0.32, thick: 0.2 },
      { le: V(3.05, -0.72, 0), chord: 0.3, thick: 0.2 },
    ], 10);
    this.mesh(leg, material(COL.dark, { rough: 0.5, side: THREE.DoubleSide }), 'elica', 'appendici', A);
    const hub = new THREE.CylinderGeometry(0.06, 0.04, 0.18, 12);
    hub.rotateZ(Math.PI / 2);
    hub.translate(2.68, -0.68, 0);
    const blades = [hub];
    for (let k = 0; k < 3; k++) {
      const b = new THREE.BoxGeometry(0.04, 0.2, 0.08);
      b.translate(0, 0.12, 0);
      b.rotateY(0.5);
      b.rotateX((k * 2 * Math.PI) / 3);
      b.translate(2.66, -0.68, 0);
      blades.push(b);
    }
    this.propeller = this.mesh(mergeGeos(blades), material(0xc9a227, { metal: 0.7, rough: 0.3 }), 'elica', 'appendici', A);
    this.anchor('elica', V(2.62, -0.68, 0.1));

    // ——— attrezzatura di coperta ———
    const steel = () => material(COL.metal, { metal: 0.75, rough: 0.28 });
    // ruota del timone
    const wheel = [];
    const torus = new THREE.TorusGeometry(0.42, 0.024, 8, 40);
    torus.rotateY(Math.PI / 2);
    torus.translate(1.12, 1.45, 0);
    wheel.push(torus);
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      wheel.push(rodGeo(V(1.12, 1.45, 0), V(1.12, 1.45 + Math.sin(a) * 0.42, Math.cos(a) * 0.42), 0.012));
    }
    wheel.push(rodGeo(V(1.2, COCK.floor, 0), V(1.2, 1.32, 0), 0.07, 12));
    wheel.push(rodGeo(V(1.2, 1.32, 0), V(1.12, 1.45, 0), 0.04));
    this.mesh(mergeGeos(wheel), steel(), 'ruota-timone', 'coperta', D);
    this.anchor('ruota-timone', V(1.12, 1.88, 0));
    // winch
    const winches = [];
    const winchPos = [V(2.95, sheer(2.95) + 0.2, 1.12), V(2.95, sheer(2.95) + 0.2, -1.12), V(3.85, 1.6, 0.62), V(3.85, 1.6, -0.62)];
    this.winchPos = winchPos;
    for (const p of winchPos) {
      const w = new THREE.CylinderGeometry(0.075, 0.095, 0.2, 16);
      w.translate(p.x, p.y + 0.1, p.z);
      winches.push(w);
      const t = new THREE.CylinderGeometry(0.05, 0.075, 0.05, 16);
      t.translate(p.x, p.y + 0.225, p.z);
      winches.push(t);
    }
    this.mesh(mergeGeos(winches), material(0x8d959c, { metal: 0.8, rough: 0.25 }), 'winch', 'coperta', D);
    this.anchor('winch', V(2.95, sheer(2.95) + 0.45, 1.12));
    // trasto
    const travY = COCK.floor + 0.42;
    this.travY = travY;
    const trav = [boxGeo(0.09, 0.04, 1.9, 2.3, travY, 0), boxGeo(0.12, 0.38, 0.08, 2.3, COCK.floor + 0.2, 0.92), boxGeo(0.12, 0.38, 0.08, 2.3, COCK.floor + 0.2, -0.92)];
    this.mesh(mergeGeos(trav), material(COL.steel, { metal: 0.6, rough: 0.35 }), 'trasto', 'coperta', D);
    this.anchor('trasto', V(2.3, travY + 0.08, -0.7));
    // rotaie del genoa
    const tracks = [];
    for (const s of [-1, 1]) {
      for (let x = 3.9; x <= 6.1; x += 0.05) tracks.push(boxGeo(0.06, 0.025, 0.035, x, sheer(x) + 0.012, s * (halfBeam(x) - 0.22)));
    }
    this.mesh(mergeGeos(tracks), material(COL.steel, { metal: 0.6, rough: 0.35 }), 'rotaie-genoa', 'coperta', D);
    this.anchor('rotaie-genoa', V(5.0, sheer(5.0) + 0.05, halfBeam(5.0) - 0.22));

    // pulpiti, candelieri, draglie
    const railH = 0.65;
    const bowRail = [];
    const pTop = (x, z) => V(x, sheer(x) + railH, z);
    const pulpitPath = [pTop(9.0, -0.72), pTop(9.65, -0.5), pTop(10.08, -0.24), pTop(10.22, 0), pTop(10.08, 0.24), pTop(9.65, 0.5), pTop(9.0, 0.72)];
    bowRail.push(tubeGeo(pulpitPath, 0.016, true));
    for (const [x, z] of [[9.0, -0.72], [9.0, 0.72], [9.95, -0.3], [9.95, 0.3]]) bowRail.push(rodGeo(V(x, sheer(x), z), pTop(x, z), 0.016));
    bowRail.push(tubeGeo([pTop(9.0, -0.72).setY(sheer(9) + 0.33), V(9.7, sheer(9.7) + 0.33, -0.46)], 0.012));
    bowRail.push(tubeGeo([pTop(9.0, 0.72).setY(sheer(9) + 0.33), V(9.7, sheer(9.7) + 0.33, 0.46)], 0.012));
    this.mesh(mergeGeos(bowRail), steel(), 'pulpito', 'coperta', D);
    this.anchor('pulpito', pTop(9.75, 0.42));
    const sternRail = [];
    const sTop = (x, z) => V(x, sheer(x) + 0.7, z);
    const pushPath = [sTop(1.05, -1.42), sTop(0.45, -1.4), sTop(0.12, -1.0), sTop(0.08, 0), sTop(0.12, 1.0), sTop(0.45, 1.4), sTop(1.05, 1.42)];
    sternRail.push(tubeGeo(pushPath, 0.016, true));
    for (const [x, z] of [[1.05, -1.42], [1.05, 1.42], [0.2, -1.2], [0.2, 1.2], [0.12, -0.5], [0.12, 0.5]]) sternRail.push(rodGeo(V(x, sheer(x), z), sTop(x, z), 0.016));
    this.mesh(mergeGeos(sternRail), steel(), 'pulpitino', 'coperta', D);
    this.anchor('pulpitino', sTop(0.3, -1.3));
    const stX = [2.2, 3.6, 5.0, 6.4, 7.8];
    const stanch = [];
    for (const s of [-1, 1]) for (const x of stX) {
      const z = s * (halfBeam(x) - 0.06);
      stanch.push(rodGeo(V(x, sheer(x), z), V(x, sheer(x) + railH, z), 0.014));
    }
    this.mesh(mergeGeos(stanch), steel(), 'candelieri', 'coperta', D);
    this.anchor('candelieri', V(5.0, sheer(5) + railH + 0.05, -(halfBeam(5) - 0.06)));
    for (const s of [-1, 1]) {
      for (const h of [0.33, railH - 0.01]) {
        const pts = [V(1.05, sheer(1.05) + h + 0.03, s * 1.42)];
        for (const x of stX) pts.push(V(x, sheer(x) + h, s * (halfBeam(x) - 0.06)));
        pts.push(V(9.0, sheer(9.0) + h, s * 0.72));
        this.rope(pts, 0.006, 0x9aa1a6, 'draglie', 'coperta', D);
      }
    }
    this.anchor('draglie', V(4.3, sheer(4.3) + 0.5, halfBeam(4.3) - 0.06));

    // bitte
    const cleats = [];
    const cleat = (x, z) => {
      const y = sheer(x);
      cleats.push(boxGeo(0.07, 0.06, 0.05, x, y + 0.03, z));
      cleats.push(boxGeo(0.26, 0.03, 0.045, x, y + 0.07, z));
    };
    for (const s of [-1, 1]) { cleat(9.55, s * 0.4); cleat(5.2, s * (halfBeam(5.2) - 0.12)); cleat(0.55, s * 1.3); }
    this.mesh(mergeGeos(cleats), steel(), 'bitte', 'coperta', D);
    this.anchor('bitte', V(0.55, sheer(0.55) + 0.12, 1.3));
    // ancora e musone
    const anch = [boxGeo(0.6, 0.08, 0.16, 10.3, 1.42, 0)];
    anch.push(rodGeo(V(10.58, 1.38, 0), V(10.62, 0.98, 0), 0.03));
    const fluke = new THREE.ConeGeometry(0.13, 0.32, 4);
    fluke.rotateZ(Math.PI);
    fluke.scale(1, 1, 0.5);
    fluke.translate(10.6, 0.88, 0);
    anch.push(fluke);
    this.mesh(mergeGeos(anch), material(0x8f979e, { metal: 0.7, rough: 0.3 }), 'ancora', 'coperta', D);
    this.anchor('ancora', V(10.62, 0.95, 0.05));
    // lande
    const chain = [];
    for (const s of [-1, 1]) chain.push(boxGeo(0.09, 0.14, 0.03, CHAIN_X, sheer(CHAIN_X) + 0.05, s * (halfBeam(CHAIN_X) - 0.08)));
    chain.push(boxGeo(0.06, 0.12, 0.03, STERN_FIT.x + 0.02, sheer(0.1) + 0.04, 0));
    chain.push(boxGeo(0.1, 0.1, 0.05, BOW_FIT.x, BOW_FIT.y - 0.03, 0));
    this.mesh(mergeGeos(chain), steel(), 'lande', 'coperta', D);
    this.anchor('lande', V(CHAIN_X, sheer(CHAIN_X) + 0.15, halfBeam(CHAIN_X) - 0.08));

    // fanali di via e di poppa
    const red = V(9.98, sheer(9.98) + 0.55, -0.3);
    const green = V(9.98, sheer(9.98) + 0.55, 0.3);
    const stern = V(0.06, sheer(0.06) + 0.62, 0);
    const lm = (c) => material(c, { emissive: c, emissiveIntensity: 0.25, rough: 0.3 });
    const box = (p) => boxGeo(0.09, 0.07, 0.07, p.x, p.y, p.z);
    this.mesh(box(red), lm(COL.red), 'fanali-via', 'fanali', D);
    this.mesh(box(green), lm(COL.green), 'fanali-via', 'fanali', D);
    this.mesh(box(stern), lm(COL.white), 'fanale-poppa', 'fanali', D);
    this.sleeveSphere(red, 0.16, 'fanali-via', 'fanali', D);
    this.sleeveSphere(green, 0.16, 'fanali-via', 'fanali', D);
    this.sleeveSphere(stern, 0.16, 'fanale-poppa', 'fanali', D);
    this.lightPoints.red = red; this.lightPoints.green = green; this.lightPoints.stern = stern;
    this.anchor('fanali-via', green.clone().add(V(0, 0.1, 0.05)));
    this.anchor('fanale-poppa', stern.clone().add(V(0, 0.12, 0)));

    // marcatori CV / CD
    const cdMat = new THREE.MeshBasicMaterial({ color: 0x1aa39a, depthTest: false, transparent: true });
    const cvMat = new THREE.MeshBasicMaterial({ color: 0xe39a1f, depthTest: false, transparent: true });
    this.gMarkers.renderOrder = 20;
    this.cdMarker = this.mesh(new THREE.SphereGeometry(0.2, 20, 14), cdMat, 'centro-deriva', 'markers', this.gMarkers);
    this.cdMarker.position.set(CD_X, -0.85, 0);
    this.cvMarker = this.mesh(new THREE.SphereGeometry(0.22, 20, 14), cvMat, 'centro-velico', 'markers', this.gMarkers);
    this.cdLine = this.mesh(rodGeo(V(CD_X, -0.85, 0), V(CD_X, 0.0, 0), 0.025), cdMat.clone(), 'centro-deriva', 'markers', this.gMarkers);
    this.cvLine = null;
    this.anchor('centro-deriva', V(CD_X, -0.85, 0));
  }

  addLocalClip(mat, planes) {
    const world = planes.map((p) => p.clone());
    mat.clippingPlanes = world;
    this.localClips.push({ mat, local: planes, world });
  }

  updateClips() {
    this.root.updateMatrixWorld(true);
    const m = this.gHull.matrixWorld;
    for (const c of this.localClips) c.local.forEach((p, i) => c.world[i].copy(p).applyMatrix4(m));
  }

  mastPoint(s) {
    return this.mastCurve.getPoint(clamp(s, 0, 1));
  }

  // ——— armo e vele (ricostruiti a ogni cambio di parametri) ———
  buildRig() {
    for (const o of this.rigObjects) {
      o.geometry?.dispose();
      o.material?.dispose();
      o.parent?.remove(o);
    }
    this.rigObjects = [];
    this.rigAnchors = new Map();
    this.sails = [];
    const R = this.gRig;
    const S = this.rigObjects;
    const p = this.params;
    const steelM = () => material(COL.metal, { metal: 0.75, rough: 0.28 });
    const wireM = 0x4c565f;

    // albero
    const rake = p.rake * DEG;
    const base = V(MAST_X, MAST_BASE_Y, 0);
    const top = base.clone().add(V(-Math.sin(rake) * MAST_LEN, Math.cos(rake) * MAST_LEN, 0));
    const ctrl = base.clone().lerp(top, 0.5).add(V(p.bend * 0.55, 0, 0));
    this.mastCurve = new THREE.QuadraticBezierCurve3(base, ctrl, top);
    const mp = (s) => this.mastPoint(s);
    this.mesh(new THREE.TubeGeometry(this.mastCurve, 48, 0.085, 12, false), steelM(), 'albero', 'armo', R, S);
    this.anchor('albero', mp(0.32).add(V(0.1, 0, 0)), true);
    const headBox = new THREE.CylinderGeometry(0.11, 0.1, 0.32, 12);
    headBox.translate(top.x, top.y - 0.12, top.z);
    this.mesh(headBox, material(COL.steel, { metal: 0.5, rough: 0.4 }), 'testa-albero', 'armo', R, S);
    this.anchor('testa-albero', top.clone().add(V(0.2, 0.0, 0)), true);
    // base d'albero
    this.mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.08, 14).translate(base.x, base.y + 0.02, 0), material(COL.steel, { metal: 0.5 }), 'albero', 'armo', R, S);

    // crocette (acquartierate di 20°)
    const sw = 20 * DEG;
    const spreaders = [{ s: 0.36, len: 0.85 }, { s: 0.66, len: 0.6 }];
    const tips = { 1: [], [-1]: [] };
    const sprGeos = [];
    for (const sp of spreaders) {
      const c = mp(sp.s);
      for (const side of [-1, 1]) {
        const tip = c.clone().add(V(-Math.sin(sw) * sp.len, 0.05, side * Math.cos(sw) * sp.len));
        tips[side].push(tip);
        sprGeos.push(rodGeo(c, tip, 0.025));
      }
    }
    this.mesh(mergeGeos(sprGeos), steelM(), 'crocette', 'armo', R, S);
    this.anchor('crocette', tips[1][0].clone().add(V(0, 0.08, 0)), true);

    const hounds = p.rig === 'testa' ? 0.985 : 0.9;
    const hP = mp(hounds);
    // sartie
    for (const side of [-1, 1]) {
      const chain = V(CHAIN_X, sheer(CHAIN_X) + 0.1, side * (halfBeam(CHAIN_X) - 0.08));
      this.rope([chain, tips[side][0], tips[side][1], hP.clone().add(V(0, 0, side * 0.06))], 0.011, wireM, 'sartie-alte', 'armo', R, S);
      this.rope([chain.clone().add(V(0.08, 0, 0)), mp(0.355).add(V(0, 0, side * 0.07))], 0.011, wireM, 'sartie-basse', 'armo', R, S);
      if (side === 1) {
        this.anchor('sartie-alte', tips[1][1].clone().lerp(hP, 0.5), true);
        this.anchor('sartie-basse', chain.clone().lerp(mp(0.355), 0.45), true);
      }
    }
    // strallo con catenaria
    const sag = 0.05 + (1 - p.bend) * 0.32;
    const stDir = hP.clone().sub(BOW_FIT);
    const sagDir = V(-stDir.y, stDir.x, 0).normalize(); // perpendicolare nel piano longitudinale
    if (sagDir.x > 0) sagDir.negate();
    const jibLee = p.jibLee ?? p.lee;
    const stMid = BOW_FIT.clone().lerp(hP, 0.5).addScaledVector(sagDir, sag * 2).add(V(0, 0, (p.jib === 'none' ? 0 : jibLee) * sag * 1.0));
    this.forestay = new THREE.QuadraticBezierCurve3(BOW_FIT.clone(), stMid, hP.clone().add(V(0.08, 0, 0)));
    this.rope(this.forestay.getPoints(30), 0.011, wireM, 'strallo', 'armo', R, S, true);
    this.anchor('strallo', this.forestay.getPoint(0.55), true);
    // paterazzo
    const bs1 = top.clone().add(V(-0.05, -0.05, 0));
    const bsSplit = bs1.clone().lerp(STERN_FIT, 0.5);
    this.rope([bs1, bsSplit, STERN_FIT], 0.011, wireM, 'paterazzo', 'armo', R, S);
    this.mesh(rodGeo(bs1.clone().lerp(STERN_FIT, 0.84), bs1.clone().lerp(STERN_FIT, 0.9), 0.045), material(COL.steel, { metal: 0.5 }), 'paterazzo', 'armo', R, S);
    this.anchor('paterazzo', bs1.clone().lerp(bsSplit, 0.55), true);

    // boma
    const phi = p.boom * DEG;
    const sG = (GOOSE_Y - MAST_BASE_Y) / MAST_LEN;
    const G = mp(sG).add(V(-0.1, 0, 0));
    const bdir = V(-Math.cos(phi), 0.025, Math.sin(phi)).normalize();
    const VA = G.clone().addScaledVector(bdir, BOOM_LEN);
    this.mesh(rodGeo(G, VA, 0.065, 12), steelM(), 'boma', 'armo', R, S);
    this.anchor('boma', G.clone().lerp(VA, 0.55).add(V(0, 0.1, 0)), true);
    const tro = new THREE.BoxGeometry(0.16, 0.14, 0.12);
    tro.translate(G.x + 0.04, G.y, G.z);
    this.mesh(tro, material(COL.steel, { metal: 0.5 }), 'trozza', 'armo', R, S);
    this.sleeveSphere(G, 0.2, 'trozza', 'armo', R, S);
    this.anchor('trozza', G.clone().add(V(0.05, -0.12, 0)), true);
    const cap = new THREE.SphereGeometry(0.085, 12, 8);
    cap.translate(VA.x, VA.y, VA.z);
    this.mesh(cap, material(COL.steel, { metal: 0.5 }), 'varea', 'armo', R, S);
    this.sleeveSphere(VA, 0.22, 'varea', 'armo', R, S);
    this.anchor('varea', VA.clone().add(V(-0.1, 0.05, 0)), true);

    // strumenti sull'albero
    const awa = (p.awa ?? 0) * DEG;
    const wx = top.clone().add(V(0.35, 0.12, 0));
    const wdx = [rodGeo(top.clone().add(V(0, 0.04, 0)), wx, 0.01)];
    const vaneDir = V(Math.cos(awa), 0, Math.sin(awa));
    const arrow = new THREE.ConeGeometry(0.045, 0.22, 8);
    arrow.rotateZ(-Math.PI / 2);
    arrow.rotateY(-awa);
    arrow.translate(wx.x + vaneDir.x * 0.18, wx.y + 0.1, wx.z + vaneDir.z * 0.18);
    wdx.push(arrow);
    wdx.push(rodGeo(wx.clone().add(V(0, 0.1, 0)).addScaledVector(vaneDir, -0.25), wx.clone().add(V(0, 0.1, 0)).addScaledVector(vaneDir, 0.12), 0.008));
    wdx.push(rodGeo(wx, wx.clone().add(V(0, 0.1, 0)), 0.008));
    this.mesh(mergeGeos(wdx), material(0x222a30), 'windex', 'armo', R, S);
    this.sleeveSphere(wx.clone().add(V(0, 0.1, 0)), 0.28, 'windex', 'armo', R, S);
    this.anchor('windex', wx.clone().add(V(0.1, 0.35, 0)), true);
    const ant = top.clone().add(V(-0.12, 0, 0.05));
    this.mesh(rodGeo(ant, ant.clone().add(V(0, 1.0, 0)), 0.01), material(0x222a30), 'antenna-vhf', 'armo', R, S);
    this.sleeveSphere(ant.clone().add(V(0, 0.55, 0)), 0.22, 'antenna-vhf', 'armo', R, S);
    this.anchor('antenna-vhf', ant.clone().add(V(0, 1.05, 0)), true);
    const rr = new THREE.OctahedronGeometry(0.17);
    const rrP = mp(0.47).add(V(0.22, 0, 0));
    rr.translate(rrP.x, rrP.y, rrP.z);
    this.mesh(rr, material(0xd7dde2, { metal: 0.8, rough: 0.2 }), 'riflettore-radar', 'armo', R, S);
    this.anchor('riflettore-radar', rrP.clone().add(V(0.15, 0.15, 0)), true);
    // fanale di testa d'albero e luce di fonda
    const steam = mp(0.55).add(V(0.13, 0, 0));
    const anchorL = top.clone().add(V(0.06, 0.08, -0.08));
    const lm = (c) => material(c, { emissive: c, emissiveIntensity: 0.25, rough: 0.3 });
    this.mesh(boxGeo(0.08, 0.08, 0.08, steam.x, steam.y, steam.z), lm(COL.white), 'fanale-testa-albero', 'fanali', R, S);
    this.sleeveSphere(steam, 0.2, 'fanale-testa-albero', 'fanali', R, S);
    this.mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.1, 10).translate(anchorL.x, anchorL.y, anchorL.z), lm(COL.white), 'luce-fonda', 'fanali', R, S);
    this.sleeveSphere(anchorL, 0.2, 'luce-fonda', 'fanali', R, S);
    this.lightPoints.masthead = steam;
    this.lightPoints.anchor = anchorL;
    this.anchor('fanale-testa-albero', steam.clone().add(V(0.15, 0.1, 0)), true);
    this.anchor('luce-fonda', anchorL.clone().add(V(0, 0.15, 0)), true);

    // ——— RANDA ———
    const sT = (GOOSE_Y + 0.08 - MAST_BASE_Y) / MAST_LEN;
    const sH = 0.972;
    const rf = clamp(p.reef, 0, 2) * 0.13;
    const sHeadV = sH - rf * (sH - sT);
    const hoist = clamp(p.mainHoist, 0, 1);
    const sTop = sT + (sHeadV - sT) * hoist;
    const foot = BOOM_LEN - 0.22;
    const chord = (h) => foot * (1 - h) + 0.62 * Math.pow(Math.sin(Math.PI * h), 1.2) + 0.24 * h;
    const lee = p.lee ?? (p.boom >= 0 ? 1 : -1);
    const twist = (3 + 13 * (1 - p.vang)) * DEG;
    const camberMain = (0.115 - 0.055 * p.bend) * (p.flap > 0 ? 0.3 : 1);
    const hOf = (hv) => rf + hv * (1 - rf);
    const luffMain = (hv) => mp(sT + hv * (sTop - sT)).add(V(-0.1, 0.0, 0)).add(V(0, G.y + 0.08 - mp(sT).y, 0));
    const chordDir = (hv) => {
      const a = phi + lee * twist * Math.pow(hv, 1.3);
      return V(-Math.cos(a), 0, Math.sin(a));
    };
    const leechMain = (hv) => luffMain(hv).addScaledVector(chordDir(hv), chord(hOf(hv)));
    if (hoist > 0.04) {
      const main = sailSurface({
        luff: luffMain, leech: leechMain, lee, flap: p.flap,
        camber: (hv) => camberMain * (0.55 + 0.45 * Math.sin(Math.min(1, hv * 1.6) * Math.PI / 2)),
      });
      const mm = this.mesh(main.geo, material(COL.sail, { side: THREE.DoubleSide, rough: 0.85 }), 'randa', 'vele', R, S);
      mm.userData.sail = 'main';
      this.sails.push({ ...main, mesh: mm, kind: 'main' });
      this.anchor('randa', main.point(0.35, 0.45), true);
      const edge = (fn, n = 24) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(fn(i / n)); return pts; };
      this.rope(edge((hv) => main.point(hv, 0)), 0.02, 0xe7e2d4, 'inferitura', 'vele', R, S);
      this.anchor('inferitura', main.point(0.6, 0).add(V(0.12, 0, 0)), true);
      if (p.flap < 0.05) {
        this.rope(edge((t) => main.point(0, t)), 0.02, 0xe7e2d4, 'base', 'vele', R, S);
        this.rope(edge((hv) => main.point(hv, 1)), 0.02, 0xe7e2d4, 'balumina', 'vele', R, S);
        // stecche full batten
        for (const hb of [0.2, 0.38, 0.56, 0.74, 0.9]) {
          if (hb <= rf + 0.02) continue;
          const hv = (hb - rf) / (1 - rf);
          this.rope(edge((t) => main.point(hv, 0.04 + t * 0.95), 14), 0.016, COL.batten, 'stecche', 'vele', R, S);
          if (hb === 0.56) this.anchor('stecche', main.point(hv, 0.75), true);
        }
        // mani di terzaroli e brancarelle
        const ringGeo = (pt) => new THREE.TorusGeometry(0.06, 0.018, 6, 14).translate(pt.x, pt.y, pt.z);
        const rings = [];
        for (const k of [1, 2]) {
          const hk = 0.13 * k;
          if (hk > rf + 0.005) {
            const hv = (hk - rf) / (1 - rf);
            rings.push(ringGeo(main.point(hv, 0.015)), ringGeo(main.point(hv, 0.99)));
            const line = [];
            for (let i = 0; i <= 12; i++) line.push(main.point(hv, 0.03 + (i / 12) * 0.94));
            this.rope(line, 0.006, 0xbdb6a3, 'terzaroli', 'vele', R, S);
            // gerli
            const gl = [];
            for (let i = 1; i <= 6; i++) {
              const pt = main.point(hv, i / 7.2);
              gl.push(new THREE.SphereGeometry(0.03, 6, 5).translate(pt.x, pt.y - 0.02, pt.z));
            }
            this.mesh(mergeGeos(gl), material(0x3d4a56), 'gerli', 'vele', R, S);
            if (k === 1) {
              this.anchor('terzaroli', main.point(hv, 0.985), true);
              this.anchor('gerli', main.point(hv, 0.42), true);
            }
          } else {
            rings.push(ringGeo(main.point(0, 0.015)), ringGeo(main.point(0, 0.99)));
            if (k === 1) this.anchor('terzaroli', main.point(0, 0.99).add(V(0, 0.12, 0)), true);
          }
        }
        this.mesh(mergeGeos(rings), material(0x6b7480, { metal: 0.6, rough: 0.3 }), 'terzaroli', 'vele', R, S);
        // ferzi (cuciture)
        const seamPts = [];
        for (let h = 0.07; h < 0.98; h += 0.07) {
          if (h <= rf + 0.01) continue;
          const hv = (h - rf) / (1 - rf);
          let prev = null;
          for (let i = 0; i <= 10; i++) {
            const pt = main.point(hv, i / 10);
            if (prev) seamPts.push(prev.x, prev.y, prev.z, pt.x, pt.y, pt.z);
            prev = pt;
          }
        }
        const sgeo = new THREE.BufferGeometry();
        sgeo.setAttribute('position', new THREE.Float32BufferAttribute(seamPts, 3));
        const seams = new THREE.LineSegments(sgeo, new THREE.LineBasicMaterial({ color: COL.seam, transparent: true, opacity: 0.9 }));
        this.reg(seams, 'ferzi', 'vele', S);
        R.add(seams);
        this.anchor('ferzi', main.point(0.8, 0.5), true);
        this.anchor('base', main.point(0, 0.55).add(V(0, -0.15, 0)), true);
        this.anchor('balumina', main.point(0.45, 1).add(V(-0.1, 0, 0)), true);
      }
      // angoli della randa
      const corner = (pt, id) => {
        this.mesh(new THREE.SphereGeometry(0.07, 12, 8).translate(pt.x, pt.y, pt.z), material(0x56606a, { metal: 0.6, rough: 0.3 }), id, 'vele', R, S);
        this.sleeveSphere(pt, 0.24, id, 'vele', R, S);
      };
      const head = main.point(1, 0.08);
      corner(head, 'angolo-penna');
      corner(main.point(0, 0), 'angolo-mura');
      const clew = main.point(0, 1);
      corner(clew, 'angolo-scotta');
      this.anchor('angolo-penna', head.clone().add(V(-0.2, 0.2, 0)), true);
      this.anchor('angolo-mura', main.point(0, 0).add(V(0.1, -0.12, 0)), true);
      this.anchor('angolo-scotta', clew.clone().add(V(-0.15, -0.12, 0)), true);
      this.mainHead = head;
    }
    // vela raccolta sul boma (terzaroli o ammainata)
    const bunt = rf / 0.26 * 0.06 + (1 - hoist) * 0.13;
    if (bunt > 0.01) {
      const b0 = G.clone().addScaledVector(bdir, 0.25).add(V(0, 0.08 + bunt * 0.6, 0));
      const b1 = G.clone().addScaledVector(bdir, BOOM_LEN - 0.3).add(V(0, 0.06 + bunt * 0.4, 0));
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push(b0.clone().lerp(b1, i / 10).add(V(0, Math.sin(i * 1.7) * 0.02, 0)));
      this.mesh(tubeGeo(pts, 0.04 + bunt, true, 10), material(COL.sail, { rough: 0.9 }), 'randa', 'vele', R, S);
      if (rf > 0.01 || hoist < 0.3) {
        const gl = [];
        for (let i = 1; i <= 5; i++) {
          const c = b0.clone().lerp(b1, i / 6);
          gl.push(new THREE.TorusGeometry(0.06 + bunt, 0.012, 6, 16).rotateY(Math.PI / 2 - phi).translate(c.x, c.y, c.z));
        }
        this.mesh(mergeGeos(gl), material(0x3d4a56), 'gerli', 'vele', R, S);
        if (hoist > 0.04) this.anchor('gerli', b0.clone().lerp(b1, 0.5).add(V(0, 0.15, 0)), true);
      }
    }

    // ——— MANOVRE CORRENTI DELLA RANDA ———
    const mainHead = this.mainHead && hoist > 0.04 ? this.mainHead : G.clone().add(V(0, 0.3, 0));
    const halOff = V(0.0, 0, 0.11);
    const halPts = [mainHead, mp(0.993).add(V(-0.05, 0, 0.05)), mp(0.99).add(halOff), mp(0.5).add(halOff), mp(0.03).add(halOff), V(MAST_X - 0.35, 1.66, 0.2), V(4.2, 1.64, 0.55), this.winchPos[2].clone().add(V(0.05, 0.15, 0.08))];
    this.rope(halPts, 0.011, COL.ropeMainHal, 'drizza-randa', 'correnti', R, S);
    this.anchor('drizza-randa', mp(0.2).add(halOff).add(V(0, 0, 0.08)), true);
    // scotta randa con paranco
    const bA = G.clone().addScaledVector(bdir, BOOM_LEN * 0.93).add(V(0, -0.07, 0));
    const carZ = clamp(bA.z * 0.25 + (p.car ?? 0), -0.85, 0.85);
    const car = V(2.3, this.travY + 0.05, carZ);
    const carGeo = new THREE.BoxGeometry(0.14, 0.07, 0.16).translate(car.x, car.y, car.z);
    this.mesh(carGeo, material(0x2d3439, { metal: 0.4 }), 'trasto', 'coperta', R, S);
    const blkA = bA.clone().add(V(0, -0.08, 0));
    const blkB = car.clone().add(V(0, 0.12, 0));
    const blocks = [new THREE.SphereGeometry(0.06, 10, 8).translate(blkA.x, blkA.y, blkA.z), new THREE.SphereGeometry(0.06, 10, 8).translate(blkB.x, blkB.y, blkB.z)];
    this.mesh(mergeGeos(blocks), material(0x24292e), 'scotta-randa', 'correnti', R, S);
    for (const o of [-0.035, -0.012, 0.012, 0.035]) {
      this.rope([blkA.clone().add(V(o, 0, o * 0.6)), blkB.clone().add(V(o, 0, o * 0.6))], 0.008, COL.ropeMainSheet, 'scotta-randa', 'correnti', R, S);
    }
    this.rope([blkB, V(2.6, sheer(2.6) + 0.18, Math.sign(carZ || 1) * 1.02), this.winchPos[carZ >= 0 ? 0 : 1].clone().add(V(0, 0.12, 0))], 0.008, COL.ropeMainSheet, 'scotta-randa', 'correnti', R, S);
    this.anchor('scotta-randa', blkA.clone().lerp(blkB, 0.5), true);
    // amantiglio
    const topSlack = hoist > 0.5 && rf < 0.01 ? 0.25 : 0.0;
    const tA = mp(0.985).add(V(-0.08, 0, 0));
    const tMid = tA.clone().lerp(VA, 0.5).add(V(topSlack, 0, lee * topSlack * 0.6));
    this.rope([tA, tMid, VA], 0.008, COL.ropeTopping, 'amantiglio', 'correnti', R, S, true);
    this.anchor('amantiglio', tA.clone().lerp(VA, 0.62).add(V(topSlack * 0.6, 0, 0)), true);
    // vang
    const vA = mp(0.012).add(V(-0.12, 0, 0));
    const vB = G.clone().addScaledVector(bdir, 1.35).add(V(0, -0.06, 0));
    this.mesh(rodGeo(vA, vA.clone().lerp(vB, 0.55), 0.03), material(0x30373d, { metal: 0.4 }), 'vang', 'correnti', R, S);
    this.mesh(rodGeo(vA.clone().lerp(vB, 0.5), vB, 0.02), material(COL.metal, { metal: 0.7, rough: 0.3 }), 'vang', 'correnti', R, S);
    this.sleeveSphere(vA.clone().lerp(vB, 0.5), 0.26, 'vang', 'correnti', R, S);
    this.anchor('vang', vA.clone().lerp(vB, 0.5).add(V(0, -0.15, 0)), true);
    // borose
    for (const k of [1, 2]) {
      const hk = 0.13 * k;
      let cr;
      if (hoist > 0.04 && hk > rf + 0.005) {
        const hv = (hk - rf) / (1 - rf);
        cr = luffMain(hv).addScaledVector(chordDir(hv), chord(hk) * 0.99);
      } else cr = G.clone().addScaledVector(bdir, chord(Math.min(hk, rf || hk)) + 0.05).add(V(0, 0.1, 0));
      const onBoom = G.clone().addScaledVector(bdir, Math.min(BOOM_LEN - 0.05, chord(hk) + 0.12)).add(V(0, -0.03, 0));
      const under = G.clone().addScaledVector(bdir, 0.35).add(V(0, -0.08, 0));
      this.rope([cr, onBoom, under, mp(0.02).add(V(-0.12, 0, k === 1 ? 0.06 : -0.06)), V(4.25, 1.64, k === 1 ? -0.45 : -0.55)], 0.008, COL.ropeReef, 'borose', 'correnti', R, S);
      if (k === 1) this.anchor('borose', cr.clone().lerp(onBoom, 0.5).add(V(-0.08, 0, 0)), true);
    }
    // lazy jack
    for (const side of [-1, 1]) {
      const m0 = mp(0.48).add(V(-0.05, 0, side * 0.06));
      const split = m0.clone().lerp(G.clone().addScaledVector(bdir, 2.2), 0.55).add(V(0, 0, side * 0.12));
      const b1 = G.clone().addScaledVector(bdir, 1.4).add(V(0, 0.05, side * 0.08));
      const b2 = G.clone().addScaledVector(bdir, 3.1).add(V(0, 0.05, side * 0.08));
      this.rope([m0, split, b1], 0.005, COL.ropeLazy, 'lazy-jack', 'correnti', R, S);
      this.rope([split, b2], 0.005, COL.ropeLazy, 'lazy-jack', 'correnti', R, S);
      if (side === -1) this.anchor('lazy-jack', split.clone(), true);
    }

    // ——— VELA DI PRUA ———
    const jl = jibLee;
    const jType = p.jib;
    if (jType !== 'none' && p.jibHoist > 0.02) this.buildHeadsail(jType, jl, hP, mp);

    // CV
    this.updateCV();
    this.applyVisibility();
    this.applyStyles();
  }

  buildHeadsail(type, jl, hP, mp) {
    const R = this.gRig, S = this.rigObjects, p = this.params;
    const psi = p.jibAngle * DEG;
    const deckWinch = (side) => this.winchPos[side > 0 ? 0 : 1].clone().add(V(0, 0.12, 0));
    let luff, leech, camber, color = COL.sail, head, tack, clew, sheetPts = [], lazyPts = null, bulge = null;
    const st = this.forestay;
    if (type === 'fiocco' || type === 'genoa' || type === 'tormentina') {
      const d = {
        fiocco: { headF: 0.86, tackF: 0.015, foot: 3.25, clewH: 0.95, cam: 0.11, lead: (s) => V(5.85, sheer(5.85) + 0.32 + 0.25, s * 1.0) },
        genoa: { headF: 0.95, tackF: 0.015, foot: 5.6, clewH: 0.42, cam: 0.12, lead: (s) => V(4.35, sheer(4.35) + 0.06, s * (halfBeam(4.35) - 0.22)) },
        tormentina: { headF: 0.42, tackF: 0.08, foot: 2.15, clewH: 1.05, cam: 0.07, lead: (s) => V(6.55, sheer(6.55) + 0.05, s * (halfBeam(6.55) - 0.22)) },
      }[type];
      if (type === 'tormentina') color = COL.storm;
      const hoist = clamp(p.jibHoist, 0, 1);
      const fH = d.tackF + (d.headF - d.tackF) * hoist;
      tack = st.getPoint(d.tackF);
      head = st.getPoint(fH);
      clew = tack.clone().add(V(-Math.cos(psi) * d.foot, d.clewH, jl * Math.sin(psi) * d.foot));
      luff = (hv) => st.getPoint(d.tackF + hv * (fH - d.tackF)).add(V(-0.03, 0, 0));
      leech = (hv) => clew.clone().lerp(head, hv);
      camber = (hv) => d.cam * (0.75 + 0.25 * Math.sin(hv * Math.PI));
      const lead = d.lead(jl);
      sheetPts = [clew, lead, deckWinch(jl)];
      const leadW = d.lead(-jl);
      const sagP = clew.clone().lerp(leadW, 0.5).setY(sheer(5) + 0.25).add(V(0, 0, -jl * 0.3));
      lazyPts = [clew, sagP, leadW, deckWinch(-jl)];
      // carrelli
      const cg = [];
      for (const s of [-1, 1]) { const l = d.lead(s); cg.push(new THREE.BoxGeometry(0.12, 0.06, 0.07).translate(l.x, l.y - 0.02, l.z)); }
      this.mesh(mergeGeos(cg), material(0x2d3439, { metal: 0.4 }), 'rotaie-genoa', 'coperta', R, S);
    } else if (type === 'gennaker') {
      const bp0 = V(10.15, 1.46, 0), bp1 = V(11.35, 1.5, 0);
      this.mesh(rodGeo(bp0, bp1, 0.04), material(COL.metal, { metal: 0.7, rough: 0.3 }), 'bompresso', 'vele', R, S);
      this.anchor('bompresso', bp1.clone().add(V(0.1, -0.1, 0)), true);
      tack = bp1.clone().add(V(-0.05, 0.12, 0));
      head = mp(0.965).add(V(0.15, 0, 0));
      const ang = clamp(20 + psi / DEG, 25, 70) * DEG;
      clew = tack.clone().add(V(-7.2 * Math.cos(ang), 1.4, jl * 7.2 * Math.sin(ang)));
      color = COL.genn;
      luff = (hv) => tack.clone().lerp(head, hv).add(V(Math.sin(Math.PI * hv) * 1.0, 0, jl * Math.sin(Math.PI * hv) * 1.2));
      leech = (hv) => clew.clone().lerp(head, hv).add(V(0, 0, jl * Math.sin(Math.PI * hv) * 0.4));
      camber = (hv) => 0.19 * (0.8 + 0.2 * Math.sin(hv * Math.PI));
      sheetPts = [clew, V(0.5, sheer(0.5) + 0.1, jl * 1.35), deckWinch(jl)];
    } else if (type === 'spinnaker') {
      const pole0 = mp(0.06).add(V(0.12, 0, 0));
      const pang = clamp(40 + psi / DEG, 45, 85) * DEG;
      const pole1 = pole0.clone().add(V(3.6 * Math.cos(pang), 0.15, -jl * 3.6 * Math.sin(pang)));
      this.mesh(rodGeo(pole0, pole1, 0.04), material(COL.metal, { metal: 0.7, rough: 0.3 }), 'tangone', 'vele', R, S);
      this.anchor('tangone', pole0.clone().lerp(pole1, 0.6).add(V(0, -0.15, 0)), true);
      tack = pole1.clone();
      head = mp(0.975).add(V(0.25, 0.05, 0));
      clew = V(pole1.x - 1.4, pole1.y - 0.2, jl * 4.0);
      color = COL.spi;
      luff = (hv) => tack.clone().lerp(head, hv).add(V(Math.sin(Math.PI * hv) * 1.6, 0, -jl * Math.sin(Math.PI * hv) * 0.4));
      leech = (hv) => clew.clone().lerp(head, hv).add(V(Math.sin(Math.PI * hv) * 1.2, 0, jl * Math.sin(Math.PI * hv) * 0.9));
      camber = () => 0.26;
      bulge = (hv, t) => 0;
      sheetPts = [clew, V(0.5, sheer(0.5) + 0.1, jl * 1.35), deckWinch(jl)];
      lazyPts = [tack, V(0.55, sheer(0.55) + 0.1, -jl * 1.35), deckWinch(-jl)];
    }
    const s = sailSurface({ luff, leech, camber, lee: jl, flap: p.flap, bulge, nH: 16, nC: 12 });
    const partId = type;
    const m = this.mesh(s.geo, material(color, { side: THREE.DoubleSide, rough: 0.85 }), partId, 'vele', R, S);
    m.userData.sail = 'jib';
    this.sails.push({ ...s, mesh: m, kind: 'jib' });
    this.anchor(partId, s.point(0.35, 0.45), true);
    const edge = (fn, n = 20) => { const pts = []; for (let i = 0; i <= n; i++) pts.push(fn(i / n)); return pts; };
    const edgeCol = type === 'fiocco' || type === 'genoa' ? 0xe7e2d4 : color;
    this.rope(edge((hv) => s.point(hv, 0)), 0.018, edgeCol, 'inferitura', 'vele', R, S);
    if (p.flap < 0.05) {
      this.rope(edge((t) => s.point(0, t)), 0.018, edgeCol, 'base', 'vele', R, S);
      this.rope(edge((hv) => s.point(hv, 1)), 0.018, edgeCol, 'balumina', 'vele', R, S);
    }
    const corner = (pt, id) => {
      this.mesh(new THREE.SphereGeometry(0.06, 12, 8).translate(pt.x, pt.y, pt.z), material(0x56606a, { metal: 0.6, rough: 0.3 }), id, 'vele', R, S);
      this.sleeveSphere(pt, 0.22, id, 'vele', R, S);
    };
    corner(s.point(1, 0), 'angolo-penna');
    corner(s.point(0, 0), 'angolo-mura');
    corner(s.point(0, 1), 'angolo-scotta');
    // drizza della vela di prua
    const jHead = s.point(1, 0);
    const hoff = V(0.1, 0, -0.1);
    this.rope([jHead, hP.clone().add(V(0.1, 0.02, 0)), hP.clone().add(hoff), mp(0.5).add(hoff), mp(0.03).add(hoff), V(MAST_X - 0.35, 1.66, -0.2), V(4.2, 1.64, -0.55), this.winchPos[3].clone().add(V(0.05, 0.15, -0.08))], 0.011, COL.ropeJibHal, 'drizza-fiocco', 'correnti', R, S);
    this.anchor('drizza-fiocco', mp(0.25).add(hoff).add(V(0.06, 0, -0.05)), true);
    if (sheetPts.length) {
      this.rope(sheetPts, 0.01, COL.ropeJibSheet, 'scotte-fiocco', 'correnti', R, S);
      this.anchor('scotte-fiocco', sheetPts[0].clone().lerp(sheetPts[1], 0.5), true);
    }
    if (lazyPts) this.rope(lazyPts, 0.01, COL.ropeJibSheet, 'scotte-fiocco', 'correnti', R, S, true);
  }

  updateCV() {
    // centroide pesato sull'area delle superfici veliche
    let A = 0;
    const c = V(0, 0, 0);
    const a = V(), b = V(), d = V(), cr = V();
    for (const s of this.sails) {
      const pos = s.geo.attributes.position.array;
      const idx = s.geo.index.array;
      for (let k = 0; k < idx.length; k += 3) {
        a.fromArray(pos, idx[k] * 3); b.fromArray(pos, idx[k + 1] * 3); d.fromArray(pos, idx[k + 2] * 3);
        const area = cr.subVectors(b, a).cross(V().subVectors(d, a)).length() / 2;
        A += area;
        c.x += area * (a.x + b.x + d.x) / 3; c.y += area * (a.y + b.y + d.y) / 3; c.z += area * (a.z + b.z + d.z) / 3;
      }
    }
    if (A > 0) c.multiplyScalar(1 / A);
    else c.set(MAST_X, 5, 0);
    this.cv = c;
    this.cvArea = A;
    this.cvMarker.position.copy(c);
    if (this.cvLine) {
      this.cvLine.geometry.dispose();
      this.cvLine.geometry = rodGeo(V(c.x, 0, c.z), c, 0.025);
    } else {
      this.cvLine = this.mesh(rodGeo(V(c.x, 0, c.z), c, 0.025), this.cvMarker.material.clone(), 'centro-velico', 'markers', this.gMarkers);
    }
    if (this.gapLine) { this.gapLine.geometry.dispose(); this.gMarkers.remove(this.gapLine); this.objects.splice(this.objects.indexOf(this.gapLine), 1); }
    this.gapLine = this.mesh(rodGeo(V(Math.min(c.x, CD_X), 0.02, 0), V(Math.max(c.x, CD_X) + 0.001, 0.02, 0), 0.04), new THREE.MeshBasicMaterial({ color: 0x8a6bd1, depthTest: false, transparent: true }), 'centro-velico', 'markers', this.gMarkers);
    for (const o of [this.gapLine, this.cvLine, this.cvMarker, this.cdMarker, this.cdLine]) if (o) o.renderOrder = 20;
    this.anchors.set('centro-velico', c.clone().add(V(0, 0.4, 0)));
    // tendenza: CV a poppavia del CD = orziera
    const delta = CD_X - c.x;
    this.balance = { cv: c.x, cd: CD_X, delta, tendency: delta > 0.12 ? 'orziera' : delta < -0.12 ? 'poggiera' : 'neutra' };
  }

  setParams(np) {
    Object.assign(this.params, np);
    this.buildRig();
  }

  // ——— stile, selezione, visibilità ———
  allObjects() {
    return this.objects.concat(this.rigObjects);
  }
  anchorOf(id) {
    return this.rigAnchors.get(id) ?? this.anchors.get(id) ?? null;
  }
  hasPart(id) {
    return this.allObjects().some((o) => o.userData.partId === id && !o.userData.sleeve) || this.anchorOf(id) !== null;
  }
  layerOfPart(id) {
    const o = this.allObjects().find((x) => x.userData.partId === id && x.userData.layer !== 'overlay');
    return o?.userData.layer ?? null;
  }
  setLayers(layers) {
    Object.assign(this.layers, layers);
    this.applyVisibility();
  }
  applyVisibility() {
    for (const o of this.allObjects()) {
      const ly = o.userData.layer;
      if (o.userData.overlay) {
        o.visible = this.selected.has(o.userData.partId);
        continue;
      }
      let vis = this.layers[ly] !== false;
      if (o.userData.sleeve) {
        o.visible = vis;
        o.material.visible = vis && (this.selected.has(o.userData.partId) || this.hovered === o.userData.partId);
        continue;
      }
      o.visible = vis;
    }
  }
  setSelection(ids, focus = this.focus) {
    this.selected = new Set(ids.filter(Boolean));
    this.focus = focus;
    this.applyVisibility();
    this.applyStyles();
  }
  setHover(id) {
    if (this.hovered === id) return;
    this.hovered = id;
    for (const o of this.allObjects()) {
      if (o.userData.sleeve) o.material.visible = o.visible && (this.selected.has(o.userData.partId) || this.hovered === o.userData.partId);
    }
  }
  setXray(on) {
    this.xray = on;
    this.applyStyles();
  }
  setAccent(hex) {
    this.accent.set(hex);
    for (const o of this.allObjects()) {
      if (o.userData.sleeve || o.userData.overlay) {
        if (o.userData.partId === 'dritta' || o.userData.partId === 'sinistra') continue;
        o.material.color?.set(hex);
        if (o.material.emissive) o.material.emissive.set(hex);
      }
    }
    this.applyStyles();
  }
  applyStyles() {
    const sel = this.selected;
    const any = sel.size > 0;
    for (const o of this.allObjects()) {
      const m = o.material;
      const b = o.userData.base;
      if (!m || !b || o.userData.sleeve || o.userData.overlay) continue;
      const isSel = sel.has(o.userData.partId);
      const hullish = o.userData.hull || o.userData.layer === 'scafo';
      let opacity = b.opacity, transparent = b.transparent, depthWrite = b.depthWrite;
      if (this.xray && hullish) { opacity = Math.min(opacity, o.userData.inner ? 0.12 : 0.22); transparent = true; depthWrite = false; }
      if (this.focus && any && !isSel) { opacity = Math.min(opacity, 0.12); transparent = true; depthWrite = false; }
      m.opacity = opacity; m.transparent = transparent; m.depthWrite = depthWrite;
      if (m.isLineBasicMaterial) {
        m.color.setHex(isSel ? this.accent.getHex() : b.color);
        continue;
      }
      if (m.emissive) {
        if (isSel) { m.emissive.copy(this.accent); m.emissiveIntensity = 0.55; }
        else { m.emissive.setHex(b.emissive); m.emissiveIntensity = b.emissiveIntensity; }
      }
      m.needsUpdate = true;
    }
  }
  setExplode(t) {
    this.gApp.position.y = -1.7 * t;
    this.gRig.position.y = 2.4 * t;
    this.gDeck.position.y = 0.75 * t;
    this.gMarkers.visible = t < 0.01;
  }
  pickables() {
    const out = [];
    for (const o of this.allObjects()) {
      if (!o.isMesh || o.userData.overlay) continue;
      if (!o.visible) continue;
      if (o.userData.layer === 'markers' && !this.layers.markers) continue;
      out.push(o);
    }
    return out;
  }
  tick(dt, time) {
    this.time = time;
    if (this.params.flap > 0) {
      for (const s of this.sails) s.update(time);
    }
    if (this.propSpin) this.propeller.rotation.x += dt * 25;
  }
}

export function regionOf(local) {
  const out = [];
  if (local.x > 9.3) out.push('prua');
  else if (local.x < 0.9) out.push('poppa');
  if (local.x >= TRAVERSO_X) out.push('masconi'); else out.push('giardinetti');
  if (Math.abs(local.z) > 0.05) out.push(local.z > 0 ? 'dritta' : 'sinistra');
  return out;
}

export function partMeta(id) {
  return PARTS[id];
}

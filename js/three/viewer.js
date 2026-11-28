// Visualizzatore 3D unico, riusato da tutte le pagine che mostrano la barca.

import * as THREE from '../../vendor/three.module.js';
import { OrbitControls } from '../../vendor/OrbitControls.js';
import { Boat, regionOf } from './boat.js';
import { PARTS } from '../data/parts.js';
import { trim, norm180 } from '../sailing.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const DEG = Math.PI / 180;
const reduceMotion = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function cssVar(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v || fallback;
}

export const PRESETS = {
  libera: { pos: V(-12.5, 8.5, 25), target: V(5, 6, 0) },
  prua: { pos: V(30, 7, 0.01), target: V(5, 6, 0) },
  poppa: { pos: V(-22, 7, 0.01), target: V(5, 6, 0) },
  dritta: { pos: V(5.2, 6.5, 33), target: V(5.2, 6, 0) },
  sinistra: { pos: V(5.2, 6.5, -33), target: V(5.2, 6, 0) },
  alto: { pos: V(5.2, 40, 0.01), target: V(5.2, 0, 0) },
  carena: { pos: V(11, -6, 13), target: V(5, -0.9, 0) },
};

function glowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.18, 'rgba(255,255,255,0.95)');
  grd.addColorStop(0.4, 'rgba(255,255,255,0.35)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function arrowMesh(color, len = 4.2) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.92, depthWrite: false });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, len - 0.8, 10), m);
  shaft.position.y = (len - 0.8) / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.8, 16), m);
  head.position.y = len - 0.4;
  g.add(shaft, head);
  g.userData.mat = m;
  return g;
}

export class Viewer {
  constructor() {
    this.wrap = document.createElement('div');
    this.wrap.className = 'viewer';
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.localClippingEnabled = true;
    this.canvas = this.renderer.domElement;
    this.canvas.setAttribute('aria-label', 'Barca a vela 3D: trascina per ruotare, rotella o pizzico per lo zoom, clicca una parte per vederne il nome.');
    this.canvas.setAttribute('role', 'img');
    this.wrap.appendChild(this.canvas);
    this.labelLayer = document.createElement('div');
    this.labelLayer.className = 'labels';
    this.wrap.appendChild(this.labelLayer);
    this.tip = document.createElement('div');
    this.tip.className = 'hover-tip';
    this.tip.hidden = true;
    this.wrap.appendChild(this.tip);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 600);
    this.camera.position.copy(PRESETS.libera.pos);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(PRESETS.libera.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 2.5;
    this.controls.maxDistance = 70;
    this.controls.maxPolarAngle = Math.PI * 0.92;
    this.controls.update();

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x445566, 1.15);
    this.sun = new THREE.DirectionalLight(0xffffff, 1.7);
    this.sun.position.set(10, 24, 14);
    this.fill = new THREE.DirectionalLight(0xffffff, 0.45);
    this.fill.position.set(-12, 8, -10);
    this.scene.add(this.hemi, this.sun, this.fill);

    // mare
    const wg = new THREE.PlaneGeometry(700, 700, 140, 140);
    wg.rotateX(-Math.PI / 2);
    this.waterGeo = wg;
    this.waterBase = Float32Array.from(wg.attributes.position.array);
    this.waterMat = new THREE.MeshStandardMaterial({ color: 0x2d7fa8, transparent: true, opacity: 0.7, roughness: 0.25, metalness: 0.05, depthWrite: false, side: THREE.DoubleSide });
    this.water = new THREE.Mesh(wg, this.waterMat);
    this.water.renderOrder = 2;
    this.scene.add(this.water);

    this.boat = new Boat();
    this.scene.add(this.boat.root);

    // vento
    this.windGroup = new THREE.Group();
    this.trueArrow = arrowMesh(0x2f6fb8);
    this.appArrow = arrowMesh(0xb0246b);
    this.windGroup.add(this.trueArrow, this.appArrow);
    this.windGroup.visible = false;
    this.scene.add(this.windGroup);
    const NSTREAK = 140;
    this.streakPos = new Float32Array(NSTREAK * 6);
    this.streakSeeds = [];
    for (let i = 0; i < NSTREAK; i++) this.streakSeeds.push(V(Math.random(), Math.random(), Math.random()));
    const sg = new THREE.BufferGeometry();
    sg.setAttribute('position', new THREE.BufferAttribute(this.streakPos, 3));
    this.streaks = new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 }));
    this.streaks.frustumCulled = false;
    this.windGroup.add(this.streaks);
    this.twa = -40;

    // luci notturne
    this.glowTex = glowTexture();
    this.sprites = {};
    const spriteColors = { red: 0xff2b2b, green: 0x22ff6a, stern: 0xffffff, masthead: 0xffffff, anchor: 0xffffff };
    for (const [k, c] of Object.entries(spriteColors)) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color: c, transparent: true, depthWrite: false, sizeAttenuation: false, blending: THREE.AdditiveBlending }));
      s.scale.set(0.06, 0.06, 1);
      s.visible = false;
      s.renderOrder = 5;
      this.sprites[k] = s;
      this.scene.add(s);
    }
    this.night = false;
    this.propulsion = 'vela';

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.section = { mode: 'none', pos: 5 };
    this.labelMode = 'main';
    this.labelEls = new Map();
    this.listeners = { pick: [], night: [], frame: [] };
    this.mode = 'explore';
    this.mounted = false;
    this.clock = new THREE.Clock();
    this.heel = 0;
    this.heelTarget = 0;
    this.fly = null;

    this.bindPointer();
    this.applyTheme();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', () => this.applyTheme());
    new MutationObserver(() => this.applyTheme()).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.wrap);
    this.boat.updateClips();
    this.assignClipArrays();
  }

  on(evt, cb) {
    this.listeners[evt].push(cb);
    return () => { this.listeners[evt] = this.listeners[evt].filter((x) => x !== cb); };
  }
  emit(evt, data) {
    for (const cb of this.listeners[evt]) cb(data);
  }

  mount(el) {
    el.appendChild(this.wrap);
    this.mounted = true;
    this.resize();
    if (!this.raf) this.loop();
  }
  unmount() {
    this.mounted = false;
    if (this.raf) cancelAnimationFrame(this.raf);
    this.raf = null;
    this.wrap.remove();
    this.listeners = { pick: [], night: [], frame: [] };
  }

  resize() {
    const r = this.wrap.getBoundingClientRect();
    const w = Math.max(1, Math.floor(r.width)), h = Math.max(1, Math.floor(r.height));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.size = { w, h };
  }

  applyTheme() {
    this.colors = {
      sky: cssVar('--scene-sky', '#cfe3ee'),
      sea: cssVar('--scene-sea', '#2d7fa8'),
      accent: cssVar('--accent', '#b0246b'),
    };
    this.boat.setAccent(this.colors.accent);
    this.appArrow.userData.mat.color.set(this.colors.accent);
    this.applyAtmosphere();
  }

  applyAtmosphere() {
    if (this.night) {
      const bg = new THREE.Color(0x04070c);
      this.scene.background = bg;
      this.scene.fog = new THREE.Fog(bg, 40, 160);
      this.waterMat.color.set(0x071622);
      this.waterMat.opacity = 0.92;
      this.hemi.intensity = 0.1;
      this.sun.intensity = 0.04;
      this.fill.intensity = 0.03;
    } else {
      const bg = new THREE.Color(this.colors.sky);
      this.scene.background = bg;
      this.scene.fog = new THREE.Fog(bg, 60, 230);
      this.waterMat.color.set(this.colors.sea);
      this.waterMat.opacity = this.waterOpacity ?? 0.7;
      this.hemi.intensity = 1.15;
      this.sun.intensity = 1.7;
      this.fill.intensity = 0.45;
    }
  }

  // ——— impostazioni pubbliche ———
  setWaterOpacity(v) {
    this.waterOpacity = v;
    this.water.visible = v > 0.01;
    this.applyAtmosphere();
  }
  setLayers(l) {
    this.boat.setLayers(l);
  }
  setXray(on) {
    this.boat.setXray(on);
  }
  setExplode(t) {
    this.boat.setExplode(t);
  }
  setLabels(mode) {
    this.labelMode = mode;
  }
  setRig(params) {
    this.boat.setParams(params);
    this.assignClipArrays();
  }
  setSection(mode, pos = this.section.pos) {
    this.section = { mode, pos };
    this.assignClipArrays();
  }
  sectionLocalPlane() {
    if (this.section.mode === 'long') return new THREE.Plane(V(0, 0, -1), 0);
    if (this.section.mode === 'trans') return new THREE.Plane(V(-1, 0, 0), this.section.pos);
    return null;
  }
  assignClipArrays() {
    const local = this.sectionLocalPlane();
    this.sectionLocal = local;
    this.sectionWorld = local ? local.clone() : null;
    for (const o of this.boat.allObjects()) {
      const m = o.material;
      if (!m) continue;
      const base = this.boat.localClips.find((c) => c.mat === m);
      const arr = base ? [...base.world] : [];
      if (this.sectionWorld) arr.push(this.sectionWorld);
      m.clippingPlanes = arr.length ? arr : null;
      m.clipShadows = false;
      m.needsUpdate = true;
    }
    this.updateClipValues();
  }
  updateClipValues() {
    this.boat.updateClips();
    if (this.sectionWorld) this.sectionWorld.copy(this.sectionLocal).applyMatrix4(this.boat.gHull.matrixWorld);
  }

  select(ids, { fly = false, focus } = {}) {
    const list = Array.isArray(ids) ? ids : [ids];
    this.boat.setSelection(list, focus ?? this.boat.focus);
    this.selectedIds = list.filter(Boolean);
    if (fly && list[0]) this.flyToPart(list[0]);
  }
  setFocus(on) {
    this.boat.setSelection([...this.boat.selected], on);
  }

  anchorWorld(id) {
    const a = this.boat.anchorOf(id);
    if (!a) return null;
    const grp = this.boat.rigAnchors.has(id) ? this.boat.gRig : this.boat.gHull;
    this.boat.root.updateMatrixWorld(true);
    return a.clone().applyMatrix4(grp.matrixWorld);
  }

  flyToPart(id, dist) {
    const p = this.anchorWorld(id);
    if (!p) return;
    const dir = this.camera.position.clone().sub(this.controls.target).normalize();
    const d = (dist ?? Math.min(Math.max(7, this.camera.position.distanceTo(this.controls.target) * 0.75), 16)) * Math.max(1, 1.1 / this.camera.aspect);
    this.flyTo(p.clone().addScaledVector(dir, d), p);
  }
  flyTo(pos, target, ms = 750) {
    if (reduceMotion()) ms = 1;
    this.fly = { p0: this.camera.position.clone(), t0: this.controls.target.clone(), p1: pos.clone(), t1: target.clone(), start: performance.now(), ms };
  }
  view(name) {
    const p = PRESETS[name];
    if (p) this.flyTo(p.pos, p.target);
  }

  setMode(mode) {
    this.mode = mode;
    this.windGroup.visible = mode === 'wind';
    this.setNight(mode === 'night');
  }

  setWind(twa, extra = {}) {
    this.twa = norm180(twa);
    const tr = trim(this.twa);
    this.trimState = tr;
    this.heelTarget = tr.heel * DEG;
    this.boat.setParams({ boom: tr.boom, jibAngle: tr.jib, jibLee: tr.jibLee, lee: tr.lee, flap: tr.flap, awa: tr.awa, ...extra });
    this.assignClipArrays();
    this.placeArrows();
    return tr;
  }
  resetWind() {
    this.heelTarget = 0;
    this.boat.setParams({ boom: -6, jibAngle: 11, jibLee: -1, lee: -1, flap: 0, awa: -40 });
    this.assignClipArrays();
  }
  placeArrows() {
    const c = V(5, 6, 0);
    const place = (arrow, ang, r, y) => {
      const a = ang * DEG;
      const from = V(Math.cos(a), 0, Math.sin(a));
      arrow.position.copy(c).addScaledVector(from, r).setY(y);
      arrow.quaternion.setFromUnitVectors(V(0, 1, 0), from.clone().negate());
    };
    place(this.trueArrow, this.twa, 11, 7.5);
    place(this.appArrow, this.trimState?.awa ?? this.twa, 9, 5.2);
  }

  setNight(on, propulsion = this.propulsion) {
    this.night = on;
    this.propulsion = propulsion;
    this.applyAtmosphere();
    for (const s of Object.values(this.sprites)) s.visible = false;
  }

  // ——— input ———
  bindPointer() {
    let down = null;
    const toNdc = (e) => {
      const r = this.canvas.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      return r;
    };
    this.canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY }; });
    this.canvas.addEventListener('pointerup', (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      toNdc(e);
      const hit = this.pick();
      this.emit('pick', hit);
    });
    let pending = false;
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      this.lastMove = e;
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        const ev = this.lastMove;
        const r = toNdc(ev);
        const hit = this.pick();
        this.boat.setHover(hit?.partId ?? null);
        this.canvas.style.cursor = hit ? 'pointer' : 'grab';
        if (hit && this.mode !== 'quiz') {
          this.tip.textContent = PARTS[hit.partId]?.name ?? hit.partId;
          this.tip.hidden = false;
          this.tip.style.transform = `translate(${ev.clientX - r.left + 14}px, ${ev.clientY - r.top + 12}px)`;
        } else this.tip.hidden = true;
      });
    });
    this.canvas.addEventListener('pointerleave', () => { this.tip.hidden = true; this.boat.setHover(null); });
  }

  isShown(o) {
    let x = o;
    while (x) {
      if (!x.visible) return false;
      x = x.parent;
    }
    return true;
  }

  pick() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const objs = this.boat.pickables().filter((o) => this.isShown(o));
    const hits = this.raycaster.intersectObjects(objs, false);
    for (const h of hits) {
      if (this.sectionWorld && this.sectionWorld.distanceToPoint(h.point) < -0.01) continue;
      const o = h.object;
      const local = this.boat.gHull.worldToLocal(h.point.clone());
      let id = o.userData.partId;
      if (o.userData.resolve) id = o.userData.resolve(local);
      if (this.boat.xray && o.userData.hull) continue;
      if (!id) continue;
      const regions = o.userData.hull ? regionOf(local) : [];
      return { partId: id, regions, point: h.point.clone() };
    }
    return null;
  }

  // ——— etichette ———
  updateLabels() {
    const want = new Set();
    const sel = this.boat.selected;
    if (this.labelMode !== 'off' && this.mode !== 'quiz' && this.mode !== 'night') {
      for (const [id, meta] of Object.entries(PARTS)) {
        if (this.labelMode === 'main' && !meta.label) continue;
        if (meta.marker && !this.boat.layers.markers) continue;
        if (!this.boat.anchorOf(id)) continue;
        const layer = this.boat.layerOfPart(id);
        if (!layer || this.boat.layers[layer] === false) continue;
        want.add(id);
      }
    }
    if (this.mode !== 'quiz') for (const id of sel) if (this.boat.anchorOf(id)) want.add(id);
    if (this.mode === 'quiz' && this.quizReveal) for (const id of this.quizReveal) want.add(id);
    for (const [id, el] of this.labelEls) {
      if (!want.has(id)) { el.remove(); this.labelEls.delete(id); }
    }
    const { w, h } = this.size ?? { w: 1, h: 1 };
    const v = new THREE.Vector3();
    // le etichette selezionate hanno la precedenza; le altre si nascondono se si sovrappongono
    const order = [...want].sort((a, b) => (sel.has(b) ? 1 : 0) - (sel.has(a) ? 1 : 0));
    const placed = [];
    for (const id of order) {
      let el = this.labelEls.get(id);
      if (!el) {
        el = document.createElement('button');
        el.type = 'button';
        el.className = 'plabel';
        el.textContent = PARTS[id]?.name ?? id;
        el.dataset.part = id;
        el.addEventListener('click', () => this.emit('pick', { partId: id, regions: [], fromLabel: true }));
        this.labelLayer.appendChild(el);
        this.labelEls.set(id, el);
        el._w = 0;
      }
      el.classList.toggle('is-sel', sel.has(id));
      const p = this.anchorWorld(id);
      if (!p) { el.hidden = true; continue; }
      v.copy(p).project(this.camera);
      const behind = v.z > 1 || v.z < -1;
      const x = (v.x * 0.5 + 0.5) * w, y = (-v.y * 0.5 + 0.5) * h;
      const out = x < -40 || x > w + 40 || y < -20 || y > h + 20;
      if (behind || out) { el.hidden = true; continue; }
      if (!el._w) { el.hidden = false; el._w = el.offsetWidth || 80; el._h = el.offsetHeight || 20; }
      const r = { x0: x - el._w / 2 - 2, x1: x + el._w / 2 + 2, y0: y - el._h * 1.2 - 2, y1: y - el._h * 0.2 + 2 };
      const clash = !sel.has(id) && placed.some((q) => r.x0 < q.x1 && r.x1 > q.x0 && r.y0 < q.y1 && r.y1 > q.y0);
      el.hidden = clash;
      if (clash) continue;
      placed.push(r);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -120%)`;
    }
  }

  // ——— luci notturne ———
  updateNight() {
    if (!this.night) return;
    const b = this.boat;
    const camLocal = b.gHull.worldToLocal(this.camera.position.clone());
    const rel = camLocal.clone().sub(V(5, 1.5, 0));
    const bearing = Math.atan2(rel.z, rel.x) / DEG; // 0 = di prua, + = a dritta
    const prop = this.propulsion;
    const on = {
      red: prop !== 'fonda' && bearing <= 2 && bearing >= -112.5,
      green: prop !== 'fonda' && bearing >= -2 && bearing <= 112.5,
      stern: prop !== 'fonda' && Math.abs(bearing) >= 112.5,
      masthead: prop === 'motore' && Math.abs(bearing) <= 112.5,
      anchor: prop === 'fonda',
    };
    for (const [k, s] of Object.entries(this.sprites)) {
      const lp = b.lightPoints[k];
      if (!lp) { s.visible = false; continue; }
      const grp = k === 'masthead' || k === 'anchor' ? b.gRig : b.gDeck;
      s.position.copy(lp).applyMatrix4(grp.matrixWorld);
      s.visible = on[k];
    }
    const key = Object.entries(on).filter(([, v]) => v).map(([k]) => k).join(',') + '|' + Math.round(bearing / 5);
    if (key !== this.lastNightKey) {
      this.lastNightKey = key;
      this.emit('night', { on, bearing });
    }
  }

  updateStreaks(dt, time) {
    if (!this.windGroup.visible) return;
    const a = this.twa * DEG;
    const dir = V(-Math.cos(a), 0, -Math.sin(a)); // direzione in cui si muove l'aria
    const box = { x0: -14, x1: 24, y0: 0.6, y1: 17, z0: -16, z1: 16 };
    const span = V(box.x1 - box.x0, box.y1 - box.y0, box.z1 - box.z0);
    const speed = 6;
    const arr = this.streakPos;
    this.streakSeeds.forEach((s, i) => {
      const along = ((time * speed * 0.03 + s.x) % 1 + 1) % 1;
      const base = V(box.x0 + s.y * span.x, box.y0 + s.z * span.y, box.z0 + ((s.x * 7.13) % 1) * span.z);
      const p = base.addScaledVector(dir, (along - 0.5) * 40);
      // riporta dentro la scatola
      p.x = box.x0 + (((p.x - box.x0) % span.x) + span.x) % span.x;
      p.z = box.z0 + (((p.z - box.z0) % span.z) + span.z) % span.z;
      const q = p.clone().addScaledVector(dir, 1.3);
      arr.set([p.x, p.y, p.z, q.x, q.y, q.z], i * 6);
    });
    this.streaks.geometry.attributes.position.needsUpdate = true;
  }

  updateWater(time) {
    const pos = this.waterGeo.attributes.position.array;
    const base = this.waterBase;
    const amp = reduceMotion() ? 0 : 0.045;
    for (let i = 0; i < pos.length; i += 3) {
      const x = base[i], z = base[i + 2];
      pos[i + 1] = amp * (Math.sin(x * 0.55 + time * 1.3) + 0.6 * Math.sin(z * 0.7 - time * 0.9 + x * 0.2));
    }
    this.waterGeo.attributes.position.needsUpdate = true;
    if ((this.frame++ & 7) === 0) this.waterGeo.computeVertexNormals();
  }

  loop() {
    this.frame = this.frame ?? 0;
    const tick = () => {
      if (!this.mounted) { this.raf = null; return; }
      this.raf = requestAnimationFrame(tick);
      if (document.hidden) return;
      const dt = Math.min(0.05, this.clock.getDelta());
      const time = this.clock.elapsedTime;
      if (this.fly) {
        const k = Math.min(1, (performance.now() - this.fly.start) / this.fly.ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        this.camera.position.lerpVectors(this.fly.p0, this.fly.p1, e);
        this.controls.target.lerpVectors(this.fly.t0, this.fly.t1, e);
        if (k >= 1) this.fly = null;
      }
      if (this.autoRotate && !this.fly) {
        const t = this.controls.target;
        const off = this.camera.position.clone().sub(t);
        off.applyAxisAngle(V(0, 1, 0), dt * 0.35);
        this.camera.position.copy(t).add(off);
      }
      this.controls.update();
      // assetto della barca: sbandamento e leggero rollio
      this.heel += (this.heelTarget - this.heel) * Math.min(1, dt * 2.5);
      const bob = reduceMotion() ? 0 : 1;
      this.boat.root.rotation.x = this.heel + bob * Math.sin(time * 0.8) * 0.012;
      this.boat.root.rotation.z = bob * Math.sin(time * 0.6 + 1) * 0.008;
      this.boat.root.position.y = bob * Math.sin(time * 0.9) * 0.03;
      this.boat.tick(dt, time);
      this.updateClipValues();
      this.updateWater(time);
      this.updateStreaks(dt, time);
      this.updateNight();
      this.renderer.render(this.scene, this.camera);
      this.updateLabels();
      for (const cb of this.listeners.frame) cb(dt, time);
    };
    tick();
  }
}

let instance = null;
export function getViewer() {
  if (!instance) instance = new Viewer();
  return instance;
}

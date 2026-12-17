// FOAV Reel „NFC in 10 Sekunden“ (1080 × 1920, 30 fps), gebaut mit dem 3d-animator-Skill.
// Ablauf: Platte landet auf dem Café-Tisch → Handy kommt dran → Bewertungsseite öffnet sich, Sterne füllen sich →
// „Danke!“ → Kamera fährt auf die Platte → Abspann mit Preis.
// Regel des Skills: jedes Bild ist eine reine Funktion von t (kein Date.now, kein Math.random).
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { W, H, clamp, lerp, seg, smooth, easeOut, easeInOut, backOut, spring, halton, hash } from './lib.js';

export const total = 11;
const SHUTTER = 0.5 / 30;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// ---------- Schriften (vor dem ersten Bild laden) ----------
const fonts = [new FontFace('Geist', 'url(./geist-latin.woff2)', { weight: '100 900' }), new FontFace('Serif', 'url(./instrument-serif-italic.woff2)', { style: 'italic' })];
for (const f of fonts) document.fonts.add(await f.load());
const logoImg = new Image(); logoImg.src = './logo-foav.svg'; await logoImg.decode();

// ---------- Renderer ----------
const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ canvas: stage, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const accum = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, depthBuffer: false });

// ---------- Set: Café-Tisch am Fenster ----------
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0807);
const mat = (color, roughness = 0.7, metalness = 0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
function add(geo, material, x, y, z, parent = scene) { const m = new THREE.Mesh(geo, material); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m; }

// Holztisch: Maserung als Canvas-Textur (aus hash, also jedes Mal gleich)
const woodC = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), wc = woodC.getContext('2d');
wc.fillStyle = '#5a3a26'; wc.fillRect(0, 0, 1024, 1024);
for (let i = 0; i < 260; i++) {
  const y = hash(i) * 1024, a = 0.05 + 0.08 * hash(i + 7), w = 1 + 5 * hash(i + 3);
  wc.strokeStyle = hash(i + 11) < 0.5 ? `rgba(40,20,10,${a})` : `rgba(160,105,65,${a})`; wc.lineWidth = w;
  wc.beginPath(); for (let x = 0; x <= 1024; x += 32) wc.lineTo(x, y + 10 * Math.sin(x / (90 + 60 * hash(i + 5)) + i)); wc.stroke();
}
const woodTex = new THREE.CanvasTexture(woodC); woodTex.colorSpace = THREE.SRGBColorSpace; woodTex.wrapS = woodTex.wrapT = THREE.RepeatWrapping; woodTex.repeat.set(1.5, 1.5); woodTex.anisotropy = 8;
add(new THREE.BoxGeometry(1.6, 0.04, 1.2), new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.45, color: 0xd8c8bc }), 0, -0.02, 0);
add(new THREE.PlaneGeometry(8, 4), mat(0xb59a80, 0.95), 0, 0.6, -0.9);                 // Wand hinten (Putz)
add(new THREE.PlaneGeometry(8, 6), mat(0x1c1410, 0.9), 0, -0.76, 0).rotation.x = -Math.PI / 2;

// NFC-Platte: Ø 10 cm, 4 mm Acryl, Oberseite = euer echtes Design (Canvas, gleiche Maße wie disc-symbol.svg)
const plateC = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }), pc = plateC.getContext('2d');
{
  pc.translate(512, 512); pc.scale(5.12, 5.12);                                         // Koordinaten wie im SVG: -100 … 100
  pc.fillStyle = '#ffffff'; pc.beginPath(); pc.arc(0, 0, 100, 0, Math.PI * 2); pc.fill();
  pc.lineWidth = 5.5; ['#FBBC05', '#34A853', '#4285F4', '#EA4335'].forEach((c, i) => { pc.strokeStyle = c; pc.beginPath(); pc.arc(0, 0, 83, i * Math.PI / 2, (i + 1) * Math.PI / 2); pc.stroke(); });
  pc.fillStyle = '#202124'; pc.strokeStyle = '#202124'; pc.textAlign = 'center'; pc.textBaseline = 'alphabetic';
  pc.font = '600 10.5px Geist'; pc.letterSpacing = '0.4px'; pc.fillText('TAP HERE', 0, -55); pc.letterSpacing = '0px';
  pc.lineWidth = 1.3; pc.stroke(new Path2D('M-27 -38v-8h8M19 -46h8v8M27 -8v8h-8M-19 0h-8v-8')); pc.beginPath(); pc.roundRect(-10, -36, 17, 29, 3); pc.stroke();
  pc.stroke(new Path2D('M-4.5 -32h6')); pc.beginPath(); pc.arc(-1.5, -11, 1.6, 0, Math.PI * 2); pc.stroke(); pc.stroke(new Path2D('M-15 -30a9 9 0 0 1 6-7M-19 -31a14 14 0 0 1 10-11'));
  pc.font = '600 9px Geist'; pc.fillText('NFC', 16, -30);
  pc.font = '500 36px Geist'; pc.letterSpacing = '-1.2px';
  const word = [['G', '#4285F4'], ['o', '#EA4335'], ['o', '#FBBC05'], ['g', '#4285F4'], ['l', '#34A853'], ['e', '#EA4335']];
  let x = -pc.measureText('Google').width / 2; pc.textAlign = 'left';
  for (const [ch, c] of word) { pc.fillStyle = c; pc.fillText(ch, x, 30); x += pc.measureText(ch).width; }
  pc.letterSpacing = '0px'; pc.textAlign = 'center';
  const star = new Path2D('M0,-5.6 1.65,-2 5.6,-1.75 2.6,.85 3.5,4.75 0,2.6 -3.5,4.75 -2.6,.85 -5.6,-1.75 -1.65,-2Z');
  pc.fillStyle = '#FBBC05'; for (let i = -2; i <= 2; i++) { pc.save(); pc.translate(i * 14, 48); pc.fill(star); pc.restore(); }
  pc.fillStyle = '#202124'; pc.font = '500 11px Geist'; pc.fillText('Review Us On', 0, 70);
}
const plateTex = new THREE.CanvasTexture(plateC); plateTex.colorSpace = THREE.SRGBColorSpace; plateTex.anisotropy = 8;
const plate = new THREE.Group(); scene.add(plate);
const acrylic = new THREE.MeshPhysicalMaterial({ color: 0xf4f4f6, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.08 });
const plateTop = new THREE.MeshPhysicalMaterial({ map: plateTex, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 });
const plateMesh = add(new THREE.CylinderGeometry(0.05, 0.05, 0.004, 96), [acrylic, plateTop, acrylic], 0, 0.002, 0, plate);
plateMesh.rotation.y = Math.PI / 2;                                                    // Schrift zur Kamera ausrichten (beim Still geprüft)

// Kaffeetasse mit Untertasse (allgemeines Requisit, kein Produkt eines Kunden)
const cupMat = mat(0xf3efe8, 0.32);
const cup = new THREE.Group(); cup.position.set(0.13, 0, -0.09); scene.add(cup);
add(new THREE.CylinderGeometry(0.072, 0.065, 0.008, 64), cupMat, 0, 0.004, 0, cup);
const cupPts = []; for (let i = 0; i <= 12; i++) { const k = i / 12; cupPts.push(new THREE.Vector2(0.03 + 0.016 * Math.sin(k * 1.4), 0.008 + 0.06 * k)); }
add(new THREE.LatheGeometry(cupPts, 48), new THREE.MeshStandardMaterial({ color: 0xf3efe8, roughness: 0.32, side: THREE.DoubleSide }), 0, 0, 0, cup);
add(new THREE.CircleGeometry(0.0455, 48), mat(0xc9a27a, 0.6), 0, 0.062, 0, cup).rotation.x = -Math.PI / 2;   // Milchschaum
add(new THREE.TorusGeometry(0.016, 0.004, 12, 24, Math.PI), cupMat, 0.047, 0.038, 0, cup).rotation.z = -Math.PI / 2;

// kleine Pflanze im Topf hinten links (Tiefe im Bild)
const plant = new THREE.Group(); plant.position.set(-0.16, 0, -0.24); scene.add(plant);
add(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 32), mat(0xd9d2c7, 0.8), 0, 0.045, 0, plant);
const leafMat = mat(0x3f6b33, 0.6), leaves = [];
for (let i = 0; i < 12; i++) { const p = new THREE.Group(); p.position.y = 0.085; p.rotation.y = i * 2.4; plant.add(p); const l = add(new THREE.SphereGeometry(1, 14, 8), leafMat, 0, 0, 0.06, p); l.scale.set(0.018, 0.005, 0.065); p.userData.tilt = 0.45 + 0.4 * hash(i); leaves.push(p); }

// Pendelleuchte hinten: sichtbares Licht, unscharf im Hintergrund
const pendant = new THREE.Group(); pendant.position.set(0.32, 0.55, -0.6); scene.add(pendant);
add(new THREE.ConeGeometry(0.09, 0.08, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide }), 0, 0, 0, pendant);
add(new THREE.CylinderGeometry(0.002, 0.002, 1, 6), mat(0x111111), 0, 0.5, 0, pendant);
const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.4, 1.8) })); bulb.position.y = -0.03; pendant.add(bulb);

// Jalousie zwischen Sonne und Tisch, außerhalb des Bildes
const SUN_POS = V(-2.6, 2.2, 0.6), SUN_AT = V(0.05, 0, -0.1);
const blinds = new THREE.Group(); blinds.position.copy(SUN_AT).lerp(SUN_POS, 0.55); blinds.lookAt(SUN_AT); scene.add(blinds);
for (let i = 0; i < 18; i++) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.05, 0.01), mat(0xffffff)); s.position.y = (i - 8.5) * 0.1; s.castShadow = true; blinds.add(s); }

// Staub im Licht
const DUST = 220, dustPos = new Float32Array(DUST * 3), dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
scene.add(new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: new THREE.Color(1.5, 1.2, 0.9), size: 0.0018, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false })));

// NFC-Wellen: drei Ringe, die beim Antippen aus der Platte laufen
const rings = [0, 1, 2].map(() => { const m = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 2.2, 2.4), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); m.rotation.x = -Math.PI / 2; m.position.y = 0.0045; scene.add(m); return m; });

// ---------- Handy: Gehäuse, Bildschirm als Canvas ----------
const PW = 0.0716, PH = 0.1476, PD = 0.0078;
const phone = new THREE.Group(); scene.add(phone);
add(new RoundedBoxGeometry(PW, PH, PD, 6, 0.0095), mat(0x2b2c30, 0.3, 0.75), 0, 0, 0, phone);
add(new RoundedBoxGeometry(PW - 0.002, PH - 0.002, 0.001, 4, 0.009), mat(0x050505, 0.15), 0, 0, PD / 2 - 0.0002, phone);   // Glas
const SC = { w: 600, h: 1300 };
const scrC = Object.assign(document.createElement('canvas'), { width: SC.w, height: SC.h }), sc = scrC.getContext('2d');
const scrTex = new THREE.CanvasTexture(scrC); scrTex.colorSpace = THREE.SRGBColorSpace; scrTex.anisotropy = 8;
const scrMat = new THREE.MeshBasicMaterial({ map: scrTex, color: new THREE.Color(0.62, 0.62, 0.62), transparent: true });
const scr = new THREE.Mesh(new THREE.PlaneGeometry(PW - 0.007, PH - 0.007), scrMat); scr.position.z = PD / 2 + 0.0004; phone.add(scr);
{ // Bildschirm abgerundet zuschneiden (Alpha-Maske)
  const m = Object.assign(document.createElement('canvas'), { width: 64, height: 128 }), g = m.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 64, 128); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(1, 1, 62, 126, 9); g.fill();
  scrMat.alphaMap = new THREE.CanvasTexture(m);
}
add(new RoundedBoxGeometry(0.03, 0.026, 0.002, 3, 0.006), mat(0x1d1e22, 0.25, 0.7), -0.017, 0.054, -PD / 2 - 0.0008, phone);  // Kamerainsel hinten

const STAR = new Path2D('M12 2.2 14.9 8.8 22 9.4 16.6 14.1 18.2 21.1 12 17.4 5.8 21.1 7.4 14.1 2 9.4 9.1 8.8Z');
function drawScreen(t) {
  const c = sc, w = SC.w, h = SC.h; c.save();
  c.textBaseline = 'alphabetic'; c.textAlign = 'center';
  if (t < T.tap + 0.05) {                                                                 // Sperrbildschirm
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1d2433'); g.addColorStop(1, '#3a2a26'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '500 30px Geist'; c.fillText('Dienstag, 16. Dezember', w / 2, 200);
    c.fillStyle = '#fff'; c.font = '600 150px Geist'; c.fillText('9:41', w / 2, 350);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.font = '500 28px Geist'; c.fillText('An die Platte halten', w / 2, h - 140);
  } else if (t < T.done) {                                                                // Google-Bewertungsseite
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    const open = easeOut(seg(t, T.tap + 0.05, T.tap + 0.45));                             // Seite gleitet von unten herein
    c.translate(0, (1 - open) * 120); c.globalAlpha = open;
    c.textAlign = 'left'; c.fillStyle = '#4285F4'; c.font = '700 46px Geist'; c.fillText('G', 44, 150);
    c.fillStyle = '#202124'; c.font = '600 36px Geist'; c.fillText('Bewertung schreiben', 100, 148);
    c.fillStyle = '#eceff1'; c.fillRect(0, 196, w, 2);
    c.fillStyle = '#5f6368'; c.beginPath(); c.arc(80, 290, 40, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = '600 40px Geist'; c.textAlign = 'center'; c.fillText('R', 80, 304);
    c.textAlign = 'left'; c.fillStyle = '#202124'; c.font = '600 34px Geist'; c.fillText('Ihr Restaurant', 140, 282);
    c.fillStyle = '#5f6368'; c.font = '400 28px Geist'; c.fillText('München', 140, 322);
    c.textAlign = 'center'; c.fillStyle = '#202124'; c.font = '600 44px Geist'; c.fillText('Wie war Ihr Besuch?', w / 2, 470);
    for (let i = 0; i < 5; i++) {                                                         // Sterne füllen sich nacheinander
      const k = backOut(seg(t, T.stars + i * 0.16, T.stars + i * 0.16 + 0.22)), x = 70 + i * 92;
      c.save(); c.translate(x + 46, 600); const s = 3.4 * (1 + 0.25 * Math.sin(Math.PI * clamp(k))); c.scale(s, s); c.translate(-12, -12);
      c.lineWidth = 1.4; c.strokeStyle = '#9aa0a6'; c.stroke(STAR); if (k > 0) { c.globalAlpha = open * clamp(k); c.fillStyle = '#FBBC05'; c.fill(STAR); c.globalAlpha = open; }
      c.restore();
    }
    const hv = seg(t, T.stars + 0.8, T.stars + 1.0); c.globalAlpha = open * hv; c.fillStyle = '#202124'; c.font = '500 34px Geist'; c.fillText('Hervorragend', w / 2, 730); c.globalAlpha = open;
    c.strokeStyle = '#dadce0'; c.lineWidth = 3; c.beginPath(); c.roundRect(50, 790, w - 100, 230, 20); c.stroke();
    c.textAlign = 'left'; c.fillStyle = '#9aa0a6'; c.font = '400 30px Geist'; c.fillText('Erzählen Sie von Ihrem Besuch', 80, 850);
    const press = Math.exp(-((t - T.post) ** 2) / 0.004);                                  // Knopf wird gedrückt
    c.fillStyle = press > 0.3 ? '#1557b0' : '#1a73e8'; c.beginPath(); c.roundRect(w - 250, 1090 + 4 * press, 200, 84, 42); c.fill();
    c.fillStyle = '#fff'; c.font = '600 32px Geist'; c.textAlign = 'center'; c.fillText('Posten', w - 150, 1145 + 4 * press);
  } else {                                                                                // Danke-Bildschirm
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    const k = backOut(seg(t, T.done, T.done + 0.35));
    c.save(); c.translate(w / 2, 520); c.scale(k, k); c.fillStyle = '#34A853'; c.beginPath(); c.arc(0, 0, 90, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 16; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-40, 2); c.lineTo(-10, 32); c.lineTo(44, -28); c.stroke(); c.restore();
    c.globalAlpha = seg(t, T.done + 0.15, T.done + 0.4); c.fillStyle = '#202124'; c.font = '700 64px Geist'; c.fillText('Danke!', w / 2, 730);
    c.fillStyle = '#5f6368'; c.font = '400 32px Geist'; c.fillText('Bewertung veröffentlicht', w / 2, 790);
  }
  c.restore(); scrTex.needsUpdate = true;
}

// ---------- Zeitplan (Sekunden) ----------
const T = { land: 0.15, phoneIn: 1.1, tap: 2.6, lift: 3.0, stars: 3.9, post: 5.2, done: 5.5, out: 6.6, end: 8.2 };

// ---------- Licht ----------
const sun = new THREE.DirectionalLight(0xffcf9e, 4.2); sun.target.position.copy(SUN_AT); scene.add(sun, sun.target);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -1.2, right: 1.2, top: 1.2, bottom: -1.2, near: 0.5, far: 7 }); sun.shadow.bias = -0.0003;
const sky = new THREE.DirectionalLight(0x9db8ff, 0.6); sky.target.position.set(0, 0, 0); scene.add(sky, sky.target);
sky.castShadow = true; sky.shadow.mapSize.set(1024, 1024); Object.assign(sky.shadow.camera, { left: -0.8, right: 0.8, top: 0.8, bottom: -0.8, near: 0.5, far: 8 }); sky.shadow.bias = -0.0005;
const warm = new THREE.PointLight(0xffb070, 0.9, 2.5, 2); warm.position.set(0.32, 0.5, -0.6); scene.add(warm);
scene.add(new THREE.AmbientLight(0x30303a, 0.2));

// ---------- Animation ----------
const pPos = V(0, 0, 0), pRot = new THREE.Euler();
const PH_FAR = { p: V(0.32, 0.3, 0.05), r: [-1.1, -0.6, -0.4] };                         // kommt von rechts oben herein
const PH_TAP = { p: V(0, 0.016, 0.005), r: [-Math.PI / 2, 0, -0.08] };                   // liegt mit dem Rücken über der Platte
const PH_READ = { p: V(0.0, 0.06, 0.0), r: [-Math.PI / 2 + 0.98, 0, 0] };             // hochgenommen, Bildschirm zur Kamera
const PH_GONE = { p: V(0.42, 0.2, 0.14), r: [-Math.PI / 2 + 0.7, -0.3, -0.5] };
function mixPose(a, b, k) { pPos.copy(a.p).lerp(b.p, k); pRot.set(lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k), lerp(a.r[2], b.r[2], k)); }
function pose(t) {
  // Platte: fällt 3 cm, landet mit Stauchung und federt aus
  const fall = seg(t, 0, T.land + 0.25), land = T.land + 0.25;
  plate.position.y = t < land ? 0.03 * (1 - fall * fall) : 0;
  const sq = t < land ? 0 : 0.35 * spring(t, land, 5, 9);
  plate.scale.set(1 + 0.5 * sq * (t < land ? 0 : 1), Math.max(0.05, 1 - sq), 1 + 0.5 * sq);
  plate.visible = t > 0.02;
  // Handy
  if (t < T.phoneIn) mixPose(PH_FAR, PH_FAR, 0);
  else if (t < T.tap) mixPose(PH_FAR, PH_TAP, easeInOut(seg(t, T.phoneIn, T.tap)));
  else if (t < T.lift) mixPose(PH_TAP, PH_TAP, 0);
  else if (t < T.out) mixPose(PH_TAP, PH_READ, easeInOut(seg(t, T.lift, T.lift + 0.7)));
  else mixPose(PH_READ, PH_GONE, easeInOut(seg(t, T.out, T.out + 0.8)));
  const buzz = t > T.tap && t < T.tap + 0.35 ? 0.0007 * Math.sin((t - T.tap) * 2 * Math.PI * 28) * (1 - seg(t, T.tap, T.tap + 0.35)) : 0;   // vibriert beim Antippen
  phone.position.copy(pPos); phone.position.x += buzz; phone.rotation.copy(pRot);
  phone.visible = t > T.phoneIn - 0.05 && t < T.out + 0.85;
  // NFC-Wellen
  rings.forEach((r, i) => { const k = seg(t, T.tap + i * 0.16, T.tap + i * 0.16 + 0.9); const s = 0.055 + 0.11 * easeOut(k); r.scale.setScalar(s); r.material.opacity = k > 0 && k < 1 ? 0.9 * (1 - k) : 0; });
  for (let i = 0; i < leaves.length; i++) leaves[i].rotation.x = -leaves[i].userData.tilt - 0.025 * Math.sin(t * 1.1 + i);
  for (let i = 0; i < DUST; i++) {
    const a = hash(i) * 6.28, s = 0.15 + 0.2 * hash(i + 99), dir = hash(i + 5) < 0.33 ? -1 : 1;
    dustPos[i * 3] = -0.5 + 1.0 * hash(i + 1) + 0.02 * Math.sin(t * s + a);
    dustPos[i * 3 + 1] = 0.02 + 0.5 * hash(i + 2) + ((dir * t * 0.018 * (0.5 + hash(i + 3))) % 0.25);
    dustPos[i * 3 + 2] = -0.5 + 0.8 * hash(i + 4) + 0.02 * Math.cos(t * s * 0.8 + a);
  }
  dustGeo.attributes.position.needsUpdate = true;
}

// ---------- Kamera: ein Objektiv, eine Bezier-Bahn ----------
const camera = new THREE.PerspectiveCamera(40, W / H, 0.01, 20);
const RAIL = new THREE.CubicBezierCurve3(V(0.0, 0.36, 0.44), V(0.0, 0.31, 0.37), V(0.0, 0.26, 0.29), V(0.0, 0.22, 0.2));
const eye = V(0, 0, 0), look = V(0, 0, 0), right = V(0, 0, 0), up = V(0, 0, 0), focus = V(0, 0, 0), tmp = V(0, 0, 0);
function lookTarget(t, out) {
  // erst die Platte, dann das Handy beim Lesen, am Ende wieder die Platte
  const read = smooth(seg(t, T.lift, T.lift + 0.7)) * (1 - smooth(seg(t, T.out, T.out + 0.8)));
  phone.getWorldPosition(tmp); tmp.y += 0.035;
  out.set(0, 0.0, -0.035).lerp(tmp, read);
  return read;
}
function shoot(t, k, n) {
  const p = easeInOut(seg(t, 0, T.end + 0.6));
  RAIL.getPoint(p, eye); lookTarget(t, look);
  camera.position.copy(eye); camera.up.set(0, 1, 0); camera.lookAt(look); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  if (n === 1) return;
  focus.copy(look); const F = eye.distanceTo(focus), lens = 0.004;
  const a = Math.sqrt(halton(k + 1, 2)) * lens, b = halton(k + 1, 3) * Math.PI * 2, lx = Math.cos(b) * a, ly = Math.sin(b) * a;
  right.setFromMatrixColumn(camera.matrixWorld, 0); up.setFromMatrixColumn(camera.matrixWorld, 1);
  camera.position.addScaledVector(right, lx).addScaledVector(up, ly); camera.updateMatrixWorld();
  const e = camera.projectionMatrix.elements, jx = halton(k + 1, 5) - 0.5, jy = halton(k + 1, 7) - 0.5;
  e[8] += -e[0] * lx / F + 2 * jx / W; e[9] += -e[5] * ly / F + 2 * jy / H;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
}
function jitterLights(k, n) {
  const s = n > 1 ? 0.15 : 0;
  sun.position.set(SUN_POS.x + (halton(k + 1, 11) - 0.5) * s, SUN_POS.y + (halton(k + 1, 13) - 0.5) * s, SUN_POS.z + (halton(k + 1, 17) - 0.5) * s);
  const h1 = n > 1 ? halton(k + 1, 19) : 0.5, h2 = n > 1 ? halton(k + 1, 23) : 0.3, phi = h2 * Math.PI * 2, c = Math.sqrt(h1), r = Math.sqrt(1 - h1);
  sky.position.set(Math.cos(phi) * r * 3, c * 3 + 0.3, Math.sin(phi) * r * 3 + 0.8);
}

// ---------- Texte (sichere Zonen: oben 250 px, unten 440 px frei) ----------
const capC = Object.assign(document.createElement('canvas'), { width: W, height: H }), cg = capC.getContext('2d');
const capTex = new THREE.CanvasTexture(capC); capTex.colorSpace = THREE.SRGBColorSpace;
function line(txt, x, y, k, size, weight = 700, serif = false) {
  if (k <= 0) return;
  cg.save(); cg.globalAlpha = clamp(k); cg.font = serif ? `italic 400 ${size * 1.12}px Serif` : `${weight} ${size}px Geist`;
  cg.shadowColor = 'rgba(0,0,0,.6)'; cg.shadowBlur = 30; cg.fillStyle = '#fff'; cg.fillText(txt, x, y + 30 * (1 - backOut(clamp(k)))); cg.restore();
}
function drawCaption(t) {
  cg.clearRect(0, 0, W, H); cg.textBaseline = 'alphabetic'; cg.textAlign = 'left';
  const X = 72;
  // Hook
  const hk = seg(t, 0.15, 0.45) * (1 - seg(t, T.tap - 0.2, T.tap));
  line('Mehr Google-', X, 360, hk, 92, 700); line('Bewertungen?', X, 460, seg(t, 0.3, 0.6) * (1 - seg(t, T.tap - 0.2, T.tap)), 92, 400, true);
  // Drei Schritte, jedes Wort landet mit der Handlung
  const st = 1 - seg(t, T.out - 0.1, T.out + 0.2);
  line('Handy dran.', X, 360, seg(t, T.tap - 0.05, T.tap + 0.15) * st, 88);
  line('Bewerten.', X, 460, seg(t, T.stars - 0.05, T.stars + 0.15) * st, 88);
  line('Fertig.', X, 560, seg(t, T.done - 0.05, T.done + 0.15) * st, 88, 400, true);
  // Abspann
  const e = smooth(seg(t, T.end, T.end + 0.6));
  if (e > 0) {
    cg.fillStyle = `rgba(8,7,6,${0.78 * e})`; cg.fillRect(0, 0, W, H);
    const k = (a) => seg(t, T.end + a, T.end + a + 0.4);
    cg.save(); cg.globalAlpha = k(0.1); cg.filter = 'invert(1)'; cg.drawImage(logoImg, X, 560, 330, 330 * logoImg.naturalHeight / logoImg.naturalWidth); cg.restore();
    line('Mehr Bewertungen', X, 800, k(0.25), 96); line('mit einem Antippen.', X, 905, k(0.35), 96, 400, true);
    line('NFC-Platte ab 14,90 €', X, 1050, k(0.55), 54, 600);
    line('Ohne App · auch mit Ihrem Logo', X, 1120, k(0.65), 40, 500);
    line('foav.de/nfc-platten', X, 1200, k(0.75), 44, 500);
  }
  capTex.needsUpdate = true;
}

// ---------- Nachbearbeitung (aus dem Kit) ----------
const vert = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const addPass = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tex: { value: null }, w: { value: 1 } }, vertexShader: vert,
  fragmentShader: 'uniform sampler2D tex; uniform float w; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(tex, vUv).rgb * w, 1.0); }',
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false, transparent: true }));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.22, 0.4, 0.95);
const grade = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tex: { value: accum.texture }, cap: { value: capTex }, seed: { value: 0 }, exposure: { value: 1 } }, vertexShader: vert,
  fragmentShader: `uniform sampler2D tex, cap; uniform float seed, exposure; varying vec2 vUv;
    float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233)) + seed) * 43758.5453); }
    vec3 aces(vec3 x) { return clamp(x * (2.51 * x + 0.03) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }
    void main() {
      vec2 d = vUv - 0.5; float ca = dot(d, d) * 0.008;
      vec3 c = vec3(texture2D(tex, vUv + d * ca).r, texture2D(tex, vUv).g, texture2D(tex, vUv - d * ca).b) * exposure;
      c = aces(c);
      c *= mix(1.0, 0.62, smoothstep(0.35, 0.95, length(d * vec2(0.8, 1.0)) * 1.45));
      c = srgb(c);
      c += (h(vUv * 1000.0) - 0.5) * 0.03 * (1.0 - 0.55 * dot(c, vec3(0.33)));
      vec4 k = texture2D(cap, vUv); c = c * (1.0 - k.a) + k.rgb;
      gl_FragColor = vec4(c, 1.0); }`, depthTest: false, depthWrite: false }));

export function renderAt(t, n = 1) {
  drawScreen(t); drawCaption(t);
  renderer.setRenderTarget(accum); renderer.setClearColor(0x000000, 1); renderer.clear();
  for (let k = 0; k < n; k++) {
    const ts = n === 1 ? t : t + ((k + 0.5) / n - 0.5) * SHUTTER;
    pose(ts); shoot(ts, k, n); jitterLights(k, n);
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    addPass.material.uniforms.tex.value = rt.texture; addPass.material.uniforms.w.value = 1 / n;
    renderer.setRenderTarget(accum); renderer.autoClear = false; addPass.render(renderer); renderer.autoClear = true;
  }
  bloom.render(renderer, accum, accum, 0, false);
  grade.material.uniforms.seed.value = (t * 30) % 97;
  grade.material.uniforms.exposure.value = 0.95 * smooth(seg(t, 0, 0.25)) * (1 - smooth(seg(t, total - 0.3, total)));
  renderer.setRenderTarget(null); grade.render(renderer);
}
window.renderAt = renderAt; window.total = total;

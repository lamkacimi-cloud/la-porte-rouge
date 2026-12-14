// =====================================================================
//  LA PORTE ROUGE — la rue en face de la cathédrale (place Saint-Pierre)
//  Reconstitution d'après la vue Street View fournie par Lamis (27 nov. 2026) :
//  immeubles haussmanniens en tuffeau, balcons filants en fer forgé sur consoles,
//  Gigg's Irish Pub (devanture verte, pilastres crème, lettres dorées) au sud,
//  Crédit Mutuel (devanture blanche) au nord, arrêt « St-Pierre », lampadaire,
//  bornes et passage piéton à l'entrée de la place.
//
//  Chargé AVANT le jeu (balise <script type="module" src="rue-saint-pierre.js">) :
//   1. rehausse les deux immeubles d'angle (RDC + 4 étages, 18,2 m) ;
//   2. le jeu appelle window.__rue(scene, mats) juste après avoir construit la ville
//      (partie ET intro). Les vitrines et fenêtres s'allument avec celles du jeu.
//  Toutes les textures sont dessinées ici : aucune image extérieure.
// =====================================================================
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const D = window.QUARTIER;
const RUE = window.__rue = function (scene, mats) {
  window.__shopHits = [];   // v43
  try { return buildRue(scene, mats); }
  catch (e) { console.warn('[La Porte rouge] rue Saint-Pierre non construite :', e); }
};
RUE.THREE = THREE;
RUE.commerces = () => autoF().flatMap(q => q.fronts.flatMap(f => f.shops.map(x => x.nom)));   // v14 : contrôle

// --- repérage (mêmes formules que outils/osm2quartier.py, mètres locaux x = est, n = nord) ---
const GIGGS = [-75.49, -67.02];   // Gigg's Irish Pub, 4 place Saint-Pierre (nœud OSM 2590489612)
const CMUT = [-84.94, -47.90];    // Crédit Mutuel, agence Nantes Cathédrale (nœud OSM 1560167935)
const inPoly = ([x, y], r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const findBat = p => D && D.batiments.find(b => b.k !== 'cathedral' && inPoly(p, b.o));
const BAT_PUB = findBat(GIGGS), BAT_CM = findBat(CMUT);
// v13 (2 déc. 2026) : côté sud du parvis, 8 place Saint-Pierre — d'après Street View (image de référence, rien n'est copié)
// fronts : milieu de la façade en (u, v) du repère de la cathédrale ; boutiques de l'est (angle) vers l'ouest
const PARVIS_SUD = [
  { u: -23.7, v: -37.3, fronts: [
    { u: -21.4, v: -33.7, shops: [{ s: 'navy', t: '', w: 1 }] },                                              // pan coupé de l'angle
    { u: -27.3, v: -31.3, shops: [{ s: 'navy', t: 'PHOTO ST PIERRE', sub: 'Maison familiale', w: 1 }] },
  ] },
  { u: -37.6, v: -37.6, fronts: [
    { u: -37.2, v: -31.4, shops: [{ s: 'navy', t: 'SPÉCIALISTE', sub: 'PHOTO ARGENTIQUE', w: 1.1 }, { s: 'richou', t: 'Richou', sub: 'AGENCE DE VOYAGES', w: 1 }, { s: 'mephisto', t: 'MEPHISTO', w: 1 }] },
  ] },
];

// hauteurs relevées sur la photo : RDC commercial 4,6 m + 4 étages de 3,2 m + corniche
const RDC_H = 4.6, TOP = 18.2;
for (const b of [BAT_PUB, BAT_CM]) if (b) { b.z = TOP; b.lv = 5; b.col = 'beige'; }
const SHOPS_OSM = [   // v14 : commerces OpenStreetMap autour de la cathédrale ; src : sv = vu sur Street View, marque = couleurs de l'enseigne, gen = générique
  {"x": -73.0, "n": -79.3, "s": "trinitaine", "t": "La Trinitaine", "sub": "Produits Régionaux", "src": "sv", "nom": "La Trinitaine"},
  {"x": -82.4, "n": -34.8, "s": "pressing", "t": "ECLA PRESSING", "sub": "", "src": "gen", "nom": "Ecla Pressing"},
  {"x": -64.2, "n": -94.2, "s": "tabac", "t": "Le Verdun", "sub": "PRESSE", "src": "sv", "nom": "Le Verdun"},
  {"x": -61.0, "n": -89.6, "s": "edgy", "t": "EDGY CUT", "sub": "", "src": "sv", "nom": "Edgy Cut"},
  {"x": -52.4, "n": -112.4, "s": "gen", "t": "COTÉLAC", "sub": "", "src": "gen", "nom": "Cotélac"},
  {"x": -75.0, "n": -20.1, "s": "lcl", "t": "LCL", "sub": "", "src": "marque", "nom": "LCL"},
  {"x": -55.0, "n": -86.4, "s": "abc", "t": "abc TERROIRS", "sub": "ÉPICERIE FINE · CAVE À VINS", "src": "sv", "nom": "abc Terroirs"},
  {"x": -47.8, "n": -110.1, "s": "gen", "t": "Le petit marché", "sub": "", "src": "gen", "nom": "Le petit marché"},
  {"x": -50.1, "n": -85.2, "s": "cafevert", "t": "Le Saint Pierre", "sub": "CAFÉ • BAR", "src": "sv", "nom": "Le Saint-Pierre"},
  {"x": -44.7, "n": -83.9, "s": "horloger", "t": "HORLOGER", "sub": "Audéon & Durand", "src": "sv", "nom": "Audéon & Durand"},
  {"x": -59.4, "n": -16.6, "s": "bp", "t": "BANQUE POPULAIRE", "sub": "GRAND OUEST", "src": "marque", "nom": "Banque Populaire Grand Ouest"},
  {"x": -47.2, "n": -14.2, "s": "gold", "t": "Comptoir d'Achat", "sub": "OR & ARGENT", "src": "gen", "nom": "Comptoir d'Achat Or & Argent"},
  {"x": -42.4, "n": -13.4, "s": "onglerie", "t": "L'Onglerie", "sub": "", "src": "sv", "nom": "L'Onglerie"},
  {"x": -41.8, "n": 8.4, "s": "onglerie", "t": "Alix", "sub": "INSTITUT", "src": "gen", "nom": "Alix"},
  {"x": -31.7, "n": 30.6, "s": "gen", "t": "L'Éclat de Verre", "sub": "ENCADREMENT", "src": "gen", "nom": "L'Éclat de Verre"},
  {"x": -23.3, "n": 16.0, "s": "gen", "t": "Orig'Amis", "sub": "CAFÉ", "src": "gen", "nom": "Orig'Amis"},
  {"x": -20.1, "n": 11.2, "s": "gen", "t": "Oh K-fée d'MJ", "sub": "", "src": "gen", "nom": "Oh K-fée d'MJ"},
  {"x": -12.4, "n": 2.2, "s": "pharma", "t": "PHARMACIE", "sub": "de la Cathédrale", "src": "marque", "nom": "Pharmacie de la Cathédrale"},
  {"x": -5.2, "n": 9.6, "s": "gen", "t": "PAPETERIE POUTEAU", "sub": "", "src": "gen", "nom": "Papeterie Pouteau"},
  {"x": 7.9, "n": 28.2, "s": "gen", "t": "Cocoonr", "sub": "", "src": "gen", "nom": "Cocoonr"},
  {"x": 13.4, "n": 35.3, "s": "tabac", "t": "TABAC", "sub": "Relais Cathédrale", "src": "marque", "nom": "Tabac Relais Nantes Cathédrale"},
];

// styles des devantures : cadre, bandeau, texte, police (S = empattements, A = bâton), détails
const STYLES = {
  horloger: { frame: '#efeee9', fascia: '#f6f5f1', text: '#151515', font: 'S', subBand: '#2b2b2b', subCol: '#f1efe8', shutter: true },
  cafevert: { frame: '#f1f0eb', fascia: '#1f3d2e', text: '#f4f1e6', font: 'S', top: 'CAFÉ • BAR' },
  abc: { frame: '#9cc31f', fascia: '#f7f7f2', text: '#5d9a14', font: 'A', topBand: '#f7f7f2' },
  edgy: { frame: '#141414', fascia: '#141414', text: '#c9a24a', font: 'S' },
  tabac: { frame: '#3b2424', fascia: '#2a1b1b', text: '#f3ece0', font: 'S', diamond: true },
  trinitaine: { frame: '#f2f1ed', fascia: '#f7f6f2', text: '#c8272d', font: 'S', awning: '#c8272d' },
  onglerie: { frame: '#f4f3f0', fascia: '#f7f6f3', text: '#c2185b', font: 'S' },
  lcl: { frame: '#e9eaec', fascia: '#ffffff', text: '#0b2d6b', font: 'A', bar: '#ffd200' },
  bp: { frame: '#e6e8ec', fascia: '#123c87', text: '#ffffff', font: 'A', bar: '#d6232b' },
  gold: { frame: '#1c1c1c', fascia: '#161616', text: '#d4af37', font: 'S' },
  pressing: { frame: '#eef1f4', fascia: '#ffffff', text: '#1d5fa8', font: 'A' },
  pharma: { frame: '#f2f3f1', fascia: '#ffffff', text: '#1a8f3a', font: 'A', cross: true },
  gen: { frame: '#4a3d33', fascia: '#efe6d2', text: '#2a2522', font: 'S' },
};

let PARVIS_F = null;
const parvisF = () => [];   // v42 : le parvis sud est refait à la main (bloc PS) — ancienne version ci-dessous
const parvisFv13 = () => PARVIS_F || (PARVIS_F = (() => { try { const F = frame(); return PARVIS_SUD.map(q => {
  const b = findBat(F.local(q.u, q.v)); if (b) { b.z = TOP; b.lv = 5; b.col = 'beige'; }
  return { b, fronts: q.fronts.map(f => ({ ...f, mid: F.local(f.u, f.v) })) };
}); } catch (e) { console.warn('[rue] parvis sud', e); return []; } })());
const FLOORS = [
  { y: 5.0, h: 2.45, bal: 'ind' },    // 1er : balcons individuels sur consoles, fronton
  { y: 8.2, h: 2.4, bal: 'cont' },    // 2e : balcon filant
  { y: 11.4, h: 2.25, bal: 'gc' },    // 3e : garde-corps en tableau
  { y: 14.6, h: 2.05, bal: 'cont' },  // 4e : balcon filant
];

// repère de la cathédrale (copie de celui du jeu) : u vers le chœur, v latéral
const centroid = r => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
function frame() {
  const cath = D.batiments.filter(b => b.k === 'cathedral'), pts = cath.flatMap(b => b.o);
  const [cx, cn] = centroid(pts);
  const tw = [...cath].sort((a, b) => b.z - a.z).slice(0, 2).map(b => centroid(b.o));
  const tm = [(tw[0][0] + tw[1][0]) / 2, (tw[0][1] + tw[1][1]) / 2];
  const v = [cx - tm[0], cn - tm[1]], l = Math.hypot(...v), AX = [v[0] / l, v[1] / l], PERP = [-AX[1], AX[0]];
  const fu = Math.min(...pts.map(p => (p[0] - tm[0]) * AX[0] + (p[1] - tm[1]) * AX[1]));
  const P = [tm[0] + AX[0] * fu, tm[1] + AX[1] * fu];
  return { P, AX, PERP, local: (u, w) => [P[0] + AX[0] * u + PERP[0] * w, P[1] + AX[1] * u + PERP[1] * w] };
}

// --- petits outils ---
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function cnv(w, h) { const c = document.createElement('canvas'); c.width = Math.max(2, Math.round(w)); c.height = Math.max(2, Math.round(h)); return [c, c.getContext('2d')]; }
function tex(c, rep) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) t.wrapS = THREE.RepeatWrapping; return t; }
function speckle(g, w, h, a, n) { for (let i = 0; i < n; i++) { const l = rnd() < 0.5 ? 0 : 255; g.fillStyle = `rgba(${l},${l},${l},${a * rnd()})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 2, 1 + rnd() * 2); } }
const boxL = (x0, x1, y0, y1, z0, z1) => new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2).toNonIndexed();
// v43 : zones cliquables des commerces (invisibles) → fiche d'information dans le jeu (commerces-infos.js)
const SHOP_HIT_MAT = new THREE.MeshBasicMaterial({ visible: false });
function shopHit(geo, kind, group, M) { geo.applyMatrix4(M); const m = new THREE.Mesh(geo, SHOP_HIT_MAT); m.userData.shop = kind; group.add(m); (window.__shopHits = window.__shopHits || []).push(m); }
const planeL = (x0, x1, y0, y1, z, uRep = 1) => {
  const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, z);
  if (uRep !== 1) { const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * uRep); }
  return g.toNonIndexed();
};
const sidePlane = (x, y0, y1, d, uRep) => {           // panneau perpendiculaire au mur (côté de balcon)
  const g = new THREE.PlaneGeometry(d, y1 - y0); const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * uRep);
  return g.rotateY(Math.PI / 2).translate(x, (y0 + y1) / 2, d / 2).toNonIndexed();
};
let consoleShape = null;
function consoleGeo(x, y, depth, h) {                 // console à volute sous les balcons
  if (!consoleShape) {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(1, 0); s.lineTo(1, -0.12);
    s.bezierCurveTo(0.95, -0.3, 0.55, -0.3, 0.42, -0.42); s.bezierCurveTo(0.3, -0.55, 0.22, -0.8, 0.18, -1); s.lineTo(0, -1); s.lineTo(0, 0);
    consoleShape = s;
  }
  const g = new THREE.ExtrudeGeometry(consoleShape, { depth: 0.16, bevelEnabled: false, curveSegments: 6 });
  g.rotateY(-Math.PI / 2);                               // profil dans le plan (z, y)
  g.scale(1, h, depth);
  g.translate(x + 0.08, y, 0);
  return g;
}

// --- textures dessinées ---
const S = 48;                                            // px par mètre pour les murs
function stoneWall(L, y0, y1, wins) {                    // pierre de taille (tuffeau) en assises
  const W = L * S, H = (y1 - y0) * S, [c, g] = cnv(W, H);
  g.fillStyle = '#e7dfcd'; g.fillRect(0, 0, W, H);
  const ch = 0.42 * S;
  for (let row = 0, y = H; y > -ch; row++, y -= ch) {
    let x = -((row % 2) * 0.55 * S);
    while (x < W) {
      const bl = (0.75 + rnd() * 0.6) * S, l = 84 + (rnd() - 0.5) * 5, sat = 22 + rnd() * 8;
      g.fillStyle = `hsl(40,${sat}%,${l}%)`; g.fillRect(x, y - ch, bl, ch);
      g.strokeStyle = 'rgba(130,118,98,.32)'; g.lineWidth = 1; g.strokeRect(x + 0.5, y - ch + 0.5, bl, ch);
      x += bl;
    }
  }
  speckle(g, W, H, 0.08, W * H / 60);
  // patine : gris sous la corniche, coulures sous les appuis
  const top = g.createLinearGradient(0, 0, 0, 1.4 * S); top.addColorStop(0, 'rgba(80,78,72,.28)'); top.addColorStop(1, 'rgba(80,78,72,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 1.4 * S);
  for (const w of wins) {
    const px0 = w.x0 * S, px1 = w.x1 * S, pyb = (y1 - w.y0) * S, pyt = (y1 - w.y1) * S;
    const dr = g.createLinearGradient(0, pyb, 0, pyb + 1.3 * S); dr.addColorStop(0, 'rgba(95,88,74,.22)'); dr.addColorStop(1, 'rgba(95,88,74,0)');
    g.fillStyle = dr; g.fillRect(px0 + 4, pyb, px1 - px0 - 8, 1.3 * S);
    g.fillStyle = 'rgba(70,64,56,.55)'; g.fillRect(px0 - 0.09 * S, pyt - 0.05 * S, px1 - px0 + 0.18 * S, pyb - pyt + 0.05 * S);   // tableau
  }
  return tex(c);
}
function glassTex(lit) {                                 // porte-fenêtre à deux vantaux, 4 carreaux chacun
  const [c, g] = cnv(128, 256);
  g.fillStyle = lit ? '#000' : '#ebe8e0'; g.fillRect(0, 0, 128, 256);
  const pane = (x, y, w, h) => {
    if (lit) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffd9a0'); gr.addColorStop(1, '#f6a95a'); g.fillStyle = gr; g.fillRect(x, y, w, h); return; }
    const gr = g.createLinearGradient(x, y, x + w * 0.6, y + h); gr.addColorStop(0, '#a9b8c2'); gr.addColorStop(0.45, '#4b5860'); gr.addColorStop(1, '#262c31');
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,255,255,.10)'; g.beginPath(); g.moveTo(x + w * 0.1, y + h); g.lineTo(x + w * 0.55, y); g.lineTo(x + w * 0.8, y); g.lineTo(x + w * 0.35, y + h); g.fill();
  };
  for (const lx of [8, 68]) for (let r = 0; r < 4; r++) pane(lx + 4, 10 + r * 60, 44, 54);
  if (!lit) { g.fillStyle = 'rgba(245,240,228,.55)'; g.fillRect(12, 10, 10, 236); g.fillRect(106, 10, 10, 236); }   // voilages
  return tex(c);
}
function ironTex() {                                     // ferronnerie : 2 m × 1 m, répétable
  const [c, g] = cnv(256, 128);
  g.clearRect(0, 0, 256, 128); g.fillStyle = '#fff'; g.strokeStyle = '#fff';
  g.fillRect(0, 0, 256, 9); g.fillRect(0, 112, 256, 8); g.fillRect(0, 96, 256, 3);
  for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 3, 120);
  g.lineWidth = 2.5;
  for (let x = 8; x < 256; x += 16) {
    g.beginPath(); g.arc(x + 1.5, 30, 6, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.ellipse(x + 1.5, 64, 5, 12, 0, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(x + 1.5, 104, 4, Math.PI, 0); g.stroke();
  }
  const t = tex(c, true); t.colorSpace = THREE.NoColorSpace; return t;
}
function signTex(text, w, h, kind) {                    // enseignes : 'pub' (vert, doré), 'cm' (blanc, bleu)
  const k = 160, [c, g] = cnv(w * k, h * k), W = c.width, H = c.height;
  if (kind === 'pub') {
    g.fillStyle = '#1d4a3f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = '#b99847'; g.lineWidth = 4; g.strokeRect(8, 8, W - 16, H - 16);
    if (text) {
      let fs = H * 0.5; g.font = `bold ${fs}px Georgia, 'Times New Roman', serif`;
      while (g.measureText(text).width > W * 0.82 && fs > 10) { fs -= 2; g.font = `bold ${fs}px Georgia, 'Times New Roman', serif`; }
      g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillText(text, W / 2 + 3, H / 2 + 4);
      const gr = g.createLinearGradient(0, H * 0.25, 0, H * 0.75); gr.addColorStop(0, '#f6dc8a'); gr.addColorStop(1, '#b48a2e');
      g.fillStyle = gr; g.fillText(text, W / 2, H / 2);
    }
  } else if (kind === 'cm') {
    g.fillStyle = '#f7f7f5'; g.fillRect(0, 0, W, H);
    let fs = H * 0.42; g.font = `bold ${fs}px Arial, Helvetica, sans-serif`;
    while (g.measureText(text).width > W * 0.72 && fs > 10) { fs -= 2; g.font = `bold ${fs}px Arial, Helvetica, sans-serif`; }
    const tw = g.measureText(text).width, x0 = (W - tw) / 2 + H * 0.3;
    g.fillStyle = '#d3242c'; g.fillRect(x0 - H * 0.62, H * 0.24, H * 0.5, H * 0.5);
    g.fillStyle = '#1b4f9b'; g.textBaseline = 'middle'; g.fillText(text, x0, H / 2);
  }
  return tex(c);
}
function busSignTex() {                                   // poteau d'arrêt « St-Pierre »
  const [c, g] = cnv(160, 240);
  g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 160, 240);
  g.fillStyle = '#20252b'; g.fillRect(0, 0, 160, 46);
  g.fillStyle = '#fff'; g.font = 'bold 28px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('St-Pierre', 80, 24);
  const badge = (x, y, t, col) => { g.fillStyle = col; g.fillRect(x, y, 62, 54); g.fillStyle = '#fff'; g.font = 'bold 30px Arial, sans-serif'; g.fillText(t, x + 31, y + 28); };
  badge(12, 62, 'C1', '#1f5fae'); badge(86, 62, 'C6', '#1f5fae'); badge(12, 128, '11', '#c8272d'); badge(86, 128, '12', '#c8272d');
  g.fillStyle = '#20252b'; g.fillRect(0, 196, 160, 44);
  return tex(c);
}
function shopTex(kind, L, bays, doorBay) {               // rez-de-chaussée (0 → RDC_H), carte + émission
  const k = 64, W = L * k, H = RDC_H * k, [c, g] = cnv(W, H), [e, ge] = cnv(W, H);
  const Y = y => (RDC_H - y) * k, X = x => x * k;
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  const glass = (x0, x1, y0, y1, warm) => {
    const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0));
    if (warm) { gr.addColorStop(0, '#4a3a2c'); gr.addColorStop(1, '#17120f'); } else { gr.addColorStop(0, '#c4ced4'); gr.addColorStop(0.5, '#6d7a83'); gr.addColorStop(1, '#3a434a'); }
    g.fillStyle = gr; g.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1));
    if (warm) for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(255,${170 + rnd() * 60},90,${0.25 + rnd() * 0.3})`; g.beginPath(); g.arc(X(x0 + rnd() * (x1 - x0)), Y(y0 + (y1 - y0) * (0.55 + rnd() * 0.4)), 2 + rnd() * 3, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(X(x0 + (x1 - x0) * 0.15), Y(y0)); g.lineTo(X(x0 + (x1 - x0) * 0.5), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.68), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.33), Y(y0)); g.fill();
    const le = ge.createLinearGradient(0, Y(y1), 0, Y(y0)); le.addColorStop(0, warm ? '#ffc27a' : '#fff1da'); le.addColorStop(1, warm ? '#e8893f' : '#d9cbb2');
    ge.fillStyle = le; ge.fillRect(X(x0), Y(y1), X(x1) - X(x0), Y(y0) - Y(y1));
  };
  if (kind === 'pub') {
    g.fillStyle = '#e9e1cc'; g.fillRect(0, 0, W, H); speckle(g, W, H, 0.06, W * H / 80);
    bays.forEach(([a, b], i) => {
      const green = '#1f4a40', x0 = a, x1 = b;
      g.fillStyle = green; g.fillRect(X(x0), Y(3.25), X(x1) - X(x0), Y(0) - Y(3.25));
      g.strokeStyle = '#b99847'; g.lineWidth = 2; g.strokeRect(X(x0) + 5, Y(3.25) + 5, X(x1) - X(x0) - 10, Y(0) - Y(3.25) - 10);
      const door = i === doorBay;
      const gy0 = door ? 0.12 : 0.68;
      if (!door) { g.strokeStyle = '#2f6a5b'; g.lineWidth = 3; g.strokeRect(X(x0 + 0.18), Y(0.56), X(x1 - 0.18) - X(x0 + 0.18), Y(0.12) - Y(0.56)); }
      glass(x0 + 0.12, x1 - 0.12, gy0, 2.55, true);
      const n = door ? 2 : Math.max(2, Math.round((x1 - x0) / 0.8));       // petits bois
      g.fillStyle = green;
      for (let j = 1; j < n; j++) { const xx = x0 + 0.12 + (x1 - x0 - 0.24) * j / n; g.fillRect(X(xx) - 3, Y(2.55), 6, Y(gy0) - Y(2.55)); }
      for (let j = 0; j < 5; j++) { const xx = x0 + 0.12 + (x1 - x0 - 0.24) * j / 5; glass(xx + 0.04, xx + (x1 - x0 - 0.24) / 5 - 0.04, 2.68, 3.12, true); }   // imposte
    });
  } else if (kind === 'cm') {
    g.fillStyle = '#f2f2ef'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#9b9a94'; g.fillRect(0, Y(0.28), W, Y(0) - Y(0.28));
    bays.forEach(([a, b], i) => {
      glass(a + 0.1, b - 0.1, 0.3, 3.42, false);
      if (i === doorBay) { g.fillStyle = '#f2f2ef'; g.fillRect(X((a + b) / 2) - 3, Y(3.42), 6, Y(0.3) - Y(3.42)); g.fillRect(X(a + 0.1), Y(2.4), X(b - 0.1) - X(a + 0.1), 6); }
      else if (i % 3 === 1) { g.fillStyle = 'rgba(250,250,250,.92)'; g.fillRect(X(a + 0.45), Y(2.5), X(0.75), Y(1.25) - Y(2.5)); g.fillStyle = '#1b4f9b'; g.fillRect(X(a + 0.52), Y(2.4), X(0.6), Y(1.9) - Y(2.4)); }
    });
  } else {
    g.fillStyle = '#e3d9c5'; g.fillRect(0, 0, W, H);
    for (let y = 0.32; y < RDC_H; y += 0.32) { g.fillStyle = 'rgba(90,80,62,.35)'; g.fillRect(0, Y(y) - 2, W, 3); }
    speckle(g, W, H, 0.08, W * H / 70);
    bays.forEach(([a, b], i) => {
      const m = (a + b) / 2;
      if (i === doorBay) {                                   // porte cochère
        const dw = Math.min(2.6, b - a - 0.4), x0 = m - dw / 2;
        g.fillStyle = '#26392f'; g.beginPath(); g.moveTo(X(x0), Y(0)); g.lineTo(X(x0), Y(3.1)); g.arc(X(m), Y(3.1), X(dw / 2), Math.PI, 0); g.lineTo(X(x0 + dw), Y(0)); g.fill();
        g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(m), Y(0)); g.lineTo(X(m), Y(3.6)); g.stroke();
      } else {
        g.fillStyle = '#2d3236'; g.fillRect(X(m - 0.6), Y(3.3), X(1.2), Y(1.1) - Y(3.3));
        g.fillStyle = '#1a1c1e'; for (let x = m - 0.55; x < m + 0.6; x += 0.14) g.fillRect(X(x), Y(3.3), 3, Y(1.1) - Y(3.3));
      }
    });
  }
  return { map: tex(c), emissive: tex(e) };
}

function seqTex(L, shops) {                               // v13 : plusieurs boutiques côte à côte sur une façade
  const k = 64, W = L * k, H = RDC_H * k, [c, g] = cnv(W, H), [e, ge] = cnv(W, H);
  const Y = y => (RDC_H - y) * k, X = x => x * k;
  ge.fillStyle = '#000'; ge.fillRect(0, 0, W, H);
  g.fillStyle = '#e3d9c5'; g.fillRect(0, 0, W, H);
  for (let y = 0.32; y < RDC_H; y += 0.32) { g.fillStyle = 'rgba(90,80,62,.3)'; g.fillRect(0, Y(y) - 2, W, 3); }
  speckle(g, W, H, 0.08, W * H / 70);
  const tot = shops.reduce((a, q) => a + (q.w || 1), 0);
  const text = (t, x0, x1, y0, y1, col, font, maxH) => {
    if (!t) return; let fs = Math.min(maxH, (Y(y0) - Y(y1)) * 0.8); g.font = `${font} ${fs}px ${font.includes('serif') ? '' : ''}`;
    const fam = font.startsWith('S') ? "Georgia, 'Times New Roman', serif" : 'Arial, Helvetica, sans-serif', wgt = font.endsWith('b') ? 'bold ' : '';
    const set = () => g.font = `${wgt}${fs}px ${fam}`; set();
    while (g.measureText(t).width > X(x1 - x0) * 0.86 && fs > 8) { fs -= 1; set(); }
    g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, X((x0 + x1) / 2), (Y(y0) + Y(y1)) / 2);
  };
  const glass = (x0, x1, y0, y1, warm) => {
    const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0)); gr.addColorStop(0, '#b8c3ca'); gr.addColorStop(0.55, '#5e6b74'); gr.addColorStop(1, '#2f373d');
    g.fillStyle = gr; g.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
    g.fillStyle = 'rgba(255,255,255,.13)'; g.beginPath(); g.moveTo(X(x0 + (x1 - x0) * 0.15), Y(y0)); g.lineTo(X(x0 + (x1 - x0) * 0.5), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.66), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.31), Y(y0)); g.fill();
    for (let i = 0; i < 4; i++) { g.fillStyle = `rgba(${150 + rnd() * 100},${120 + rnd() * 90},${110 + rnd() * 80},.55)`; const w = 0.25 + rnd() * 0.35; g.fillRect(X(x0 + 0.15 + rnd() * Math.max(0.1, x1 - x0 - 0.6)), Y(0.9 + rnd() * 0.9), X(w), X(w * 1.3)); }   // objets en vitrine
    const le = ge.createLinearGradient(0, Y(y1), 0, Y(y0)); le.addColorStop(0, warm ? '#ffd9a0' : '#fff3e0'); le.addColorStop(1, warm ? '#e8a060' : '#d8ccb8');
    ge.fillStyle = le; ge.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
  };
  let x = 0;
  shops.forEach(q => {
    let a, b;
    if (q.a != null) { a = q.a; b = q.b; } else { a = x + 0.12; b = x + L * (q.w || 1) / tot - 0.12; x += L * (q.w || 1) / tot; }
    const n = Math.max(1, Math.round((b - a) / 1.7)), pw = (b - a) / n;
    if (q.s === 'navy') {                                   // menuiserie bois bleu marine, bandeau bleu, lettres blanches à empattement
      const nv = '#1c2a4d';
      g.fillStyle = nv; g.fillRect(X(a), Y(3.75), X(b - a), Y(0) - Y(3.75));
      for (let i = 0; i < n; i++) { const p0 = a + i * pw + 0.1, p1 = a + (i + 1) * pw - 0.1, door = i === 0 && n > 1; glass(p0, p1, door ? 0.05 : 0.5, 2.85, false); g.fillStyle = nv; g.fillRect(X((p0 + p1) / 2) - 2, Y(2.85), 4, Y(door ? 0.05 : 0.5) - Y(2.85)); }
      g.fillStyle = '#26365e'; g.fillRect(X(a + 0.05), Y(3.65), X(b - a - 0.1), Y(3.0) - Y(3.65));
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.strokeRect(X(a + 0.1), Y(3.6), X(b - a - 0.2), Y(3.05) - Y(3.6));
      text(q.t, a, b, q.sub ? 3.28 : 3.05, 3.6, '#f4f1ea', 'Sb', 30);
      if (q.sub) text(q.sub, a, b, 3.07, 3.28, '#dfe3ee', 'S', 16);
    } else if (q.s === 'richou') {                          // agence de voyages : alu blanc, bandeau blanc, logo vert et rouge
      g.fillStyle = '#efefec'; g.fillRect(X(a), Y(3.75), X(b - a), Y(0) - Y(3.75));
      for (let i = 0; i < n; i++) { const p0 = a + i * pw + 0.08, p1 = a + (i + 1) * pw - 0.08; glass(p0, p1, 0.35, 2.6, false); }
      g.fillStyle = '#c9c9c4'; g.fillRect(X(a), Y(2.85), X(b - a), Y(2.6) - Y(2.85));
      text(q.sub, a, b, 2.62, 2.84, '#55595c', 'Ab', 13);
      g.fillStyle = '#d8262c'; g.beginPath(); g.arc(X(a + (b - a) * 0.3), (Y(3.1) + Y(3.6)) / 2, X(0.11), 0, 7); g.fill();
      text(q.t, a + (b - a) * 0.12, b, 3.08, 3.6, '#2f8f3e', 'Ab', 30);
    } else if (q.s === 'mephisto') {                        // chaussures : bandeau blanc, lettres noires, bande vert sombre
      g.fillStyle = '#e9e7e1'; g.fillRect(X(a), Y(3.75), X(b - a), Y(0) - Y(3.75));
      for (let i = 0; i < n; i++) { const p0 = a + i * pw + 0.08, p1 = a + (i + 1) * pw - 0.08, door = i === n - 1 && n > 1; glass(p0, p1, door ? 0.05 : 0.4, 2.7, true); }
      g.fillStyle = '#244a3c'; g.fillRect(X(a), Y(2.95), X(b - a), Y(2.7) - Y(2.95));
      text(q.t, a, b, 3.05, 3.6, '#1b1b1b', 'Sb', 28);
    } else if (STYLES[q.s]) {                                // v14 : styles génériques (cadre, bandeau, texte, détails)
      const T = STYLES[q.s], n2 = Math.max(1, Math.round((b - a) / 1.7)), pw2 = (b - a) / n2;
      g.fillStyle = T.frame; g.fillRect(X(a), Y(3.75), X(b - a), Y(0) - Y(3.75));
      for (let i = 0; i < n2; i++) {
        const p0 = a + i * pw2 + 0.09, p1 = a + (i + 1) * pw2 - 0.09, door = i === 0 && n2 > 1;
        if (T.shutter) { g.fillStyle = '#8d8f91'; g.fillRect(X(p0), Y(2.85), X(p1 - p0), Y(0.05) - Y(2.85)); g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0.1; y < 2.85; y += 0.09) g.fillRect(X(p0), Y(y), X(p1 - p0), 2); }
        else glass(p0, p1, door ? 0.05 : 0.45, 2.85, q.s === 'cafevert' || q.s === 'tabac' || q.s === 'gen');
      }
      if (T.awning) { g.fillStyle = T.awning; g.fillRect(X(a - 0.05), Y(3.02), X(b - a + 0.1), Y(2.6) - Y(3.02)); g.fillStyle = 'rgba(255,255,255,.25)'; for (let xx = a; xx < b; xx += 0.5) g.fillRect(X(xx), Y(2.66), 3, Y(2.6) - Y(2.66)); }
      g.fillStyle = T.fascia; g.fillRect(X(a + 0.04), Y(3.68), X(b - a - 0.08), Y(3.02) - Y(3.68));
      if (T.bar) { g.fillStyle = T.bar; g.fillRect(X(a + 0.04), Y(3.08), X(b - a - 0.08), Y(3.02) - Y(3.08)); }
      const fnt = T.font === 'S' ? 'Sb' : 'Ab', hasSub = q.sub && !T.subBand;
      text(q.t, a, b, hasSub ? 3.3 : 3.06, 3.66, T.text, fnt, 30);
      if (hasSub) text(q.sub, a, b, 3.08, 3.3, T.text, T.font === 'S' ? 'S' : 'A', 15);
      if (T.subBand && q.sub) { g.fillStyle = T.subBand; g.fillRect(X(a + 0.3), Y(3.0), X(b - a - 0.6), Y(2.72) - Y(3.0)); text(q.sub, a + 0.3, b - 0.3, 2.74, 2.98, T.subCol, 'S', 15); }
      if (T.top) { g.fillStyle = '#f6f5f0'; g.fillRect(X(a + (b - a) * 0.2), Y(4.05), X((b - a) * 0.6), Y(3.72) - Y(4.05)); text(T.top, a + (b - a) * 0.2, a + (b - a) * 0.8, 3.74, 4.03, '#2a2a2a', 'Ab', 14); }
      if (T.cross) { const cx = X(b - 0.45), cy = (Y(3.06) + Y(3.66)) / 2, r = X(0.2); g.fillStyle = '#1fae4b'; g.fillRect(cx - r / 3, cy - r, r * 2 / 3, r * 2); g.fillRect(cx - r, cy - r / 3, r * 2, r * 2 / 3); ge.fillStyle = '#3f3'; ge.fillRect(cx - r / 3, cy - r, r * 2 / 3, r * 2); ge.fillRect(cx - r, cy - r / 3, r * 2, r * 2 / 3); }
      if (T.diamond) { const cx = X(b - 0.4), cy = Y(3.95), r = X(0.28); g.fillStyle = '#d42a2a'; g.beginPath(); g.moveTo(cx, cy - r); g.lineTo(cx + r * 0.7, cy); g.lineTo(cx, cy + r); g.lineTo(cx - r * 0.7, cy); g.fill(); g.fillStyle = '#fff'; g.font = `bold ${Math.round(r * 0.38)}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TABAC', cx, cy); ge.fillStyle = '#f33'; ge.beginPath(); ge.moveTo(cx, cy - r); ge.lineTo(cx + r * 0.7, cy); ge.lineTo(cx, cy + r); ge.lineTo(cx - r * 0.7, cy); ge.fill(); }
    }
  });
  return { map: tex(c), emissive: tex(e) };
}

// --- façades d'un immeuble ---
function area(r) { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return s / 2; }
function exposedEdges(b) {
  const r = area(b.o) < 0 ? [...b.o].reverse() : b.o, out = [];
  for (let i = 0; i < r.length; i++) {
    const p1 = r[i], p2 = r[(i + 1) % r.length], L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    if (L < 2.5) continue;
    const t = [(p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L], nrm = [t[1], -t[0]];
    const mid = [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], probe = [mid[0] + nrm[0] * 1.5, mid[1] + nrm[1] * 1.5];
    if (D.batiments.some(o => o !== b && inPoly(probe, o.o))) continue;   // mur mitoyen : rien à voir
    out.push({ p1, p2, L, t, nrm, mid });
  }
  return out;
}

function buildFacades(b, shopKind, shopPoint, F, buckets, group, mats) {
  const hit = (a, bb) => Math.hypot(a[0] - bb[0], a[1] - bb[1]);
  const top = Math.max(RDC_H + 1.2, b.z || TOP), FL = FLOORS.filter(f => f.y + f.h + 0.45 < top);   // v14 : étages selon la hauteur réelle
  exposedEdges(b).forEach((E, ei) => {
    if (raSkip(E)) return;   // v31 : façade faite à la main (rue du Roi-Albert)
    const M = new THREE.Matrix4().makeBasis(V3(E.t[0], 0, -E.t[1]), V3(0, 1, 0), V3(E.nrm[0], 0, -E.nrm[1])).setPosition(E.p1[0], 0, -E.p1[1]);
    const add = (key, g) => { g.applyMatrix4(M); buckets[key].push(g); };
    const L = E.L, n = Math.max(1, Math.round(L / 3.3)), bw = L / n;
    const front = shopKind === 'seq' ? shopPoint.find(f => hit(E.mid, f.mid) < 3.5) : null;
    const kind = shopKind === 'seq' ? (front ? 'seq' : 'stone') : hit(E.mid, shopPoint) < 12 ? shopKind : 'stone';
    // extrémité côté place (vers le portail) : porte du commerce et enseigne de l'angle
    const nearEnd = hit(E.p1, F.P) < hit(E.p2, F.P) ? 0 : 1;
    const doorBay = kind === 'stone' ? Math.floor(n / 2) : (nearEnd ? n - 1 : 0);

    // fenêtres des étages
    const wins = [];
    for (let k = 0; k < n; k++) {
      const xc = (k + 0.5) * bw, ww = Math.min(1.2, bw * 0.55);
      FL.forEach((f, fi) => {
        const x0 = xc - ww / 2, x1 = xc + ww / 2, y0 = f.y, y1 = f.y + f.h;
        wins.push({ x0, x1, y0, y1 });
        const lit = rnd() < 0.35;
        add(lit ? 'glassLit' : 'glass', planeL(x0, x1, y0, y1, 0.04));
        add('trim', boxL(x0 - 0.17, x0, y0 - 0.02, y1, 0, 0.09));                 // chambranle
        add('trim', boxL(x1, x1 + 0.17, y0 - 0.02, y1, 0, 0.09));
        add('trim', boxL(x0 - 0.17, x1 + 0.17, y1, y1 + 0.2, 0, 0.1));            // linteau
        if (fi < 2) add('trim', boxL(xc - 0.13, xc + 0.13, y1 - 0.06, y1 + 0.34, 0, 0.16));   // clef
        if (fi === 0) add('trim', boxL(x0 - 0.32, x1 + 0.32, y1 + 0.22, y1 + 0.36, 0, 0.26)); // corniche de fenêtre
        if (f.bal === 'ind') {
          const a = x0 - 0.35, c = x1 + 0.35, d = 0.58;
          add('trim', boxL(a, c, y0 - 0.17, y0, 0, d));
          add('trim', consoleGeo(a + 0.15, y0 - 0.17, d - 0.04, 0.5)); add('trim', consoleGeo(c - 0.15, y0 - 0.17, d - 0.04, 0.5));
          add('iron', planeL(a + 0.03, c - 0.03, y0, y0 + 1.0, d - 0.04, (c - a) / 2));
          add('iron', sidePlane(a + 0.03, y0, y0 + 1.0, d - 0.04, d / 2)); add('iron', sidePlane(c - 0.03, y0, y0 + 1.0, d - 0.04, d / 2));
        } else if (f.bal === 'gc') {
          add('trim', boxL(x0 - 0.12, x1 + 0.12, y0 - 0.14, y0, 0, 0.16));          // appui
          add('iron', planeL(x0, x1, y0, y0 + 0.95, 0.12, ww / 2));
        }
      });
    }
    // balcons filants, bandeaux, frise
    FL.forEach(f => {
      if (f.bal !== 'cont') { add('trim', boxL(0, L, f.y - 0.36, f.y - 0.18, 0, 0.08)); return; }
      const a = 0.12, c = L - 0.12, d = 0.8;
      add('trim', boxL(a, c, f.y - 0.18, f.y, 0, d));
      for (let k = 0; k <= n; k++) { const x = Math.min(c - 0.12, Math.max(a + 0.12, k * bw)); add('trim', consoleGeo(x, f.y - 0.18, d - 0.05, 0.62)); }
      add('iron', planeL(a + 0.03, c - 0.03, f.y, f.y + 1.0, d - 0.04, (c - a) / 2));
      add('iron', sidePlane(a + 0.03, f.y, f.y + 1.0, d - 0.04, d / 2)); add('iron', sidePlane(c - 0.03, f.y, f.y + 1.0, d - 0.04, d / 2));
    });
    add('trim', boxL(0, L, top - 1.05, TOP - 0.85, 0, 0.1));                         // frise sous corniche
    add('trim', boxL(0, L, RDC_H, RDC_H + 0.38, 0, 0.2));                            // entablement du RDC

    // mur des étages (texture propre à cette façade)
    const wall = new THREE.Mesh(planeL(0, L, RDC_H, top - 0.4, 0.03), new THREE.MeshStandardMaterial({ map: stoneWall(L, RDC_H, top - 0.4, wins), roughness: 0.92 }));
    wall.geometry.applyMatrix4(M); wall.receiveShadow = true; group.add(wall);

    // rez-de-chaussée
    const PIL = 0.55, bays = [];
    for (let k = 0; k < n; k++) bays.push([k * bw + (kind === 'pub' ? PIL / 2 : 0.05), (k + 1) * bw - (kind === 'pub' ? PIL / 2 : 0.05)]);
    const st = kind === 'seq' ? seqTex(L, front.shops) : shopTex(kind, L, bays, doorBay);
    const rdcMat = new THREE.MeshStandardMaterial({ map: st.map, emissiveMap: st.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: kind === 'stone' ? 0.9 : 0.45 });
    const rdc = new THREE.Mesh(planeL(0, L, 0, RDC_H, 0.03), rdcMat);
    rdc.geometry.applyMatrix4(M); rdc.receiveShadow = true; group.add(rdc);
    if (mats && mats.rdc) rdc.onBeforeRender = () => { rdcMat.emissiveIntensity = mats.rdc.emissiveIntensity * (kind === 'stone' ? 0.6 : 1.3); };

    if (kind === 'pub') {                                    // pilastres crème, bandeau vert, lettres dorées
      for (let k = 0; k <= n; k++) {
        const x = k * bw, a = Math.max(0, x - PIL / 2), c = Math.min(L, x + PIL / 2);
        add('cream', boxL(a, c, 0, 4.18, 0, 0.16));
        add('cream', boxL(a - 0.04, c + 0.04, 3.1, 3.28, 0, 0.21));                  // chapiteau
      }
      add('cream', boxL(0, L, 4.18, 4.42, 0, 0.3));                                   // corniche de devanture
      bays.forEach(([a, c], i) => {
        add('green', boxL(a, c, 3.28, 4.18, 0, 0.13));
        const k = nearEnd ? n - 1 - i : i, txt = ['GIGG’S', 'IRISH PUB', '', 'GIGG’S', 'IRISH PUB'][k % 5];
        const sign = new THREE.Mesh(planeL(a + 0.06, c - 0.06, 3.33, 4.13, 0.135), new THREE.MeshStandardMaterial({ map: signTex(txt, c - a - 0.12, 0.8, 'pub'), roughness: 0.4, metalness: 0.15 }));
        sign.geometry.applyMatrix4(M); group.add(sign);
      });
    } else if (kind === 'cm') {                              // devanture aluminium blanc
      for (let k = 0; k <= n; k++) { const x = k * bw; add('white', boxL(Math.max(0, x - 0.14), Math.min(L, x + 0.14), 0, 3.5, 0, 0.08)); }
      add('white', boxL(0, L, 3.46, 4.3, 0, 0.12));
      add('cream', boxL(0, L, 4.3, 4.58, 0, 0.26));
      const [a, c] = bays[nearEnd ? Math.max(0, n - 2) : Math.min(n - 1, 1)];
      const w = Math.min(2.6, c - a - 0.2), m = (a + c) / 2;
      const sign = new THREE.Mesh(planeL(m - w / 2, m + w / 2, 3.58, 4.18, 0.125), new THREE.MeshStandardMaterial({ map: signTex('Crédit Mutuel', w, 0.6, 'cm'), roughness: 0.5 }));
      sign.geometry.applyMatrix4(M); group.add(sign);
      const xb = nearEnd ? L - 0.35 : 0.35;                  // enseigne drapeau à l'angle
      const blade = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6).rotateY(Math.PI / 2).translate(xb, 3.0, 0.45), new THREE.MeshStandardMaterial({ map: signTex('CM', 0.6, 0.6, 'cm'), roughness: 0.5, side: THREE.DoubleSide }));
      blade.geometry.applyMatrix4(M); group.add(blade);
      add('white', boxL(xb - 0.03, xb + 0.03, 3.3, 3.34, 0, 0.75));
    } else if (kind === 'seq') {
      add('cream', boxL(0, L, 3.78, 4.0, 0, 0.12));                                    // corniche des devantures
    } else {
      add('trim', boxL(0, L, 0, 0.35, 0, 0.06));                                       // soubassement
    }
  });
}

// --- v15 : tous les autres immeubles autour de la cathédrale (façades nantaises génériques, textures partagées) ---
const LITE_R = 1000;                                      // v16 : tout le quartier (avant : 190 m)
function buildLite(buckets, group, mats, done) {
  const cath = D.batiments.filter(b => b.k === 'cathedral'), C = centroid(cath.flatMap(b => b.o));
  const wallTex = stoneWall(8, 0, 8, []); wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  const rdcT = shopTex('stone', 6.6, [[0.05, 3.25], [3.35, 6.55]], 1); rdcT.map.wrapS = rdcT.emissive.wrapS = THREE.RepeatWrapping;
  const walls = [], rdcs = [];
  let nb = 0;
  D.batiments.forEach((b, bi) => {
    if (b.k === 'cathedral' || done.has(b) || (b.z || 0) < 2.5 || (b.m || 0) >= 2) return;   // v17 : aussi les petites constructions
    const cc = centroid(b.o); if (Math.hypot(cc[0] - C[0], cc[1] - C[1]) > LITE_R) return;
    const top = b.z, FLl = FLOORS.filter(f => f.y + f.h + 0.45 < top);
    const style = bi % 3;                                 // 0 haussmannien (balcons), 1 XVIIIe (garde-corps), 2 sobre (appuis)
    nb++;
    exposedEdges(b).forEach(E => {
      if (E.L < 3 || raSkip(E)) return;   // v31 : façades de la rue du Roi-Albert faites à la main
      const M = new THREE.Matrix4().makeBasis(V3(E.t[0], 0, -E.t[1]), V3(0, 1, 0), V3(E.nrm[0], 0, -E.nrm[1])).setPosition(E.p1[0], 0, -E.p1[1]);
      const add = (key, g) => { g.applyMatrix4(M); buckets[key].push(g); };
      const L = E.L, n = Math.max(1, Math.round(L / 3.3)), bw = L / n;
      for (let k = 0; k < n; k++) {
        const xc = (k + 0.5) * bw, ww = Math.min(1.15, bw * 0.5), x0 = xc - ww / 2, x1 = xc + ww / 2;
        FLl.forEach((f, fi) => {
          const y0 = f.y, y1 = f.y + f.h;
          add(rnd() < 0.3 ? 'glassLit' : 'glass', planeL(x0, x1, y0, y1, 0.04));
          add('trim', boxL(x0 - 0.15, x0, y0 - 0.02, y1, 0, 0.08)); add('trim', boxL(x1, x1 + 0.15, y0 - 0.02, y1, 0, 0.08));
          add('trim', boxL(x0 - 0.15, x1 + 0.15, y1, y1 + 0.18, 0, 0.09));
          add('trim', boxL(x0 - 0.1, x1 + 0.1, y0 - 0.12, y0, 0, 0.14));                          // appui
          if (style === 0 && fi === 0) {                                                             // balcon individuel
            add('trim', boxL(x0 - 0.3, x1 + 0.3, y0 - 0.15, y0, 0, 0.5));
            add('iron', planeL(x0 - 0.27, x1 + 0.27, y0, y0 + 0.95, 0.47, (ww + 0.54) / 2));
          } else if (style === 1 || (style === 0 && f.bal === 'gc')) add('iron', planeL(x0, x1, y0, y0 + 0.9, 0.12, ww / 2));
        });
      }
      if (style === 0) FLl.forEach(f => { if (f.bal !== 'cont') return; add('trim', boxL(0.1, L - 0.1, f.y - 0.16, f.y, 0, 0.7)); add('iron', planeL(0.13, L - 0.13, f.y, f.y + 0.95, 0.67, (L - 0.26) / 2)); });
      else FLl.forEach(f => add('trim', boxL(0, L, f.y - 0.34, f.y - 0.2, 0, 0.06)));               // bandeaux
      if (top < RDC_H + 1.5) {                                           // v17 : petite construction (annexe, kiosque) : un seul niveau
        const hh2 = Math.max(1, top - 0.25), r0 = planeL(0, L, 0, hh2, 0.03), u0 = r0.attributes.uv;
        for (let i = 0; i < u0.count; i++) u0.setXY(i, u0.getX(i) * L / 6.6, u0.getY(i) * hh2 / RDC_H);
        r0.applyMatrix4(M); rdcs.push(r0); add('trim', boxL(0, L, hh2, hh2 + 0.2, 0, 0.12)); return;
      }
      add('trim', boxL(0, L, top - 1.0, top - 0.8, 0, 0.1));
      add('trim', boxL(0, L, RDC_H, RDC_H + 0.3, 0, 0.16));
      const w = planeL(0, L, RDC_H, top - 0.4, 0.03), uv = w.attributes.uv, hh = top - 0.4 - RDC_H;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / 8, uv.getY(i) * hh / 8);
      w.applyMatrix4(M); walls.push(w);
      const r = planeL(0, L, 0, RDC_H, 0.03), uv2 = r.attributes.uv;
      for (let i = 0; i < uv2.count; i++) uv2.setX(i, uv2.getX(i) * L / 6.6);
      r.applyMatrix4(M); rdcs.push(r);
    });
  });
  if (walls.length) { const m = new THREE.Mesh(mergeGeometries(walls, false), new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.92 })); m.receiveShadow = true; group.add(m); }
  if (rdcs.length) {
    const rm = new THREE.MeshStandardMaterial({ map: rdcT.map, emissiveMap: rdcT.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.9 });
    const m = new THREE.Mesh(mergeGeometries(rdcs, false), rm); m.receiveShadow = true; group.add(m);
    if (mats && mats.rdc) m.onBeforeRender = () => { rm.emissiveIntensity = mats.rdc.emissiveIntensity * 0.6; };
  }
  RUE.lite = nb;
}

// --- mobilier de la rue (repère u, v de la cathédrale) ---
function streetFurniture(F, buckets, group, mats) {
  const at = (u, v) => { const [x, n] = F.local(u, v); return [x, -n]; };     // → (x, z) monde
  const yaw = Math.atan2(F.AX[0], -F.AX[1]);
  const metal = (g, x, z, rot = yaw) => { g.rotateY(rot); g.translate(x, 0, z); buckets.metal.push(g.toNonIndexed()); };
  // lampadaire de l'angle (mât fin, crosse, lanterne, deux caméras)
  {
    const [x, z] = at(-69.6, -4.3);
    metal(new THREE.CylinderGeometry(0.055, 0.085, 7.6, 10).translate(0, 3.8, 0), x, z);
    metal(new THREE.CylinderGeometry(0.16, 0.2, 0.5, 10).translate(0, 0.25, 0), x, z);
    metal(new THREE.BoxGeometry(0.06, 0.06, 0.9).translate(0, 7.55, 0.42), x, z, yaw + Math.PI / 2);
    metal(new THREE.BoxGeometry(0.24, 0.12, 0.5).translate(0, 7.45, 0.82), x, z, yaw + Math.PI / 2);
    metal(new THREE.BoxGeometry(0.14, 0.14, 0.24).translate(0, 5.4, 0.18), x, z, yaw + 0.6);
    metal(new THREE.BoxGeometry(0.14, 0.14, 0.24).translate(0, 5.1, 0.18), x, z, yaw - 2.2);
    const lampM = new THREE.MeshStandardMaterial({ color: 0xfff1d0, emissive: 0xffc070, emissiveIntensity: 0, roughness: 0.3 });
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.03, 0.42).translate(0, 7.38, 0.82).rotateY(yaw + Math.PI / 2).translate(x, 0, z), lampM);
    if (mats && mats.rdc) lamp.onBeforeRender = () => { lampM.emissiveIntensity = mats.rdc.emissiveIntensity * 3; };
    group.add(lamp);
  }
  // arrêt de bus « St-Pierre » : poteau, plaque, panneau d'information
  {
    const [x, z] = at(-72.2, -4.8);
    metal(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8).translate(0, 1.45, 0), x, z);
    const sign = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.04).translate(0, 2.55, 0.06), [null, null, null, null, null, null].map((_, i) => i === 4 || i === 5 ? new THREE.MeshStandardMaterial({ map: busSignTex(), roughness: 0.5 }) : new THREE.MeshStandardMaterial({ color: 0x9aa0a6 })));
    sign.geometry.rotateY(yaw); sign.geometry.translate(x, 0, z); sign.castShadow = true; group.add(sign);
    const [x2, z2] = at(-75.2, -5.0);
    buckets.green.push(new THREE.BoxGeometry(0.08, 2.0, 1.1).translate(0, 1.0, 0).rotateY(yaw).translate(x2, 0, z2).toNonIndexed());
    const pan = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.35).translate(0, 1.15, 0).rotateY(yaw + Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf4f2ea, roughness: 0.6, side: THREE.DoubleSide }));
    pan.geometry.translate(x2, 0, z2); pan.position.set(0, 0, 0);
    const off = new THREE.Vector3(Math.cos(yaw) * 0.05, 0, -Math.sin(yaw) * 0.05); pan.geometry.translate(off.x, 0, off.z);
    group.add(pan);
  }
  // bornes anti-stationnement aux deux angles
  for (const [u, v] of [[-68.2, 6.4], [-67.4, 6.6], [-66.6, 6.8], [-68.4, -4.9], [-67.4, -5.0]]) {
    const [x, z] = at(u, v);
    metal(new THREE.CylinderGeometry(0.06, 0.07, 0.9, 10).translate(0, 0.45, 0), x, z);
  }
  // passage piéton à l'entrée de la place (bandes parallèles à la rue)
  const stripes = [];
  for (let v = -4.2; v < 6.4; v += 1.0) {
    const [x, z] = at(-66.2, v + 0.25);
    stripes.push(new THREE.PlaneGeometry(2.6, 0.5).rotateX(-Math.PI / 2).rotateY(yaw - Math.PI / 2).translate(x, 0.03, z).toNonIndexed());
  }
  const sm = new THREE.Mesh(mergeGeometries(stripes), new THREE.MeshStandardMaterial({ color: 0xe9e9e4, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4 }));
  sm.receiveShadow = true; group.add(sm);
}

function buildRue(scene, mats) {
  if (!D || !BAT_PUB || !BAT_CM) { console.warn('[La Porte rouge] rue Saint-Pierre : immeubles introuvables dans quartier-data.js'); return null; }
  seed = 7;
  const F = frame(), group = new THREE.Group(); group.name = 'rue-saint-pierre';
  const RAM = { ...RA_BUCKET_MATS(), ...SP_BUCKET_MATS() };   // v31, v37
  const buckets = { trim: [], cream: [], green: [], white: [], iron: [], glass: [], glassLit: [], metal: [] };
  for (const k in RAM) buckets[k] = [];
  // v41 : immeuble de Gigg's refait à la main (bloc PUB, style de la place Saint-Pierre)
  // v40 : Crédit Mutuel / pressing refaits à la main (bloc CM, avec le style de la place Saint-Pierre nord)
  parvisF().forEach(q => { if (q.b) buildFacades(q.b, 'seq', q.fronts, F, buckets, group, mats); });   // v13 : parvis sud
  autoF().forEach(q => buildFacades(q.b, 'seq', q.fronts, F, buckets, group, mats));                     // v14 : commerces OSM
  try { buildLite(buckets, group, mats, new Set([...parvisF().map(q => q.b), ...autoF().map(q => q.b)])); } catch (e) { console.warn('[rue] immeubles', e); }   // v15
  streetFurniture(F, buckets, group, mats);
  try { raBuild(F, buckets, group, mats); } catch (e) { console.warn('[rue] Roi-Albert', e); }   // v31
  try { spBuild(F, buckets, group, mats); } catch (e) { console.warn('[rue] place Saint-Pierre nord', e); }   // v37
  const glassLitMat = new THREE.MeshStandardMaterial({ map: glassTex(false), emissiveMap: glassTex(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.25 });
  const MATS = {
    trim: new THREE.MeshStandardMaterial({ color: 0xe4dac4, roughness: 0.9 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xebe3cd, roughness: 0.7 }),
    green: new THREE.MeshStandardMaterial({ color: 0x1e4a3f, roughness: 0.45 }),
    white: new THREE.MeshStandardMaterial({ color: 0xf1f1ee, roughness: 0.4, metalness: 0.2 }),
    iron: new THREE.MeshStandardMaterial({ map: ironTex(), color: 0x1c1d1f, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.5 }),
    glass: new THREE.MeshStandardMaterial({ map: glassTex(false), roughness: 0.25 }),
    glassLit: glassLitMat,
    metal: new THREE.MeshStandardMaterial({ color: 0x6c7074, roughness: 0.45, metalness: 0.6 }),
    ...RAM,
  };
  for (const k in buckets) {
    if (!buckets[k].length) continue;
    const m = new THREE.Mesh(mergeGeometries(buckets[k], false), MATS[k]);
    m.castShadow = k !== 'glass' && k !== 'glassLit'; m.receiveShadow = true;
    if (k === 'glassLit' && mats && mats.etage) m.onBeforeRender = () => { glassLitMat.emissiveIntensity = mats.etage.emissiveIntensity * 1.3; };
    group.add(m);
  }
  scene.add(group);
  RUE.last = { scene, group, F };
  return group;
}

// v14 : chaque commerce OSM est posé sur la façade exposée la plus proche (≤ 7 m)
let AUTO_F = null;
function autoF() {
  if (AUTO_F) return AUTO_F;
  AUTO_F = [];
  try {
    const skip = new Set([BAT_PUB, BAT_CM, ...parvisF().map(q => q.b)]);
    const cand = D.batiments.filter(b => b.k !== 'cathedral' && !skip.has(b));
    const byEdge = new Map();
    SHOPS_OSM.forEach(sh => {
      if (RA_NOMS.has(sh.nom) || SP_NOMS.has(sh.nom)) return;   // v31 / v37 : façades faites à la main
      let best = null;
      for (const b of cand) {
        const c = b.o[0]; if (Math.abs(c[0] - sh.x) > 80 || Math.abs(c[1] - sh.n) > 80) continue;
        exposedEdges(b).forEach((E, ei) => {
          const t = Math.max(0, Math.min(E.L, (sh.x - E.p1[0]) * E.t[0] + (sh.n - E.p1[1]) * E.t[1]));
          const px = E.p1[0] + E.t[0] * t, pn = E.p1[1] + E.t[1] * t, d = Math.hypot(sh.x - px, sh.n - pn);
          if (d < 7 && (!best || d < best.d)) best = { d, b, E, ei, t };
        });
      }
      if (!best) return;
      const key = best.b; if (!byEdge.has(key)) byEdge.set(key, new Map());
      const m = byEdge.get(key); if (!m.has(best.ei)) m.set(best.ei, { E: best.E, list: [] });
      m.get(best.ei).list.push({ ...sh, at: best.t });
    });
    byEdge.forEach((m, b) => {
      const fronts = [];
      m.forEach(({ E, list }) => {
        list.sort((p, q) => p.at - q.at);
        list.forEach((q, i) => {
          const prev = list[i - 1], next = list[i + 1];
          const left = prev ? (q.at - prev.at) / 2 : 2.8, right = next ? (next.at - q.at) / 2 : 2.8;
          q.a = Math.max(0.3, q.at - Math.min(2.8, Math.max(1.4, left)) + 0.08);
          q.b = Math.min(E.L - 0.3, q.at + Math.min(2.8, Math.max(1.4, right)) - 0.08);
          if (q.b - q.a < 1.6) { q.a = Math.max(0.2, q.b - 1.6); q.b = Math.min(E.L - 0.2, q.a + 1.6); }
        });
        fronts.push({ mid: E.mid, shops: list });
      });
      AUTO_F.push({ b, fronts });
    });
  } catch (e) { console.warn('[rue] commerces OSM', e); }
  return AUTO_F;
}

// =====================================================================
// v31 (9 déc. 2026) : RUE DU ROI-ALBERT — 2 rue du Roi-Albert et l'immeuble voisin, d'après la vue Street View de Lamis
// (rien n'est copié : tout est redessiné). De gauche à droite, vu de la rue :
//  immeuble clair « L'Éclat d'Verre » (devanture et porte bleues) | grand immeuble gris-beige à balcons en fer forgé,
//  toit mansardé d'ardoise bleue à lucarnes en pierre : Orig'Amis (vert sauge, stores noirs), Oh K-fée d'MJ (framboise,
//  guirlande de fleurs, parasols), porte cochère vert sapin, Pharmacie de la Cathédrale (blanche, lettres vertes).
//  Dans la rue : terrasse en planches entre deux voitures, tables et chaises vertes, voitures garées.
// =====================================================================
const RA = {
  main: { p1: [-26.8, 18.44], p2: [-13.64, -1.71] },     // bâtiment OSM [385], façade sur rue (24,1 m)
  left: { p1: [-38.24, 35.21], p2: [-26.8, 18.44] },     // bâtiment OSM [300], façade sur rue (20,3 m)
};
for (const k in RA) {
  const e = RA[k], L = Math.hypot(e.p2[0] - e.p1[0], e.p2[1] - e.p1[1]), t = [(e.p2[0] - e.p1[0]) / L, (e.p2[1] - e.p1[1]) / L];
  Object.assign(e, { L, t, nrm: [t[1], -t[0]], mid: [(e.p1[0] + e.p2[0]) / 2, (e.p1[1] + e.p2[1]) / 2] });
  e.b = D && D.batiments.find(b => b.k !== 'cathedral' && b.o.some(p => Math.hypot(p[0] - e.p1[0], p[1] - e.p1[1]) < 0.05) && b.o.some(p => Math.hypot(p[0] - e.p2[0], p[1] - e.p2[1]) < 0.05));
}
const RA_NOMS = new Set(["L'Éclat de Verre", "Orig'Amis", "Oh K-fée d'MJ", 'Pharmacie de la Cathédrale']);
if (RA.main.b) { RA.main.b.z = 11.1; RA.main.b.lv = 3; RA.main.b.rs = 'mansard'; RA.main.b.noDormers = true; RA.main.b.col = 'beige'; }
if (RA.left.b) { RA.left.b.z = 9.8; RA.left.b.lv = 3; RA.left.b.col = 'beige'; }
// point (x le long de la façade depuis p1, d vers la rue) → (x, n) du quartier
const raAt = (e, x, d) => [e.p1[0] + e.t[0] * x + e.nrm[0] * d, e.p1[1] + e.t[1] * x + e.nrm[1] * d];
const raSkip = E => [RA.main, RA.left, ...SP_EDGES].some(e => Math.hypot(E.mid[0] - e.mid[0], E.mid[1] - e.mid[1]) < 0.6);   // v37 : + place Saint-Pierre nord
// voitures et terrasse (x0, x1 le long de la façade principale ; d0, d1 vers la rue)
const RA_CARS = [
  { e: 'main', x0: -8.7, x1: -4.8, d0: 3.05, d1: 4.75, col: 0x17181a, kind: 'citadine' },
  { e: 'main', x0: -1.6, x1: 2.0, d0: 3.05, d1: 4.7, col: 0x1d1e20, kind: 'twingo' },
  { e: 'main', x0: 14.4, x1: 18.5, d0: 3.05, d1: 4.8, col: 0xf2f3f1, kind: 'citadine' },
  { e: 'main', x0: 19.7, x1: 24.4, d0: 3.0, d1: 4.85, col: 0xbdb79f, kind: 'berline' },
];
const RA_PARK = { x0: 3.0, x1: 13.0, d0: 2.95, d1: 4.85 };
// obstacles pour le jeu (segments x1, z1, x2, z2, demi-épaisseur, hauteur) — lus par le jeu au moment des collisions
window.__rueObstacles = (() => {
  const out = [], seg = (a, b, h) => out.push([a[0], -a[1], b[0], -b[1], 0.05, h]);
  try {
    RA_CARS.forEach(c => {
      const e = RA[c.e], A = raAt(e, c.x0, c.d0), B = raAt(e, c.x1, c.d0), C = raAt(e, c.x1, c.d1), Dd = raAt(e, c.x0, c.d1);
      seg(A, B, 1.45); seg(B, C, 1.45); seg(C, Dd, 1.45); seg(Dd, A, 1.45);
    });
    const e = RA.main, P = RA_PARK;
    seg(raAt(e, P.x0, P.d0), raAt(e, P.x0, P.d1), 1.1); seg(raAt(e, P.x0, P.d1), raAt(e, P.x1, P.d1), 1.1); seg(raAt(e, P.x1, P.d1), raAt(e, P.x1, P.d0), 1.1);
  } catch (err) { console.warn('[rue] obstacles Roi-Albert', err); }
  return out;
})();

// --- textures ---
function stuccoTex(L, H, base, k = 40, seedTone = 0) {     // enduit (pas de pierre de taille) avec traces de pluie
  const [c, g] = cnv(L * k, H * k), W = c.width, Hh = c.height;
  g.fillStyle = base; g.fillRect(0, 0, W, Hh);
  for (let i = 0; i < W * Hh / 900; i++) { const v = rnd(); g.fillStyle = `rgba(${v < 0.5 ? '60,52,42' : '255,250,240'},${0.03 + rnd() * 0.05})`; g.beginPath(); g.arc(rnd() * W, rnd() * Hh, 2 + rnd() * 9, 0, 7); g.fill(); }
  for (let i = 0; i < L * 1.6; i++) {                       // coulures verticales
    const x = rnd() * W, len = (0.6 + rnd() * 2.2) * k, y = rnd() * Hh * 0.6;
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(70,62,52,.13)'); gr.addColorStop(1, 'rgba(70,62,52,0)');
    g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 5, len);
  }
  const top = g.createLinearGradient(0, 0, 0, 1.2 * k); top.addColorStop(0, 'rgba(60,56,50,.3)'); top.addColorStop(1, 'rgba(60,56,50,0)');
  g.fillStyle = top; g.fillRect(0, 0, W, 1.2 * k);
  speckle(g, W, Hh, 0.07, W * Hh / 50);
  return tex(c);
}
function slateTex() {                                       // ardoise bleu-gris (le « dernier étage bleu »)
  const [c, g] = cnv(256, 256);
  g.fillStyle = '#46525e'; g.fillRect(0, 0, 256, 256);
  for (let r = 0, y = 0; y < 256; r++, y += 16) for (let x = -(r % 2) * 10; x < 256; x += 20) {
    const l = 30 + rnd() * 9; g.fillStyle = `hsl(210,${14 + rnd() * 8}%,${l}%)`; g.fillRect(x + 1, y + 1, 18, 14);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 14, 20, 2);
  }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function raLetters(g, t, x, y, w, h, col, font, bold = true, shadow = null) {
  let fs = h; const set = () => g.font = `${bold ? 'bold ' : ''}${fs}px ${font}`; set();
  while (g.measureText(t).width > w && fs > 6) { fs -= 1; set(); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  if (shadow) { g.fillStyle = shadow; g.fillText(t, x + fs * 0.04, y + fs * 0.06); }
  g.fillStyle = col; g.fillText(t, x, y);
}
function raRdcMain(L) {                                     // rez-de-chaussée du 2 rue du Roi-Albert (carte + émission)
  const k = 72, H = 4.9, [c, g] = cnv(L * k, H * k), [e, ge] = cnv(L * k, H * k);
  const X = x => x * k, Y = y => (H - y) * k, R = (x0, y0, x1, y1, col, ctx = g) => { ctx.fillStyle = col; ctx.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1)); };
  ge.fillStyle = '#000'; ge.fillRect(0, 0, c.width, c.height);
  // fond : enduit gris-beige du soubassement
  R(0, 0, L, H, '#aa9e8b'); speckle(g, c.width, c.height, 0.07, c.width * c.height / 60);
  R(0, 4.55, L, 4.9, '#c9c0ad');                             // bandeau mouluré au-dessus des boutiques
  const glass = (x0, y0, x1, y1, tint = 0, warm = true) => {
    const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0));
    gr.addColorStop(0, ['#9fb0b8', '#a7b1ad', '#b9c3c9'][tint]); gr.addColorStop(0.5, ['#4c5a61', '#55605a', '#66737a'][tint]); gr.addColorStop(1, '#262c2f');
    g.fillStyle = gr; g.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
    for (let i = 0; i < 6; i++) { g.fillStyle = `rgba(${170 + rnd() * 80},${150 + rnd() * 80},${130 + rnd() * 80},.45)`; const w = 0.15 + rnd() * 0.35; g.fillRect(X(x0 + 0.1 + rnd() * Math.max(0.1, x1 - x0 - 0.5)), Y(y0 + 0.3 + rnd() * (y1 - y0) * 0.5), X(w), X(w * 1.2)); }
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(X(x0 + (x1 - x0) * 0.12), Y(y0)); g.lineTo(X(x0 + (x1 - x0) * 0.45), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.62), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.29), Y(y0)); g.fill();
    const le = ge.createLinearGradient(0, Y(y1), 0, Y(y0)); le.addColorStop(0, warm ? '#ffd8a0' : '#f4f6f2'); le.addColorStop(1, warm ? '#e39a55' : '#cfd8d2');
    ge.fillStyle = le; ge.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
  };
  // ---- Orig'Amis (0,15 → 6,75) : menuiserie vert sauge foncé, bandeau gris-vert, lettres blanches ----
  { const a = 0.15, b = 6.75, sg = '#4f6658';
    R(a, 0, b, 4.45, sg);
    R(a + 0.1, 3.55, b - 0.1, 4.35, '#56645d');
    g.strokeStyle = '#7e8f86'; g.lineWidth = 3; g.strokeRect(X(a + 0.14), Y(4.31), X(b - a - 0.28), Y(3.59) - Y(4.31));
    raLetters(g, "ORIG'AMIS", X((a + b) / 2), (Y(3.6) + Y(4.3)) / 2, X(3.4), Y(3.6) - Y(4.3) - 10, '#f4f3ee', 'Arial, Helvetica, sans-serif', true, 'rgba(0,0,0,.35)');
    glass(a + 0.25, 0.55, 3.1, 3.3, 0); glass(3.45, 0.05, 4.6, 3.3, 0); glass(4.85, 0.55, b - 0.25, 3.3, 0);
    R(3.1, 0, 3.45, 3.4, sg); R(4.6, 0, 4.85, 3.4, sg);
    for (const xx of [1.6, 5.75]) R(xx - 0.04, 0.55, xx + 0.04, 3.3, sg);
    R(0.6, 2.55, 2.4, 3.05, '#2d2a26'); raLetters(g, 'RESTAURANT', X(1.5), (Y(2.62) + Y(3.0)) / 2, X(1.6), 14, '#efe9da', 'Arial, sans-serif', true);   // petite enseigne dans la vitrine
    R(5.0, 0.55, 5.35, 2.0, '#f2efe6'); R(5.6, 0.7, 6.4, 1.6, '#e9e2d0');            // menus collés
    R(a + 0.25, 0.05, b - 0.25, 0.55, '#3e5247');
  }
  // ---- Oh K-fée d'MJ (6,95 → 10,95) : pierre claire, cadre framboise, guirlande de fleurs ----
  { const a = 6.95, b = 10.95, pk = '#8e2847';
    R(a - 0.1, 0, b + 0.1, 4.45, '#d8d0bf');                  // encadrement en pierre claire
    R(a + 0.45, 0, b - 0.45, 4.15, pk);
    R(a + 0.55, 3.45, b - 0.55, 4.05, '#7a1f3b');
    raLetters(g, "OH K-FÉE D'MJ", X((a + b) / 2), (Y(3.47) + Y(4.03)) / 2, X(b - a - 1.3), Y(3.47) - Y(4.03) - 8, '#f6ead8', "Georgia, 'Times New Roman', serif", true, 'rgba(0,0,0,.45)');
    glass(a + 0.6, 0.6, (a + b) / 2 - 0.35, 3.25, 1); glass((a + b) / 2 - 0.25, 0.05, (a + b) / 2 + 0.25 + 0.5, 3.25, 1); glass((a + b) / 2 + 0.85, 0.6, b - 0.6, 3.25, 1);
    for (let i = 1; i < 4; i++) R(a + 0.6, 0.6 + i * 0.66 - 0.03, (a + b) / 2 - 0.35, 0.6 + i * 0.66 + 0.03, pk);
    for (let i = 1; i < 4; i++) R((a + b) / 2 + 0.85, 0.6 + i * 0.66 - 0.03, b - 0.6, 0.6 + i * 0.66 + 0.03, pk);
    for (let i = 0; i < 70; i++) {                             // guirlande de fleurs roses, blanches, jaunes et de feuillage
      const xx = a + 0.5 + rnd() * (b - a - 1), yy = 3.0 + rnd() * 0.4;
      g.fillStyle = ['#e85d8e', '#f7f2f4', '#f2c84b', '#3f7a3b', '#5e9a49', '#d63a6a', '#3f7a3b'][Math.floor(rnd() * 7)];
      g.beginPath(); g.arc(X(xx), Y(yy), 3 + rnd() * 5, 0, 7); g.fill();
    }
    R(a + 1.0, 0.05, a + 1.45, 0.95, '#2b2b2b'); raLetters(g, 'MENU', X(a + 1.22), Y(0.75), X(0.4), 10, '#f2f2f2', 'Arial, sans-serif', true);   // ardoise sur pied
  }
  // ---- porte cochère vert sapin (11,2 → 13,75) ----
  { const a = 11.2, b = 13.75, m = (a + b) / 2, gr = '#173a2d', top = 3.85;
    R(a - 0.15, 0, b + 0.15, 4.45, '#d3cab8');
    g.fillStyle = gr; g.beginPath(); g.moveTo(X(a + 0.15), Y(0)); g.lineTo(X(a + 0.15), Y(top - 0.35)); g.quadraticCurveTo(X(m), Y(top + 0.35), X(b - 0.15), Y(top - 0.35)); g.lineTo(X(b - 0.15), Y(0)); g.fill();
    g.strokeStyle = '#0f271e'; g.lineWidth = 4;
    for (const xx of [a + 0.45, m - 0.2, m + 0.2, b - 0.45]) { g.beginPath(); g.moveTo(X(xx), Y(0.25)); g.lineTo(X(xx), Y(top - 0.5)); g.stroke(); }
    g.beginPath(); g.moveTo(X(m), Y(0)); g.lineTo(X(m), Y(top + 0.1)); g.stroke();
    for (const yy of [0.35, 1.5, 2.65]) { g.strokeRect(X(a + 0.4), Y(yy + 0.95), X(m - a - 0.6), Y(yy) - Y(yy + 0.95)); g.strokeRect(X(m + 0.2), Y(yy + 0.95), X(b - m - 0.6), Y(yy) - Y(yy + 0.95)); }
    g.fillStyle = '#c9b27a'; g.fillRect(X(m + 0.08), Y(1.25), 6, 18); g.beginPath(); g.arc(X(m), Y(top - 0.6), 6, 0, 7); g.fill();   // poignée, heurtoir
    g.fillStyle = '#e6decd'; g.fillRect(X(m - 0.15), Y(top + 0.55), X(0.3), Y(top + 0.05) - Y(top + 0.55));   // clef de l'arc
  }
  // ---- Pharmacie de la Cathédrale (14,0 → L) : devanture blanche, lettres vertes ----
  { const a = 14.0, b = L - 0.05;
    R(a, 0, b, 4.45, '#f4f4f1');
    R(a + 0.1, 3.55, b - 0.1, 4.35, '#ffffff');
    raLetters(g, 'PHARMACIE DE LA CATHEDRALE', X((a + b) / 2 - 0.3), (Y(3.6) + Y(4.3)) / 2, X(b - a - 1.6), Y(3.6) - Y(4.3) - 14, '#1f6b3c', "Georgia, 'Times New Roman', serif", false);
    R(b - 0.95, 3.75, b - 0.35, 4.15, '#1f4f9a'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X(b - 0.9), Y(4.1), X(0.5), Y(3.8) - Y(4.1));
    const w1 = [a + 0.3, a + 2.6], w2 = [a + 3.6, a + 6.2], dr = [a + 2.75, a + 3.45];
    glass(w1[0], 0.6, w1[1], 3.25, 2, false); glass(w2[0], 0.6, w2[1], 3.25, 2, false); glass(dr[0], 0.05, dr[1], 3.25, 2, false);
    R(w1[0] + 0.2, 0.8, w1[0] + 1.0, 2.3, '#c7e7ef'); R(w1[0] + 0.3, 1.2, w1[0] + 0.9, 2.1, '#2e9fc4');   // affiche (bleu ciel)
    R(w2[0] + 0.2, 0.6, w2[1] - 0.2, 1.1, '#e8f3ec'); R(w2[0] + 0.4, 1.2, w2[0] + 1.0, 1.9, '#4fb06a');   // présentoirs
    g.fillStyle = '#2f9a4e'; const cx = X(w2[0] + 1.7), cy = Y(2.6), r = X(0.22); g.fillRect(cx - r / 3, cy - r, r * 2 / 3, r * 2); g.fillRect(cx - r, cy - r / 3, r * 2, r * 2 / 3);
    for (let i = 0; i < 6; i++) R(b - 3.0 + 0.05, 1.4 + i * 0.28, b - 1.4, 1.46 + i * 0.28, '#b9b9b4');   // texte des services, à droite
    R(a, 0, b, 0.12, '#cfcfca');
  }
  return { map: tex(c), emissive: tex(e) };
}
function raRdcLeft(L) {                                     // rez-de-chaussée de l'immeuble clair (L'Éclat d'Verre près de l'angle)
  const k = 64, H = 4.4, [c, g] = cnv(L * k, H * k), [e, ge] = cnv(L * k, H * k);
  const X = x => x * k, Y = y => (H - y) * k, R = (x0, y0, x1, y1, col) => { g.fillStyle = col; g.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1)); };
  ge.fillStyle = '#000'; ge.fillRect(0, 0, c.width, c.height);
  R(0, 0, L, H, '#ece8df'); speckle(g, c.width, c.height, 0.05, c.width * c.height / 70);
  for (let y = 0.35; y < 4.0; y += 0.35) R(0, y - 0.015, L, y + 0.015, 'rgba(120,112,98,.25)');   // refends
  const win = (x0, x1, y0, y1, blue) => {
    R(x0 - 0.12, y0 - 0.05, x1 + 0.12, y1 + 0.12, blue ? '#24468f' : '#d6d0c4');
    const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0)); gr.addColorStop(0, '#aab7bf'); gr.addColorStop(0.5, '#56636b'); gr.addColorStop(1, '#2a3034');
    g.fillStyle = gr; g.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
    ge.fillStyle = '#e8d8bc'; ge.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
  };
  const n = Math.max(1, Math.round(L / 3.0)), bw = L / n;
  for (let i = 0; i < n; i++) {
    const m = (i + 0.5) * bw;
    if (m > L - 7.6) continue;
    win(m - 0.55, m + 0.55, 0.9, 3.3, false);
  }
  // L'Éclat d'Verre : vitrine encadrée de bleu, enseigne bleue, porte bleue
  const sa = L - 7.5, sb = L - 3.4;
  R(sa, 0, sb, 3.6, '#f6f6f3'); win(sa + 0.25, sb - 0.25, 0.5, 3.0, true);
  R(sa + 0.9, 3.45, sb - 0.9, 4.15, '#2856a6'); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(X(sa + 0.95), Y(4.1), X(sb - sa - 1.9), Y(3.5) - Y(4.1));
  raLetters(g, "L'ÉCLAT", X((sa + sb) / 2), Y(3.93), X(sb - sa - 2.2), 22, '#ffffff', "Georgia, serif", true);
  raLetters(g, "D'VERRE", X((sa + sb) / 2), Y(3.65), X(sb - sa - 2.2), 20, '#ffffff', "Georgia, serif", true);
  const da = L - 2.7, db = L - 1.4;                           // porte d'immeuble bleue cintrée
  g.fillStyle = '#d9d3c6'; g.fillRect(X(da - 0.15), Y(3.7), X(db - da + 0.3), Y(0) - Y(3.7));
  g.fillStyle = '#1e3a86'; g.beginPath(); g.moveTo(X(da), Y(0)); g.lineTo(X(da), Y(2.9)); g.arc(X((da + db) / 2), Y(2.9), X((db - da) / 2), Math.PI, 0); g.lineTo(X(db), Y(0)); g.fill();
  g.strokeStyle = '#13285e'; g.lineWidth = 3; g.strokeRect(X(da + 0.15), Y(2.6), X(db - da - 0.3), Y(0.3) - Y(2.6));
  R(0, 0, L, 0.3, '#d9d4c8');
  return { map: tex(c), emissive: tex(e) };
}

// --- géométrie ---
function raBuild(F, buckets, group, mats) {
  if (!RA.main.b) { console.warn('[rue] Roi-Albert : immeuble introuvable'); return; }
  const mk = (e) => new THREE.Matrix4().makeBasis(V3(e.t[0], 0, -e.t[1]), V3(0, 1, 0), V3(e.nrm[0], 0, -e.nrm[1])).setPosition(e.p1[0], 0, -e.p1[1]);
  const lit = (mat, f) => { if (mats && mats.rdc) return () => { mat.emissiveIntensity = mats.rdc.emissiveIntensity * f; }; return null; };
  const meshOn = (geo, mat, M, shadow = true) => { geo.applyMatrix4(M); const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m; };

  // ======== immeuble principal (2 rue du Roi-Albert) ========
  {
    const e = RA.main, L = e.L, M = mk(e), add = (k, g) => { g.applyMatrix4(M); buckets[k].push(g); };
    const TOPW = 11.1, RDCH = 4.9;
    const BAYS = [3.1, 5.8, 8.8, 12.4, 15.0, 18.9, 22.7];      // axes des fenêtres relevés sur la photo
    const FL = [{ y: 5.55, h: 2.3 }, { y: 8.45, h: 2.1 }];
    const wins = [];
    BAYS.forEach((xc, bi) => FL.forEach((f, fi) => {
      const ww = 1.15, x0 = xc - ww / 2, x1 = xc + ww / 2, y0 = f.y, y1 = f.y + f.h;
      wins.push({ x0, x1, y0, y1 });
      add(rnd() < 0.3 ? 'glassLit' : 'glass', planeL(x0, x1, y0, y1, 0.05));
      add('raStone', boxL(x0 - 0.16, x0, y0 - 0.02, y1, 0, 0.08)); add('raStone', boxL(x1, x1 + 0.16, y0 - 0.02, y1, 0, 0.08));   // chambranles clairs
      add('raStone', boxL(x0 - 0.16, x1 + 0.16, y1, y1 + 0.22, 0, 0.1));
      add('raStone', boxL(xc - 0.12, xc + 0.12, y1 - 0.05, y1 + 0.3, 0, 0.14));                                                // clef
      if (fi === 0) add('raStone', boxL(x0 - 0.3, x1 + 0.3, y1 + 0.24, y1 + 0.36, 0, 0.22));                                   // corniche de fenêtre
      // balcon individuel sur deux consoles, garde-corps en fonte noire
      const a = x0 - 0.3, c = x1 + 0.3, d = fi === 0 ? 0.55 : 0.45;
      add('raStone', boxL(a, c, y0 - 0.16, y0, 0, d));
      add('raStone', consoleGeo(a + 0.14, y0 - 0.16, d - 0.04, 0.45)); add('raStone', consoleGeo(c - 0.14, y0 - 0.16, d - 0.04, 0.45));
      add('iron', planeL(a + 0.03, c - 0.03, y0, y0 + 0.95, d - 0.04, (c - a) / 2));
      add('iron', sidePlane(a + 0.03, y0, y0 + 0.95, d - 0.04, d / 2)); add('iron', sidePlane(c - 0.03, y0, y0 + 0.95, d - 0.04, d / 2));
      add('raBlack', boxL(a, c, y0 + 0.93, y0 + 0.98, 0, d));                                                                   // main courante
    }));
    // bandeaux, corniche à denticules
    add('raStone', boxL(0, L, RDCH - 0.05, RDCH + 0.25, 0, 0.22));
    add('raStone', boxL(0, L, 8.0, 8.12, 0, 0.07));
    add('raStone', boxL(0, L, TOPW - 0.55, TOPW - 0.3, 0, 0.18));
    add('raStone', boxL(-0.05, L + 0.05, TOPW - 0.3, TOPW, 0, 0.42));
    for (let x = 0.15; x < L - 0.1; x += 0.32) add('raStone', boxL(x, x + 0.14, TOPW - 0.5, TOPW - 0.3, 0, 0.3));
    add('raStone', boxL(-0.02, 0.3, RDCH, TOPW, 0, 0.06)); add('raStone', boxL(L - 0.3, L + 0.02, RDCH, TOPW, 0, 0.06));        // chaînes d'angle
    // descentes d'eau pluviale (zinc gris)
    for (const x of [0.12, 10.6, 20.6]) { const g = new THREE.CylinderGeometry(0.055, 0.055, TOPW, 8).translate(x, TOPW / 2, 0.12); add('raZinc', g.toNonIndexed()); }
    // mur des étages (enduit gris-beige)
    const wallMat = new THREE.MeshStandardMaterial({ map: stuccoTex(L, TOPW - RDCH, '#aea18f'), roughness: 0.93 });
    meshOn(planeL(0, L, RDCH, TOPW, 0.03), wallMat, M, false);
    // toit mansardé d'ardoise bleue (pan avant raide) + lucarnes en pierre
    {
      const s = slateTex(), sm = new THREE.MeshStandardMaterial({ map: s, roughness: 0.55, metalness: 0.08 });
      const yb = TOPW, yt = TOPW + 3.1, back = -1.0, ov = 0.35;
      const g = new THREE.BufferGeometry();
      const P = [-0.05, yb, ov, L + 0.05, yb, ov, L + 0.05, yt, back, -0.05, yb, ov, L + 0.05, yt, back, -0.05, yt, back];
      const U = [0, 0, L / 2, 0, L / 2, 3.2 / 2, 0, 0, L / 2, 3.2 / 2, 0, 3.2 / 2];
      g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
      meshOn(g, sm, M);
      add('raZinc', boxL(-0.05, L + 0.05, yt - 0.05, yt + 0.06, back - 1.4, back + 0.1));                    // faîtage du brisis (zinc)
      add('raZinc', boxL(-0.05, L + 0.05, yb - 0.02, yb + 0.12, ov - 0.1, ov + 0.12));                       // chéneau
      // lucarnes : une par travée (sauf la dernière), en pierre, fronton cintré
      const arc = new THREE.Shape(); arc.moveTo(-0.85, 0); arc.lineTo(0.85, 0); arc.quadraticCurveTo(0.85, 0.55, 0, 0.62); arc.quadraticCurveTo(-0.85, 0.55, -0.85, 0);
      const arcG = () => new THREE.ExtrudeGeometry(arc, { depth: 0.3, bevelEnabled: false, curveSegments: 8 });
      BAYS.slice(0, 6).forEach(xc => {
        const zf = 0.22, y0 = yb + 0.05, y1 = yb + 2.25;
        add('raStone', boxL(xc - 0.78, xc + 0.78, y0, y1, zf - 1.6, zf));                                       // jouées et façade de la lucarne
        add('raStone', boxL(xc - 0.9, xc + 0.9, y1, y1 + 0.14, zf - 1.6, zf + 0.08));                          // entablement
        add('raStone', arcG().translate(xc, y1 + 0.14, zf - 0.25));                                             // fronton cintré
        add('raStone', boxL(xc - 0.92, xc - 0.7, y0, y0 + 0.9, zf - 0.2, zf + 0.06)); add('raStone', boxL(xc + 0.7, xc + 0.92, y0, y0 + 0.9, zf - 0.2, zf + 0.06));   // ailerons
        add(rnd() < 0.25 ? 'glassLit' : 'glass', planeL(xc - 0.45, xc + 0.45, y0 + 0.25, y1 - 0.15, zf + 0.01));
        add('iron', planeL(xc - 0.45, xc + 0.45, y0 + 0.25, y0 + 0.75, zf + 0.04, 0.45));
        const cap = new THREE.BoxGeometry(1.9, 0.08, 1.6).translate(xc, y1 + 0.82, zf - 0.85).toNonIndexed(); add('raSlateBox', cap);
      });
      // souches de cheminée en brique rouge (photo : trois, au-dessus du faîtage)
      for (const [x, w] of [[2.0, 1.1], [12.0, 0.9], [20.5, 1.2]]) {
        add('raBrick', boxL(x - w / 2, x + w / 2, yt - 0.4, yt + 1.5, back - 1.3, back - 0.8));
        for (let j = 0; j < Math.max(1, Math.floor(w / 0.35)); j++) add('raPot', boxL(x - w / 2 + 0.08 + j * 0.35, x - w / 2 + 0.28 + j * 0.35, yt + 1.5, yt + 1.9, back - 1.15, back - 0.95));
      }
    }
    // ---- rez-de-chaussée (texture peinte) + reliefs ----
    const st = raRdcMain(L), rdcMat = new THREE.MeshStandardMaterial({ map: st.map, emissiveMap: st.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 });
    const rdc = meshOn(planeL(0, L, 0, RDCH, 0.04), rdcMat, M, false); rdc.onBeforeRender = lit(rdcMat, 1.3) || (() => {});
    // Orig'Amis : bandeau en relief, deux stores noirs
    add('raSage', boxL(0.15, 6.75, 3.5, 4.45, 0.04, 0.16));
    meshOn(planeL(0.2, 6.7, 3.55, 4.4, 0.165), new THREE.MeshStandardMaterial({ map: signOrigamis(6.5, 0.85), roughness: 0.5 }), M, false);   // v37 : enseigne visible
    [[0.15, 6.75, 'origamis'], [6.95, 10.95, 'kfee'], [14.0, L, 'pharmacie']].forEach(([x0, x1, k]) => shopHit(boxL(x0, x1, 0, 4.4, -0.1, 0.45), k, group, M));   // v43
    for (const [a, b] of [[0.35, 3.1], [3.4, 6.55]]) {
      const aw = new THREE.BufferGeometry(), y0 = 3.35, y1 = 2.75, d = 1.25;
      aw.setAttribute('position', new THREE.Float32BufferAttribute([a, y0, 0.18, b, y0, 0.18, b, y1, d, a, y0, 0.18, b, y1, d, a, y1, d], 3));
      aw.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); aw.computeVertexNormals();
      add('raBlack', aw);
      add('raBlack', boxL(a, b, y1 - 0.22, y1, d - 0.02, d));                                                  // lambrequin
    }
    // Oh K-fée : cadre framboise en relief, deux parasols fermés
    add('raPink', boxL(7.35, 7.5, 0, 4.15, 0.04, 0.18)); add('raPink', boxL(10.4, 10.55, 0, 4.15, 0.04, 0.18)); add('raPink', boxL(7.35, 10.55, 4.0, 4.18, 0.04, 0.2));
    for (const x of [7.0, 10.9]) {
      add('raMetal', new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6).translate(x, 1.3, 0.75).toNonIndexed());
      add('raCanvas', new THREE.ConeGeometry(0.17, 1.4, 10, 1, true).translate(x, 2.05, 0.75).toNonIndexed());
      add('raMetal', new THREE.CylinderGeometry(0.22, 0.25, 0.06, 12).translate(x, 0.03, 0.75).toNonIndexed());
    }
    // porte cochère : encadrement en pierre en relief
    add('raStone', boxL(11.05, 11.3, 0, 4.2, 0.04, 0.2)); add('raStone', boxL(13.65, 13.9, 0, 4.2, 0.04, 0.2)); add('raStone', boxL(11.05, 13.9, 4.2, 4.42, 0.04, 0.22));
    // pharmacie : cadre blanc en relief + croix verte en drapeau (allumée)
    add('raWhite', boxL(14.0, L, 3.5, 4.45, 0.04, 0.14)); add('raWhite', boxL(14.0, 14.15, 0, 3.5, 0.04, 0.12)); add('raWhite', boxL(L - 0.15, L, 0, 3.5, 0.04, 0.12));
    meshOn(planeL(14.1, L - 0.1, 3.55, 4.4, 0.145), new THREE.MeshStandardMaterial({ map: signPharma(L - 14.2, 0.85), roughness: 0.4 }), M, false);   // v37 : « PHARMACIE DE LA CATHEDRALE » en vert
    {
      const crossM = new THREE.MeshStandardMaterial({ color: 0x1fae4b, emissive: 0x2bdc5c, emissiveIntensity: 0.4, roughness: 0.4 });
      const cg = mergeGeometries([new THREE.BoxGeometry(0.12, 0.6, 0.2), new THREE.BoxGeometry(0.12, 0.2, 0.6)].map(x => x.toNonIndexed()));
      cg.translate(L - 0.6, 3.25, 0.65);
      const cm = meshOn(cg, crossM, M); if (mats && mats.rdc) cm.onBeforeRender = () => { crossM.emissiveIntensity = 0.4 + mats.rdc.emissiveIntensity * 2; };
      add('raMetal', boxL(L - 0.63, L - 0.57, 3.2, 3.3, 0, 0.36));
    }
    // panneau « stationnement interdit » devant la pharmacie
    {
      const x = 17.3, d = 0.55;
      add('raMetal', new THREE.CylinderGeometry(0.03, 0.03, 2.4, 8).translate(x, 1.2, d).toNonIndexed());
      const sg = (() => { const [c, g] = cnv(128, 128); g.fillStyle = '#c8202a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#1f4fa0'; g.beginPath(); g.arc(64, 64, 46, 0, 7); g.fill(); g.strokeStyle = '#c8202a'; g.lineWidth = 14; g.beginPath(); g.moveTo(32, 32); g.lineTo(96, 96); g.stroke(); return tex(c); })();
      const sMat = new THREE.MeshStandardMaterial({ map: sg, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.5 });
      meshOn(new THREE.CircleGeometry(0.3, 20).translate(x, 2.15, d + 0.04), sMat, M);
      const pl = (() => { const [c, g] = cnv(64, 96); g.fillStyle = '#f3f3f1'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#333'; for (let i = 0; i < 5; i++) g.fillRect(8, 12 + i * 16, 48, 5); return tex(c); })();
      meshOn(new THREE.PlaneGeometry(0.28, 0.4).translate(x, 1.6, d + 0.04), new THREE.MeshStandardMaterial({ map: pl, roughness: 0.6 }), M);
    }
    // ---- terrasse en planches sur la chaussée, tables et chaises vertes ----
    {
      const P = RA_PARK, h = 1.05;
      add('raWood', boxL(P.x0, P.x1, 0, 0.12, P.d0, P.d1));                                                    // plancher
      const planks = (xa, xb, za, zb) => { for (let i = 0; i < 4; i++) { const y = 0.25 + i * 0.24; add('raWood', boxL(Math.min(xa, xb), Math.max(xa, xb) + (xa === xb ? 0.05 : 0), y, y + 0.17, Math.min(za, zb), Math.max(za, zb) + (za === zb ? 0.05 : 0))); } };
      planks(P.x0, P.x1, P.d1 - 0.05, P.d1 - 0.05);                                                            // côté rue
      planks(P.x0, P.x0, P.d0, P.d1); planks(P.x1 - 0.05, P.x1 - 0.05, P.d0, P.d1);                            // côtés
      for (let x = P.x0; x <= P.x1 + 0.01; x += (P.x1 - P.x0) / 5) add('raWoodDark', boxL(x - 0.05, x + 0.05, 0.1, h + 0.05, P.d1 - 0.1, P.d1));   // poteaux
      for (const d of [P.d0 + 0.05, (P.d0 + P.d1) / 2]) { add('raWoodDark', boxL(P.x0, P.x0 + 0.1, 0.1, h + 0.05, d, d + 0.1)); add('raWoodDark', boxL(P.x1 - 0.1, P.x1, 0.1, h + 0.05, d, d + 0.1)); }
      add('raWood', boxL(P.x0, P.x1, h, h + 0.06, P.d1 - 0.18, P.d1 + 0.02));                                    // lisse haute
      // tables bistrot et chaises vert pomme
      const chair = (x, z, rot) => {
        const parts = [boxL(-0.21, 0.21, 0.44, 0.48, -0.21, 0.21), boxL(-0.21, 0.21, 0.48, 0.86, -0.21, -0.17)];
        for (const [sx, sz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) parts.push(boxL(sx - 0.02, sx + 0.02, 0.12, 0.46, sz - 0.02, sz + 0.02));
        const g = mergeGeometries(parts); g.rotateY(rot); g.translate(x, 0, z); add('raChair', g);
      };
      const table = (x, z) => {
        add('raChair', new THREE.CylinderGeometry(0.33, 0.33, 0.03, 18).translate(x, 0.86, z).toNonIndexed());
        add('raChair', new THREE.CylinderGeometry(0.03, 0.03, 0.74, 8).translate(x, 0.49, z).toNonIndexed());
        add('raChair', new THREE.CylinderGeometry(0.22, 0.24, 0.03, 14).translate(x, 0.13, z).toNonIndexed());
      };
      const zc = (P.d0 + P.d1) / 2;
      [4.4, 6.9, 9.4, 11.8].forEach((x, i) => { table(x, zc); chair(x - 0.55, zc, Math.PI / 2); chair(x + 0.55, zc, -Math.PI / 2); if (i % 2) chair(x, zc - 0.6, 0); });
    }
    // ---- voitures garées ----
    RA_CARS.forEach(c => raCar(c, buckets, group));
  }

  // ======== immeuble clair à gauche (L'Éclat d'Verre) ========
  if (RA.left.b) {
    const e = RA.left, L = e.L, M = mk(e), add = (k, g) => { g.applyMatrix4(M); buckets[k].push(g); };
    const TOPW = 9.8, RDCH = 4.4, n = Math.max(1, Math.round(L / 3.0)), bw = L / n;
    const FL = [{ y: 5.0, h: 1.95, gc: true }, { y: 7.45, h: 1.7, gc: true }];
    for (let i = 0; i < n; i++) {
      const xc = (i + 0.5) * bw, ww = 1.0, x0 = xc - ww / 2, x1 = xc + ww / 2;
      FL.forEach((f, fi) => {
        const y0 = f.y, y1 = f.y + f.h;
        add(rnd() < 0.3 ? 'glassLit' : 'glass', planeL(x0, x1, y0, y1, 0.05));
        add('raStoneL', boxL(x0 - 0.14, x0, y0 - 0.02, y1, 0, 0.07)); add('raStoneL', boxL(x1, x1 + 0.14, y0 - 0.02, y1, 0, 0.07));
        add('raStoneL', boxL(x0 - 0.14, x1 + 0.14, y1, y1 + 0.18, 0, 0.09));
        add('raStoneL', boxL(x0 - 0.1, x1 + 0.1, y0 - 0.12, y0, 0, 0.16));
        if (fi === 0) { add('raStoneL', boxL(x0 - 0.25, x1 + 0.25, y0 - 0.14, y0, 0, 0.42)); add('iron', planeL(x0 - 0.22, x1 + 0.22, y0, y0 + 0.9, 0.39, (ww + 0.44) / 2)); }
        else add('iron', planeL(x0, x1, y0, y0 + 0.85, 0.14, ww / 2));
      });
    }
    add('raStoneL', boxL(0, L, RDCH - 0.05, RDCH + 0.2, 0, 0.16));
    add('raStoneL', boxL(-0.05, L, TOPW - 0.3, TOPW, 0, 0.38));
    add('raStoneL', boxL(0, L, TOPW - 0.5, TOPW - 0.3, 0, 0.12));
    add('raZinc', new THREE.CylinderGeometry(0.05, 0.05, TOPW, 8).translate(L - 0.25, TOPW / 2, 0.12).toNonIndexed());
    const wallMat = new THREE.MeshStandardMaterial({ map: stuccoTex(L, TOPW - RDCH, '#e0d8c8'), roughness: 0.93 });
    meshOn(planeL(0, L, RDCH, TOPW, 0.03), wallMat, M, false);
    const st = raRdcLeft(L), rdcMat = new THREE.MeshStandardMaterial({ map: st.map, emissiveMap: st.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.6 });
    shopHit(boxL(L - 7.5, L - 3.4, 0, 4.4, -0.1, 0.45), 'eclat', group, M);   // v43
    const rdc = meshOn(planeL(0, L, 0, RDCH, 0.04), rdcMat, M, false); rdc.onBeforeRender = lit(rdcMat, 1.0) || (() => {});
    add('raBlue', boxL(L - 6.6, L - 4.3, 3.4, 4.2, 0.04, 0.14));                                                 // caisson de l'enseigne
    // l'enseigne peinte au-dessus du caisson
    const [sc, sg] = cnv(240, 84); sg.fillStyle = '#2856a6'; sg.fillRect(0, 0, 240, 84); sg.strokeStyle = '#fff'; sg.lineWidth = 3; sg.strokeRect(5, 5, 230, 74);
    raLetters(sg, "L'ÉCLAT", 120, 30, 200, 30, '#fff', 'Georgia, serif'); raLetters(sg, "D'VERRE", 120, 60, 200, 26, '#fff', 'Georgia, serif');
    meshOn(planeL(L - 6.55, L - 4.35, 3.45, 4.15, 0.145), new THREE.MeshStandardMaterial({ map: tex(sc), roughness: 0.5 }), M, false);
  }
}
function raCar(c, buckets, group) {                          // voiture simple : caisse, vitres, roues, phares
  const e = RA[c.e], xm = (c.x0 + c.x1) / 2, dm = (c.d0 + c.d1) / 2;
  const [x, n] = raAt(e, xm, dm);
  raCarAt(x, n, Math.atan2(e.t[1], e.t[0]), c.x1 - c.x0, c.d1 - c.d0, c.col, c.kind, group);   // axe de la voiture le long de la rue
}
function raCarAtV38(x, n, ang, L, W, col, kind, group) {     // v38 (remplacée en v40 par raCarAt, plus réaliste)
  const c = { col, kind };
  const hb = c.kind === 'twingo' ? 0.62 : 0.55, roofH = c.kind === 'berline' ? 1.38 : c.kind === 'twingo' ? 1.5 : 1.45;
  const body = [], glass = [], tyres = [], chrome = [], lights = [];
  body.push(new THREE.BoxGeometry(L, hb, W).translate(0, 0.3 + hb / 2, 0));
  const cabL = c.kind === 'berline' ? L * 0.5 : L * 0.62, cabX = c.kind === 'twingo' ? -L * 0.02 : -L * 0.06;
  const cab = new THREE.BoxGeometry(cabL, roofH - 0.3 - hb, W * 0.86); cab.translate(cabX, 0.3 + hb + (roofH - 0.3 - hb) / 2, 0);
  { const p = cab.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0.3 + hb + 0.05) { p.setX(i, p.getX(i) * 0.78 + (p.getX(i) > cabX ? -0.05 : 0.08)); } } cab.computeVertexNormals(); }
  glass.push(cab);
  body.push(new THREE.BoxGeometry(cabL * 0.78, 0.05, W * 0.84).translate(cabX, roofH + 0.01, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) tyres.push(new THREE.CylinderGeometry(0.31, 0.31, 0.22, 16).rotateX(Math.PI / 2).translate(sx * L * 0.33, 0.31, sz * (W / 2 - 0.1)));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) chrome.push(new THREE.CylinderGeometry(0.17, 0.17, 0.235, 12).rotateX(Math.PI / 2).translate(sx * L * 0.33, 0.31, sz * (W / 2 - 0.1)));
  for (const sz of [-1, 1]) { lights.push(new THREE.BoxGeometry(0.04, 0.12, 0.28).translate(L / 2 + 0.01, 0.62, sz * (W / 2 - 0.25))); }
  const tail = [-1, 1].map(sz => new THREE.BoxGeometry(0.04, 0.14, 0.26).translate(-L / 2 - 0.01, 0.65, sz * (W / 2 - 0.22)));
  const place = (list, mat) => {
    const g = mergeGeometries(list.map(q => q.toNonIndexed())); g.rotateY(ang); g.translate(x, 0, -n);
    const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; group.add(m);
  };
  place(body, new THREE.MeshStandardMaterial({ color: c.col, roughness: 0.3, metalness: 0.55 }));
  place(glass, RA_MAT.carGlass); place(tyres, RA_MAT.tyre); place(chrome, RA_MAT.rim); place(lights, RA_MAT.headlight); place(tail, RA_MAT.taillight);
}
const RA_MAT = {
  carGlass: new THREE.MeshStandardMaterial({ color: 0x1d252b, roughness: 0.08, metalness: 0.6 }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x141414, roughness: 0.9 }),
  rim: new THREE.MeshStandardMaterial({ color: 0xb8bcc0, roughness: 0.3, metalness: 0.8 }),
  headlight: new THREE.MeshStandardMaterial({ color: 0xf2f2ee, emissive: 0x333333, roughness: 0.2 }),
  taillight: new THREE.MeshStandardMaterial({ color: 0xa3121a, roughness: 0.3 }),
};
const RA_BUCKET_MATS = () => ({
  raStone: new THREE.MeshStandardMaterial({ color: 0xcfc5b2, roughness: 0.88 }),
  raStoneL: new THREE.MeshStandardMaterial({ color: 0xeae4d7, roughness: 0.88 }),
  raBlack: new THREE.MeshStandardMaterial({ color: 0x141516, roughness: 0.6, side: THREE.DoubleSide }),
  raZinc: new THREE.MeshStandardMaterial({ color: 0x8b9196, roughness: 0.5, metalness: 0.4 }),
  raSlateBox: new THREE.MeshStandardMaterial({ color: 0x48535e, roughness: 0.55 }),
  raBrick: new THREE.MeshStandardMaterial({ color: 0xa4523c, roughness: 0.9 }),
  raPot: new THREE.MeshStandardMaterial({ color: 0xb05a3a, roughness: 0.85 }),
  raSage: new THREE.MeshStandardMaterial({ color: 0x4f6658, roughness: 0.6 }),
  raPink: new THREE.MeshStandardMaterial({ color: 0x8e2847, roughness: 0.5 }),
  raWhite: new THREE.MeshStandardMaterial({ color: 0xf6f6f3, roughness: 0.4 }),
  raBlue: new THREE.MeshStandardMaterial({ color: 0x2856a6, roughness: 0.5 }),
  raMetal: new THREE.MeshStandardMaterial({ color: 0x55595d, roughness: 0.45, metalness: 0.6 }),
  raCanvas: new THREE.MeshStandardMaterial({ color: 0xd9cfb6, roughness: 0.9, side: THREE.DoubleSide }),
  raWood: new THREE.MeshStandardMaterial({ color: 0xb98a5a, roughness: 0.85 }),
  raWoodDark: new THREE.MeshStandardMaterial({ color: 0x8f6840, roughness: 0.85 }),
  raChair: new THREE.MeshStandardMaterial({ color: 0x4f9a4a, roughness: 0.5, metalness: 0.3 }),
});

// =====================================================================
// v37 (9 déc. 2026) : PLACE SAINT-PIERRE, CÔTÉ NORD — le grand immeuble haussmannien face à la place,
// d'après les vues Street View de Lamis (rien n'est copié : tout est redessiné).
// Bâtiments OSM [317] et [378] : pierre de taille claire, piliers de granit gris entre les boutiques,
// balconnets au 1er, balcon filant au 2e, balcons sur consoles au 3e, corniche à denticules, lucarnes en pierre.
// Boutiques (de gauche à droite, vu de la place) : LCL, porte cochère crème, Banque Populaire Grand Ouest,
// Comptoir d'Achat Or & Argent (« Achat Or » / « Vente Or »), L'Onglerie, vitrine blanche ; panneaux
// « sauf transport de fond » et « sauf taxis 3 places », plaque « Place Saint-Pierre ».
// + le petit train touristique rouge et blanc garé devant la cathédrale.
// =====================================================================
const mkEdge = (p1, p2) => { const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), t = [(p2[0] - p1[0]) / L, (p2[1] - p1[1]) / L]; return { p1, p2, L, t, nrm: [t[1], -t[0]], mid: [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2] }; };
const edgeM = e => new THREE.Matrix4().makeBasis(V3(e.t[0], 0, -e.t[1]), V3(0, 1, 0), V3(e.nrm[0], 0, -e.nrm[1])).setPosition(e.p1[0], 0, -e.p1[1]);
const SP = {
  a: mkEdge([-75.92, -23.6], [-50.82, -17.55]),   // [317] : LCL, porte cochère, Banque Populaire
  b: mkEdge([-50.82, -17.55], [-37.93, -14.6]),   // [378] : Achat Or, Vente Or, L'Onglerie, vitrine blanche
  c: mkEdge([-37.93, -14.6], [-34.51, -8.62]),    // [378] : l'angle arrondi
};
// v40 : immeuble du Crédit Mutuel (OSM [391]) — façade sud sur la rue Portail (photo de Lamis) et façade est vers la place
SP.cm = mkEdge([-95.74, -52.73], [-76.26, -49.3]);    // Crédit Mutuel ×2, porte jaune, pressing ×2
SP.cme = mkEdge([-76.26, -49.3], [-79.74, -32.58]);   // côté place : vitrines blanches
// v41 : immeuble de Gigg's (OSM [399]) — façade est vers la place (photo de Lamis), angle sud-est, côté rue Portail
SP.pub1 = mkEdge([-75.72, -88.2], [-69.56, -80.11]);   // angle (vers la rue Saint-Pierre) : produits régionaux
SP.pub2 = mkEdge([-69.56, -80.11], [-73.14, -63.55]);  // façade de la photo : produits régionaux ×2, porte blanche, Gigg's ×2
SP.pub3 = mkEdge([-73.14, -63.55], [-92.95, -67.16]);  // côté rue Portail
// v42 : côté sud de la place (« parvis sud ») — d'est en ouest, vu de la place : photo, Richou, Mephisto, Audéon & Durand,
// café Le Saint Pierre, abc Terroirs, Edgy Cut ; puis la rue piétonne (tabac)
SP.ps0 = mkEdge([-17.46, -79.73], [-23.52, -76.26]);   // [246] angle
SP.ps1 = mkEdge([-23.52, -76.26], [-30.21, -78.01]);   // [246] photo
SP.ps2 = mkEdge([-30.21, -78.01], [-42.58, -81.1]);    // [108] Richou, Mephisto ×2, vitrine blanche
SP.ps3 = mkEdge([-42.58, -81.1], [-48.78, -82.57]);    // [224] joaillier, horloger
SP.ps4 = mkEdge([-48.78, -82.57], [-58.01, -84.92]);   // [145] café, épicerie fine, cave à vins
SP.ps5 = mkEdge([-58.01, -84.92], [-61.55, -85.72]);   // [337] Edgy Cut
SP.ps6 = mkEdge([-61.55, -85.72], [-68.15, -94.68]);   // [337] côté rue piétonne : tabac
const SP_EDGES = [SP.a, SP.b, SP.c, SP.cm, SP.cme, SP.pub1, SP.pub2, SP.pub3, SP.ps0, SP.ps1, SP.ps2, SP.ps3, SP.ps4, SP.ps5, SP.ps6];
const SP_NOMS = new Set(['LCL', 'Banque Populaire Grand Ouest', "Comptoir d'Achat Or & Argent", "L'Onglerie", 'Ecla Pressing', 'La Trinitaine', 'Le Saint-Pierre', 'Audéon & Durand', 'abc Terroirs', 'Edgy Cut', 'Le Verdun']);   // v40 : + pressing (façade Crédit Mutuel)
const SP_TOP = 14.7;
const SP_B = D ? [317, 378].map(i => D.batiments[i]).filter(b => b && b.o.some(p => Math.hypot(p[0] + 50.82, p[1] + 17.55) < 0.05)) : [];
SP_B.forEach(b => { b.z = SP_TOP; b.lv = 4; b.rs = 'mansard'; b.noDormers = true; b.col = 'beige'; });
const PS_B = D ? [246, 108, 224, 145, 337].map(i => D.batiments[i]).filter(b => b && b.k !== 'cathedral') : [];
PS_B.forEach(b => { b.z = SP_TOP; b.lv = 4; b.rs = 'mansard'; b.noDormers = true; b.col = 'beige'; });   // v42
if (BAT_PUB) { BAT_PUB.z = SP_TOP; BAT_PUB.lv = 4; BAT_PUB.rs = 'mansard'; BAT_PUB.noDormers = true; BAT_PUB.col = 'beige'; }   // v41
if (BAT_CM) { BAT_CM.z = SP_TOP; BAT_CM.lv = 4; BAT_CM.rs = 'mansard'; BAT_CM.noDormers = true; BAT_CM.col = 'beige'; }   // v40 : RDC + 3 étages + mansarde, comme sur la photo

// le petit train (repère u, v de la cathédrale) : locomotive au nord, wagons vers le sud
const TRAIN = { p0: [-15.2, 18.9], dir: [-0.998, -0.06] };   // v38 : sur la rue qui entoure la place centrale (côté nord) ; p0 = avant de la locomotive (u, v), dir = vers l'arrière
const TRAIN_PARTS = [{ k: 'loco', L: 3.4 }, { k: 'wagon', L: 3.7, banner: true }, { k: 'wagon', L: 3.7 }, { k: 'wagon', L: 3.4 }];
try {   // collisions du train (rectangle de 1,7 m de large)
  const F = frame(), len = TRAIN_PARTS.reduce((s, p) => s + p.L + 0.45, 0);
  const [u0, v0] = TRAIN.p0, [du, dv] = TRAIN.dir, pu = -dv * 0.85, pv = du * 0.85;
  const A = F.local(u0 + pu, v0 + pv), B = F.local(u0 - pu, v0 - pv), C = F.local(u0 - pu + du * len, v0 - pv + dv * len), Dd = F.local(u0 + pu + du * len, v0 + pv + dv * len);
  const seg = (a, b) => window.__rueObstacles.push([a[0], -a[1], b[0], -b[1], 0.05, 2.4]);
  seg(A, B); seg(B, C); seg(C, Dd); seg(Dd, A);
  // panneaux de stationnement
  [[SP.a, 21.0], [SP.b, 11.6]].forEach(([e, x]) => { const p = raAt(e, x, 0.75); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 3]); });
} catch (e) { console.warn('[rue] train', e); }

// --- textures ---
function graniteTex() {
  const [c, g] = cnv(128, 256); g.fillStyle = '#8e8e8a'; g.fillRect(0, 0, 128, 256);
  for (let i = 0; i < 2600; i++) { const v = rnd(); g.fillStyle = v < 0.45 ? 'rgba(40,40,40,.55)' : v < 0.8 ? 'rgba(210,208,200,.55)' : 'rgba(120,110,100,.5)'; g.fillRect(rnd() * 128, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let y = 0; y < 256; y += 64) { g.fillStyle = 'rgba(50,50,50,.35)'; g.fillRect(0, y, 128, 2); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function ingot(g, x, y, w, h) {                       // petit lingot d'or dessiné
  const gr = g.createLinearGradient(x, y, x, y + h); gr.addColorStop(0, '#fff1a8'); gr.addColorStop(0.5, '#d9a93a'); gr.addColorStop(1, '#8c6516');
  g.fillStyle = gr; g.beginPath(); g.moveTo(x + w * 0.15, y); g.lineTo(x + w * 0.85, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(90,60,10,.6)'; g.lineWidth = 1; g.stroke();
}
// enseignes (chaque fonction renvoie une texture pour un panneau de w × h mètres)
function signCanvas(w, h, k = 200) { const [c, g] = cnv(w * k, h * k); return [c, g, c.width, c.height]; }
function signOr(kind, w) {                            // « ACHAT OR » / « VENTE OR » + bandeau noir
  const [c, g, W, H] = signCanvas(w, 1.05);
  const top = H * 0.4;
  g.fillStyle = '#f4f2ec'; g.fillRect(0, 0, W, top);
  g.strokeStyle = '#c9c4b6'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, top - 4);
  ingot(g, W * 0.06, top * 0.35, W * 0.16, top * 0.38); ingot(g, W * 0.1, top * 0.52, W * 0.13, top * 0.3);
  ingot(g, W * 0.78, top * 0.35, W * 0.16, top * 0.38); ingot(g, W * 0.82, top * 0.52, W * 0.13, top * 0.3);
  raLetters(g, kind === 'achat' ? 'ACHAT OR' : 'VENTE OR', W / 2, top * 0.55, W * 0.5, top * 0.5, '#2d2a24', "Georgia, 'Times New Roman', serif", false);
  g.fillStyle = '#111'; g.fillRect(0, top, W, H - top);
  const by = top + (H - top) * 0.78; g.fillStyle = '#e19a1d'; g.fillRect(0, by, W, H - by);
  if (kind === 'achat') {
    raLetters(g, "L'OR, UNE AFFAIRE DE PROFESSIONNELS", W / 2, top + (by - top) * 0.5, W * 0.9, (by - top) * 0.42, '#f3e2b0', "Georgia, 'Times New Roman', serif", false);
  } else {
    raLetters(g, "COMPTOIR D'ACHAT", W / 2, top + (by - top) * 0.3, W * 0.85, (by - top) * 0.34, '#f4f0e6', "Georgia, 'Times New Roman', serif", false);
    raLetters(g, 'OR & ARGENT', W / 2, top + (by - top) * 0.68, W * 0.6, (by - top) * 0.32, '#e8c25a', "Georgia, 'Times New Roman', serif", false);
  }
  raLetters(g, 'www.comptoirdachatoretargent.fr', W / 2, by + (H - by) / 2, W * 0.8, (H - by) * 0.7, '#3a2205', 'Arial, sans-serif', true);
  return tex(c);
}
function signBP(w, text) {                             // Banque Populaire Grand Ouest : bandeau bleu, lettres blanches
  const [c, g, W, H] = signCanvas(w, 0.32);
  g.fillStyle = '#1f43a6'; g.fillRect(0, 0, W, H); g.fillStyle = '#183a92'; g.fillRect(0, H * 0.85, W, H * 0.15);
  if (text) { raLetters(g, 'BANQUE POPULAIRE', W / 2, H * 0.34, W * 0.8, H * 0.34, '#ffffff', 'Arial, Helvetica, sans-serif', true); raLetters(g, 'GRAND OUEST', W / 2, H * 0.7, W * 0.5, H * 0.28, '#ffffff', 'Arial, Helvetica, sans-serif', true); }
  return tex(c);
}
function signOnglerie(w) {                             // L'Onglerie : bandeau blanc, points bordeaux, petit carré « L'Onglerie »
  const [c, g, W, H] = signCanvas(w, 0.62);
  g.fillStyle = '#f6f5f3'; g.fillRect(0, 0, W, H); g.strokeStyle = '#dedbd5'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4);
  const dots = [[0.12, 0.09], [0.22, 0.1], [0.33, 0.11], [0.42, 0.115], [0.5, 0.11]];
  dots.forEach(([x, r], i) => { g.fillStyle = '#8c1c2c'; g.beginPath(); g.ellipse(W * x, H * (0.5 - i * 0.03), W * r * 0.28, H * r * 1.6, -0.3, 0, 7); g.fill(); });
  const sx = W * 0.72, sw = W * 0.24; g.fillStyle = '#fff'; g.fillRect(sx, H * 0.15, sw, H * 0.7); g.strokeStyle = '#c9c5bd'; g.strokeRect(sx, H * 0.15, sw, H * 0.7);
  for (let i = 0; i < 5; i++) { g.fillStyle = '#8c1c2c'; g.beginPath(); g.arc(sx + sw * (0.25 + i * 0.12), H * 0.38, H * (0.03 + i * 0.006), 0, 7); g.fill(); }
  raLetters(g, "L'Onglerie", sx + sw / 2, H * 0.62, sw * 0.85, H * 0.16, '#5a1a24', "Georgia, serif", false);
  return tex(c);
}
function signText(w, h, bg, col, lines, font = 'Arial, Helvetica, sans-serif') {
  const [c, g, W, H] = signCanvas(w, h); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  lines.forEach((t, i) => raLetters(g, t, W / 2, H * (i + 0.5) / lines.length, W * 0.9, H / lines.length * 0.75, col, font, true));
  return tex(c);
}
function noParkTex(cross) {                            // stationnement interdit (une barre) ou arrêt et stationnement interdits (croix)
  const [c, g] = cnv(128, 128); g.fillStyle = '#c8202a'; g.beginPath(); g.arc(64, 64, 62, 0, 7); g.fill(); g.fillStyle = '#1f4fa0'; g.beginPath(); g.arc(64, 64, 47, 0, 7); g.fill();
  g.strokeStyle = '#c8202a'; g.lineWidth = 13; g.beginPath(); g.moveTo(31, 31); g.lineTo(97, 97); if (cross) { g.moveTo(97, 31); g.lineTo(31, 97); } g.stroke();
  return tex(c);
}
function spRdcTex(L, bays) {                           // rez-de-chaussée peint (fonds de vitrine, portes, rideaux) ; bays = [{a, b, k}]
  const k = 64, H = 4.4, [c, g] = cnv(L * k, H * k), [e, ge] = cnv(L * k, H * k);
  const X = x => x * k, Y = y => (H - y) * k, R = (x0, y0, x1, y1, col, ctx = g) => { ctx.fillStyle = col; ctx.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1)); };
  ge.fillStyle = '#000'; ge.fillRect(0, 0, c.width, c.height);
  R(0, 0, L, H, '#d8d1c1'); speckle(g, c.width, c.height, 0.06, c.width * c.height / 70);
  const glass = (x0, y0, x1, y1, warm = false, tint = '#9fb0b8') => {
    const gr = g.createLinearGradient(0, Y(y1), 0, Y(y0)); gr.addColorStop(0, tint); gr.addColorStop(0.55, '#56636b'); gr.addColorStop(1, '#2a3034');
    g.fillStyle = gr; g.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
    g.fillStyle = 'rgba(255,255,255,.14)'; g.beginPath(); g.moveTo(X(x0 + (x1 - x0) * 0.12), Y(y0)); g.lineTo(X(x0 + (x1 - x0) * 0.45), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.62), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.29), Y(y0)); g.fill();
    const le = ge.createLinearGradient(0, Y(y1), 0, Y(y0)); le.addColorStop(0, warm ? '#ffd8a0' : '#f2f4f2'); le.addColorStop(1, warm ? '#e39a55' : '#cdd6d2'); ge.fillStyle = le; ge.fillRect(X(x0), Y(y1), X(x1 - x0), Y(y0) - Y(y1));
  };
  const shutter = (x0, y0, x1, y1) => {                // rideau métallique gris-vert derrière la vitre
    R(x0, y0, x1, y1, '#6f7a74'); for (let y = y0; y < y1; y += 0.09) R(x0, y, x1, y + 0.025, 'rgba(30,40,36,.45)');
    g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.moveTo(X(x0 + (x1 - x0) * 0.1), Y(y0)); g.lineTo(X(x0 + (x1 - x0) * 0.4), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.55), Y(y1)); g.lineTo(X(x0 + (x1 - x0) * 0.25), Y(y0)); g.fill();
  };
  bays.forEach(({ a, b, k: kind }) => {
    const m = (a + b) / 2;
    if (kind === 'lcl1') {                                // entrée : imposte à 3 carreaux, portes vitrées automatiques
      R(a, 0, b, 3.95, '#f4f4f1'); for (let i = 0; i < 3; i++) glass(a + 0.15 + i * (b - a - 0.3) / 3 + 0.04, 3.12, a + 0.15 + (i + 1) * (b - a - 0.3) / 3 - 0.04, 3.75, false, '#c9d3d8');
      R(a + 0.15, 0.05, b - 0.15, 3.0, '#2d3338'); glass(a + 0.3, 0.05, m - 0.03, 2.45, true, '#8d969c'); glass(m + 0.03, 0.05, b - 0.3, 2.45, true, '#8d969c');
      R(a + 0.3, 2.5, b - 0.3, 2.85, '#3a3f44'); for (let i = 0; i < 6; i++) R(a + 0.5 + i * 0.25, 2.62, a + 0.65 + i * 0.25, 2.72, 'rgba(220,220,215,.35)');
      g.fillStyle = '#c8202a'; g.beginPath(); g.moveTo(X(m + 0.25), Y(1.5)); g.lineTo(X(m + 0.65), Y(1.5)); g.lineTo(X(m + 0.45), Y(1.15)); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(X(m + 0.32), Y(1.46)); g.lineTo(X(m + 0.58), Y(1.46)); g.lineTo(X(m + 0.45), Y(1.23)); g.fill();
    }
    else if (kind === 'lcl2') {                           // vitrine au logo, grand arc bleu clair
      R(a, 0, b, 3.95, '#f4f4f1'); glass(a + 0.15, 0.5, b - 0.15, 3.75, false, '#b9c4ca');
      for (const xx of [a + 0.15 + (b - a - 0.3) / 3, a + 0.15 + 2 * (b - a - 0.3) / 3]) R(xx - 0.03, 3.05, xx + 0.03, 3.75, '#f4f4f1');
      R(a + 0.15, 3.0, b - 0.15, 3.1, '#f4f4f1');
      g.strokeStyle = 'rgba(190,225,240,.9)'; g.lineWidth = X(0.5); g.beginPath(); g.arc(X(b + 0.4), Y(0.3), X(b - a - 0.2), Math.PI * 1.05, Math.PI * 1.42); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = X(0.18); g.beginPath(); g.arc(X(b + 0.4), Y(0.3), X(b - a - 0.75), Math.PI * 1.05, Math.PI * 1.42); g.stroke();
      R(b - 0.75, 0.55, b - 0.35, 0.85, '#e9c46a'); R(b - 0.33, 0.55, b - 0.2, 0.85, '#3b7dd8');
    }
    else if (kind === 'lcl3') {                           // LCL Express : grille d'aération, petite vitre, panneau gris et distributeur
      R(a, 0, b, 3.95, '#f4f4f1');
      R(a + 0.2, 3.15, a + 1.1, 3.75, '#e3e4e2'); for (let y = 3.2; y < 3.72; y += 0.07) R(a + 0.25, y, a + 1.05, y + 0.03, '#b8bab8');
      R(b - 0.8, 3.15, b - 0.2, 3.75, '#2b3135');
      glass(a + 0.2, 0.5, a + 1.15, 3.0, false, '#7d8a92'); R(a + 1.2, 0.5, b - 0.2, 3.0, '#8f949b');
      R(a + 1.6, 0.95, a + 2.05, 1.3, '#2a2d30');
    }
    else if (kind === 'porte' || kind === 'porteW') {    // porte cochère sculptée, cintrée (jaune ; blanche pour Gigg's, v41)
      const W8 = kind === 'porteW';
      R(a, 0, b, 4.05, W8 ? '#cfc8ba' : '#bdb3a0');
      g.fillStyle = W8 ? '#f1eee6' : '#dccb8c'; g.beginPath(); g.moveTo(X(a + 0.25), Y(0)); g.lineTo(X(a + 0.25), Y(3.2)); g.quadraticCurveTo(X(m), Y(4.0), X(b - 0.25), Y(3.2)); g.lineTo(X(b - 0.25), Y(0)); g.fill();
      g.strokeStyle = W8 ? '#c9c3b6' : '#b3a37c'; g.lineWidth = 4; g.beginPath(); g.moveTo(X(m), Y(0)); g.lineTo(X(m), Y(3.6)); g.stroke();
      for (const yy of [0.3, 1.45, 2.4]) { g.strokeRect(X(a + 0.45), Y(yy + 0.85), X(m - a - 0.6), Y(yy) - Y(yy + 0.85)); g.strokeRect(X(m + 0.15), Y(yy + 0.85), X(b - m - 0.6), Y(yy) - Y(yy + 0.85)); }
      for (const s of [-1, 1]) {                           // oculus à grille et guirlande sculptée (v38)
        const ox = m + s * (b - a) * 0.2; g.fillStyle = '#2b2a26'; g.beginPath(); g.arc(X(ox), Y(2.05), X(0.14), 0, 7); g.fill();
        g.strokeStyle = '#b9a868'; g.lineWidth = 2; for (let k2 = 0; k2 < 6; k2++) { const an = k2 * Math.PI / 3; g.beginPath(); g.moveTo(X(ox), Y(2.05)); g.lineTo(X(ox) + Math.cos(an) * X(0.14), Y(2.05) + Math.sin(an) * X(0.14)); g.stroke(); }
        g.strokeStyle = '#a8975d'; g.lineWidth = 3; g.beginPath(); g.arc(X(ox), Y(3.05), X(0.32), 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
        g.fillStyle = '#8f7f48'; g.beginPath(); g.arc(X(m + s * 0.15), Y(1.35), 4, 0, 7); g.fill();
      }
    }
    else if (PS_KINDS.has(kind)) psRdc(g, ge, kind, a, b, m, X, Y, R, glass);   // v42 : parvis sud
    else if (kind === 'trin1' || kind === 'trin2') {     // v41 : produits régionaux (vitrines blanches)
      R(a, 0, b, 3.95, '#f4f4f1');
      glass(a + 0.15, 0.45, b - 0.15, 2.7, true, '#b5bfc4');
      if (kind === 'trin1') {                               // vitrine : présentoir jaune de biscuits, boîtes bleues
        R(a + 0.5, 0.45, b - 0.5, 1.2, '#e8c64a'); for (let i = 0; i < 9; i++) R(a + 0.55 + (i % 3) * 0.75, 1.25 + Math.floor(i / 3) * 0.35, a + 0.95 + (i % 3) * 0.75, 1.52 + Math.floor(i / 3) * 0.35, ['#2d5aa0', '#e8c64a', '#c0392b', '#f2efe6'][i % 4]);
        R(m - 0.4, 1.9, m + 0.4, 2.3, '#f6f2e6'); raLetters(g, '... mine', X(m), Y(2.1), X(0.7), X(0.18), '#2d5aa0', 'Georgia, serif', true);
      } else { R(m - 0.05, 0.1, m + 0.75, 2.7, '#e9ebe9'); R(m + 0.05, 0.3, m + 0.65, 2.55, '#56636b'); for (let i = 0; i < 6; i++) R(a + 0.3 + (i % 2) * 0.55, 0.7 + Math.floor(i / 2) * 0.55, a + 0.75 + (i % 2) * 0.55, 1.15 + Math.floor(i / 2) * 0.55, ['#f2f2f0', '#3b7dd8', '#e8c64a'][i % 3]); }
      R(a + 0.15, 0.1, b - 0.15, 0.45, '#ecebe7');
    }
    else if (kind === 'gigg1' || kind === 'gigg2') {     // v41 : Gigg's Irish pub — menuiserie blanche, imposte à petits bois
      R(a, 0, b, 3.95, '#f4f4f1');
      const tw = (b - a - 0.3) / 4; for (let i = 0; i < 4; i++) glass(a + 0.15 + i * tw + 0.03, 2.75, a + 0.15 + (i + 1) * tw - 0.03, 3.3, true, '#9aa4aa');
      if (kind === 'gigg1') { glass(a + 0.15, 0.45, m - 0.5, 2.65, true, '#8d969c'); R(m - 0.45, 0.05, m + 0.45, 2.65, '#f6f6f4'); glass(m - 0.32, 1.1, m + 0.32, 2.5, true, '#8d969c'); glass(m + 0.5, 0.45, b - 0.15, 2.65, true, '#8d969c'); R(m - 0.42, 0.05, m + 0.42, 0.95, '#ecebe7'); }
      else { glass(a + 0.15, 0.45, b - 0.15, 2.65, true, '#8d969c'); for (let i = 1; i < 4; i++) R(a + 0.15 + i * (b - a - 0.3) / 4 - 0.03, 0.45, a + 0.15 + i * (b - a - 0.3) / 4 + 0.03, 2.65, '#f4f4f1'); R(a + 0.15, 1.6, b - 0.15, 1.66, '#f4f4f1'); }
      R(a + 0.15, 0.05, b - 0.15, 0.45, '#ecebe7');
    }
    else if (kind === 'bp' || kind === 'bpatm' || kind === 'bpporte') {
      R(a, 0, b, 3.75, '#f5f5f2');
      if (kind === 'bp') {
        glass(a + 0.18, 0.55, b - 0.18, 3.3, false, '#c4d0d6');
        for (let i = 1; i < 3; i++) R(a + 0.18 + i * (b - a - 0.36) / 3 - 0.03, 0.55, a + 0.18 + i * (b - a - 0.36) / 3 + 0.03, 3.3, '#f5f5f2');
        R(a + 0.18, 2.55, b - 0.18, 2.62, '#f5f5f2');
        R(a + 0.2, 0.6, b - 0.2, 1.75, 'rgba(70,110,190,.55)');               // vitrophanie bleue « +X »
        for (let xx = a + 0.3; xx < b - 0.3; xx += 0.12) for (let yy = 0.7; yy < 1.7; yy += 0.12) R(xx, yy, xx + 0.04, yy + 0.04, 'rgba(255,255,255,.55)');
        g.fillStyle = 'rgba(255,255,255,.9)'; g.font = `bold ${X(0.55)}px Arial`; g.fillText('+X', X(a + 0.35), Y(0.75));
      }
      else if (kind === 'bpatm') { glass(a + 0.18, 0.05, b - 0.18, 3.0, false, '#c4d0d6'); R(a + 0.3, 0.6, a + 0.85, 2.1, '#1f43a6'); R(a + 0.38, 1.4, a + 0.77, 1.75, '#9fd0ef'); R(b - 1.1, 0.05, b - 0.3, 2.5, '#3b4248'); }
      else { R(a + 0.2, 0.05, b - 0.2, 3.0, '#ecebe7'); R(m - 0.5, 0.05, m + 0.5, 2.4, '#d6d6d2'); g.fillStyle = '#555'; g.beginPath(); g.arc(X(m + 0.35), Y(1.2), 4, 0, 7); g.fill(); for (let i = 0; i < 3; i++) R(a + 0.3 + i * (b - a - 0.6) / 3 + 0.03, 2.55, a + 0.3 + (i + 1) * (b - a - 0.6) / 3 - 0.03, 2.95, '#c7d2d6'); }
    }
    else if (kind === 'or1' || kind === 'or2') {
      R(a, 0, b, 3.75, '#f4f3ef');
      const n = 3, w = (b - a - 0.4) / n;
      for (let i = 0; i < n; i++) { const x0 = a + 0.2 + i * w + 0.05, x1 = a + 0.2 + (i + 1) * w - 0.05; if (kind === 'or2' && i === 1) { glass(x0, 0.05, x1, 2.6, true, '#b7c0c0'); R(m - 0.02, 0.05, m + 0.02, 2.6, '#f4f3ef'); } else shutter(x0, 0.35, x1, 2.6); }
      if (kind === 'or2') { R(b - 0.75, 0.3, b - 0.35, 1.0, '#e9c46a'); R(b - 0.72, 0.35, b - 0.38, 0.95, '#c0392b'); R(a + 0.4, 1.2, a + 0.7, 1.6, '#f6f6f2'); }
    }
    else if (kind === 'ongl') {
      R(a, 0, b, 3.75, '#4b5258'); R(a + 0.1, 2.75, b - 0.1, 3.05, '#e9e7e2');
      glass(a + 0.15, 0.05, b - 0.15, 2.7, true, '#8d969c');
      R(a + 0.6, 0.6, a + 1.25, 2.2, '#3a3f44'); R(a + 0.68, 1.0, a + 1.17, 2.1, '#e8b9c3');   // présentoir
      R(a + 0.55, 0.15, a + 1.35, 0.55, '#f2ece6'); raLetters(g, 'love', X(a + 0.95), Y(0.35), X(0.7), 20, '#c0283a', "Georgia, serif", true);
      R(b - 1.0, 0.05, b - 0.25, 2.6, '#3e454b');
    }
    else if (kind === 'blanc') {
      R(a, 0, b, 3.75, '#f3f3f0'); R(a + 0.15, 2.65, b - 0.15, 3.0, '#e2e6e8');
      glass(a + 0.15, 0.05, b - 0.15, 2.6, false, '#c9d3d8');
      R(m + 0.2, 0.9, m + 0.75, 2.3, '#f6f6f4'); R(m + 0.25, 1.6, m + 0.7, 2.25, '#1f3f8a'); raLetters(g, 'VOUS ACCUEILLIR', X(m + 0.47), Y(1.2), X(0.5), 10, '#1f3f8a', 'Arial', true);   // affiche
    }
    else if (kind === 'angle') { R(a, 0, b, 3.75, '#efeeea'); glass(a + 0.2, 0.5, b - 0.2, 2.9, false, '#c9d3d8'); }
    else if (kind === 'cm1' || kind === 'cm2' || kind === 'press1' || kind === 'press2') {   // v40 : Crédit Mutuel et pressing écla
      R(a, 0, b, 3.95, '#f4f4f1');
      const tw = (b - a - 0.3) / 3;
      for (let i = 0; i < 3; i++) glass(a + 0.15 + i * tw + 0.04, 2.95, a + 0.15 + (i + 1) * tw - 0.04, 3.45, false, '#c9d3d8');   // imposte
      if (kind === 'cm1') { glass(a + 0.15, 0.45, b - 0.15, 2.85, true, '#a9b3b9'); R(m - 0.02, 0.45, m + 0.02, 2.85, '#f4f4f1'); R(a + 0.15 + tw + 0.04, 2.95, a + 0.15 + 2 * tw - 0.04, 3.45, '#dfe3e5'); trefoil(g, X(m), Y(3.2), X(0.2)); trefoil(g, X(m - 0.5), Y(2.3), X(0.12)); }
      if (kind === 'cm2') {
        R(a + 0.15, 2.95, b - 0.15, 3.45, '#f6f6f4'); raLetters(g, 'www.creditmutuel.fr', X(m), Y(3.2), X(b - a - 0.6), X(0.16), '#c0283a', 'Arial', false);
        const pg = g.createLinearGradient(0, Y(2.85), 0, Y(0.45)); pg.addColorStop(0, '#d9d9d9'); pg.addColorStop(1, '#6f6f6f'); g.fillStyle = pg; g.fillRect(X(a + 1.0), Y(2.85), X(b - a - 1.15), Y(0.45) - Y(2.85));   // photo noir et blanc de Nantes
        g.fillStyle = '#4a4a4a'; g.fillRect(X(a + 1.2), Y(2.4), X(0.5), Y(0.9) - Y(2.4)); g.beginPath(); g.moveTo(X(a + 1.2), Y(2.4)); g.lineTo(X(a + 1.45), Y(2.75)); g.lineTo(X(a + 1.7), Y(2.4)); g.fill();   // tour du château
        for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(60,60,60,${0.4 + rnd() * 0.4})`; g.fillRect(X(a + 1.9 + i * 0.32), Y(1.4 + rnd() * 0.8), X(0.25), Y(0.9) - Y(1.4 + rnd() * 0.8)); }
        R(a + 0.2, 0.45, a + 0.95, 2.85, '#e8e8e6'); R(a + 0.3, 1.05, a + 0.85, 1.75, '#3c4146'); R(a + 0.42, 1.45, a + 0.73, 1.68, '#8fc2e0');   // distributeur
        for (let x = a + 0.2; x < b - 0.2; x += 0.18) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(X(x + 0.09), Y(0.3), X(0.07), 0, 7); g.stroke(); }   // frise du soubassement
      }
      if (kind === 'press1' || kind === 'press2') {
        const lx = a + 0.15 + tw + 0.04, lw = tw - 0.08; R(lx, 2.95, lx + lw, 3.45, '#1f3a44'); g.fillStyle = '#6cc04a'; g.beginPath(); g.ellipse(X(lx + lw / 2), Y(3.28), X(0.1), X(0.08), 0, 0, 7); g.fill(); raLetters(g, 'écla', X(lx + lw / 2), Y(3.08), X(lw * 0.7), X(0.12), '#ffffff', 'Arial', true);
        glass(a + 0.15, 0.1, m - 0.05, 2.85, true, '#9aa4aa'); glass(m + 0.05, 0.1, b - 0.15, 2.85, true, '#9aa4aa'); R(m - 0.05, 0.1, m + 0.05, 2.85, '#f4f4f1');
        if (kind === 'press1') { R(a + 0.3, 0.6, a + 0.95, 2.4, '#1f2a30'); ['Tapis', 'Rideaux', 'Voilages', 'Cuir & daim', 'Couettes', 'Couvertures', 'Blanchisserie'].forEach((t, i) => raLetters(g, t, X(a + 0.62), Y(2.25 - i * 0.24), X(0.6), X(0.08), '#f2f2f2', 'Arial', true)); R(m + 0.4, 1.4, m + 0.7, 1.8, '#3f9a4a'); }
        else { R(m + 0.6, 0.6, m + 1.0, 1.0, '#f2f2f0'); R(a + 0.4, 1.4, a + 0.7, 1.75, '#f2f2f0'); }
      }
    }
  });
  return { map: tex(c), emissive: tex(e) };
}

function spBuild(F, buckets, group, mats) {
  if (!SP_B.length) { console.warn('[rue] place Saint-Pierre nord : immeubles introuvables'); return; }
  const gran = new THREE.MeshStandardMaterial({ map: pierTex(), roughness: 0.85 });   // v38 : piliers en pierre à refends (comme sur la photo), plus en granit
  const lit = (mat, f) => () => { if (mats && mats.rdc) mat.emissiveIntensity = mats.rdc.emissiveIntensity * f; };
  const RDCH = 4.4;
  // contenu du rez-de-chaussée, travée par travée (x le long de chaque façade)
  const PLAN = {
    a: ['lcl1', 'lcl2', 'lcl3', 'porte', 'bp', 'bp', 'bpatm', 'bpporte'],   // v38 : LCL sur trois vitrines blanches (entrée, vitrine au logo, LCL Express)
    b: ['or1', 'or2', 'ongl', 'blanc'],
    c: ['angle', 'angle'],
  };
  PLAN.cm = ['cm1', 'cm2', 'porte', 'press1', 'press2'];      // v40 : rue Portail, d'après la photo
  PLAN.cme = ['angle', 'blanc', 'angle', 'blanc', 'angle'];
  PLAN.pub1 = ['trin2', 'trin1', 'blanc'];                   // v41
  PLAN.pub2 = ['trin1', 'trin2', 'porteW', 'gigg1', 'gigg2'];
  PLAN.pub3 = ['gigg2', 'gigg1', 'angle', 'blanc', 'angle', 'angle'];
  Object.assign(PLAN, {                                      // v42 : parvis sud
    ps0: ['photo0'], ps1: ['photo1', 'photo2'], ps2: ['richou', 'meph1', 'meph2', 'blancp'], ps3: ['joaillier', 'horloger'],
    ps4: ['cafe', 'epicerie', 'cave'], ps5: ['edgy'], ps6: ['blancp', 'tabac', 'photo0'],
  });
  for (const key of ['a', 'b', 'c', 'cm', 'cme', 'pub1', 'pub2', 'pub3', 'ps0', 'ps1', 'ps2', 'ps3', 'ps4', 'ps5', 'ps6']) {
    const e = SP[key], L = e.L, M = edgeM(e), add = (k, g) => { g.applyMatrix4(M); buckets[k].push(g); };
    const meshOn = (geo, mat, shadow = false) => { geo.applyMatrix4(M); const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = true; group.add(m); return m; };
    const n = PLAN[key].length, bw = L / n, bays = PLAN[key].map((k, i) => ({ a: i * bw + 0.3, b: (i + 1) * bw - 0.3, k }));
    bays.forEach(B => shopHit(boxL(B.a - 0.25, B.b + 0.25, 0, 4.4, -0.1, 0.45), B.k, group, M));   // v43 : clic → fiche du commerce
    // --- étages ---
    const wins = [];
    for (let i = 0; i < n; i++) {
      const xc = (i + 0.5) * bw, ww = Math.min(1.25, bw * 0.42), x0 = xc - ww / 2, x1 = xc + ww / 2;
      [{ y: 5.3, h: 2.35, f: 1 }, { y: 8.75, h: 2.35, f: 2 }, { y: 11.75, h: 2.0, f: 3 }].forEach(fl => {
        const y0 = fl.y, y1 = fl.y + fl.h; wins.push({ x0, x1, y0, y1 });
        add(rnd() < 0.3 ? 'glassLit' : 'glass', planeL(x0, x1, y0, y1, 0.05));
        add('spStone', boxL(x0 - 0.2, x0, y0 - 0.02, y1, 0, 0.1)); add('spStone', boxL(x1, x1 + 0.2, y0 - 0.02, y1, 0, 0.1));    // chambranles moulurés
        add('spStone', boxL(x0 - 0.24, x1 + 0.24, y1, y1 + 0.2, 0, 0.14));
        if (fl.f === 1) {                                 // 1er : agrafe sculptée, consoles, balconnet en fonte
          add('spStone', boxL(xc - 0.2, xc + 0.2, y1 - 0.1, y1 + 0.55, 0, 0.22));
          add('spStone', consoleGeo(x0 - 0.16, y1 + 0.42, 0.28, 0.4)); add('spStone', consoleGeo(x1 + 0.16, y1 + 0.42, 0.28, 0.4));
          add('spStone', boxL(x0 - 0.38, x1 + 0.38, y1 + 0.42, y1 + 0.56, 0, 0.32));
          add('spStone', boxL(x0 - 0.12, x1 + 0.12, y0 - 0.14, y0, 0, 0.2));
          add('iron', planeL(x0 - 0.05, x1 + 0.05, y0, y0 + 0.85, 0.16, (ww + 0.1) / 2));
          if (rnd() < 0.5) for (let p = 0; p < 3; p++) { const px = x0 + 0.12 + p * (ww - 0.24) / 2; add('spPot', boxL(px - 0.1, px + 0.1, y0, y0 + 0.18, 0.02, 0.14)); add('spLeaf', boxL(px - 0.13, px + 0.13, y0 + 0.18, y0 + 0.42, 0.0, 0.16)); }   // pots de fleurs
        } else if (fl.f === 2) {                          // 2e : fronton plat
          add('spStone', boxL(x0 - 0.3, x1 + 0.3, y1 + 0.2, y1 + 0.34, 0, 0.26));
        } else {                                          // 3e : balcon individuel sur deux consoles
          const a = x0 - 0.3, c2 = x1 + 0.3, d = 0.5;
          add('spStone', boxL(a, c2, y0 - 0.16, y0, 0, d)); add('spStone', consoleGeo(a + 0.14, y0 - 0.16, d - 0.04, 0.42)); add('spStone', consoleGeo(c2 - 0.14, y0 - 0.16, d - 0.04, 0.42));
          add('iron', planeL(a + 0.03, c2 - 0.03, y0, y0 + 0.92, d - 0.04, (c2 - a) / 2));
          add('iron', sidePlane(a + 0.03, y0, y0 + 0.92, d - 0.04, d / 2)); add('iron', sidePlane(c2 - 0.03, y0, y0 + 0.92, d - 0.04, d / 2));
        }
      });
    }
    // bandeau sculpté et grand balcon filant du 2e sur consoles
    add('spStone', boxL(0, L, RDCH, RDCH + 0.55, 0, 0.24));                                    // entablement des boutiques
    add('spStone', boxL(0, L, 7.95, 8.55, 0, 0.12));                                          // frise
    for (let x = 0.4; x < L - 0.2; x += bw / 2) add('spStone', boxL(x - 0.1, x + 0.1, 8.0, 8.5, 0, 0.2));   // modillons de la frise
    { const a = 0.05, c2 = L - 0.05, d = 0.75, y = 8.55;
      add('spStone', boxL(a, c2, y, y + 0.18, 0, d));
      for (let x = 0.25; x < L; x += bw / 2) add('spStone', consoleGeo(Math.min(c2 - 0.1, x), y, d - 0.05, 0.55));
      add('iron', planeL(a + 0.03, c2 - 0.03, y + 0.18, y + 1.1, d - 0.04, (c2 - a) / 2));
      add('iron', sidePlane(a + 0.03, y + 0.18, y + 1.1, d - 0.04, d / 2)); add('iron', sidePlane(c2 - 0.03, y + 0.18, y + 1.1, d - 0.04, d / 2));
    }
    add('spStone', boxL(0, L, 11.35, 11.5, 0, 0.08));
    // corniche à denticules et consoles
    add('spStone', boxL(0, L, SP_TOP - 0.75, SP_TOP - 0.5, 0, 0.2));
    for (let x = 0.12; x < L - 0.1; x += 0.3) add('spStone', boxL(x, x + 0.13, SP_TOP - 0.5, SP_TOP - 0.36, 0, 0.3));
    for (let x = 0.3; x < L; x += bw / 2) add('spStone', boxL(x - 0.09, x + 0.09, SP_TOP - 0.75, SP_TOP - 0.35, 0, 0.42));
    add('spStone', boxL(-0.05, L + 0.05, SP_TOP - 0.36, SP_TOP, 0, 0.55));
    // mur en pierre de taille claire
    const wallMat = new THREE.MeshStandardMaterial({ map: spStoneWall(L, RDCH, SP_TOP, wins, key.startsWith('pub') ? 1 : 0), roughness: 0.9 });   // v38 : pierre de taille avec joints et grain visibles
    meshOn(planeL(0, L, RDCH, SP_TOP, 0.03), wallMat);
    // toit mansardé : brisis d'ardoise + lucarnes en pierre (une par travée)
    {
      const sm = new THREE.MeshStandardMaterial({ map: slateTex(), roughness: 0.55, metalness: 0.08 });
      const yb = SP_TOP, yt = SP_TOP + 3.0, back = -1.0, ov = 0.5, g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute([-0.05, yb, ov, L + 0.05, yb, ov, L + 0.05, yt, back, -0.05, yb, ov, L + 0.05, yt, back, -0.05, yt, back], 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, L / 2, 0, L / 2, 1.6, 0, 0, L / 2, 1.6, 0, 1.6], 2)); g.computeVertexNormals();
      meshOn(g, sm, true);
      add('raZinc', boxL(-0.05, L + 0.05, yt - 0.05, yt + 0.06, back - 1.4, back + 0.1));
      const arc = new THREE.Shape(); arc.moveTo(-0.9, 0); arc.lineTo(0.9, 0); arc.quadraticCurveTo(0.9, 0.6, 0, 0.7); arc.quadraticCurveTo(-0.9, 0.6, -0.9, 0);
      for (let i = 0; i < n; i++) {
        const xc = (i + 0.5) * bw, zf = 0.38, y0 = yb + 0.05, y1 = yb + 2.2;
        add('spStone', boxL(xc - 0.8, xc + 0.8, y0, y1, zf - 1.6, zf));
        add('spStone', boxL(xc - 0.92, xc + 0.92, y1, y1 + 0.14, zf - 1.6, zf + 0.08));
        add('spStone', new THREE.ExtrudeGeometry(arc, { depth: 0.3, bevelEnabled: false, curveSegments: 8 }).translate(xc, y1 + 0.14, zf - 0.25));
        add('spStone', boxL(xc - 0.98, xc - 0.76, y0, y0 + 1.0, zf - 0.2, zf + 0.06)); add('spStone', boxL(xc + 0.76, xc + 0.98, y0, y0 + 1.0, zf - 0.2, zf + 0.06));
        add(rnd() < 0.25 ? 'glassLit' : 'glass', planeL(xc - 0.45, xc + 0.45, y0 + 0.25, y1 - 0.15, zf + 0.01));
        add('raSlateBox', new THREE.BoxGeometry(1.95, 0.08, 1.6).translate(xc, y1 + 0.86, zf - 0.85).toNonIndexed());
      }
    }
    // --- rez-de-chaussée : fond peint + piliers de granit + enseignes en relief ---
    const st = spRdcTex(L, bays), rdcMat = new THREE.MeshStandardMaterial({ map: st.map, emissiveMap: st.emissive, emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.5 });
    const rdc = meshOn(planeL(0, L, 0, RDCH, 0.04), rdcMat); rdc.onBeforeRender = lit(rdcMat, 1.2);
    for (let i = 0; i <= n; i++) { const x = i * bw, a = Math.max(0, x - 0.3), c2 = Math.min(L, x + 0.3); const pg = boxL(a, c2, 0, RDCH, 0, 0.16); const uv = pg.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) * 0.6, uv.getY(j) * 2.2); meshOn(pg, gran, true); }
    const sign = (x0, x1, y0, y1, texture, z = 0.17) => meshOn(planeL(x0, x1, y0, y1, z), new THREE.MeshStandardMaterial({ map: texture, roughness: 0.45 }));
    bays.forEach(({ a, b, k: kind }, i) => {
      if (kind.startsWith('lcl')) { add('raWhite', boxL(a, a + 0.12, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(b - 0.12, b, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(a, b, 3.8, 3.95, 0.04, 0.12)); add('raWhite', boxL(a, b, 3.0, 3.1, 0.04, 0.1)); add('raWhite', boxL(a, b, 0, 0.45, 0.04, 0.09)); }
      if (kind === 'lcl2') sign(a + 0.25, a + 1.05, 3.15, 3.7, lclLogo(), 0.13);
      if (kind === 'lcl3') sign(a + 1.25, b - 0.2, 1.3, 2.55, signText(b - a - 1.45, 1.25, '#8f949b', '#f2f3f4', ['', 'LCL', 'EXPRESS', '']), 0.07);
      if (kind === 'porte' || kind === 'porteW') { add('spStone', boxL(a - 0.15, b + 0.15, 4.0, 4.35, 0.02, 0.2)); add('spStone', boxL((a + b) / 2 - 0.25, (a + b) / 2 + 0.25, 3.95, 4.45, 0.02, 0.28)); }   // linteau et cartouche
      if (kind === 'bp' || kind === 'bpatm' || kind === 'bpporte') { add('raWhite', boxL(a, b, 3.6, 3.9, 0.04, 0.12)); sign(a + 0.05, b - 0.05, 3.6, 3.92, signBP(b - a - 0.1, kind !== 'bpporte'), 0.125); }
      if (kind === 'or1' || kind === 'or2') { add('raWhite', boxL(a, b, 2.75, 3.85, 0.04, 0.14)); sign(a + 0.04, b - 0.04, 2.78, 3.83, signOr(kind === 'or1' ? 'achat' : 'vente', b - a - 0.08), 0.145); }
      if (kind === 'ongl') { add('raWhite', boxL(a, b, 3.1, 3.75, 0.04, 0.14)); sign(a + 0.04, b - 0.04, 3.12, 3.73, signOnglerie(b - a - 0.08), 0.145); }
      if (PS_KINDS.has(kind)) psRelief(kind, a, b, add, sign, M, group, key);   // v42
      if (kind === 'trin1' || kind === 'trin2') {          // v41 : bandeau « Produits Régionaux » + store banne rouge
        add('raWhite', boxL(a, a + 0.12, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(b - 0.12, b, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(a, b, 0, 0.1, 0.04, 0.09));
        add('raWhite', boxL(a, b, 3.45, 3.98, 0.04, 0.13)); sign(a + 0.05, b - 0.05, 3.48, 3.95, signText(b - a - 0.1, 0.47, '#f7f7f5', '#1b1b1b', ['Produits Régionaux'], "Georgia, 'Times New Roman', serif"), 0.135);
        const y0 = 3.38, y1 = 2.85, d = 1.05, aw = new THREE.BufferGeometry();
        aw.setAttribute('position', new THREE.Float32BufferAttribute([a + 0.05, y0, 0.14, b - 0.05, y0, 0.14, b - 0.05, y1, d, a + 0.05, y0, 0.14, b - 0.05, y1, d, a + 0.05, y1, d], 3));
        aw.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); aw.computeVertexNormals(); add('pubRed', aw);
        const val = new THREE.Mesh(planeL(a + 0.05, b - 0.05, y1 - 0.3, y1, d), new THREE.MeshStandardMaterial({ map: signText(b - a - 0.1, 0.3, '#c8202a', '#ffffff', [kind === 'trin1' ? 'Spécialités de Bretagne' : 'Maison familiale fondée en 1955'], "Georgia, 'Times New Roman', serif"), roughness: 0.7, side: THREE.DoubleSide }));
        val.geometry.applyMatrix4(M); group.add(val);
        for (const xx of [a + 0.05, b - 0.05]) { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([xx, y0, 0.14, xx, y1, d, xx, y1 - 0.3, d], 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1], 2)); sg.computeVertexNormals(); add('pubRed', sg); }   // joues du store
      }
      if (kind === 'gigg1' || kind === 'gigg2') {          // v41 : grand bandeau vert, lettres crème
        add('raWhite', boxL(a, a + 0.12, 0, 3.35, 0.04, 0.12)); add('raWhite', boxL(b - 0.12, b, 0, 3.35, 0.04, 0.12)); add('raWhite', boxL(a, b, 2.65, 2.75, 0.04, 0.1)); add('raWhite', boxL(a, b, 0, 0.1, 0.04, 0.09));
        add('pubGreen', boxL(a - 0.05, b + 0.05, 3.35, 4.05, 0.04, 0.16));
        sign(a + 0.05, b - 0.05, 3.4, 4.0, signGiggs(b - a - 0.1, kind === 'gigg1' ? "GIGG'S" : 'Irish pub'), 0.165);
      }
      if (kind === 'cm1' || kind === 'cm2' || kind === 'press1' || kind === 'press2') {   // v40 : cadres blancs, bandeaux
        add('raWhite', boxL(a, a + 0.12, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(b - 0.12, b, 0, 3.95, 0.04, 0.12)); add('raWhite', boxL(a, b, 2.85, 2.95, 0.04, 0.1)); add('raWhite', boxL(a, b, 0, 0.1, 0.04, 0.09));
        add('raWhite', boxL(a, b, 3.5, 3.98, 0.04, 0.13));
        const bt = kind.startsWith('cm') ? signCM(b - a - 0.1) : signText(b - a - 0.1, 0.42, '#2a3138', '#ffffff', [kind === 'press2' ? 'PRESSING' : '']);
        sign(a + 0.05, b - 0.05, 3.53, 3.95, bt, 0.135);
      }
      if (kind === 'blanc' || kind === 'angle' || kind === 'bp' || kind === 'bpatm' || kind === 'bpporte' || kind === 'or1' || kind === 'or2') {   // menuiseries blanches en relief
        add('raWhite', boxL(a, a + 0.1, 0, 3.75, 0.04, 0.1)); add('raWhite', boxL(b - 0.1, b, 0, 3.75, 0.04, 0.1));
      }
    });
    // plaque de rue bleue à l'angle
    if (key === 'b') sign(L - 1.05, L - 0.35, 4.6, 5.05, signText(0.7, 0.45, '#1f4f9a', '#ffffff', ['PLACE', 'SAINT-PIERRE']), 0.26);
    if (key === 'pub2') {                                   // v41 : plaques de rue, cheminée de pierre au centre du toit, souches de brique
      sign(L - 0.55, L - 0.05, 3.0, 3.3, signText(0.5, 0.3, '#1f4f9a', '#ffffff', ['PLACE', 'SAINT-PIERRE']), 0.18);
      const cm = L / 2; add('spStone', boxL(cm - 0.7, cm + 0.7, SP_TOP + 1.5, SP_TOP + 6.2, -3.8, -2.6)); add('spStone', boxL(cm - 0.8, cm + 0.8, SP_TOP + 6.2, SP_TOP + 6.4, -3.9, -2.5));
      for (const [x, w] of [[1.2, 1.0], [L - 1.4, 0.9]]) { add('raBrick', boxL(x - w / 2, x + w / 2, SP_TOP + 2.0, SP_TOP + 4.4, -2.8, -2.2)); }
    }
    if (key === 'cm') {                                     // v40 : détails de la façade du Crédit Mutuel
      sign(0.05, 0.6, 2.9, 3.25, signText(0.55, 0.35, '#1f4f9a', '#ffffff', ['PLACE', 'SAINT-PIERRE']), 0.18);   // plaque de rue
      const dx0 = 2 * bw, dx1 = 3 * bw, dm = (dx0 + dx1) / 2;
      sign(dm - 0.15, dm + 0.15, 4.5, 4.75, signText(0.3, 0.25, '#2b2b2b', '#f2f2f2', ['3']), 0.27);              // numéro
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.3, 24).translate(dx0 - 0.15, 3.3, 0.2), new THREE.MeshStandardMaterial({ map: noParkTex(false), roughness: 0.5 })); disc.geometry.applyMatrix4(M); group.add(disc);
      sign(dx0 - 0.4, dx0 + 0.1, 2.35, 2.85, signText(0.5, 0.5, '#f2f2f0', '#333', ['STATIONNEMENT', 'INTERDIT', 'SAUF', 'LIVRAISONS']), 0.19);
      sign(dx0 - 0.45, dx0 + 0.15, 1.15, 2.25, posterTex(), 0.19);                                              // affiche « Vos commerces vous accueillent »
      for (let i = 0; i < 4; i++) add('spBrass', boxL(dx1 + 0.05, dx1 + 0.35, 1.3 + i * 0.32, 1.52 + i * 0.32, 0.17, 0.2));   // plaques de laiton
      add('spBrass', boxL(dx1 + 0.02, dx1 + 0.4, 3.2, 3.55, 0.17, 0.22));
      add('spStone', boxL(dm - 0.35, dm + 0.35, 5.3 + 2.35 + 0.45, 5.3 + 2.35 + 1.05, 0, 0.3));                // mascaron au-dessus de la fenêtre centrale
      // cheminée en pierre au-dessus du toit
      add('spStone', boxL(dm - 0.9, dm + 0.9, SP_TOP + 1.5, SP_TOP + 5.4, -3.6, -2.4)); add('spStone', boxL(dm - 1.0, dm + 1.0, SP_TOP + 5.4, SP_TOP + 5.6, -3.7, -2.3));
      for (let j = 0; j < 4; j++) add('raPot', boxL(dm - 0.75 + j * 0.42, dm - 0.5 + j * 0.42, SP_TOP + 5.6, SP_TOP + 6.0, -3.2, -2.8));
    }
  }
  // panneaux de stationnement interdit avec panonceaux
  const pole = (e, x, cross, lines) => {
    const p = raAt(e, x, 0.75), yaw = Math.atan2(e.t[1], e.t[0]);
    const grp = new THREE.Group(); grp.position.set(p[0], 0, -p[1]); grp.rotation.y = yaw;
    const mtl = new THREE.MeshStandardMaterial({ color: 0x55595d, roughness: 0.45, metalness: 0.6 });
    grp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 8).translate(0, 1.45, 0), mtl));
    const disc = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshStandardMaterial({ map: noParkTex(cross), side: THREE.DoubleSide, roughness: 0.5 })); disc.position.set(0, 2.55, 0.05); grp.add(disc);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.36), new THREE.MeshStandardMaterial({ map: signText(0.42, 0.36, '#f6f6f4', '#1b1b1b', lines), side: THREE.DoubleSide, roughness: 0.6 })); pl.position.set(0, 2.0, 0.05); grp.add(pl);
    grp.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(grp);
  };
  pole(SP.a, 21.0, false, ['SAUF', 'TRANSPORT', 'DE FOND']);
  pole(SP.b, 11.6, true, ['SAUF', 'TAXIS', '3 PLACES']);
  // le petit train
  try { buildTrain(F, group); } catch (err) { console.warn('[rue] train', err); }
  try { spStreet(buckets, group); } catch (err) { console.warn('[rue] trottoir place Saint-Pierre', err); }   // v38
  try { cmStreet(buckets, group); } catch (err) { console.warn('[rue] rue Portail', err); }   // v40
  try { pubStreet(buckets, group); } catch (err) { console.warn('[rue] terrasse de Gigg\'s', err); }   // v41
  try { psStreet(buckets, group, F); } catch (err) { console.warn('[rue] parvis sud', err); }   // v42
}

function buildTrain(F, group) {
  const red = new THREE.MeshStandardMaterial({ color: 0xd8262c, roughness: 0.4, metalness: 0.15 });
  const white = new THREE.MeshStandardMaterial({ color: 0xf4f4f1, roughness: 0.35, metalness: 0.1 });
  const black = new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.8 });
  const rim = new THREE.MeshStandardMaterial({ color: 0xb9bcc0, roughness: 0.3, metalness: 0.8 });
  const glassM = new THREE.MeshStandardMaterial({ color: 0x2b363d, roughness: 0.1, metalness: 0.5 });
  const seat = new THREE.MeshStandardMaterial({ color: 0x7a1d1f, roughness: 0.7 });
  const train = new THREE.Group();
  const wheel = (x, z, r = 0.3) => { const w = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 18).rotateX(Math.PI / 2), black); w.position.set(x, r, z); const h = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, 0.21, 14).rotateX(Math.PI / 2), rim); h.position.copy(w.position); train.add(w, h); };
  const box = (mat, x0, x1, y0, y1, z0, z1) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); train.add(m); return m; };
  const banner = signText(3.4, 0.3, '#ffffff', '#c8202a', ['VISITE COMMENTÉE DU CENTRE HISTORIQUE DE NANTES ( 35-40 minutes )']);
  const W = 1.55, hw = W / 2;
  let x = 0;                                             // x = le long du train, de l'avant de la locomotive vers l'arrière
  const people = ['#2d4a7a', '#7a2d3a', '#d8d2c4', '#3c5a3c', '#5a4a3a', '#a33', '#e0b070', '#333'];
  TRAIN_PARTS.forEach((p, pi) => {
    const x0 = x, x1 = x + p.L;
    if (p.k === 'loco') {
      box(red, x0 + 0.1, x1, 0.32, 0.9, -hw, hw);                     // bas de caisse rouge
      box(white, x0 + 0.3, x1 - 0.1, 0.9, 1.45, -hw + 0.02, hw - 0.02); // capot blanc
      const nose = new THREE.Mesh(new THREE.CylinderGeometry(hw - 0.02, hw - 0.02, 0.7, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), white); nose.position.set(x0 + 0.35, 0.95, 0); nose.scale.set(0.5, 1, 1); train.add(nose);
      const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.75, 14), white); chim.position.set(x0 + 0.6, 1.8, 0); train.add(chim);
      const chimT = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.13, 0.22, 14), red); chimT.position.set(x0 + 0.6, 2.25, 0); train.add(chimT);
      box(white, x1 - 1.5, x1 - 0.1, 1.45, 2.25, -hw + 0.02, hw - 0.02);   // cabine
      box(glassM, x1 - 1.45, x1 - 0.15, 1.6, 2.15, -hw, hw);
      box(white, x1 - 1.55, x1 - 0.05, 2.25, 2.35, -hw - 0.04, hw + 0.04);  // toit de cabine
      box(red, x1 - 1.55, x1 - 0.05, 2.35, 2.42, -hw - 0.04, hw + 0.04);
      box(white, x0 + 0.05, x0 + 0.15, 0.55, 0.85, -hw + 0.15, -hw + 0.4); box(white, x0 + 0.05, x0 + 0.15, 0.55, 0.85, hw - 0.4, hw - 0.15);   // phares
      wheel(x0 + 0.7, -hw + 0.05); wheel(x0 + 0.7, hw - 0.05); wheel(x1 - 0.7, -hw + 0.05); wheel(x1 - 0.7, hw - 0.05);
    } else {
      box(black, x0 - 0.45, x0, 0.4, 0.48, -0.05, 0.05);              // attelage
      box(red, x0, x1, 0.38, 1.25, -hw, hw);                          // caisse rouge ouverte
      box(seat, x0 + 0.1, x1 - 0.1, 1.25, 1.3, -hw + 0.08, hw - 0.08);
      for (const xx of [x0 + 0.05, (x0 + x1) / 2, x1 - 0.05]) for (const s of [-1, 1]) box(white, xx - 0.04, xx + 0.04, 1.25, 2.35, s * hw - 0.04, s * hw + 0.04);   // montants blancs
      box(white, x0 - 0.05, x1 + 0.05, 2.35, 2.45, -hw - 0.08, hw + 0.08);   // toit
      box(red, x0 - 0.05, x1 + 0.05, 2.2, 2.35, -hw - 0.08, -hw - 0.03); box(red, x0 - 0.05, x1 + 0.05, 2.2, 2.35, hw + 0.03, hw + 0.08);   // lambrequin
      if (p.banner) for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(p.L - 0.2, 0.3), new THREE.MeshStandardMaterial({ map: banner, roughness: 0.5 })); b.position.set((x0 + x1) / 2, 2.6, s * (hw + 0.02)); if (s < 0) b.rotation.y = Math.PI; train.add(b); }
      box(white, x0 + 0.1, x1 - 0.1, 0.38, 0.45, -hw - 0.01, hw + 0.01);
      wheel(x0 + 0.6, -hw + 0.05); wheel(x0 + 0.6, hw - 0.05); wheel(x1 - 0.6, -hw + 0.05); wheel(x1 - 0.6, hw - 0.05);
      // passagers (bustes simplifiés)
      const rows = Math.floor((p.L - 0.4) / 0.85);
      for (let r = 0; r < rows; r++) for (const s of [-1, 1]) {
        if (rnd() < 0.3) continue;
        const px = x0 + 0.45 + r * 0.85, pz = s * 0.38, col = people[Math.floor(rnd() * people.length)];
        const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.55, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })); body.position.set(px, 1.58, pz); train.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), new THREE.MeshStandardMaterial({ color: ['#e8c4a0', '#c99a72', '#8a5a3c', '#f0d2b4'][Math.floor(rnd() * 4)], roughness: 0.7 })); head.position.set(px, 1.98, pz); train.add(head);
      }
    }
    x = x1 + 0.45;
  });
  train.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // pose : l'axe du train suit v (parallèle à la façade), l'avant de la locomotive au nord
  const P0 = F.local(TRAIN.p0[0], TRAIN.p0[1]), dirW = [F.AX[0] * TRAIN.dir[0] + F.PERP[0] * TRAIN.dir[1], F.AX[1] * TRAIN.dir[0] + F.PERP[1] * TRAIN.dir[1]];   // direction (x, n) de l'avant vers l'arrière
  train.position.set(P0[0], 0, -P0[1]);
  train.rotation.y = Math.atan2(dirW[1], dirW[0]);          // le +x local du train pointe vers l'arrière
  group.add(train);
}
const SP_BUCKET_MATS = () => {
  const grain = stoneGrainTex(); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  return {
    spStone: new THREE.MeshStandardMaterial({ map: grain, color: 0xf6f0e2, roughness: 0.85 }),   // v38 : moulures avec grain de pierre
    spPot: new THREE.MeshStandardMaterial({ color: 0xb05a3a, roughness: 0.85 }),
    spLeaf: new THREE.MeshStandardMaterial({ color: 0x4f7a3a, roughness: 0.9 }),
    spSteel: new THREE.MeshStandardMaterial({ color: 0x1f2a24, roughness: 0.5, metalness: 0.6 }),
    spBlack: new THREE.MeshStandardMaterial({ color: 0x18191a, roughness: 0.5, metalness: 0.4 }),
    spBrass: new THREE.MeshStandardMaterial({ color: 0xb8913a, roughness: 0.35, metalness: 0.8 }),
    pubRed: new THREE.MeshStandardMaterial({ color: 0xc8202a, roughness: 0.75, side: THREE.DoubleSide }),
    pubGreen: new THREE.MeshStandardMaterial({ color: 0x1f5a3c, roughness: 0.55 }),
  };
};

// ---- v38 : textures de pierre plus fidèles (joints, grain, veines, petites cavités comme un calcaire / travertin) ----
function stoneGrainTex() {
  const [c, g] = cnv(256, 256); g.fillStyle = '#e8e1d2'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? `rgba(120,108,88,${0.05 + rnd() * 0.12})` : `rgba(255,252,244,${0.05 + rnd() * 0.12})`; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(110,98,80,.22)'; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 1 + rnd() * 3, 0.6 + rnd(), 0, 0, 7); g.fill(); }   // cavités
  for (let i = 0; i < 8; i++) { g.strokeStyle = 'rgba(150,138,115,.18)'; g.lineWidth = 1; g.beginPath(); let y = rnd() * 256; g.moveTo(0, y); for (let x = 0; x < 256; x += 16) { y += (rnd() - 0.5) * 6; g.lineTo(x, y); } g.stroke(); }   // veines horizontales
  return tex(c);
}
function spStoneWall(L, y0, y1, wins, light = 0) {   // light = 1 : pierre plus blanche (Gigg's, v41)
  const K = 64, W = L * K, H = (y1 - y0) * K, [c, g] = cnv(W, H);
  g.fillStyle = '#d9d0bf'; g.fillRect(0, 0, W, H);
  const ch = 0.48 * K;                                     // hauteur d'assise
  for (let row = 0, y = H; y > -ch; row++, y -= ch) {
    let x = -((row * 0.37) % 1) * 1.1 * K;
    while (x < W) {
      const bl = (0.8 + rnd() * 0.7) * K, l = 80 + light * 8 + (rnd() - 0.5) * (9 - light * 4), sat = (14 + rnd() * 10) * (1 - light * 0.55), hue = 38 + rnd() * 8;
      g.fillStyle = `hsl(${hue},${sat}%,${l}%)`; g.fillRect(x, y - ch, bl, ch);
      for (let i = 0; i < bl * ch / 30; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? `rgba(105,95,78,${0.06 + rnd() * 0.12})` : `rgba(255,250,240,${0.05 + rnd() * 0.1})`; g.fillRect(x + rnd() * bl, y - ch + rnd() * ch, 1 + rnd() * 2, 1 + rnd() * 1.5); }
      for (let i = 0; i < bl * ch / 900; i++) { g.fillStyle = 'rgba(100,90,72,.25)'; g.beginPath(); g.ellipse(x + rnd() * bl, y - ch + rnd() * ch, 1 + rnd() * 2.5, 0.6 + rnd() * 0.8, 0, 0, 7); g.fill(); }
      if (rnd() < 0.35) { g.strokeStyle = 'rgba(140,128,108,.25)'; g.lineWidth = 1; g.beginPath(); const yy = y - ch * (0.2 + rnd() * 0.6); g.moveTo(x, yy); g.lineTo(x + bl, yy + (rnd() - 0.5) * 4); g.stroke(); }
      g.fillStyle = 'rgba(95,84,66,.55)'; g.fillRect(x, y - ch, 2, ch);                      // joint vertical
      x += bl;
    }
    g.fillStyle = 'rgba(95,84,66,.6)'; g.fillRect(0, y - ch, W, 2);                          // joint horizontal
    g.fillStyle = 'rgba(255,250,240,.18)'; g.fillRect(0, y - ch + 2, W, 1);
  }
  // patine : grisaille sous les corniches et coulures sous les appuis
  const top = g.createLinearGradient(0, 0, 0, 1.8 * K); top.addColorStop(0, 'rgba(70,66,58,.35)'); top.addColorStop(1, 'rgba(70,66,58,0)'); g.fillStyle = top; g.fillRect(0, 0, W, 1.8 * K);
  for (const w of wins) {
    const px0 = w.x0 * K, px1 = w.x1 * K, pyb = (y1 - w.y0) * K;
    const dr = g.createLinearGradient(0, pyb, 0, pyb + 1.6 * K); dr.addColorStop(0, 'rgba(80,74,62,.3)'); dr.addColorStop(1, 'rgba(80,74,62,0)'); g.fillStyle = dr; g.fillRect(px0 + 6, pyb, px1 - px0 - 12, 1.6 * K);
  }
  for (let i = 0; i < L * 2; i++) { const x = rnd() * W, len = (0.5 + rnd() * 2.5) * K, y = rnd() * H * 0.7; const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, 'rgba(85,78,64,.14)'); gr.addColorStop(1, 'rgba(85,78,64,0)'); g.fillStyle = gr; g.fillRect(x, y, 2 + rnd() * 4, len); }
  return tex(c);
}
function pierTex() {                                       // piliers à refends : assises de 35 cm, pierre gris-beige
  const [c, g] = cnv(128, 256); g.fillStyle = '#b3aa98'; g.fillRect(0, 0, 128, 256);
  for (let y = 0; y < 256; y += 32) { g.fillStyle = `hsl(40,${10 + rnd() * 8}%,${62 + rnd() * 8}%)`; g.fillRect(0, y, 128, 30); g.fillStyle = 'rgba(70,62,50,.6)'; g.fillRect(0, y + 29, 128, 3); }
  for (let i = 0; i < 2200; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(80,72,60,.18)' : 'rgba(250,246,236,.15)'; g.fillRect(rnd() * 128, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function lclLogo() {                                       // logo LCL : carré bleu nuit, lettres blanches, trait jaune
  const [c, g] = cnv(160, 110); g.fillStyle = '#0f2a5e'; g.fillRect(0, 0, 160, 110);
  raLetters(g, 'LCL', 80, 50, 130, 58, '#ffffff', 'Arial, Helvetica, sans-serif', true); g.fillStyle = '#f5c400'; g.fillRect(30, 82, 100, 8);
  return tex(c);
}
function pavingTex() {                                     // trottoir : dalles de béton gris clair
  const [c, g] = cnv(256, 256); g.fillStyle = '#b9b7b1'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 6000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(90,90,88,.12)' : 'rgba(240,240,236,.12)'; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 2, 1 + rnd() * 2); }
  g.fillStyle = 'rgba(100,100,96,.45)'; for (let k = 0; k < 256; k += 64) { g.fillRect(k, 0, 2, 256); g.fillRect(0, k, 256, 2); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function asphaltTex() {
  const [c, g] = cnv(256, 256); g.fillStyle = '#3e3f41'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 9000; i++) { const v = rnd(); g.fillStyle = v < 0.5 ? 'rgba(20,20,20,.25)' : 'rgba(150,150,148,.18)'; g.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 1.5, 1 + rnd() * 1.5); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}

// ---- v38 : trottoir surélevé, places de stationnement en épi, arceaux à vélos, potelets, voitures (devant SP.a et SP.b) ----
const SIDE_W = 3.3, CURB_H = 0.14, PARK_D = 4.9;           // largeur du trottoir, hauteur de bordure, profondeur des places
const SP_SIDES = [{ e: SP.a, x0: 0, x1: SP.a.L }, { e: SP.b, x0: 0, x1: SP.b.L + 1.2 }];
const CM_SIDE = 2.6;   // v40 : trottoir de la rue Portail (devant le Crédit Mutuel) et du côté place
const SP_PARK = [{ e: SP.a, x0: 5.8, x1: SP.a.L - 0.2 }, { e: SP.b, x0: 0.2, x1: 13.0 }];
// voitures garées en épi (perpendiculaires au trottoir), couleurs relevées sur les photos
const SP_CARS = [
  { e: 'a', x: 9.3, col: 0x16181b, kind: 'monospace' }, { e: 'a', x: 14.3, col: 0x17191c, kind: 'monospace' },
  { e: 'a', x: 19.3, col: 0x15171a, kind: 'citadine' }, { e: 'a', x: 21.8, col: 0x8fa6c4, kind: 'citadine' }, { e: 'a', x: 24.3, col: 0xa5a8ab, kind: 'break' },
  { e: 'b', x: 1.6, col: 0x7c8086, kind: 'suv' }, { e: 'b', x: 6.6, col: 0x1a1c1f, kind: 'citadine' }, { e: 'b', x: 11.6, col: 0x232528, kind: 'monospace' },
];
const SP_RACKS = [{ e: 'a', x: 1.7 }, { e: 'a', x: 2.7 }, { e: 'a', x: 3.7 }, { e: 'a', x: 4.7 }];
const SP_POSTS = [{ e: 'a', x: 6.0 }, { e: 'a', x: 11.8 }, { e: 'a', x: 16.8 }, { e: 'b', x: 4.1 }, { e: 'b', x: 9.1 }];
const spE = k => (k === 'a' ? SP.a : SP.b);
// hauteur du sol (trottoir) : lue par le jeu pour poser le personnage sur la bordure
window.__rueSol = (x, z) => {
  const n = -z;
  for (const s of SP_SIDES.concat(CM_SIDES, PUB_SIDES, PS_SIDES)) { const e = s.e, dx = x - e.p1[0], dn = n - e.p1[1], u = dx * e.t[0] + dn * e.t[1], d = dx * e.nrm[0] + dn * e.nrm[1]; if (u > s.x0 - 0.2 && u < s.x1 && d > -0.1 && d < (s.w || SIDE_W)) return s.h || CURB_H; }
  return 0;
};
try {   // collisions : voitures, arceaux, potelets
  const box = (e, x0, x1, d0, d1, h) => { const A = raAt(e, x0, d0), B = raAt(e, x1, d0), C = raAt(e, x1, d1), Dd = raAt(e, x0, d1); [[A, B], [B, C], [C, Dd], [Dd, A]].forEach(([p, q]) => window.__rueObstacles.push([p[0], -p[1], q[0], -q[1], 0.05, h])); };
  SP_CARS.forEach(c => box(spE(c.e), c.x - 0.95, c.x + 0.95, SIDE_W + 0.4, SIDE_W + 0.4 + 4.3, 1.5));
  SP_RACKS.forEach(c => box(spE(c.e), c.x - 0.04, c.x + 0.04, SIDE_W + 0.3, SIDE_W + 1.1, 0.9));
  SP_POSTS.forEach(c => { const p = raAt(spE(c.e), c.x, SIDE_W - 0.25); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 1]); });
} catch (err) { console.warn('[rue] obstacles place Saint-Pierre', err); }

function spStreet(buckets, group) {
  const pav = new THREE.MeshStandardMaterial({ map: pavingTex(), roughness: 0.9 });
  const asp = new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lineW = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const lineY = new THREE.MeshStandardMaterial({ color: 0xe0b43a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const curbM = new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.8 });
  const flat = (x0, x1, d0, d1, y) => new THREE.PlaneGeometry(x1 - x0, d1 - d0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (d0 + d1) / 2);
  const put = (geo, mat, e, uvScale) => {
    if (uvScale) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvScale[0], uv.getY(i) * uvScale[1]); }
    geo.applyMatrix4(edgeM(e)); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; group.add(m); return m;
  };
  // trottoir surélevé (dalle + bordure de granit)
  SP_SIDES.forEach(s => {
    const L = s.x1 - s.x0;
    put(boxL(s.x0, s.x1, 0, CURB_H, 0.0, SIDE_W - 0.25), pav, s.e, [L / 2, 1.5]);
    const k = put(boxL(s.x0, s.x1, 0, CURB_H + 0.005, SIDE_W - 0.25, SIDE_W), curbM, s.e, [L / 1.5, 1]); k.castShadow = false;
  });
  // chaussée plus foncée et marquages des places en épi
  SP_PARK.forEach(s => {
    const L = s.x1 - s.x0;
    put(flat(s.x0, s.x1, SIDE_W, SIDE_W + PARK_D + 2.5, 0.02), asp, s.e, [L / 4, (PARK_D + 2.5) / 4]);
    for (let x = s.x0; x <= s.x1 + 0.01; x += 2.5) put(flat(x - 0.06, x + 0.06, SIDE_W + 0.15, SIDE_W + PARK_D, 0.03), lineW, s.e);
    put(flat(s.x0, s.x1, SIDE_W + PARK_D - 0.06, SIDE_W + PARK_D + 0.06, 0.03), lineW, s.e);
  });
  put(flat(0, 5.8, SIDE_W, SIDE_W + PARK_D + 2.5, 0.02), asp, SP.a, [5.8 / 4, (PARK_D + 2.5) / 4]);   // chaussée sous les arceaux
  // une place jaune (livraisons), comme sur la photo : contour et diagonale
  { const e = SP.a, x0 = 11.3, x1 = 13.8, d0 = SIDE_W + 0.3, d1 = SIDE_W + PARK_D - 0.2;
    put(flat(x0, x0 + 0.1, d0, d1, 0.035), lineY, e); put(flat(x1 - 0.1, x1, d0, d1, 0.035), lineY, e);
    const diag = new THREE.PlaneGeometry(Math.hypot(x1 - x0, d1 - d0), 0.1).rotateX(-Math.PI / 2).rotateY(-Math.atan2(d1 - d0, x1 - x0)).translate((x0 + x1) / 2, 0.035, (d0 + d1) / 2); put(diag, lineY, e); }
  // arceaux à vélos (acier vert foncé), sur la chaussée contre la bordure
  SP_RACKS.forEach(c => {
    const e = spE(c.e), M = edgeM(e), d0 = SIDE_W + 0.35, d1 = SIDE_W + 1.05, r = (d1 - d0) / 2;
    const arc = new THREE.TorusGeometry(r, 0.03, 8, 16, Math.PI).rotateY(Math.PI / 2).translate(c.x, 0.85, (d0 + d1) / 2);
    const leg0 = new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8).translate(c.x, 0.425, d0), leg1 = new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8).translate(c.x, 0.425, d1);
    const bar = new THREE.CylinderGeometry(0.02, 0.02, d1 - d0, 6).rotateX(Math.PI / 2).translate(c.x, 0.45, (d0 + d1) / 2);
    [arc, leg0, leg1, bar].forEach(g => { g.applyMatrix4(M); buckets.spSteel.push(g.toNonIndexed()); });
  });
  // potelets noirs le long de la bordure
  SP_POSTS.forEach(c => { const g = new THREE.CylinderGeometry(0.05, 0.055, 0.95, 10).translate(c.x, CURB_H + 0.47, SIDE_W - 0.25); g.applyMatrix4(edgeM(spE(c.e))); buckets.spBlack.push(g.toNonIndexed()); const t = new THREE.SphereGeometry(0.055, 10, 6).translate(c.x, CURB_H + 0.95, SIDE_W - 0.25); t.applyMatrix4(edgeM(spE(c.e))); buckets.spBlack.push(t.toNonIndexed()); });
  // poubelle noire devant l'entrée LCL
  { const g = new THREE.CylinderGeometry(0.22, 0.2, 0.85, 12).translate(0.7, CURB_H + 0.43, 0.45); g.applyMatrix4(edgeM(SP.a)); buckets.spBlack.push(g.toNonIndexed()); }
  // voitures en épi : l'arrière vers la chaussée, le nez vers le trottoir
  SP_CARS.forEach(c => {
    const e = spE(c.e), L = c.kind === 'citadine' ? 3.95 : c.kind === 'suv' ? 4.2 : 4.6, W = c.kind === 'citadine' ? 1.68 : 1.82;
    const [x, n] = raAt(e, c.x, SIDE_W + 0.4 + L / 2);
    raCarAt(x, n, Math.atan2(-e.nrm[1], -e.nrm[0]), L, W, c.col, c.kind, group);   // v40 : modèles de voitures plus réalistes
  });
}


// v37 : enseignes peintes posées DEVANT les caissons en relief de la rue du Roi-Albert (avant, les caissons les cachaient)
function signPharma(w, h) {
  const [c, g, W, H] = signCanvas(w, h, 160);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#e1e1dc'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4);
  raLetters(g, 'PHARMACIE DE LA CATHEDRALE', W * 0.47, H * 0.52, W * 0.84, H * 0.5, '#1f6b3c', "Georgia, 'Times New Roman', serif", false);
  g.fillStyle = '#1f4f9a'; g.fillRect(W * 0.93, H * 0.3, W * 0.05, H * 0.4); g.strokeStyle = '#fff'; g.lineWidth = 2; g.strokeRect(W * 0.935, H * 0.34, W * 0.04, H * 0.32);
  return tex(c);
}
function signOrigamis(w, h) {
  const [c, g, W, H] = signCanvas(w, h, 160);
  g.fillStyle = '#4f6658'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#56645d'; g.fillRect(W * 0.2, H * 0.12, W * 0.6, H * 0.76); g.strokeStyle = '#8b9a91'; g.lineWidth = 3; g.strokeRect(W * 0.2, H * 0.12, W * 0.6, H * 0.76);
  raLetters(g, "ORIG'AMIS", W / 2, H * 0.52, W * 0.54, H * 0.5, '#f4f3ee', 'Arial, Helvetica, sans-serif', true, 'rgba(0,0,0,.35)');
  return tex(c);
}

// =====================================================================
// v40 : rue Portail devant le Crédit Mutuel — trottoir surélevé, zone jaune avec deux colonnes de tri (couvercles jaune
// et bleu), bloc de béton « la Rainette verte arboricole », arceaux, potelets, deux voitures, passage piéton, « Rue Portail »
// =====================================================================
const CM_SIDES = [{ e: SP.cm, x0: -1.5, x1: SP.cm.L + 0.2, w: CM_SIDE }, { e: SP.cme, x0: -0.2, x1: SP.cme.L, w: CM_SIDE }];
const CM_CARS = [{ x: 1.2, col: 0xeeeeec, kind: 'suv' }, { x: 3.9, col: 0x15171a, kind: 'citadine' }];
const CM_BINS = [{ x: 9.1, lid: 0xf2c418 }, { x: 10.8, lid: 0x1f2a44 }];
const CM_RACKS = [12.9, 13.7, 14.5];
const CM_POSTS = [12.3, 15.3];
try {
  const e = SP.cm, box = (x0, x1, d0, d1, h) => { const A = raAt(e, x0, d0), B = raAt(e, x1, d0), C = raAt(e, x1, d1), Dd = raAt(e, x0, d1); [[A, B], [B, C], [C, Dd], [Dd, A]].forEach(([p, q]) => window.__rueObstacles.push([p[0], -p[1], q[0], -q[1], 0.05, h])); };
  CM_CARS.forEach(c => box(c.x - 0.95, c.x + 0.95, CM_SIDE + 0.4, CM_SIDE + 4.8, 1.6));
  CM_BINS.forEach(c => box(c.x - 0.75, c.x + 0.75, CM_SIDE + 0.35, CM_SIDE + 1.65, 1.8));
  box(6.1, 7.6, CM_SIDE + 0.4, CM_SIDE + 1.1, 0.8);
  CM_RACKS.forEach(x => box(x - 0.04, x + 0.04, CM_SIDE + 0.25, CM_SIDE + 0.95, 0.9));
  CM_POSTS.forEach(x => { const p = raAt(e, x, CM_SIDE - 0.25); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 1]); });
} catch (err) { console.warn('[rue] obstacles rue Portail', err); }
function trefoil(g, cx, cy, r) {                     // logo blanc à trois cercles (vitrophanie)
  g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
  g.fillStyle = '#3a3f44'; for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 3; g.beginPath(); g.arc(cx + Math.cos(a) * r * 0.42, cy + Math.sin(a) * r * 0.42, r * 0.33, 0, 7); g.fill(); }
}
function signCM(w) {                                  // bandeau « Crédit Mutuel » (bleu) avec le petit logo rouge et bleu
  const [c, g, W, H] = signCanvas(w, 0.42); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.strokeStyle = '#dcdcd8'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4);
  g.font = `bold ${H * 0.5}px Arial, Helvetica, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
  const t1 = 'Crédit', t2 = 'Mutuel', w1 = g.measureText(t1).width, w2 = g.measureText(t2).width, lw = H * 0.5, tot = w1 + lw + w2 + H * 0.2, x0 = (W - tot) / 2;
  g.fillStyle = '#1d4f9c'; g.fillText(t1, x0, H * 0.52); g.fillText(t2, x0 + w1 + lw + H * 0.2, H * 0.52);
  const lx = x0 + w1 + H * 0.1 + lw / 2; g.fillStyle = '#d6202b'; g.beginPath(); g.arc(lx - lw * 0.15, H * 0.45, lw * 0.28, 0, 7); g.fill(); g.fillStyle = '#1d4f9c'; g.beginPath(); g.arc(lx + lw * 0.18, H * 0.55, lw * 0.24, 0, 7); g.fill();
  return tex(c);
}
function posterTex() {
  const [c, g] = cnv(120, 220); g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 120, 220); g.fillStyle = '#1f3f8a'; g.beginPath(); g.moveTo(10, 90); g.lineTo(60, 20); g.lineTo(60, 90); g.fill();
  ['VOS', 'COMMERCES', 'VOUS', 'ACCUEILLENT', 'AUTOUR', 'DE LA PLACE'].forEach((t, i) => raLetters(g, t, 60, 110 + i * 17, 108, 14, '#1f3f8a', 'Arial', true));
  return tex(c);
}
function rainetteTex() {
  const [c, g] = cnv(300, 100); g.fillStyle = '#e9e9e4'; g.fillRect(0, 0, 300, 100);
  for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(120,120,110,${rnd() * 0.15})`; g.fillRect(rnd() * 300, rnd() * 100, 2, 2); }
  raLetters(g, 'Explorez et protégez la biodiversité', 150, 22, 280, 13, '#2c5aa0', 'Arial', true);
  raLetters(g, 'la Rainette verte', 150, 52, 270, 26, '#2c5aa0', 'Georgia, serif', true);
  raLetters(g, 'arboricole', 150, 80, 200, 24, '#2c5aa0', 'Georgia, serif', true);
  return tex(c);
}
function roadText(t, w, h) {
  const [c, g] = cnv(512, 128); g.clearRect(0, 0, 512, 128); raLetters(g, t, 256, 70, 500, 110, 'rgba(245,245,240,.92)', 'Arial, Helvetica, sans-serif', true);
  const tx = tex(c); return new THREE.MeshStandardMaterial({ map: tx, transparent: true, depthWrite: false, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
}
function cmStreet(buckets, group) {
  const pav = new THREE.MeshStandardMaterial({ map: pavingTex(), roughness: 0.9 });
  const asp = new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lineW = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const lineY = new THREE.MeshStandardMaterial({ color: 0xe0b43a, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const curbM = new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.8 });
  const flat = (x0, x1, d0, d1, y) => new THREE.PlaneGeometry(x1 - x0, d1 - d0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (d0 + d1) / 2);
  const put = (geo, mat, e, uvScale, cast = false) => {
    if (uvScale) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvScale[0], uv.getY(i) * uvScale[1]); }
    geo.applyMatrix4(edgeM(e)); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.castShadow = cast; group.add(m); return m;
  };
  CM_SIDES.forEach(s => {
    const L = s.x1 - s.x0;
    put(boxL(s.x0, s.x1, 0, CURB_H, 0.0, s.w - 0.25), pav, s.e, [L / 2, 1.2]);
    put(boxL(s.x0, s.x1, 0, CURB_H + 0.005, s.w - 0.25, s.w), curbM, s.e, [L / 1.5, 1]);
    put(flat(s.x0, s.x1 + 6, s.w, s.w + 7, 0.02), asp, s.e, [(L + 6) / 4, 7 / 4]);
  });
  const e = SP.cm, D0 = CM_SIDE;
  // zone jaune sous les colonnes de tri : contour et hachures en tirets
  { const x0 = 5.6, x1 = 12.1, d0 = D0 + 0.15, d1 = D0 + 2.6;
    put(flat(x0, x1, d0, d0 + 0.1, 0.035), lineY, e); put(flat(x0, x1, d1 - 0.1, d1, 0.035), lineY, e); put(flat(x0, x0 + 0.1, d0, d1, 0.035), lineY, e); put(flat(x1 - 0.1, x1, d0, d1, 0.035), lineY, e);
    for (let x = x0 + 0.4; x < x1 - 0.3; x += 0.9) put(flat(x, x + 0.45, d1 + 0.5, d1 + 0.6, 0.035), lineY, e);   // tirets
    const diag = new THREE.PlaneGeometry(Math.hypot(x1 - x0, d1 - d0), 0.1).rotateX(-Math.PI / 2).rotateY(Math.atan2(d1 - d0, x1 - x0)).translate((x0 + x1) / 2, 0.035, (d0 + d1) / 2); put(diag, lineY, e); }
  // places pour les voitures (lignes blanches)
  for (const x of [-0.3, 2.55, 5.4]) put(flat(x - 0.06, x + 0.06, D0 + 0.15, D0 + 4.9, 0.03), lineW, e);
  // passage piéton (au bout, vers la place) et « Rue Portail » peint sur la chaussée
  for (let i = 0; i < 6; i++) { const x = e.L + 1.2 + i * 1.0; put(flat(x, x + 0.5, D0 + 0.3, D0 + 4.2, 0.03), lineW, e); }
  { const g = new THREE.PlaneGeometry(4.6, 1.15).rotateX(-Math.PI / 2).rotateY(Math.PI).translate(15.8, 0.04, D0 + 5.4); put(g, roadText('Rue Portail'), e); }   // lisible depuis le trottoir d'en face, le long de la rue
  // colonnes de tri (corps gris à lattes, couvercle bombé jaune ou bleu nuit)
  const body = new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = cnv(64, 128); g.fillStyle = '#c9cbcc'; g.fillRect(0, 0, 64, 128); for (let y = 0; y < 128; y += 21) { g.fillStyle = '#9fa3a6'; g.fillRect(0, y, 64, 2); } return tex(c); })(), roughness: 0.5, metalness: 0.3 });
  CM_BINS.forEach(b => {
    const grp = new THREE.Group();
    const bx = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.55, 1.2), body); bx.position.y = 0.8; grp.add(bx);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.32, 20, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2), new THREE.MeshStandardMaterial({ color: b.lid, roughness: 0.45 }));
    lid.scale.set(1, 0.45, 1); lid.position.y = 1.58; grp.add(lid);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.05), new THREE.MeshStandardMaterial({ color: b.lid === 0xf2c418 ? 0xf6d030 : 0x2b3550, roughness: 0.5 })); slot.position.set(0, 1.42, -0.61); grp.add(slot);
    const lbl = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), new THREE.MeshStandardMaterial({ color: 0xf2efe8 })); lbl.position.set(0, 1.12, -0.605); lbl.rotation.y = Math.PI; grp.add(lbl);
    const [x, n] = raAt(e, b.x, D0 + 1.0); grp.position.set(x, 0, -n); grp.rotation.y = Math.atan2(e.t[1], e.t[0]);
    grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); group.add(grp);
  });
  // bloc de béton « la Rainette verte arboricole »
  { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.75, 0.62), [0, 1, 2, 3, 4, 5].map(i => new THREE.MeshStandardMaterial({ map: i === 4 || i === 5 ? rainetteTex() : null, color: 0xe6e6e0, roughness: 0.9 })));
    const [x, n] = raAt(e, 6.85, D0 + 0.75); m.position.set(x, 0.375, -n); m.rotation.y = Math.atan2(e.t[1], e.t[0]) + 0.25; m.castShadow = m.receiveShadow = true; group.add(m);
    for (let i = 0; i < 4; i++) { const k = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.1, 12), m.material[0]); k.position.set(-0.55 + i * 0.37, 0.42, 0); m.add(k); } }
  // arceaux (vélos, trottinettes) et potelets
  const M = edgeM(e);
  CM_RACKS.forEach(x => {
    const d0 = D0 + 0.25, d1 = D0 + 0.95, r = (d1 - d0) / 2;
    [new THREE.TorusGeometry(r, 0.03, 8, 16, Math.PI).rotateY(Math.PI / 2).translate(x, 0.85, (d0 + d1) / 2), new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8).translate(x, 0.425, d0), new THREE.CylinderGeometry(0.03, 0.03, 0.85, 8).translate(x, 0.425, d1), new THREE.CylinderGeometry(0.02, 0.02, d1 - d0, 6).rotateX(Math.PI / 2).translate(x, 0.45, (d0 + d1) / 2)]
      .forEach(g => { g.applyMatrix4(M); buckets.spSteel.push(g.toNonIndexed()); });
  });
  CM_POSTS.forEach(x => { const g = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10).translate(x, CURB_H + 0.5, D0 - 0.25); g.applyMatrix4(M); buckets.spBlack.push(g.toNonIndexed()); });
  // voitures (SUV blanc, citadine noire), le nez vers le trottoir
  CM_CARS.forEach(c => { const L = c.kind === 'suv' ? 4.45 : 4.25, W = c.kind === 'suv' ? 1.85 : 1.8; const [x, n] = raAt(e, c.x, D0 + 0.45 + L / 2); raCarAt(x, n, Math.atan2(-e.nrm[1], -e.nrm[0]) + (c.x < 2 ? 0.05 : -0.04), L, W, c.col, c.kind, group); });
}

// =====================================================================
// v41 : devant Gigg's — terrasse en longues planches de bois, grands bacs en bois rouge-brun avec de hautes herbes,
// potelets noirs sur le trottoir à gauche ; pas de voiture (comme sur la photo)
// =====================================================================
const PUB_DECK = { x0: 5.4, x1: 19.0, d0: 0.15, d1: 4.4, h: 0.12 };
const PUB_SIDES = [{ e: SP.pub2, x0: PUB_DECK.x0, x1: PUB_DECK.x1, w: PUB_DECK.d1, h: PUB_DECK.h }, { e: SP.pub2, x0: -0.5, x1: PUB_DECK.x0, w: 2.8 }];
const PUB_POTS = [{ x: 4.1, d: 3.6 }, { x: 6.9, d: 3.9 }, { x: 6.9, d: 3.25, small: true }, { x: 9.6, d: 3.9 }, { x: 14.3, d: 3.9 }, { x: 17.4, d: 3.9 }, { x: 18.5, d: 2.7 }];
const PUB_POSTS = [-0.3, 0.9, 2.1, 3.3];
try {
  const e = SP.pub2;
  PUB_POTS.forEach(p => { const w = p.small ? 0.4 : 0.55; const A = raAt(e, p.x - w, p.d - 0.3), B = raAt(e, p.x + w, p.d - 0.3), C = raAt(e, p.x + w, p.d + 0.3), Dd = raAt(e, p.x - w, p.d + 0.3); [[A, B], [B, C], [C, Dd], [Dd, A]].forEach(([q1, q2]) => window.__rueObstacles.push([q1[0], -q1[1], q2[0], -q2[1], 0.05, 1.2])); });
  PUB_POSTS.forEach(x => { const p = raAt(e, x, 2.55); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 1]); });
} catch (err) { console.warn('[rue] obstacles Gigg\'s', err); }
function signGiggs(w, t) {                             // bandeau vert sapin, lettres crème à empattements, filet doré
  const [c, g, W, H] = signCanvas(w, 0.6); g.fillStyle = '#1f5a3c'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#d9c27a'; g.lineWidth = 3; g.strokeRect(6, 6, W - 12, H - 12);
  raLetters(g, t, W / 2, H * 0.54, W * 0.7, H * 0.62, '#efe3bf', "Georgia, 'Times New Roman', serif", t !== 'Irish pub', 'rgba(0,0,0,.35)');
  return tex(c);
}
function woodTex(base, dark, plankH = 32) {
  const [c, g] = cnv(256, 256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += plankH) { g.fillStyle = dark; g.fillRect(0, y, 256, 2); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,35,20,${0.05 + rnd() * 0.1})`; g.fillRect(rnd() * 256, y + 3 + rnd() * (plankH - 6), 20 + rnd() * 60, 1); } g.fillStyle = dark; g.fillRect(rnd() * 256, y, 2, plankH); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function pubStreet(buckets, group) {
  const e = SP.pub2, M = edgeM(e), P = PUB_DECK;
  const put = (geo, mat, cast = false, uvS) => { if (uvS) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvS[0], uv.getY(i) * uvS[1]); } geo.applyMatrix4(M); const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  // terrasse : longues planches dans le sens de la façade (texture tournée), bordure
  const deckTex = woodTex('#a98a66', 'rgba(70,50,35,.75)', 22);
  put(boxL(P.x0, P.x1, 0, P.h, P.d0, P.d1), new THREE.MeshStandardMaterial({ map: deckTex, roughness: 0.85 }), false, [(P.x1 - P.x0) / 3, (P.d1 - P.d0) / 1.2]);   // planches parallèles à la façade
  put(boxL(P.x0, P.x1, 0, P.h + 0.01, P.d1 - 0.12, P.d1), new THREE.MeshStandardMaterial({ color: 0x7d6246, roughness: 0.85 }));
  // trottoir à gauche (avant la terrasse) + potelets noirs
  put(boxL(-0.5, P.x0, 0, CURB_H, 0, 2.55), new THREE.MeshStandardMaterial({ map: pavingTex(), roughness: 0.9 }), false, [3, 1.3]);
  put(boxL(-0.5, P.x0, 0, CURB_H + 0.005, 2.55, 2.8), new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.8 }), false, [4, 1]);
  PUB_POSTS.forEach(x => { const g = new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10).translate(x, CURB_H + 0.5, 2.55); g.applyMatrix4(M); buckets.spBlack.push(g.toNonIndexed()); });
  // grands bacs en bois rouge-brun, remplis de hautes herbes
  const potMat = new THREE.MeshStandardMaterial({ map: woodTex('#8b4a2e', 'rgba(50,25,15,.8)', 40), roughness: 0.8 });
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x6f8f3a, roughness: 0.85, side: THREE.DoubleSide });
  const grass2 = new THREE.MeshStandardMaterial({ color: 0x9aa54c, roughness: 0.85, side: THREE.DoubleSide });
  PUB_POTS.forEach(p => {
    const w = p.small ? 0.8 : 1.1, dd = p.small ? 0.5 : 0.6, h = p.small ? 0.5 : 0.62, y0 = p.d > P.d0 && p.x > P.x0 ? P.h : 0;
    put(boxL(p.x - w / 2, p.x + w / 2, y0, y0 + h, p.d - dd / 2, p.d + dd / 2), potMat, true, [1, 1]);
    put(boxL(p.x - w / 2 - 0.03, p.x + w / 2 + 0.03, y0 + h - 0.05, y0 + h + 0.01, p.d - dd / 2 - 0.03, p.d + dd / 2 + 0.03), potMat);
    if (p.small) return;
    const blades = [];
    for (let i = 0; i < 110; i++) {                                    // touffe de hautes herbes (lames fines inclinées)
      const bx = p.x + (rnd() - 0.5) * w * 0.85, bz = p.d + (rnd() - 0.5) * dd * 0.8, hh = 0.9 + rnd() * 0.9, lean = (rnd() - 0.5) * 0.5;
      const geo = new THREE.BufferGeometry(); const ww = 0.015 + rnd() * 0.02, ang = rnd() * Math.PI;
      const ca = Math.cos(ang) * ww, sa = Math.sin(ang) * ww, top = [bx + lean * 0.4, y0 + h + hh, bz + lean * 0.3];
      geo.setAttribute('position', new THREE.Float32BufferAttribute([bx - ca, y0 + h, bz - sa, bx + ca, y0 + h, bz + sa, ...top], 3)); geo.computeVertexNormals(); blades.push(geo);
    }
    const g = mergeGeometries(blades); put(g, rnd() < 0.5 ? grassMat : grass2, true);
  });
  // petite barrière de bois à droite (comme sur la photo)
  const fence = new THREE.MeshStandardMaterial({ color: 0x8a6a4a, roughness: 0.85 });
  for (let i = 0; i < 3; i++) put(boxL(17.9, 19.0, P.h + 0.25 + i * 0.25, P.h + 0.4 + i * 0.25, P.d1 - 0.05, P.d1 + 0.02), fence, true);
  for (const x of [17.9, 19.0]) put(boxL(x - 0.05, x + 0.05, 0, P.h + 1.0, P.d1 - 0.08, P.d1 + 0.04), fence, true);
}

// =====================================================================
// v42 : CÔTÉ SUD DE LA PLACE (d'après les trois photos de Lamis) — vitrines, enseignes, voitures garées en épi,
// terrasse en bois du café Le Saint Pierre (tables, chaises, parasols fermés, clients assis), guirlandes de fanions,
// et l'entrée de la rue piétonne : potelets, borne escamotable à bande blanche, borne de contrôle, enseigne TABAC.
// =====================================================================
const PS_KINDS = new Set(['photo0', 'photo1', 'photo2', 'richou', 'meph1', 'meph2', 'blancp', 'joaillier', 'horloger', 'cafe', 'epicerie', 'cave', 'edgy', 'tabac']);
const PS_SIDE = 3.0;
const PS_SIDES = [SP.ps1, SP.ps2, SP.ps3, SP.ps4, SP.ps5].map(e => ({ e, x0: -0.2, x1: e.L + 0.2, w: PS_SIDE }));
const PS_CARS = [   // voitures en épi, d'est en ouest (couleurs relevées sur les photos)
  { e: 'ps1', x: 1.6, col: 0xf1f1ef, kind: 'van' }, { e: 'ps1', x: 4.9, col: 0x232c45, kind: 'citadine' },
  { e: 'ps2', x: 1.2, col: 0xf4f4f2, kind: 'citadine' }, { e: 'ps2', x: 3.7, col: 0xc8202a, kind: 'citadine' }, { e: 'ps2', x: 6.2, col: 0xc9dba8, kind: 'twingo', box: true },
  { e: 'ps2', x: 8.7, col: 0x2a2c2f, kind: 'twingo' }, { e: 'ps2', x: 11.2, col: 0xc61f28, kind: 'twingo' },
  { e: 'ps4', x: 8.7, col: 0x2f6fd0, kind: 'citadine' },
];
const PS_TER = { e: 'ps4', x0: -4.6, x1: 7.4, d0: PS_SIDE + 0.25, d1: PS_SIDE + 4.9 };   // terrasse du café (sur les places)
const psE = k => SP[k];
window.__rueSeats = window.__rueSeats || [];
try {   // collisions : voitures, terrasse, bornes de la rue piétonne
  const box = (e, x0, x1, d0, d1, h) => { const A = raAt(e, x0, d0), B = raAt(e, x1, d0), C = raAt(e, x1, d1), Dd = raAt(e, x0, d1); [[A, B], [B, C], [C, Dd], [Dd, A]].forEach(([p, q]) => window.__rueObstacles.push([p[0], -p[1], q[0], -q[1], 0.05, h])); };
  PS_CARS.forEach(c => box(psE(c.e), c.x - 0.95, c.x + 0.95, PS_SIDE + 0.4, PS_SIDE + (c.kind === 'van' ? 5.6 : 4.4), c.kind === 'van' ? 2.4 : 1.6));
  { const e = psE(PS_TER.e), T = PS_TER, seg = (p, q) => window.__rueObstacles.push([p[0], -p[1], q[0], -q[1], 0.05, 1.1]);   // la terrasse : ouverte côté trottoir
    seg(raAt(e, T.x0, T.d0), raAt(e, T.x0, T.d1)); seg(raAt(e, T.x0, T.d1), raAt(e, T.x1, T.d1)); seg(raAt(e, T.x1, T.d1), raAt(e, T.x1, T.d0)); }
} catch (err) { console.warn('[rue] obstacles parvis sud', err); }

function ps_text(w, h, bg, lines, opts = {}) {        // panneau générique : fond, lignes [texte, couleur, police, taille relative]
  const [c, g, W, H] = signCanvas(w, h); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  if (opts.border) { g.strokeStyle = opts.border; g.lineWidth = 4; g.strokeRect(5, 5, W - 10, H - 10); }
  lines.forEach(([t, col, font, size, y, bold]) => raLetters(g, t, W / 2, H * (y ?? 0.5), W * 0.9, H * (size || 0.5), col, font || 'Arial, sans-serif', bold !== false));
  if (opts.draw) opts.draw(g, W, H);
  return tex(c);
}
const SERIF = "Georgia, 'Times New Roman', serif", ROUND = "'Trebuchet MS', 'Segoe UI', Arial, sans-serif";
function mLogo(g, cx, cy, s, col) {                   // logo « M » stylisé (deux arches) de Mephisto
  g.strokeStyle = col; g.lineWidth = s * 0.16; g.lineCap = 'round';
  g.beginPath(); g.moveTo(cx - s * 0.5, cy + s * 0.4); g.lineTo(cx - s * 0.5, cy - s * 0.1); g.quadraticCurveTo(cx - s * 0.25, cy - s * 0.5, cx, cy - s * 0.05);
  g.quadraticCurveTo(cx + s * 0.25, cy - s * 0.5, cx + s * 0.5, cy - s * 0.1); g.lineTo(cx + s * 0.5, cy + s * 0.4); g.moveTo(cx, cy - s * 0.05); g.lineTo(cx, cy + s * 0.25); g.stroke();
}
function grille(g, x0, y0, x1, y1, X, Y) {            // grille de protection en métal (losanges et cercles)
  g.strokeStyle = 'rgba(40,40,40,.85)'; g.lineWidth = 2;
  for (let x = x0; x <= x1 + 0.01; x += 0.12) { g.beginPath(); g.moveTo(X(x), Y(y0)); g.lineTo(X(x), Y(y1)); g.stroke(); }
  for (let y = y0; y <= y1 + 0.01; y += 0.12) { g.beginPath(); g.moveTo(X(x0), Y(y)); g.lineTo(X(x1), Y(y)); g.stroke(); }
  g.strokeStyle = 'rgba(235,235,235,.8)'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(X(x0 + 0.35 + rnd() * (x1 - x0 - 0.7)), Y(y0 + 0.6 + rnd() * (y1 - y0 - 1.2)), X(0.12 + rnd() * 0.12), 0, 7); g.stroke(); }
}
function psRdc(g, ge, kind, a, b, m, X, Y, R, glass) {
  const white = () => R(a, 0, b, 3.95, '#f4f4f1');
  if (kind === 'photo0' || kind === 'photo1' || kind === 'photo2') { R(a, 0, b, 3.95, '#1f3264'); glass(a + 0.2, 0.4, b - 0.2, 3.0, true, '#7f8ea0'); R(a + 0.2, 0.05, b - 0.2, 0.4, '#1a2a55'); for (let i = 0; i < 5; i++) R(a + 0.5 + i * 0.45, 0.6, a + 0.8 + i * 0.45, 1.0, ['#e8c64a', '#c0392b', '#f2f2f0', '#3b7dd8', '#e09a3a'][i]); }
  else if (kind === 'richou') { white(); glass(a + 0.15, 0.4, m - 0.35, 2.7, true, '#a9b3b9'); R(m - 0.3, 0.05, m + 0.3, 2.7, '#ecebe7'); glass(m - 0.2, 0.3, m + 0.2, 2.5, true, '#a9b3b9'); glass(m + 0.35, 0.4, b - 0.15, 2.7, true, '#a9b3b9'); for (let i = 0; i < 6; i++) R(a + 0.3 + (i % 3) * 0.3, 0.7 + Math.floor(i / 3) * 0.6, a + 0.55 + (i % 3) * 0.3, 1.2 + Math.floor(i / 3) * 0.6, '#f2efe6'); }
  else if (kind === 'meph1' || kind === 'meph2') { white(); glass(a + 0.15, 0.4, b - 0.15, 2.65, true, '#a9b3b9'); for (let i = 1; i < 3; i++) R(a + 0.15 + i * (b - a - 0.3) / 3 - 0.03, 0.4, a + 0.15 + i * (b - a - 0.3) / 3 + 0.03, 2.65, '#f4f4f1'); if (kind === 'meph1') { g.strokeStyle = '#3f6b3a'; g.lineWidth = 6; for (const xx of [a + 0.6, a + 1.7]) { g.beginPath(); g.arc(X(xx), Y(2.0), X(0.18), 0, 7); g.stroke(); } } for (let i = 0; i < 5; i++) R(a + 0.4 + i * 0.5, 0.45, a + 0.75 + i * 0.5, 0.75, ['#5a3a28', '#2b2b2b', '#8a5a3a', '#3b3b3b', '#a0704a'][i]); }
  else if (kind === 'blancp') { white(); const tw = (b - a - 0.3) / 3; for (let i = 0; i < 3; i++) glass(a + 0.15 + i * tw + 0.03, 2.75, a + 0.15 + (i + 1) * tw - 0.03, 3.3, false, '#c9d3d8'); glass(a + 0.15, 0.4, m - 0.05, 2.65, true, '#b5bfc4'); glass(m + 0.05, 0.4, b - 0.15, 2.65, true, '#b5bfc4'); R(a + 0.4, 1.2, a + 0.9, 2.0, '#f6f6f2'); R(a + 0.45, 1.75, a + 0.85, 1.95, '#4fa35a'); R(m + 0.3, 0.8, m + 0.7, 1.4, '#f2efe6'); }
  else if (kind === 'joaillier' || kind === 'horloger') { white(); R(a + 0.15, 0.4, b - 0.15, 2.65, '#2e3236'); glass(a + 0.2, 0.45, b - 0.2, 2.6, true, '#6d777e'); grille(g, a + 0.2, 0.45, b - 0.2, 2.6, X, Y); g.strokeStyle = 'rgba(220,220,220,.7)'; g.lineWidth = 3; g.font = `${X(0.5)}px Georgia`; g.fillStyle = 'rgba(230,230,230,.55)'; g.textAlign = 'center'; g.fillText('Ad', X(m), Y(1.4)); }
  else if (kind === 'cafe') { R(a, 0, b, 3.95, '#e7e4dc'); R(a + 0.15, 0.05, b - 0.15, 2.95, '#1d2a22'); glass(a + 0.3, 0.05, m - 0.4, 2.8, true, '#565f5a'); R(m - 0.35, 0.05, m + 0.55, 2.6, '#14100c'); R(m - 0.2, 0.05, m + 0.4, 2.2, '#3b2c22'); glass(m + 0.6, 0.05, b - 0.3, 2.8, true, '#565f5a'); R(m - 0.35, 2.65, m + 0.55, 2.8, '#c9b27a'); }
  else if (kind === 'epicerie' || kind === 'cave') { white(); R(a + 0.15, 0.05, b - 0.15, 2.7, '#a6d23e'); glass(a + 0.3, 0.2, b - 0.3, 2.45, true, '#9aa48a'); for (let i = 0; i < 12; i++) R(a + 0.45 + (i % 6) * 0.38, 0.4 + Math.floor(i / 6) * 0.8, a + 0.7 + (i % 6) * 0.38, 0.95 + Math.floor(i / 6) * 0.8, ['#6b2a1e', '#e8c64a', '#3c5a2c', '#c0392b', '#f2efe6', '#5a2340'][i % 6]); R(a + 0.15, 2.45, b - 0.15, 2.7, '#a6d23e'); raLetters(g, kind === 'cave' ? 'PRODUITS ARTISANAUX' : 'PRODUITS DU TERROIR', X(m), Y(2.57), X(b - a - 0.6), X(0.14), '#2f4d12', 'Arial', true); }
  else if (kind === 'edgy') { R(a, 0, b, 3.95, '#d9d2c4'); R(a + 0.15, 0.05, b - 0.15, 3.0, '#3a2a1f'); glass(a + 0.35, 0.3, m - 0.2, 2.6, true, '#6e665a'); glass(m + 0.05, 0.3, b - 0.35, 2.6, true, '#6e665a'); g.fillStyle = 'rgba(214,175,90,.85)'; g.font = `italic ${X(0.16)}px ${SERIF}`; g.textAlign = 'center'; ['BIENVENUE', 'Salon de coiffure', 'Barbier · Coloriste'].forEach((t, i) => g.fillText(t, X(m), Y(1.6 - i * 0.25))); }
  else if (kind === 'tabac') { R(a, 0, b, 3.95, '#e9e5dc'); R(a + 0.15, 0.05, b - 0.15, 2.9, '#3b1d1d'); glass(a + 0.3, 0.3, b - 0.3, 2.7, true, '#8a7c74'); for (let i = 0; i < 10; i++) R(a + 0.45 + (i % 5) * 0.48, 0.6 + Math.floor(i / 5) * 0.9, a + 0.75 + (i % 5) * 0.48, 1.2 + Math.floor(i / 5) * 0.9, ['#c0392b', '#f2efe6', '#2d5aa0', '#e8c64a', '#3c5a2c'][i % 5]); }
}
function abcSign(w, label) {                         // abc TERROIRS : « abc » vert pistache, « TERROIRS » vert sapin, accroche manuscrite
  return ps_text(w, 0.95, '#ffffff', [], { border: '#e1e1dc', draw: (g, W, H) => {
    raLetters(g, label, W / 2, H * 0.17, W * 0.7, H * 0.2, '#c8202a', "'Arial Black', Arial, sans-serif", true);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = `bold ${H * 0.36}px 'Arial Rounded MT Bold', Arial, sans-serif`; g.fillStyle = '#93c11f'; g.fillText('abc', W * 0.08, H * 0.52);
    const aw = g.measureText('abc').width; g.font = `bold ${H * 0.26}px Arial, sans-serif`; g.fillStyle = '#2f5f24'; g.fillText('TERROIRS', W * 0.08 + aw + W * 0.03, H * 0.54);
    g.textAlign = 'center'; g.font = `italic ${H * 0.13}px ${SERIF}`; g.fillStyle = '#3a3a3a'; g.fillText('Mille et un coffrets gourmands', W / 2, H * 0.82);
  } });
}
function psRelief(kind, a, b, add, sign, M, group, key) {
  const frame = (top = 3.95) => { add('raWhite', boxL(a, a + 0.12, 0, top, 0.04, 0.12)); add('raWhite', boxL(b - 0.12, b, 0, top, 0.04, 0.12)); add('raWhite', boxL(a, b, 0, 0.1, 0.04, 0.09)); };
  const w = b - a, m = (a + b) / 2;
  if (kind === 'photo1') { add('raBlue', boxL(a, b, 3.2, 3.95, 0.04, 0.14)); sign(a + 0.05, b - 0.05, 3.25, 3.9, ps_text(w - 0.1, 0.65, '#1f3264', [['PHOTO ST PIERRE', '#ffffff', SERIF, 0.32, 0.4], ['Maison familiale', '#c9d6f0', SERIF, 0.2, 0.78, false]], { draw: (g, W, H) => { for (const x of [W * 0.62, W * 0.72]) { g.fillStyle = '#e8eef8'; g.beginPath(); g.arc(x, H * 0.4, H * 0.22, 0, 7); g.fill(); g.fillStyle = '#c0392b'; g.beginPath(); g.arc(x, H * 0.4, H * 0.1, 0, 7); g.fill(); } } }), 0.145); }
  if (kind === 'photo2') { add('raBlue', boxL(a, b, 3.2, 3.95, 0.04, 0.14)); sign(a + 0.05, b - 0.05, 3.25, 3.9, ps_text(w - 0.1, 0.65, '#1f3264', [['SPÉCIALISTE', '#ffffff', SERIF, 0.28, 0.33], ['PHOTO ARGENTIQUE', '#ffffff', SERIF, 0.28, 0.7]]), 0.145); }
  if (kind === 'photo0') add('raBlue', boxL(a, b, 3.2, 3.95, 0.04, 0.14));
  if (kind === 'richou') { frame(); add('raWhite', boxL(a, b, 2.75, 3.95, 0.04, 0.13));
    sign(a + 0.05, b - 0.05, 3.35, 3.92, ps_text(w - 0.1, 0.57, '#ffffff', [], { border: '#e3e3de', draw: (g, W, H) => {
      g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `bold ${H * 0.62}px ${ROUND}`; const tw = g.measureText('richou').width + H * 0.5, x0 = (W - tw) / 2;
      g.fillStyle = '#3a9a3a'; g.font = `bold ${H * 0.7}px ${ROUND}`; g.fillText('T', x0, H * 0.52); g.font = `bold ${H * 0.62}px ${ROUND}`; g.fillStyle = '#c8202a'; g.fillText('richou', x0 + H * 0.42, H * 0.56); } }), 0.135);
    sign(a + 0.25, b - 0.25, 2.82, 3.22, ps_text(w - 0.5, 0.4, '#d9dad6', [['AGENCE DE VOYAGES', '#3b3b3b', SERIF, 0.5]]), 0.135); }
  if (kind === 'meph1' || kind === 'meph2') { frame(); add('raWhite', boxL(a, b, 3.35, 3.95, 0.04, 0.13));
    sign(a + 0.05, b - 0.05, 3.38, 3.92, ps_text(w - 0.1, 0.54, '#ffffff', kind === 'meph1' ? [['MEPHISTO', '#1b1b1b', SERIF, 0.55, 0.52]] : [], { border: '#e3e3de', draw: (g, W, H) => { if (kind !== 'meph1') mLogo(g, W / 2, H * 0.52, H * 0.6, '#1b1b1b'); } }), 0.135);
    add('pubGreen', boxL(a + 0.05, b - 0.05, 2.75, 3.3, 0.04, 0.32));   // bandeau vert (store replié) avec le M
    sign(m - 0.25, m + 0.25, 2.82, 3.25, ps_text(0.5, 0.43, '#1f4a33', [], { draw: (g, W, H) => mLogo(g, W / 2, H * 0.55, H * 0.6, '#f2f2f0') }), 0.325); }
  if (kind === 'blancp') { frame(); add('raWhite', boxL(a, b, 2.65, 2.75, 0.04, 0.1)); add('raWhite', boxL(a, b, 3.35, 3.95, 0.04, 0.12)); }
  if (kind === 'joaillier' || kind === 'horloger') { frame(); add('raWhite', boxL(a, b, 3.35, 3.95, 0.04, 0.12));
    sign(a + 0.05, b - 0.05, 3.42, 3.92, ps_text(w - 0.1, 0.5, '#f4f4f1', [[kind === 'joaillier' ? 'JOAILLIER' : 'HORLOGER', '#1b1b1b', SERIF, 0.62]], { border: '#dcdcd6' }), 0.125);
    add('spBlack', boxL(a + 0.05, b - 0.05, 2.75, 3.3, 0.04, 0.18));
    sign(a + 0.08, b - 0.08, 2.8, 3.25, ps_text(w - 0.16, 0.45, '#111111', [['Audéon & Durand', '#f2f2f0', ROUND, 0.58, 0.52, false]]), 0.185);
    for (const xx of [a + 0.5, b - 0.5]) { add('spBlack', boxL(xx - 0.02, xx + 0.02, 3.92, 4.02, 0.1, 0.35)); add('spBlack', boxL(xx - 0.06, xx + 0.06, 3.9, 3.95, 0.3, 0.42)); } }   // lampes col de cygne
  if (kind === 'cafe') { add('spStone', boxL(a, b, 3.0, 3.95, 0.04, 0.12));
    sign(a + 0.1, b - 0.1, 3.5, 3.92, ps_text(w - 0.2, 0.42, '#efece4', [['CAFÉ  ✺  BAR', '#3b3b3b', SERIF, 0.62]], { border: '#c9c3b6' }), 0.125);
    add('pubGreen', boxL(a + 0.05, b - 0.05, 2.95, 3.45, 0.04, 0.2));
    sign(a + 0.1, b - 0.1, 3.0, 3.4, ps_text(w - 0.2, 0.4, '#1c3326', [['LE SAINT PIERRE', '#e8dcb8', SERIF, 0.6, 0.55]], { border: '#c9b27a' }), 0.205); }
  if (kind === 'epicerie' || kind === 'cave') { frame(); add('raWhite', boxL(a, b, 2.75, 3.95, 0.04, 0.12)); sign(a + 0.05, b - 0.05, 2.8, 3.92, abcSign(w - 0.1, kind === 'cave' ? 'CAVE À VINS' : 'ÉPICERIE FINE'), 0.125); }
  if (kind === 'edgy') { add('spBlack', boxL(a, b, 3.0, 3.95, 0.04, 0.16));
    sign(a + 0.05, b - 0.05, 3.05, 3.9, ps_text(w - 0.1, 0.85, '#3a2a1f', [['EDGY  CUT', '#d6af5a', SERIF, 0.32, 0.5]], { border: '#a8873e', draw: (g, W, H) => { g.strokeStyle = '#d6af5a'; g.lineWidth = 3; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * W * 0.3, H * 0.5); g.lineTo(W / 2 + s * W * 0.42, H * 0.5); g.stroke(); } } }), 0.165);
    sign(m - 0.6, m + 0.6, 4.55, 4.85, ps_text(1.2, 0.3, '#3a2a1f', [['Coiffure mixte', '#d6af5a', SERIF, 0.55, 0.52, false]], { border: '#a8873e' }), 0.27); }
  if (kind === 'tabac') { add('raWhite', boxL(a, b, 3.0, 3.95, 0.04, 0.12)); sign(a + 0.05, b - 0.05, 3.05, 3.9, ps_text(w - 0.1, 0.85, '#7a1c1c', [['LE VERDUN', '#f2e6c8', SERIF, 0.34, 0.36], ['TABAC · PRESSE', '#f2f2f0', 'Arial', 0.24, 0.74]]), 0.125);
    // « carotte » rouge TABAC en drapeau, visible de loin
    const car = new THREE.Group(); const red = new THREE.MeshStandardMaterial({ color: 0xd2232a, roughness: 0.5, emissive: 0x3a0000 });
    const shape = new THREE.Shape(); shape.moveTo(0, 0.55); shape.lineTo(0.17, 0.42); shape.lineTo(0.17, -0.42); shape.lineTo(0, -0.55); shape.lineTo(-0.17, -0.42); shape.lineTo(-0.17, 0.42); shape.closePath();
    const body = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.08, bevelEnabled: false }).translate(0, 0, -0.04), red); car.add(body);
    const lbl = ps_text(0.3, 0.9, '#d2232a', [], { draw: (g, W, H) => { g.fillStyle = '#ffffff'; g.font = `bold ${W * 0.55}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; 'TABAC'.split('').forEach((ch, i) => g.fillText(ch, W / 2, H * (0.16 + i * 0.17))); } });
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.9), new THREE.MeshStandardMaterial({ map: lbl, roughness: 0.5 })); p.position.z = s * 0.045; if (s < 0) p.rotation.y = Math.PI; car.add(p); }
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.55), new THREE.MeshStandardMaterial({ color: 0x222222, metalness: 0.6, roughness: 0.4 })); arm.position.set(0, 0.6, 0.05); car.add(arm);
    const holder = new THREE.Group(); holder.add(car); car.rotation.y = Math.PI / 2; car.position.set(m, 3.9, 0.55);
    holder.applyMatrix4(M); group.add(holder); }
}

function psStreet(buckets, group, F) {
  const pav = new THREE.MeshStandardMaterial({ map: pavingTex(), roughness: 0.9 });
  const asp = new THREE.MeshStandardMaterial({ map: asphaltTex(), roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const lineW = new THREE.MeshStandardMaterial({ color: 0xeeeeea, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const lineB = new THREE.MeshStandardMaterial({ color: 0x2a6fd6, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const curbM = new THREE.MeshStandardMaterial({ map: graniteTex(), roughness: 0.8 });
  const flat = (x0, x1, d0, d1, y) => new THREE.PlaneGeometry(x1 - x0, d1 - d0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (d0 + d1) / 2);
  const put = (geo, mat, e, uvS, cast = false) => { if (uvS) { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * uvS[0], uv.getY(i) * uvS[1]); } geo.applyMatrix4(edgeM(e)); const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; group.add(m); return m; };
  // trottoir surélevé, chaussée, places en épi
  PS_SIDES.forEach(s => {
    const L = s.x1 - s.x0;
    put(boxL(s.x0, s.x1, 0, CURB_H, 0, s.w - 0.25), pav, s.e, [L / 2, 1.3]);
    put(boxL(s.x0, s.x1, 0, CURB_H + 0.005, s.w - 0.25, s.w), curbM, s.e, [L / 1.5, 1]);
    put(flat(s.x0, s.x1, s.w, s.w + 7.5, 0.02), asp, s.e, [L / 4, 7.5 / 4]);
    for (let x = s.x0 + 0.1; x <= s.x1; x += 2.5) put(flat(x - 0.06, x + 0.06, s.w + 0.15, s.w + 4.9, 0.03), lineW, s.e);
  });
  { const e = SP.ps5, x0 = 0.1, x1 = 3.4, d0 = PS_SIDE + 0.2, d1 = PS_SIDE + 4.9;   // place handicapée (marquage bleu) devant Edgy Cut
    put(flat(x0, x0 + 0.1, d0, d1, 0.035), lineB, e); put(flat(x1 - 0.1, x1, d0, d1, 0.035), lineB, e); put(flat(x0, x1, d1 - 0.1, d1, 0.035), lineB, e);
    const sym = ps_text(1.2, 1.2, 'rgba(0,0,0,0)', [], { draw: (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#2a6fd6'; g.lineWidth = W * 0.05; g.beginPath(); g.arc(W * 0.48, H * 0.6, W * 0.22, 0.2, Math.PI * 1.75); g.stroke(); g.fillStyle = '#2a6fd6'; g.beginPath(); g.arc(W * 0.5, H * 0.18, W * 0.07, 0, 7); g.fill(); g.fillRect(W * 0.46, H * 0.25, W * 0.08, H * 0.3); } });
    put(flat(1.1, 2.3, PS_SIDE + 1.8, PS_SIDE + 3.0, 0.04), new THREE.MeshStandardMaterial({ map: sym, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5 }), e); }
  // voitures
  PS_CARS.forEach(c => {
    const e = psE(c.e), van = c.kind === 'van', L = van ? 5.4 : c.kind === 'twingo' ? 3.65 : 3.95, W = van ? 2.05 : 1.68;
    const [x, n] = raAt(e, c.x, PS_SIDE + 0.45 + L / 2), ang = Math.atan2(-e.nrm[1], -e.nrm[0]) + (rnd() - 0.5) * 0.06;
    const car = raCarAt(x, n, ang, L, W, c.col, van ? 'van' : c.kind, group);
    if (c.box && car) { const bx = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 1.1, 6, 12).rotateZ(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2f2f0, roughness: 0.35 })); bx.scale.set(1, 0.45, 1.2); bx.position.set(-0.1, 1.68, 0); car.add(bx); }   // coffre de toit
  });
  // terrasse du café : plancher, palissade de planches, tables bistrot, chaises noires, parasols fermés, poteaux et guirlandes
  window.__rueSeats = [];                                  // (reconstruit à chaque construction de la ville)
  const T = PS_TER, e = psE(T.e), M = edgeM(e);
  const wood = new THREE.MeshStandardMaterial({ map: woodTex('#a58a68', 'rgba(70,50,35,.7)', 32), roughness: 0.85 });
  const wood2 = new THREE.MeshStandardMaterial({ color: 0x9b7f5e, roughness: 0.85 });
  put(boxL(T.x0, T.x1, 0, 0.12, T.d0, T.d1), wood, e, [(T.x1 - T.x0) / 3, (T.d1 - T.d0) / 2]);
  const plank = (xa, xb, da, db, y) => put(boxL(Math.min(xa, xb), Math.max(xa, xb) + (xa === xb ? 0.05 : 0), y, y + 0.22, Math.min(da, db), Math.max(da, db) + (da === db ? 0.05 : 0)), wood, e, [2, 1], true);
  for (let i = 0; i < 4; i++) { const y = 0.15 + i * 0.27; plank(T.x0, T.x1, T.d1 - 0.05, T.d1 - 0.05, y); plank(T.x0, T.x0, T.d0, T.d1, y); plank(T.x1 - 0.05, T.x1 - 0.05, T.d0, T.d1, y); }
  for (let x = T.x0; x <= T.x1 + 0.01; x += (T.x1 - T.x0) / 4) put(boxL(x - 0.06, x + 0.06, 0, 1.2, T.d1 - 0.12, T.d1), wood2, e, null, true);
  const black = new THREE.MeshStandardMaterial({ color: 0x1d1e20, roughness: 0.5, metalness: 0.3 }), top = new THREE.MeshStandardMaterial({ color: 0xf1eee6, roughness: 0.4 });
  const chairs = [];
  const chair = (x, d, rot) => {
    const g = new THREE.Group();
    g.add(Object.assign(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.42).translate(0, 0.46, 0), black)));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.03).translate(0, 0.7, -0.2).rotateX(-0.08), black));
    for (const [sx, sz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 6).translate(sx, 0.23, sz), black));
    g.position.set(x, 0.12, d); g.rotation.y = rot; g.applyMatrix4(M); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(g);
    const wp = new THREE.Vector3(0, 0.12, 0).applyMatrix4(g.matrix); const fw = new THREE.Vector3(0, 0, 1).applyQuaternion(g.quaternion); chairs.push({ x: wp.x, z: wp.z, yaw: Math.atan2(fw.x, fw.z) });   // regard vers la table
  };
  const table = (x, d) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.03, 20).translate(0, 0.75, 0), top));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8).translate(0, 0.37, 0), black));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.03, 14).translate(0, 0.02, 0), black));
    if (rnd() < 0.7) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.12, 10).translate(0.1, 0.83, 0.05), new THREE.MeshStandardMaterial({ color: 0xe8c86a, transparent: true, opacity: 0.85, roughness: 0.1 })));   // verre
    g.position.set(x, 0.12, d); g.applyMatrix4(M); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(g);
  };
  const rows = [T.d0 + 1.2, T.d0 + 3.2];
  for (let x = T.x0 + 1.0; x < T.x1 - 0.6; x += 1.55) rows.forEach(d => { table(x, d); chair(x - 0.55, d, Math.PI / 2); chair(x + 0.55, d, -Math.PI / 2); });
  // parasols fermés (toile gris anthracite), sur pied
  const cloth = new THREE.MeshStandardMaterial({ color: 0x2f3134, roughness: 0.8 });
  [-3.2, 0.4, 3.4, 6.2].forEach((x, i) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 8).translate(0, 1.5, 0), black));
    g.add(new THREE.Mesh(new THREE.ConeGeometry(0.2, 1.7, 10, 1, true).translate(0, 2.25, 0), cloth));
    g.add(new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.5, 10).rotateX(Math.PI).translate(0, 1.2, 0), cloth));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5).translate(0, 0.04, 0), black));
    g.position.set(x, 0.12, T.d0 + (i % 2 ? 2.2 : 2.3)); g.applyMatrix4(M); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); group.add(g);
  });
  // clients assis (posés par le jeu avec les vrais personnages)
  // v43 : environ la moitié des tables occupées, éparpillées sur les deux rangées ; deux personnes ou une seule par table
  const OCC = { 0: [0, 1], 3: [0, 1], 4: [1], 7: [0, 1], 9: [0], 10: [0, 1], 13: [0, 1] };   // table → chaises occupées (0 = gauche, 1 = droite)
  chairs.forEach((c, i) => { const t = Math.floor(i / 2); if (OCC[t] && OCC[t].includes(i % 2)) window.__rueSeats.push(c); });
  // grands poteaux de bois et guirlandes de fanions colorés
  const poleXs = [T.x0 - 0.05, T.x0 + (T.x1 - T.x0) * 0.5, T.x1 - 0.05];
  poleXs.forEach(x => put(boxL(x - 0.07, x + 0.07, 0, 4.6, T.d1 - 0.1, T.d1 + 0.04), wood2, e, null, true));
  const tri = [], cols = [], C = ['#f08a24', '#f3c623', '#4caf50', '#3f8fd8', '#ec5f9c', '#e94b3c', '#8bc34a'].map(h => new THREE.Color(h));
  const string = (A, B, sag, step = 0.38) => {     // A, B : points (x, y, d) dans le repère de la façade ps4
    const n = Math.max(2, Math.round(Math.hypot(B[0] - A[0], B[2] - A[2]) / step)), pts = [];
    for (let i = 0; i <= n; i++) { const t = i / n; pts.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t - sag * 4 * t * (1 - t), A[2] + (B[2] - A[2]) * t]); }
    for (let i = 0; i < n; i++) {
      const [x0, y0, z0] = pts[i], [x1, y1, z1] = pts[i + 1], mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, my = (y0 + y1) / 2 - 0.3;
      tri.push(x0, y0, z0, x1, y1, z1, mx, my, mz); const c = C[(((i + Math.round(A[0] * 3)) % C.length) + C.length) % C.length]; for (let k = 0; k < 3; k++) cols.push(c.r, c.g, c.b);
    }
    const lg = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(...p))); lg.applyMatrix4(M); group.add(new THREE.Line(lg, new THREE.LineBasicMaterial({ color: 0x222222 })));
  };
  const facadeHooks = [-9, -6, -3, 0, 3, 6, 9, 12];   // crochets sous les balcons (x le long de ps4, prolongé vers ps3 / ps2)
  facadeHooks.forEach((hx, i) => { const px = poleXs[Math.min(2, Math.max(0, Math.round((hx - T.x0) / ((T.x1 - T.x0) / 2))))]; string([hx, 4.25, 0.3], [px, 4.5, T.d1 - 0.05], 0.35); });
  string([-12, 4.3, 0.3], [12, 4.3, 0.3], 0.25, 0.42);   // le long de la façade
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); fg.computeVertexNormals(); fg.applyMatrix4(M);
  group.add(new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 })));
  // panneau « arrêt et stationnement interdits — sauf » + panonceau handicapé, devant la cave à vins
  { const p = raAt(e, 6.9, PS_SIDE - 0.35), grp = new THREE.Group(); grp.position.set(p[0], 0, -p[1]); grp.rotation.y = Math.atan2(e.t[1], e.t[0]);
    grp.add(new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 8).translate(0, 1.45, 0), new THREE.MeshStandardMaterial({ color: 0x55595d, metalness: 0.6, roughness: 0.45 })));
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.32, 24), new THREE.MeshStandardMaterial({ map: noParkTex(true), side: THREE.DoubleSide })); d.position.set(0, 2.55, 0.05); grp.add(d);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.22), new THREE.MeshStandardMaterial({ map: ps_text(0.4, 0.22, '#f6f6f4', [['SAUF  ♿', '#1f4fa0', 'Arial', 0.6]]), side: THREE.DoubleSide })); pl.position.set(0, 2.1, 0.05); grp.add(pl); group.add(grp); }
  // entrée de la rue piétonne (entre Gigg's et Edgy Cut) : borne escamotable à bande blanche, borne de contrôle, potelets, panneaux
  const S0 = [-70.0, -30.8], dir = [-0.772, -0.635], per = [0.635, -0.772];
  const at = (s, o) => F.local(S0[0] + dir[0] * s + per[0] * o, S0[1] + dir[1] * s + per[1] * o);
  const steel = new THREE.MeshStandardMaterial({ color: 0x9a9ea2, metalness: 0.85, roughness: 0.3 }), refl = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x333333, roughness: 0.2 });
  const post = (p, h = 0.95, r = 0.06) => { const g = new THREE.CylinderGeometry(r, r, h, 12).translate(p[0], h / 2, -p[1]); buckets.spBlack.push(g.toNonIndexed()); };
  { const p = at(0, 0); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 20), steel); b.position.set(p[0], 0.275, -p[1]); group.add(b);   // borne escamotable
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.112, 0.06, 20), refl); band.position.set(p[0], 0.45, -p[1]); group.add(band);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 20), steel); ring.position.set(p[0], 0.01, -p[1]); group.add(ring); window.__rueObstacles.push([p[0] - 0.08, -p[1], p[0] + 0.08, -p[1], 0.08, 0.6]); }
  { const p = at(-0.6, 1.9); const g = new THREE.Group(); g.position.set(p[0], 0, -p[1]); g.rotation.y = Math.atan2(dir[1], dir[0]);   // borne de contrôle (interphone / lecteur)
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.6, 0.22).translate(0, 0.8, 0), new THREE.MeshStandardMaterial({ color: 0x1c1d1f, roughness: 0.5, metalness: 0.4 })));
    g.add(new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8).translate(0, 1.5, 0.11), new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xaa0000 })));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.02).translate(0, 1.15, 0.115), new THREE.MeshStandardMaterial({ color: 0x8fb0c8, roughness: 0.2 }))); group.add(g); window.__rueObstacles.push([p[0] - 0.15, -p[1], p[0] + 0.15, -p[1], 0.15, 1.6]); }
  for (let s = -0.5; s <= 9; s += 1.4) for (const o of [-2.6, 2.6]) { const p = at(s, o); post(p); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 1]); }
  { const p = at(-1.2, -3.2), g = new THREE.Group(); g.position.set(p[0], 0, -p[1]);   // poteau indicateur (lames noires), panneau « zone piétonne », affiche
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.8, 8).translate(0, 1.4, 0), new THREE.MeshStandardMaterial({ color: 0x1f1f1f, metalness: 0.5, roughness: 0.5 })));
    [['Château des ducs', 2.55], ['Place Royale', 2.3], ['Cathédrale', 2.05]].forEach(([t, y], i) => { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.03), [0, 1, 2, 3, 4, 5].map(k => new THREE.MeshStandardMaterial(k === 4 || k === 5 ? { map: ps_text(0.9, 0.18, '#1d1d1d', [[(i % 2 ? '◂ ' : '') + t + (i % 2 ? '' : ' ▸'), '#f2f2f0', 'Arial', 0.6]]) } : { color: 0x1d1d1d }))); pl.position.set(i % 2 ? -0.42 : 0.42, y, 0); pl.rotation.y = 0.6 * (i - 1); g.add(pl); });
    const zp = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.55), new THREE.MeshStandardMaterial({ map: ps_text(0.4, 0.55, '#1f4fa0', [['ZONE', '#fff', 'Arial', 0.18, 0.75], ['PIÉTONNE', '#fff', 'Arial', 0.15, 0.9]], { draw: (g2, W, H) => { g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(W * 0.35, H * 0.2, W * 0.07, 0, 7); g2.fill(); g2.fillRect(W * 0.3, H * 0.28, W * 0.1, H * 0.3); g2.beginPath(); g2.arc(W * 0.62, H * 0.25, W * 0.05, 0, 7); g2.fill(); g2.fillRect(W * 0.58, H * 0.31, W * 0.08, H * 0.22); } }), side: THREE.DoubleSide }));
    zp.position.set(0, 1.55, 0.05); g.add(zp); g.rotation.y = Math.atan2(dir[1], dir[0]) + Math.PI / 2; group.add(g); window.__rueObstacles.push([p[0] - 0.05, -p[1], p[0] + 0.05, -p[1], 0.06, 2.8]); }
}

// =====================================================================
// v40 : VOITURES PLUS RÉALISTES — silhouette de profil extrudée et arrondie (capot, pare-brise, toit, hayon), vitres
// teintées, montants, passages de roue, pneus et jantes, phares, feux, calandre, plaques, rétroviseurs.
// Modèles : citadine (308, Clio…), suv (3008), break (V70), monospace (Touran, S-Max), berline, twingo.
// =====================================================================
const CAR_PROFILES = {   // points (x relatif à la longueur, de l'arrière −0,5 à l'avant +0,5 ; y en mètres) ; indices 2 = bas de lunette, 3 = toit arrière, 4 = toit avant, 5 = bas du pare-brise
  citadine: [[-0.5, 0.33], [-0.5, 0.86], [-0.465, 1.03], [-0.39, 1.43], [0.07, 1.46], [0.23, 1.03], [0.47, 0.86], [0.5, 0.62], [0.49, 0.33]],
  twingo: [[-0.5, 0.33], [-0.5, 0.92], [-0.47, 1.06], [-0.4, 1.5], [0.04, 1.53], [0.26, 1.02], [0.46, 0.84], [0.5, 0.6], [0.49, 0.33]],
  suv: [[-0.5, 0.38], [-0.5, 0.98], [-0.47, 1.15], [-0.41, 1.62], [0.1, 1.66], [0.25, 1.15], [0.47, 0.98], [0.5, 0.7], [0.49, 0.38]],
  break: [[-0.5, 0.33], [-0.5, 0.86], [-0.485, 1.0], [-0.46, 1.43], [0.1, 1.45], [0.25, 1.0], [0.47, 0.83], [0.5, 0.6], [0.49, 0.33]],
  monospace: [[-0.5, 0.34], [-0.5, 0.95], [-0.48, 1.1], [-0.45, 1.6], [0.06, 1.66], [0.3, 1.05], [0.47, 0.9], [0.5, 0.64], [0.49, 0.34]],
  berline: [[-0.5, 0.33], [-0.5, 0.88], [-0.38, 0.98], [-0.27, 1.41], [0.08, 1.44], [0.23, 1.0], [0.47, 0.83], [0.5, 0.6], [0.49, 0.33]],
  van: [[-0.5, 0.4], [-0.5, 2.25], [-0.485, 2.36], [-0.47, 2.42], [0.19, 2.42], [0.21, 2.36], [0.47, 1.08], [0.5, 0.78], [0.49, 0.4]],   // v42 : fourgon (vitres de cabine ajoutées à part)
};
const CAR_ENV = (() => {   // reflets : ciel clair en haut, façades beiges à l'horizon, chaussée sombre en bas (équirectangulaire)
  const [c, g] = cnv(512, 256); const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0, '#9ec3ea'); gr.addColorStop(0.42, '#e9eef2'); gr.addColorStop(0.5, '#cdbfa6'); gr.addColorStop(0.56, '#8d8576'); gr.addColorStop(0.62, '#4a4a4a'); gr.addColorStop(1, '#2a2a2a');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  for (let x = 0; x < 512; x += 18 + rnd() * 30) { const h = 20 + rnd() * 30; g.fillStyle = `rgba(${200 + rnd() * 30},${185 + rnd() * 25},${160 + rnd() * 20},.85)`; g.fillRect(x, 128 - h, 14 + rnd() * 20, h); }
  const t = tex(c); t.mapping = THREE.EquirectangularReflectionMapping; return t;
})();
const CAR_MAT = {
  glass: new THREE.MeshPhysicalMaterial({ color: 0x1b242b, roughness: 0.06, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMap: CAR_ENV, envMapIntensity: 1.2 }),
  tyre: new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.92 }),
  rim: new THREE.MeshStandardMaterial({ color: 0xc4c7ca, roughness: 0.25, metalness: 0.9, envMap: CAR_ENV }),
  dark: new THREE.MeshStandardMaterial({ color: 0x0f1012, roughness: 0.7 }),
  head: new THREE.MeshStandardMaterial({ color: 0xf4f6f8, emissive: 0x2a2a2a, roughness: 0.1, metalness: 0.4 }),
  tail: new THREE.MeshStandardMaterial({ color: 0xb0141e, emissive: 0x300004, roughness: 0.25 }),
  plate: new THREE.MeshStandardMaterial({ map: (() => { const [c, g] = cnv(256, 56); g.fillStyle = '#f7f7f4'; g.fillRect(0, 0, 256, 56); g.fillStyle = '#1f47a8'; g.fillRect(0, 0, 26, 56); g.fillRect(230, 0, 26, 56); g.fillStyle = '#222'; g.font = 'bold 34px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AB-123-CD', 128, 30); return tex(c); })(), roughness: 0.5 }),
};
function raCarAt(x, n, ang, L, W, col, kind, group) {
  const P = CAR_PROFILES[kind] || CAR_PROFILES.citadine, pt = i => [P[i][0] * L, P[i][1]];
  const bev = 0.06, body = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.3, metalness: 0.5, clearcoat: 0.9, clearcoatRoughness: 0.1, envMap: CAR_ENV, envMapIntensity: 0.9 });
  const car = new THREE.Group();
  const extr = (pts, depth, b = bev) => { const s = new THREE.Shape(); pts.forEach(([px, py], i) => i ? s.lineTo(px, py) : s.moveTo(px, py)); s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: depth - 2 * b, bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 6 }).translate(0, 0, -(depth - 2 * b) / 2); };
  const add = (geo, mat, cast = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; car.add(m); return m; };
  // caisse (sous la ligne de ceinture) et pavillon vitré
  const chaikin = (p, it) => { for (let k = 0; k < it; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } p = q; } return p; };   // coins arrondis
  const lower = chaikin([pt(0), pt(1), pt(2), [pt(2)[0] + 0.3, pt(2)[1] + 0.005], [pt(5)[0] - 0.3, pt(5)[1] + 0.005], pt(5), pt(6), pt(7), pt(8)], 2);
  add(extr(lower, W, 0.08), body);
  const belt = (P[2][1] + P[5][1]) / 2, gh = [pt(2), pt(3), pt(4), pt(5)];
  add(extr(chaikin(gh, 1), W * 0.86, 0.035), CAR_MAT.glass);
  // toit, montants (pare-brise, milieu, arrière) en couleur de caisse
  const [rx, ry] = pt(3), [fx, fy] = pt(4), [wx, wy] = pt(5), [bx, by] = pt(2);
  add(extr([[rx + 0.02, ry - 0.07], [rx, ry + 0.015], [fx, fy + 0.015], [fx + 0.03, fy - 0.07]], W * 0.88, 0.02), body);
  const pillar = (ax, ay, cx, cy, wdt) => { const dx = cx - ax, dy = cy - ay, l = Math.hypot(dx, dy), nx = -dy / l * wdt, ny = dx / l * wdt; return extr([[ax, ay], [cx, cy], [cx + nx, cy + ny], [ax + nx, ay + ny]], W * 0.875, 0.01); };
  add(pillar(wx, wy, fx, fy, 0.07), body); add(pillar(rx, ry, bx, by, 0.09), body);
  if (kind === 'van') {                                     // fourgon : pare-brise sur la pente avant, vitres latérales de cabine
    const [sx, sy] = pt(5), [hx, hy] = pt(6), dx = hx - sx, dy = hy - sy, l = Math.hypot(dx, dy), nx = dy / l * 0.1, ny = -dx / l * 0.1;
    const a0 = [sx + dx * 0.08, sy + dy * 0.08], a1 = [sx + dx * 0.62, sy + dy * 0.62];
    add(extr([[a0[0], a0[1]], [a1[0], a1[1]], [a1[0] + nx, a1[1] + ny], [a0[0] + nx, a0[1] + ny]], W * 0.9, 0.01), CAR_MAT.glass);
    add(extr([[L * 0.1, 1.45], [L * 0.1, 2.15], [sx + dx * 0.1 - 0.05, 2.15], [sx + dx * 0.58 - 0.1, 1.45]], W + 0.18, 0.01), CAR_MAT.glass);
  }
  const mx = (wx + bx) / 2 - L * 0.04; if (kind !== 'van') add(new THREE.BoxGeometry(0.09, (fy + ry) / 2 - belt, W * 0.875).translate(mx, belt + ((fy + ry) / 2 - belt) / 2, 0), body);
  // roues : passages sombres, pneus, jantes à branches
  const r = kind === 'suv' ? 0.36 : 0.32, axF = L * 0.5 - (kind === 'suv' ? 0.92 : 0.82), axR = -L * 0.5 + (kind === 'berline' || kind === 'break' ? 0.95 : 0.78);
  for (const ax of [axF, axR]) {
    add(new THREE.CylinderGeometry(r + 0.07, r + 0.07, W + 0.014, 20, 1, false, -Math.PI / 2, Math.PI).rotateX(Math.PI / 2).translate(ax, r + 0.02, 0), CAR_MAT.dark, false);
    for (const s of [-1, 1]) {
      const z = s * (W / 2 - 0.085);
      add(new THREE.CylinderGeometry(r, r, 0.2, 22).rotateX(Math.PI / 2).translate(ax, r, z), CAR_MAT.tyre);
      add(new THREE.CylinderGeometry(r * 0.66, r * 0.66, 0.02, 20).rotateX(Math.PI / 2).translate(ax, r, z + s * 0.101), CAR_MAT.rim, false);
      for (let k = 0; k < 5; k++) { const a = k * 2 * Math.PI / 5; add(new THREE.BoxGeometry(0.045, r * 0.6, 0.012).rotateZ(a).translate(ax + Math.sin(a) * r * 0.3, r + Math.cos(a) * r * 0.3, z + s * 0.113), CAR_MAT.dark, false); }
      add(new THREE.CylinderGeometry(r * 0.16, r * 0.16, 0.03, 12).rotateX(Math.PI / 2).translate(ax, r, z + s * 0.116), CAR_MAT.rim, false);
    }
  }
  // boucliers, calandre, phares, feux, plaques, rétroviseurs, poignées
  const fH = P[7][1], rearX = -L / 2 - bev, frontX = L / 2 + bev;   // le biseau élargit la caisse de « bev »
  add(new THREE.BoxGeometry(0.1, 0.14, W - 0.1).translate(frontX - 0.02, P[8][1] + 0.08, 0), CAR_MAT.dark);
  add(new THREE.BoxGeometry(0.1, 0.14, W - 0.1).translate(rearX + 0.02, P[0][1] + 0.08, 0), CAR_MAT.dark);
  add(new THREE.BoxGeometry(0.05, 0.2, W * 0.42).translate(frontX + 0.005, fH - 0.02, 0), CAR_MAT.dark, false);
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(0.1, 0.12, 0.42).rotateY(s * 0.25).translate(frontX - 0.03, fH + 0.1, s * (W / 2 - 0.3)), CAR_MAT.head, false);
    add(new THREE.BoxGeometry(0.06, 0.13, 0.36).translate(rearX + 0.01, P[1][1] - 0.08, s * (W / 2 - 0.25)), CAR_MAT.tail, false);
    add(new THREE.BoxGeometry(0.16, 0.1, 0.12).translate(wx - 0.02, belt + 0.08, s * (W / 2 + 0.05)), body);
    add(new THREE.BoxGeometry(0.15, 0.03, 0.02).translate(mx + 0.4, belt - 0.12, s * (W / 2 + 0.005)), CAR_MAT.dark, false);
    add(new THREE.BoxGeometry(0.15, 0.03, 0.02).translate(mx - 0.45, belt - 0.12, s * (W / 2 + 0.005)), CAR_MAT.dark, false);
  }
  add(new THREE.PlaneGeometry(0.52, 0.11).rotateY(Math.PI / 2).translate(frontX + 0.035, P[8][1] + 0.2, 0), CAR_MAT.plate, false);
  add(new THREE.PlaneGeometry(0.52, 0.11).rotateY(-Math.PI / 2).translate(rearX - 0.035, P[0][1] + 0.32, 0), CAR_MAT.plate, false);
  car.position.set(x, 0, -n); car.rotation.y = ang; group.add(car);
  return car;
}

// v13 : hauteurs du parvis sud fixées dès le chargement (avant que le jeu construise la ville)
parvisF();

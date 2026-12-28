// Le geste : le chemin de la lampe, écrit à la main point par point, du premier au dernier écran.
// Un point = [x, y, z, lumière, taille de la lampe]. Lumière proche de 0 : la lampe est masquée.
import * as THREE from "three";
import { LARGEURS, SIGNES } from "./alphabet.js";

export const N = 3072;
export const FOV = 35;
export const DEPART = new THREE.Vector3(0, 0, 10);
const DEMI = Math.tan((FOV * Math.PI) / 360);

// Lettres d'un seul trait, dans une case de 1 sur 1 (0,0 en bas à gauche). [u, v, lumière, profondeur]
const D = [
  [0.03, -0.02, 0.9, 0], [0.02, 0.25, 1, 0.1], [0.0, 0.6, 1, 0.1], [0.02, 0.93, 1, 0], [0.05, 1.0, 1, 0], [0.12, 1.02, 1, 0],
  [0.42, 1.02, 1, -0.3], [0.74, 0.93, 1, -0.8], [0.96, 0.69, 1, -1.2], [0.99, 0.42, 1, -1.2], [0.85, 0.16, 1, -0.9],
  [0.56, 0.0, 1, -0.4], [0.2, -0.03, 0.95, 0], [-0.08, -0.06, 0.4, 0.2], [-0.1, -0.16, 0.08, 0.4], [0.3, -0.26, 0.05, 0.6],
];
const E = [
  [0.1, -0.24, 0.03, 0.7], [0.92, -0.17, 0.02, 0.6], [1.12, -0.05, 0.02, 0.5], [0.97, 0.0, 0.85, 0.4], [0.5, -0.02, 1, 0.1], [0.12, 0.0, 1, 0], [0.04, 0.03, 1, 0],
  [0.0, 0.25, 0.9, 0], [0.02, 0.44, 0.9, 0], [0.06, 0.49, 0.95, 0], [0.4, 0.52, 0.95, -0.2], [0.8, 0.52, 0.9, -0.4], [0.83, 0.54, 0.5, -0.4], [0.4, 0.56, 0.22, -0.1],
  [0.06, 0.57, 0.5, 0], [0.0, 0.64, 0.95, 0], [-0.01, 0.8, 1, 0], [0.04, 0.98, 1, 0], [0.12, 1.01, 1, 0], [0.55, 1.03, 1, 0.2], [0.95, 1.05, 0.95, 0.4],
];
const V = [
  [0.02, 1.02, 1, 0.2], [0.07, 0.95, 1, 0.2], [0.27, 0.47, 1, -0.2], [0.455, 0.045, 1, -0.6], [0.5, -0.02, 1, -0.7], [0.545, 0.045, 1, -0.7],
  [0.74, 0.5, 1, -0.3], [0.95, 1.0, 0.95, 0.2],
];

// Convertit un point de l'écran d'ouverture (-1 à 1) en point de l'espace, à une distance donnée.
const ecran = (x, y, dist, aspect) => [x * DEMI * aspect * dist, y * DEMI * dist, DEPART.z - dist];

export function composer(aspect, annee) {
  const haut = aspect < 0.8;
  const pts = [];
  // Où écrire le mot à l'ouverture.
  const c = haut
    ? { x0: -0.76, x1: 0.8, y0: 0.36, y1: 0.74, d: 10, lampe: 0.17 }
    : { x0: -0.88, x1: 0.8, y0: 0.2, y1: 0.74, d: 10, lampe: 0.17 };
  const larg = haut ? [0.2, 0.165, 0.2, 0.2] : [0.225, 0.18, 0.215, 0.215];
  // Les deux V respirent : on doit lire quatre lettres, pas un W.
  const reste = 1 - larg.reduce((a, b) => a + b), vides = haut ? [0.36, 0.24, 0.4] : [0.3, 0.2, 0.5];
  const debut = (i) => larg.slice(0, i).reduce((a, b) => a + b, 0) + vides.slice(0, i).reduce((a, b) => a + b, 0) * reste;
  const H = (c.y1 - c.y0) * DEMI * c.d;
  const prof = haut ? [9.7, 10.6, 10.1, 11.2] : [9.2, 10.8, 9.7, 11.6];
  const lettre = (forme, i) => {
    const x = debut(i);
    for (const [u, v, l, z] of forme) {
      const [X, Y] = [c.x0 + (c.x1 - c.x0) * (x + u * larg[i]), c.y0 + (c.y1 - c.y0) * v];
      const d = prof[i] + z * (haut ? 0.5 : 1);
      pts.push([...ecran(X, Y, d, aspect), l, (H * c.lampe * d) / c.d * (l < 0.35 ? 0.45 : 1)]);
    }
  };
  const E1 = (x, y, d, l, t) => pts.push([...ecran(x, y, d, aspect), l, t * H * c.lampe]);

  // 1. La lampe quitte la photo, passe près de nous, puis va écrire.
  if (haut) {
    E1(0.4, 0.13, 11.8, 0.1, 0.5); E1(-0.1, 0.12, 11.6, 0.6, 0.6); E1(-0.55, 0.15, 11.2, 0.9, 0.7); E1(-1.1, 0.13, 10.2, 0.9, 0.7); E1(-1.4, 0.24, 9.4, 0.5, 0.6); E1(-1.15, 0.33, 9.5, 0.4, 0.5);
  } else {
    E1(0.2, 0.04, 12.2, 0.1, 0.5); E1(-0.08, 0.03, 11.9, 0.7, 0.8); E1(-0.36, 0.06, 11.4, 1, 1); E1(-0.66, 0.02, 10.6, 1, 1); E1(-0.95, -0.02, 9.6, 0.9, 0.95); E1(-1.24, 0.04, 8.8, 0.4, 0.7); E1(-1.16, 0.15, 8.9, 0.4, 0.7);
  }
  lettre(D, 0); lettre(E, 1); lettre(V, 2);
  pts.push([...ecran(c.x0 + (c.x1 - c.x0) * (debut(3) - (reste * vides[2]) / 2), c.y0 + (c.y1 - c.y0) * 1.12, 10.6, aspect), 0.02, H * c.lampe * 0.5]);
  lettre(V, 3);
  const finMot = pts.length - 1;

  // 2. Elle repart vers le fond, au-dessus de la photo.
  const w = haut ? 0.45 : 1;
  const P = (x, y, z, l, t) => pts.push([x * w, y, z, l, t]);
  // À la fin du mot, la main masque la lampe : rien ne traverse le dernier V.
  pts.push([...ecran(haut ? 0.98 : 0.94, haut ? 0.95 : 1.0, 11.4, aspect), 0.03, H * c.lampe * 0.4]); P(7.8, 5.2, -1.6, 0.8, 0.36); P(6.4, 6.4, -5, 0.8, 0.4); P(4.8, 6.6, -8.4, 0.75, 0.42); P(1.4, 5.0, -11.5, 0.8, 0.4); P(-1.2, 3.1, -13.6, 0.85, 0.4);
  // 3. Elle tourne autour du portrait : derrière l'épaule, puis devant le buste.
  const cx = haut ? 0.35 : 2.35;
  const Q = (x, y, z, l, t) => pts.push([cx + x * (haut ? 0.72 : 1), y + (haut ? 0.5 : 0), z, l, t * (haut ? 0.8 : 1)]);
  Q(-2.6, 1.7, -16.4, 0.95, 0.34); Q(-1.5, 0.9, -18.75, 1, 0.34); Q(0.6, 0.55, -18.95, 1, 0.34); Q(2.4, 0.2, -18.5, 1, 0.34); Q(2.9, -0.7, -17, 1, 0.34);
  const bas = haut ? 0.2 : 0;
  Q(1.5, -1.35 + bas, -16.2, 1, 0.24); Q(-0.7, -1.5 + bas, -16.1, 1, 0.22); Q(-2.5, -1.15 + bas, -16.5, 0.8, 0.22); Q(-3.4, -0.5, -16.9, 0.35, 0.24);
  // 4. Elle trace la première année.
  const an = haut ? { x: -0.98, y: 1.3, l: 0.4, h: 0.72, e: 0.12, z: -16.4, t: 0.13 } : { x: -3.95, y: -0.12, l: 0.7, h: 1.78, e: 0.2, z: -17.2, t: 0.23 };
  let premier = true, decale = 0;
  [...String(annee)].forEach((n, i) => {
    const largeur = LARGEURS[n] ?? 1;
    const X = an.x + (an.l + an.e) * i - decale;
    const forme = SIGNES[n];
    decale += an.l * (1 - largeur) * 0.95;
    if (premier) { pts.push([X - 0.5, an.y + an.h * 0.4, an.z, 0.06, an.t * 0.4]); premier = false; }
    else pts.push([X - an.e * 0.6, an.y + an.h * 0.55, an.z - 0.4, 0.03, an.t * 0.4]);
    for (const [u, v, l] of forme) pts.push([X + u * an.l * largeur, an.y + v * an.h, an.z + Math.sin(i * 1.7) * 0.5, l, an.t]);
  });
  const finAnnee = pts.length - 1;
  // 5. L'année écrite, la main masque la lampe et s'en va.
  P(haut ? -1.2 : 0.4, -1.3, -16.2, 0.02, 0.2); P(haut ? -1.6 : 2.4, -2.4, -15, 0.02, 0.2); P(-2, -3.2, -13, 0.02, 0.2);
  return { pts, finMot, finAnnee, haut };
}

/* ---------- Du geste au tableau de mesures ---------- */

// Courbe lisse qui passe par tous les points, sans boucle parasite dans les angles.
function centripete(p0, p1, p2, p3, u, k) {
  const e = (a, b) => Math.max(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) ** 0.5, 1e-3);
  const t0 = 0, t1 = e(p0, p1), t2 = t1 + e(p1, p2), t3 = t2 + e(p2, p3), t = t1 + (t2 - t1) * u;
  const a1 = p0[k] + ((p1[k] - p0[k]) * (t - t0)) / (t1 - t0), a2 = p1[k] + ((p2[k] - p1[k]) * (t - t1)) / (t2 - t1), a3 = p2[k] + ((p3[k] - p2[k]) * (t - t2)) / (t3 - t2);
  const b1 = a1 + ((a2 - a1) * (t - t0)) / (t2 - t0), b2 = a2 + ((a3 - a2) * (t - t1)) / (t3 - t1);
  return b1 + ((b2 - b1) * (t - t1)) / (t2 - t1);
}
const alea = (n) => { const x = Math.sin(n * 91.345) * 47453.5453; return x - Math.floor(x); };
const bruit = (x) => { const i = Math.floor(x), f = x - i, s = f * f * (3 - 2 * f); return alea(i) * (1 - s) + alea(i + 1) * s; };

// Le grand geste de l'ouverture, avec ses repères.
export function mesurer(aspect, annee) {
  const { pts, finMot, finAnnee, haut } = composer(aspect, annee), m = mesurerPoints(pts, N);
  return { ...m, haut, finMot: m.indice(finMot), finAnnee: m.indice(finAnnee) };
}

export function mesurerPoints(pts, N, tremble = 1) {
  // Échantillons fins, puis pas régulier.
  const fins = [], PAR = 48;
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const p = [pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, pts.length - 1)]];
    if (i === 0) p[0] = pts[1].map((v, k) => 2 * pts[0][k] - v);
    if (i === pts.length - 2) p[3] = pts[i].map((v, k) => 2 * pts[i + 1][k] - v);
    for (let j = 0; j < PAR; j++) {
      const u = j / PAR, s = u * u * (3 - 2 * u);
      const f = [0, 1, 2].map((k) => centripete(...p, u, k));
      f.push(p[1][3] * (1 - s) + p[2][3] * s, p[1][4] * (1 - s) + p[2][4] * s, i + u);
      if (fins.length) { const a = fins.at(-1); total += Math.hypot(f[0] - a[0], f[1] - a[1], f[2] - a[2]); }
      f.push(total);
      fins.push(f);
    }
  }
  const pos = [], repere = [];
  for (let i = 0, j = 0; i < N; i++) {
    const but = (total * i) / (N - 1);
    while (j < fins.length - 2 && fins[j + 1][6] < but) j++;
    const a = fins[j], b = fins[j + 1], f = Math.min(1, (but - a[6]) / Math.max(b[6] - a[6], 1e-6));
    pos.push(a.map((v, k) => v + (b[k] - v) * f));
    repere.push(pos[i][5]);
  }
  const pas = total / (N - 1);
  // La main va moins vite dans les virages : la pellicule y reçoit plus de lumière.
  const vitesse = pos.map((p, i) => {
    const a = pos[Math.max(i - 5, 0)], b = pos[Math.min(i + 5, N - 1)];
    const v1 = [p[0] - a[0], p[1] - a[1], p[2] - a[2]], v2 = [b[0] - p[0], b[1] - p[1], b[2] - p[2]];
    const n1 = Math.hypot(...v1) || 1, n2 = Math.hypot(...v2) || 1;
    const cos = (v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2]) / n1 / n2;
    const courbure = Math.acos(Math.min(1, Math.max(-1, cos))) / (5 * pas);
    return Math.min(1.35, Math.max(0.3, (0.5 / (courbure + 0.12)) ** 0.34));
  });
  const tab = new Float32Array(N * 2 * 4), temps = new Float32Array(N);
  let t = 0;
  for (let i = 0; i < N; i++) {
    let v = 0, n = 0;
    for (let k = -9; k <= 9; k++) { const j = i + k; if (j >= 0 && j < N) { v += vitesse[j]; n++; } }
    v /= n;
    // La lampe masquée va vite d'une lettre à l'autre.
    t += (pas / v) * (pos[i][3] < 0.2 ? 0.45 : 1);
    temps[i] = t;
    const p = pos[i], x = i * pas;
    // Tremblé de la main : lent et ample, puis fin et rapide.
    const tr = (f, a, g) => (bruit(x * f + g) - 0.5) * a;
    const T = p[4] * 0.42 * tremble;
    tab.set([p[0] + tr(0.9, T, 0) + tr(4.1, T * 0.12, 9), p[1] + tr(1.1, T, 40) + tr(4.7, T * 0.14, 70), p[2] + tr(0.7, T * 2, 80), p[3] * p[3] * (0.62 / v ** 1.25) * (0.3 + 1.7 * bruit(x * 0.8 + 5) ** 1.8)], i * 4);
    // Direction de la lampe : tenue de biais, elle tourne à peine.
    const ang = 0.98 + (bruit(x * 0.16 + 20) - 0.5) * 0.9, l = p[4] * (0.82 + 0.4 * bruit(x * 0.5 + 60));
    tab.set([Math.cos(ang) * l, Math.sin(ang) * l, (bruit(x * 0.21 + 33) - 0.5) * l * 1.3, l], (N + i) * 4);
  }
  const indice = (point) => { let i = 0; while (i < N - 1 && repere[i] < point) i++; return i; };
  return { tab, temps, pas, indice, pts };
}

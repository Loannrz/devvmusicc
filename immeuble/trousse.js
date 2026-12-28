// La trousse du maquettiste : des formes simples, coupées et collées.
// Le même code tourne dans la page et dans le calcul de lumière (calcul/calculer.mjs) :
// rien ici ne doit dépendre du navigateur ni d'un vrai hasard.
import { ShapeUtils, Vector2 } from "three";

export const MAT = { papier: 0, bois: 1, laiton: 2, photo: 3, lampe: 4, tissu: 5, ondule: 6, plexi: 7, noir: 8, sol: 9, damier: 10, parquet: 11 };

const lineaire = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const teinte = (hex) => [1, 3, 5].map((i) => lineaire(parseInt(hex.slice(i, i + 2), 16) / 255));

// Hasard reproductible : même graine, même maquette.
export function hasard(graine) {
  let s = graine | 0;
  return (a = 0, b = 1) => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return a + (b - a) * (((t ^ (t >>> 14)) >>> 0) / 4294967296);
  };
}

const croix = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const moins = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const unite = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

export function creerTrousse(densite = 60) {
  const pos = [], nor = [], col = [], inf = [], uv = [], cu = [], idx = [];
  const cartes = [], lampes = [], formes = new Map(); // une forme déjà découpée ressert
  // Position courante (matrice 3x4) et réglages courants.
  let T = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
  let piece = 0, finesse = 1;

  const point = ([x, y, z]) => [
    T[0] * x + T[1] * y + T[2] * z + T[3], T[4] * x + T[5] * y + T[6] * z + T[7], T[8] * x + T[9] * y + T[10] * z + T[11]];
  const sens = ([x, y, z]) => unite([T[0] * x + T[1] * y + T[2] * z, T[4] * x + T[5] * y + T[6] * z, T[8] * x + T[9] * y + T[10] * z]);
  const echelle = () => Math.hypot(T[0], T[4], T[8]);

  // place({x,y,z, ry, rz, rx, e}, () => ...) : dessine dans un repère posé ailleurs.
  function place({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, e = 1 }, fn) {
    const avant = T;
    const [cx, sx, cy, sy, cz, sz] = [Math.cos(rx), Math.sin(rx), Math.cos(ry), Math.sin(ry), Math.cos(rz), Math.sin(rz)];
    const m = [
      cy * cz, -cy * sz, sy,
      cx * sz + sx * sy * cz, cx * cz - sx * sy * sz, -sx * cy,
      sx * sz - cx * sy * cz, sx * cz + cx * sy * sz, cx * cy].map((v) => v * e);
    const [a, b] = [avant, m];
    T = [];
    for (let l = 0; l < 3; l++) {
      for (let c = 0; c < 3; c++) T.push(a[l * 4] * b[c] + a[l * 4 + 1] * b[3 + c] + a[l * 4 + 2] * b[6 + c]);
      T.push(a[l * 4] * x + a[l * 4 + 1] * y + a[l * 4 + 2] * z + a[l * 4 + 3]);
    }
    fn();
    T = avant;
  }
  function dans(id, f, fn) {
    const [p, q] = [piece, finesse];
    piece = id; finesse = f;
    fn();
    piece = p; finesse = q;
  }

  function sommet(p, n, c, o, u, v, a, b) {
    pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); col.push(c[0], c[1], c[2]);
    inf.push(o.mat ?? 0, o.piece ?? piece, o.force ?? 1);
    uv.push(u, v); cu.push(a, b);
    return pos.length / 3 - 1;
  }
  const couleur = (o) => (typeof o.c === "string" ? teinte(o.c) : o.c ?? [0.8, 0.77, 0.72]);

  function carte(type, su, sv, o, reste) {
    if (o.mat === MAT.plexi || o.mat === MAT.lampe) return;
    const d = densite * finesse * (o.d ?? 1) * echelle();
    const cote = (s) => Math.min(2000, Math.max(2, Math.round(s * d) + 1));
    cartes.push({ type, w: cote(su), h: cote(sv), nom: o.nom, ...reste });
  }

  // Une surface en grille. us et vs : distances en mètres le long des deux bords.
  function grille(us, vs, fn, o = {}, normale) {
    const c = couleur(o), nu = us.length, nv = vs.length, v0 = pos.length / 3;
    const su = us[nu - 1] || 1e-3, sv = vs[nv - 1] || 1e-3;
    const pts = [];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) pts.push(point(fn(i, j)));
    // Le sens de rotation suit la normale voulue.
    const milieu = (Math.floor((nv - 1) / 2)) * nu + Math.floor((nu - 1) / 2);
    const g = croix(moins(pts[milieu + 1], pts[milieu]), moins(pts[milieu + nu], pts[milieu]));
    const nm = normale(Math.floor((nu - 1) / 2), Math.floor((nv - 1) / 2));
    const nn = sens(nm);
    const direct = g[0] * nn[0] + g[1] * nn[1] + g[2] * nn[2] >= 0;
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
      const a = us[i] / su, b = vs[j] / sv;
      const t = o.uv ? [o.uv[0] + (o.uv[2] - o.uv[0]) * a, o.uv[1] + (o.uv[3] - o.uv[1]) * b] : o.fil ? [vs[j] + (o.du ?? 0), us[i]] : [us[i] + (o.du ?? 0), vs[j]];
      sommet(pts[j * nu + i], sens(normale(i, j)), c, o, t[0], t[1], a, b);
    }
    const t0 = idx.length / 3;
    for (let j = 0; j < nv - 1; j++) for (let i = 0; i < nu - 1; i++) {
      const a = v0 + j * nu + i, b = a + 1, d = a + nu, e = d + 1;
      direct ? idx.push(a, b, d, b, e, d) : idx.push(a, d, b, b, d, e);
    }
    carte(0, su, sv, o, { v0, n: nu * nv, nu, nv, t0, nt: idx.length / 3 - t0 });
  }

  // Un rectangle : coin, deux bords, normale.
  function plan(p, a, b, o) {
    const la = Math.hypot(...a), lb = Math.hypot(...b), n = unite(croix(a, b));
    grille([0, la], [0, lb], (i, j) => [p[0] + a[0] * i + b[0] * j, p[1] + a[1] * i + b[1] * j, p[2] + a[2] * i + b[2] * j], o, () => n);
    if (o.nom) cartes[cartes.length - 1].cadre = [...point(p).slice(0, 2), la, lb]; // un mur nommé prête sa lumière aux objets mobiles
  }

  // Une boîte posée : centre x et z, bas y. o.sauf : faces inutiles (x X y Y z Z, majuscule = côté positif).
  function boite(x, y, z, w, h, p, o = {}) {
    const s = o.sauf ?? "", x0 = x - w / 2, x1 = x + w / 2, z0 = z - p / 2, z1 = z + p / 2, y1 = y + h;
    const f = (n) => ({ ...o, ...(o.faces?.[n] ?? {}) });
    if (!s.includes("Z")) plan([x0, y, z1], [w, 0, 0], [0, h, 0], f("Z"));
    if (!s.includes("z")) plan([x1, y, z0], [-w, 0, 0], [0, h, 0], f("z"));
    if (!s.includes("X")) plan([x1, y, z1], [0, 0, -p], [0, h, 0], f("X"));
    if (!s.includes("x")) plan([x0, y, z0], [0, 0, p], [0, h, 0], f("x"));
    if (!s.includes("Y")) plan([x0, y1, z1], [w, 0, 0], [0, 0, -p], f("Y"));
    if (!s.includes("y")) plan([x0, y, z0], [w, 0, 0], [0, 0, p], f("y"));
  }

  // Une forme découpée dans une planche. contours : [bord, trou, trou...] en [x, y]. Avant en z1, arrière en z0.
  function decoupe(contours, z0, z1, o = {}) {
    if (!formes.has(contours)) {
      const ferme = contours.map((c, k) => {
        const pts = c.map(([x, y]) => new Vector2(x, y));
        if (ShapeUtils.isClockWise(pts) !== k > 0) pts.reverse();
        return pts;
      });
      formes.set(contours, { ferme, tris: ShapeUtils.triangulateShape(ferme[0], ferme.slice(1)) });
    }
    const { ferme, tris } = formes.get(contours);
    const tous = ferme.flat();
    let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
    for (const p of tous) { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }
    const [w, h] = [x1 - x0, y1 - y0];
    const face = (z, n, oo) => {
      const v0 = pos.length / 3, t0 = idx.length / 3, c = couleur(oo);
      for (const p of tous) {
        const a = (p.x - x0) / w, b = (p.y - y0) / h, m = oo.uv;
        sommet(point([p.x, p.y, z]), sens([0, 0, n]), c, oo, m ? m[0] + (m[2] - m[0]) * a : p.x, m ? m[1] + (m[3] - m[1]) * b : p.y, a, b);
      }
      for (const [a, b, d] of tris) n > 0 ? idx.push(v0 + a, v0 + b, v0 + d) : idx.push(v0 + a, v0 + d, v0 + b);
      carte(1, w, h, oo, { v0, n: tous.length, nu: 0, nv: 0, t0, nt: tris.length, cadre: oo.nom && [x0, y0, w, h] });
    };
    const s = o.sauf ?? "";
    if (!s.includes("Z")) face(z1, 1, { ...o, ...(o.avant ?? {}) });
    if (!s.includes("z")) face(z0, -1, { ...o, ...(o.arriere ?? {}) });
    // Les tranches, avec un angle vif ou doux selon la courbure.
    ferme.forEach((pts, k) => {
      const ot = { ...o, uv: undefined, ...(o.tranche ?? {}), ...(o.tranches?.[k] ?? {}) };
      if (ot.rien) return;
      const n = pts.length;
      const nr = pts.map((p, i) => { const q = pts[(i + 1) % n], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l, l]; });
      let i0 = 0;
      const doux = (i) => { const a = nr[(i - 1 + n) % n], b = nr[i % n]; return a[0] * b[0] + a[1] * b[1] > 0.8; };
      for (let i = 0; i < n; i++) if (!doux(i)) { i0 = i; break; }
      for (let i = 0; i < n;) {
        let j = i + 1;
        while (j < n && doux(i0 + j)) j++;
        const suite = [];
        let l = 0;
        const us = [0];
        for (let q = i; q <= j; q++) { suite.push(pts[(i0 + q) % n]); if (q < j) us.push((l += nr[(i0 + q) % n][2])); }
        const normale = (q) => {
          const a = nr[(i0 + i + Math.max(q - 1, 0)) % n], b = nr[(i0 + i + Math.min(q, j - i - 1)) % n];
          return [a[0] + b[0], a[1] + b[1], 0];
        };
        grille(us, [0, z1 - z0], (a, b) => [suite[a].x, suite[a].y, b ? z1 : z0], ot, normale);
        i = j;
      }
    });
  }

  // Une pièce tournée autour de l'axe y. profil : [[rayon, hauteur], ...] de bas en haut.
  function tour(profil, n, o = {}) {
    const us = [], rmax = Math.max(...profil.map((p) => p[0]));
    const arc = o.arc ?? Math.PI * 2;
    for (let i = 0; i <= n; i++) us.push((i / n) * arc * rmax);
    // Un angle marqué du profil coupe la surface en deux.
    const bouts = [];
    let k = 0;
    for (let i = 1; i < profil.length; i++) {
      const fin = i === profil.length - 1;
      let vif = fin;
      if (!fin && !o.lisse) {
        const a = unite([profil[i][0] - profil[i - 1][0], profil[i][1] - profil[i - 1][1], 0]), b = unite([profil[i + 1][0] - profil[i][0], profil[i + 1][1] - profil[i][1], 0]);
        vif = a[0] * b[0] + a[1] * b[1] < 0.8;
      }
      if (vif) { bouts.push(profil.slice(k, i + 1)); k = i; }
    }
    const signe = o.dedans ? -1 : 1;
    for (const b of bouts) {
      const vs = [0];
      for (let j = 1; j < b.length; j++) vs.push(vs[j - 1] + Math.hypot(b[j][0] - b[j - 1][0], b[j][1] - b[j - 1][1]));
      const nor2 = b.map((_, j) => {
        const p = b[Math.max(j - 1, 0)], q = b[Math.min(j + 1, b.length - 1)];
        const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
        return [dy * signe, -dx * signe];
      });
      grille(us, vs, (i, j) => { const t = (i / n) * arc; return [Math.cos(t) * b[j][0], b[j][1], -Math.sin(t) * b[j][0]]; }, o,
        (i, j) => { const t = (i / n) * arc; return [Math.cos(t) * nor2[j][0], nor2[j][1], -Math.sin(t) * nor2[j][0]]; });
    }
  }
  const cylindre = (r, h, n, o = {}) => tour([...(o.creux ? [] : [[0.0001, 0]]), [r, 0], [o.r2 ?? r, h], ...(o.creux ? [] : [[0.0001, h]])], n, o);
  const boule = (r, n, o = {}) => {
    const p = [];
    const m = Math.max(4, n >> 1);
    for (let i = 0; i <= m; i++) { const a = -Math.PI / 2 + (Math.PI * i) / m; p.push([Math.max(1e-4, Math.cos(a) * r), Math.sin(a) * r]); }
    tour(p, n, { ...o, lisse: true });
  };

  // Un fil, une tige, un câble qui suit des points.
  function fil(points, r, n = 6, o = {}) {
    const m = points.length, cadres = [];
    let ref = [0, 0, 1];
    const us = [];
    for (let i = 0; i <= n; i++) us.push((i / n) * Math.PI * 2 * r);
    const vs = [0];
    for (let j = 0; j < m; j++) {
      const t = unite(moins(points[Math.min(j + 1, m - 1)], points[Math.max(j - 1, 0)]));
      if (j === 0 && Math.abs(t[2]) > 0.9) ref = [1, 0, 0];
      const b = unite(croix(t, ref));
      ref = unite(croix(b, t));
      cadres.push([ref, b]);
      if (j) vs.push(vs[j - 1] + Math.hypot(...moins(points[j], points[j - 1])));
    }
    const dir = (i, j) => { const a = (i / n) * Math.PI * 2, [u, v] = cadres[j], c = Math.cos(a), s = Math.sin(a); return [u[0] * c + v[0] * s, u[1] * c + v[1] * s, u[2] * c + v[2] * s]; };
    grille(us, vs, (i, j) => { const d = dir(i, j), p = points[j]; return [p[0] + d[0] * r, p[1] + d[1] * r, p[2] + d[2] * r]; }, o, dir);
  }
  const tige = (a, b, r, o = {}, n = 6) => fil([a, b], r, n, o);

  /* Lampes : seulement pour le calcul. Leur corps visible est dessiné à part, en matière "lampe". */
  const lampe = (type, p, c, force, o = {}) => {
    const rgb = (typeof c === "string" ? teinte(c) : c).map((v) => v * force);
    const e = echelle();
    lampes.push({ type, p: point(p), n: sens(o.n ?? [0, -1, 0]), u: (o.u ?? [0, 0, 0]).map((v) => v * e), v: (o.v ?? [0, 0, 0]).map((v) => v * e), r: (o.r ?? 0.05) * e, rgb, c0: o.c0 ?? 0.9, c1: o.c1 ?? 0.7, piece });
  };

  // Range toutes les cartes de lumière dans une seule image.
  function ranger(largeur, marge = 2) {
    const ordre = cartes.map((c, i) => i).sort((a, b) => cartes[b].h - cartes[a].h || cartes[b].w - cartes[a].w || a - b);
    let x = 0, y = 0, hauteur = 0;
    for (const i of ordre) {
      const c = cartes[i], [w, h] = [c.w + marge * 2, c.h + marge * 2];
      if (x + w > largeur) { x = 0; y += hauteur; hauteur = 0; }
      c.x = x + marge; c.y = y + marge;
      x += w;
      hauteur = Math.max(hauteur, h);
    }
    return y + hauteur;
  }

  return { MAT, pos, nor, col, inf, uv, cu, idx, cartes, lampes, place, dans, grille, plan, boite, decoupe, tour, cylindre, boule, fil, tige, lampe, ranger, point };
}

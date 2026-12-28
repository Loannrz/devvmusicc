// Construit la maquette à part, pour ne jamais bloquer la page.
import { construire } from "./batiment.js";

const m = construire(), n = m.pos.length / 3, lum = new Float32Array(n * 2);
for (const c of m.cartes) for (let i = c.v0; i < c.v0 + c.n; i++) {
  lum[i * 2] = (c.x + 0.5 + m.cu[i * 2] * (c.w - 1)) / m.largeur;
  lum[i * 2 + 1] = (c.y + 0.5 + m.cu[i * 2 + 1] * (c.h - 1)) / m.hauteur;
}
for (let i = 0; i < n; i++) if (m.inf[i * 3] === m.MAT.photo) m.uv[i * 2 + 1] = 1 - m.uv[i * 2 + 1];
// Où trouver la lumière d'un mur nommé : { x, y, w, h } dans l'image, et son cadre en mètres.
const murs = {};
for (const c of m.cartes) if (c.nom) murs[c.nom] = { u: (c.x + 0.5) / m.largeur, v: (c.y + 0.5) / m.hauteur, du: (c.w - 1) / m.largeur, dv: (c.h - 1) / m.hauteur, cadre: c.cadre };
const plein = [], clair = [];
for (let i = 0; i < m.idx.length; i += 3) (m.inf[m.idx[i] * 3] === m.MAT.plexi ? clair : plein).push(m.idx[i], m.idx[i + 1], m.idx[i + 2]);
const r = {
  position: new Float32Array(m.pos), normal: Int8Array.from(m.nor, (v) => Math.round(v * 127)), couleur: Uint8Array.from(m.col, (v) => Math.round(Math.sqrt(v) * 255)),
  info: new Float32Array(m.inf), uv: new Float32Array(m.uv), lum, index: new Uint32Array(plein.concat(clair)), plein: plein.length, clair: clair.length, murs,
};
postMessage(r, [r.position, r.normal, r.couleur, r.info, r.uv, r.lum, r.index].map((t) => t.buffer));

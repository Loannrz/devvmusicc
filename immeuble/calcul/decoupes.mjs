// Prépare la planche de photos (public/immeuble/planche.webp) et les contours à découper (immeuble/traces.js).
// node immeuble/calcul/decoupes.mjs <dossier des portraits détourés en png> <dossier de travail>
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { forme } from "./contours.mjs";

const [, , masques, travail] = process.argv;
const ici = (c) => fileURLToPath(new URL(c, import.meta.url));
const COTE = 2048;
const planche = Buffer.alloc(COTE * COTE * 3, 235);
const brut = (args, taille) => execFileSync("ffmpeg", ["-loglevel", "error", ...args, "-f", "rawvideo", "-"], { maxBuffer: taille + 1e6 });

/* ---------- DEVV en carton, avec une fine marge blanche ---------- */

const devv = {};
const poser = (src, w, x, y) => { for (let j = 0; j < src.length / 3 / w; j++) src.copy(planche, ((y + j) * COTE + x) * 3, j * w * 3, (j + 1) * w * 3); };
[["7827", 1.8], ["7862", 1.16], ["8304", 1.8], ["8403", 1.8]].forEach(([nom, taille], k) => {
  const png = `${masques}/studio-${nom}.png`, [W, H] = [1400, 2096];
  const plein = brut(["-i", png, "-pix_fmt", "rgba"], W * H * 4);
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (plein[(j * W + i) * 4 + 3] > 128) { x0 = Math.min(x0, i); x1 = Math.max(x1, i); y0 = Math.min(y0, j); y1 = Math.max(y1, j); }
  const marge = 12, [mw, mh] = [512 - marge * 2, 800 - marge * 2];
  const e = Math.min(mw / (x1 - x0), mh / (y1 - y0)), w = Math.round((x1 - x0) * e), h = Math.round((y1 - y0) * e);
  const img = brut(["-i", png, "-vf", `crop=${x1 - x0}:${y1 - y0}:${x0}:${y0},scale=${w}:${h}:flags=lanczos`, "-pix_fmt", "rgba"], w * h * 4);
  const [cw, ch] = [512, 800], ox = (cw - w) >> 1, oy = ch - marge - h;
  const rayon = Math.max(3, Math.round((0.02 * h) / taille)), champ = new Float32Array(cw * ch), cell = Buffer.alloc(cw * ch * 3, 238);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = (j * w + i) * 4, q = (j + oy) * cw + i + ox, a = img[p + 3] / 255;
    // Le détourage rend des couleurs déjà multipliées par la transparence.
    for (let c = 0; c < 3; c++) cell[q * 3 + c] = Math.min(255, img[p + c] * (a < 1 ? a : 1) + 238 * (1 - a));
    if (a > 0.5) for (let y = -rayon - 1; y <= rayon + 1; y++) for (let x = -rayon - 1; x <= rayon + 1; x++) {
      const n = q + y * cw + x, d = rayon + 0.4137 - Math.hypot(x, y);
      if (n >= 0 && n < champ.length) champ[n] = Math.max(champ[n], Math.min(1, Math.max(0, d)));
    }
  }
  poser(cell, cw, k * 512, 0);
  const f = forme(champ, cw, ch, 0.6, 260), m = h / taille;
  const xs = f[0].map((p) => p[0]), ys = f[0].map((p) => p[1]), [a0, a1, b0, b1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  devv[nom] = {
    uv: [k * 512 + a0 + 0.5, b1 + 0.5, k * 512 + a1 + 0.5, b0 + 0.5].map((v, i) => +(i % 2 ? 1 - v / COTE : v / COTE).toFixed(5)),
    forme: f.map((c) => c.map((p) => [Math.round(((p[0] - (a0 + a1) / 2) / m) * 1000), Math.round(((b1 - p[1]) / m) * 1000)])),
  };
});

/* ---------- Photos à encadrer : fichier, cadrage [x, y, largeur] en fractions ---------- */

const photo = (f, x, y, l, cell) => ({ f, x, y, l, cell });
const V = [0, 341, 682, 1023, 1364, 1705];
const L = [0, 512, 1024, 1536];
const liste = {
  a: photo("photos/club-2511f", 0.2, 0.225, 0.47, [V[0], 800, 341, 448]),
  b: photo("photos/club-2511d", 0.2, 0.29, 0.46, [V[1], 800, 341, 448]),
  c: photo("photos/club-2601d", 0.23, 0.335, 0.385, [V[2], 800, 341, 448]),
  d: photo("photos/club-2605b", 0.16, 0.24, 0.8, [V[3], 800, 341, 448]),
  e: photo("photos/club-2612c", 0.2, 0.3, 0.62, [V[4], 800, 341, 448]),
  f: photo("photos/club-2602", 0.0, 0.08, 1, [V[5], 800, 341, 448]),
  g: photo("photos/club-2511e", 0.2, 0.28, 0.46, [V[0], 1248, 341, 448]),
  h: photo("photos/club-2511a", 0, 0.1, 1, [V[1], 1248, 341, 448]),
  i: photo("photos/club-2601a", 0.05, 0.15, 0.95, [V[2], 1248, 341, 448]),
  j: photo("photos/studio-8697", 0.05, 0.02, 0.95, [V[3], 1248, 341, 448]),
  k: photo("photos/studio-8026", 0, 0.2, 1, [V[4], 1248, 341, 448]),
  l: photo("photos/club-2601f", 0.1, 0.18, 0.85, [V[5], 1248, 341, 448]),
  m: photo("photos/club-2601c", 0, 0.28, 1, [L[0], 1696, 512, 352]),
  n: photo("photos/club-2612b", 0, 0.42, 1, [L[1], 1696, 512, 352]),
  o: photo("photos/club-2612a", 0, 0.38, 1, [L[2], 1696, 512, 352]),
  p: photo("photos/club-2511b", 0, 0.28, 1, [L[3], 1696, 512, 352]),
};
const photos = {};
for (const [k, { f, x, y, l, cell: [cx, cy, w, h] }] of Object.entries(liste)) {
  const img = brut(["-i", ici(`../../public/commun/${f}.webp`), "-vf", `crop=iw*${l}:iw*${l}*${h}/${w}:iw*${x}:ih*${y},scale=${w}:${h}:flags=lanczos`, "-pix_fmt", "rgb24"], w * h * 3);
  poser(img, w, cx, cy);
  const moy = [0, 0, 0];
  for (let i = 0; i < img.length; i++) moy[i % 3] += (img[i] / 255) ** 2.2;
  photos[k] = { uv: [cx + 1, cy + h - 1, cx + w - 1, cy + 1].map((v, i) => +(i % 2 ? 1 - v / COTE : v / COTE).toFixed(5)), moyenne: moy.map((v) => +(v / (img.length / 3)).toFixed(3)), format: +(w / h).toFixed(3) };
}
writeFileSync(`${travail}/planche.ppm`, Buffer.concat([Buffer.from(`P6\n${COTE} ${COTE}\n255\n`), planche]));
execFileSync("cwebp", ["-quiet", "-m", "6", "-sharp_yuv", "-q", "80", `${travail}/planche.ppm`, "-o", ici("../../public/immeuble/planche.webp")]);

writeFileSync(ici("../traces.js"), `// Fichier fabriqué par calcul/decoupes.mjs. Longueurs en millimètres, pieds à zéro.
export const DEVV = ${JSON.stringify(devv)};
export const PHOTOS = ${JSON.stringify(photos)};
`);

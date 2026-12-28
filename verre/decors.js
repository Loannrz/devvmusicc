// Ce qui passe derrière le verre : grands mots et bandes de photos, dessinés une fois puis libérés.
import * as THREE from "three";
import { limiter } from "../src/attente.js";

const LIMITE = 8192;
const crayon = document.createElement("canvas").getContext("2d");
const police = (p, h) => `${p} ${h}px Archivo, "Arial Narrow", Arial`;
export const chasse = (texte, p) => { crayon.font = police(p, 100); return crayon.measureText(texte).width / 100; };
export const LARGE = "800 ultra-expanded", ETROIT = "800 ultra-condensed", FIN = "300 normal";
export const chargerPolices = () => limiter(Promise.all([LARGE, ETROIT, FIN].map((p) => document.fonts.load(`${p} 100px Archivo`, "DEVV 0123")))).catch(() => {});

// Une bande de cases. Chaque case : { textes: [ligne, ...], p: police }. Les mesures sont en hauteurs de lettre.
// jambage = place sous la ligne pour les g et les p. large = largeur imposée d'une case, sinon la largeur du mot plus un vide.
export function bande(cases, { vide = 0.45, large, enColonne = false, interligne = 0.76, jambage = 0 } = {}) {
  const lignes = Math.max(...cases.map((c) => c.textes.length)), haut = lignes * interligne + 0.06 + jambage;
  let pos = 0;
  const places = cases.map((c) => {
    const l = Math.max(...c.textes.map((t) => chasse(t, c.p))), pas = large ?? l + vide;
    const place = { x: pos + pas / 2, l };
    pos += pas;
    return place;
  });
  const L = enColonne ? Math.max(...places.map((p) => p.l)) + 0.1 : pos, H = enColonne ? cases.length * (large ?? 1) : haut;
  const dessiner = (corps) => {
    const h = Math.min(corps, LIMITE / L, LIMITE / H), c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = Math.round(L * h); c.height = Math.round(H * h);
    x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#fff"; x.textAlign = "center";
    cases.forEach((k, i) => {
      x.font = police(k.p, h);
      const cx = enColonne ? c.width / 2 : places[i].x * h, y0 = enColonne ? (i + 0.5) * (large ?? 1) * h + 0.345 * h : (0.03 + 0.72) * h;
      k.textes.forEach((t, j) => x.fillText(t, cx, y0 + j * interligne * h));
    });
    const t = new THREE.CanvasTexture(c);
    t.format = THREE.RedFormat; // un seul canal suffit pour un mot
    t.generateMipmaps = true;
    return t;
  };
  return { L, H, places, dessiner };
}

const lireImage = async (adresse) => createImageBitmap(await limiter(fetch(adresse).then((r) => r.blob())));

// Photos posées dans des cases régulières : une rangée, une colonne (parRang 1) ou une grille. Le vide autour reste transparent.
export async function planche(adresses, { l, h, pasX = l, pasY = h, parRang = adresses.length }) {
  const c = document.createElement("canvas"), x = c.getContext("2d");
  // Beaucoup de photos : tout rétrécit ensemble pour tenir dans la toile.
  const k = Math.min(1, LIMITE / (pasX * parRang), LIMITE / (pasY * Math.ceil(adresses.length / parRang)));
  l *= k; h *= k; pasX *= k; pasY *= k;
  c.width = pasX * parRang; c.height = pasY * Math.ceil(adresses.length / parRang);
  for (const [i, a] of adresses.entries()) {
    const im = await lireImage(a), vise = l / h, sh = Math.min(im.height, im.width / vise), sw = sh * vise;
    x.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, (i % parRang) * pasX + (pasX - l) / 2, Math.floor(i / parRang) * pasY + (pasY - h) / 2, l, h);
    im.close();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.premultiplyAlpha = true; t.generateMipmaps = true;
  return t;
}

// Les pochettes et les étiquettes, dessinées sur place à partir de contenu.js.
// Une famille : grands aplats, bandes du pull, une seule police très serrée, photo pleine ou en deux tons.
// Toutes les mesures sont sur une feuille de 1000 par 1000.
import { CanvasTexture, SRGBColorSpace } from "three";
import { limiter } from "../src/attente.js";
import { annees, choisir, contenu, langueActuelle, petitEcran, t } from "../src/commun.js";

export const TONS = { nuit: "#06281f", bouteille: "#0b4a36", emeraude: "#0f9d62", cobalt: "#2243d6", papier: "#dcded8", acide: "#e4f222" };
const ETROIT = "800 100px BricoEtroit";
const HAUT = 0.7; // hauteur d'une capitale par rapport à la taille de la police

const photos = new Map();
function charger(src) {
  if (!photos.has(src)) photos.set(src, limiter(new Promise((ok, non) => { const i = new Image(); i.onload = () => ok(i); i.onerror = non; i.src = src; })));
  return photos.get(src);
}
// Une image absente laisse son aplat de couleur : la pochette reste belle, le reste de la page aussi.
const vide = Object.assign(document.createElement("canvas"), { width: 8, height: 8 });
const ouVide = (src) => charger(src).catch(() => vide);
export const polices = () => limiter(Promise.all(["800 80px BricoEtroit", "800 80px Brico", "500 40px Brico"].map((f) => document.fonts.load(f, "DEVV 2026")))).catch(() => {});

async function logo(c, x, y, l, couleur) {
  const im = await ouVide("/commun/logo.svg"), k = document.createElement("canvas");
  k.width = 1794; k.height = 342;
  const g = k.getContext("2d");
  g.drawImage(im, -3, -3, 1800, 348); g.globalCompositeOperation = "source-in"; g.fillStyle = couleur; g.fillRect(0, 0, 1794, 342);
  c.drawImage(k, x, y, l, (l * 342) / 1794);
}

const aplat = (c, couleur, x, y, l, h) => { c.fillStyle = couleur; c.fillRect(x, y, l, h); };

// Un texte réglé pour remplir une largeur, sans dépasser une hauteur de capitale. (x, y) = bas à gauche.
function plein(c, texte, x, y, l, h, couleur, police = ETROIT) {
  c.font = police.replace("100px", "200px");
  const m = c.measureText(texte), large = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const taille = Math.min((200 * l) / large, h / HAUT);
  c.font = police.replace("100px", `${taille}px`); c.fillStyle = couleur;
  c.fillText(texte, x + c.measureText(texte).actualBoundingBoxLeft, y);
  return taille * HAUT;
}

// Deux tons : les noirs deviennent « sombre », les blancs « clair ».
function deuxTons(c, im, [sx, sy, sl, sh], [x, y, l, h], sombre, clair, eclat = 0) {
  c.save(); c.beginPath(); c.rect(x, y, l, h); c.clip();
  c.drawImage(im, sx, sy, sl, sh, x, y, l, h);
  c.globalCompositeOperation = "saturation"; aplat(c, "#808080", x, y, l, h);
  if (eclat) { c.globalCompositeOperation = "color-dodge"; aplat(c, `rgb(${eclat} ${eclat} ${eclat})`, x, y, l, h); }
  c.globalCompositeOperation = "multiply"; aplat(c, clair, x, y, l, h);
  c.globalCompositeOperation = "lighten"; aplat(c, sombre, x, y, l, h);
  c.restore();
}

const DESSINS = {
  async devv(c) {
    c.drawImage(await ouVide("/vinyle/portrait.webp"), 220, 0, 780, 1000);
    aplat(c, TONS.cobalt, 0, 0, 220, 1000);
    c.save(); c.translate(0, 1000); c.rotate(-Math.PI / 2);
    await logo(c, 34, 22, 932, TONS.papier);
    c.restore();
  },
  async annees(c) {
    const im = await ouVide("/vinyle/annees.webp"), liste = annees(), h = 1000 / liste.length, l = 610;
    liste.forEach((a, i) => {
      const [fond, encre] = i % 2 ? [TONS.cobalt, TONS.papier] : [TONS.papier, TONS.cobalt];
      aplat(c, fond, 0, i * h, l, h + 1);
      plein(c, String(a.annee), 26, (i + 1) * h - 24, l - 52, h - 48, encre);
    });
    deuxTons(c, im, [305, 0, 390, 1000], [l, 0, 1000 - l, 1000], "#07382a", "#5fe0a4");
  },
  async clubs(c) {
    deuxTons(c, await ouVide("/vinyle/clubs.webp"), [0, 0, 800, 800], [0, 0, 1000, 1000], "#041f3a", "#cfe0d8");
    aplat(c, TONS.emeraude, 0, 0, 1000, 270);
    plein(c, t("titreClubs"), 28, 230, 944, 190, TONS.nuit);
  },
  async artistes(c) {
    aplat(c, TONS.papier, 0, 0, 1000, 1000);
    const pas = 1000 / contenu.talent.length;
    contenu.talent.forEach((a, i) => plein(c, choisir(a.nom), 28, (i + 1) * pas - 22, 944, pas - 40, i % 2 ? TONS.emeraude : TONS.nuit));
  },
  async dates(c) { aplat(c, TONS.nuit, 0, 0, 1000, 1000); plein(c, t("menuDates"), 28, 420, 944, 380, TONS.emeraude); },
  async sons(c) { for (let i = 0; i < 6; i++) aplat(c, i % 2 ? TONS.emeraude : TONS.cobalt, 0, (i * 1000) / 6, 1000, 168); },
};

// Étiquettes : le trou est au centre, l'anneau pressé à 35 % du bord.
async function etiquette(c, fond, encre) {
  aplat(c, fond, 0, 0, 1000, 1000);
  await logo(c, 190, 218, 620, encre);
  aplat(c, encre, 0, 618, 1000, 6);
  contenu.styles.forEach((s, i) => plein(c, choisir(s), 270, 700 + i * 78, 460, 50, encre, "800 100px Brico"));
}

// n = côté en pixels pour 1000 unités. l et h : format de la feuille.
export const toile = async (n, dessiner, l = 1000, h = 1000) => {
  const k = document.createElement("canvas"), e = (petitEcran.matches ? Math.min(n, 1024) : n) / 1000;
  k.width = Math.round(l * e); k.height = Math.round(h * e);
  const c = k.getContext("2d"); c.imageSmoothingQuality = "high"; c.scale(e, e);
  await dessiner(c);
  const x = new CanvasTexture(k); x.colorSpace = SRGBColorSpace; x.anisotropy = 8;
  return x;
};
export const dessinPochette = (id, n) => toile(n, DESSINS[id]);
export const dessinEtiquette = (fond, encre, n = 640) => toile(n, (c) => etiquette(c, fond, encre));

// Remplit un cadre avec une image, sans la déformer. fx, fy : partie gardée (0 = gauche ou haut).
export function couvrir(c, im, x, y, l, h, fx = 0.5, fy = 0.5) {
  const e = Math.max(l / im.width, h / im.height), sl = l / e, sh = h / e;
  c.drawImage(im, (im.width - sl) * fx, (im.height - sh) * fy, sl, sh, x, y, l, h);
}
const partie = (im, l, h, fx = 0.5, fy = 0.5) => { const e = Math.max(l / im.width, h / im.height); return [(im.width - l / e) * fx, (im.height - h / e) * fy, l / e, h / e]; };
// Une photo absente ne casse rien : l'aplat reste.
const photo = (src) => charger(src).catch(() => null);

/* ---------- Une double pochette par année ---------- */

// papier de la page de texte, encre, noir et blanc des photos en deux tons
// page : un ton plus clair que la couverture, pour garder les petits textes lisibles à l'ombre
export const ANNEES = [
  { fond: TONS.papier, encre: "#1a35ad", tranche: TONS.papier, tons: ["#0a1a6b", "#dfe4ea"], couverture: "" },
  { fond: TONS.cobalt, encre: TONS.papier, tranche: TONS.cobalt, tons: ["#06281f", "#bfe3cf"] },
  { fond: TONS.emeraude, page: "#1fbb78", encre: TONS.nuit, tranche: TONS.emeraude, tons: ["#04211a", "#7fe0ae"] },
];
export const GRANDE = { fond: TONS.nuit, encre: TONS.acide, tranche: TONS.nuit, tons: ["#04160f", "#dfe6c4"] };
const media = (a, reste = "") => `/media/annees/${a.annee}${reste}.jpg`;

export const dessinAnnee = {
  avant: (a, s) => toile(768, async (c) => {
    aplat(c, s.fond, 0, 0, 1000, 1000);
    const im = await photo(media(a, s.couverture ?? "-2"));
    if (im) deuxTons(c, im, partie(im, 1000, 690, 0.5, 0.25), [0, 0, 1000, 690], ...s.tons, 120);
    plein(c, String(a.annee), 30, 966, 940, 246, s.encre);
  }),
  photo: (a, s) => toile(1024, async (c) => {
    aplat(c, s.encre, 0, 0, 1000, 1000);
    const im = await photo(media(a)); if (im) couvrir(c, im, 0, 0, 1000, 1000, 0.5, a.grand ? 0.35 : 0.3);
  }),
  // le haut reste libre : le texte de la page vient s'y imprimer
  texte: (a, s) => toile(1024, async (c) => {
    aplat(c, s.page ?? s.fond, 0, 0, 1000, 1000);
    const [b, d] = await Promise.all([photo(media(a, "-2")), photo(media(a, "-3"))]), y = 640;
    if (b) deuxTons(c, b, partie(b, 400, 360, 0.5, 0.2), [0, y, 400, 360], ...s.tons);
    if (d) couvrir(c, d, 400, y, 600, 360, 0.5, 0.25);
  }),
  // la tranche : le nom, l'année, écrits de haut en bas
  tranche: (a, s) => toile(1536, async (c) => {
    aplat(c, s.fond, 0, 0, 1000, 56);
    await logo(c, 26, 17, 116, s.encre);
    plein(c, String(a.annee), 200, 44, 300, 32, s.encre, "800 100px Brico");
    for (let i = 0; i < 3; i++) aplat(c, s.encre, 960 - i * 14, 0, 6, 56);
  }, 1000, 56),
};
// Les mots des autres tranches du bac : le nom et les styles, rien d'inventé.
export const dessinMots = () => toile(1024, (c) => {
  c.clearRect(0, 0, 1000, 160);
  [contenu.nom, ...contenu.styles.map(choisir)].slice(0, 4).forEach((m, i) => plein(c, m, 4, i * 40 + 30, 900, 21, "#fff", "700 100px Brico"));
}, 1000, 160);

/* ---------- Clubs : une affiche par club, cinq compositions ---------- */

// Un texte écrit à la verticale, de bas en haut, qui remplit une bande.
function debout(c, texte, x, y, l, h, couleur) { c.save(); c.translate(x + l, y + h); c.rotate(-Math.PI / 2); plein(c, texte, 0, 0, h, l, couleur); c.restore(); }
// Un nom étiré en hauteur et en largeur pour remplir exactement une boîte.
function etirer(c, nom, x, y, l, h, couleur) {
  c.save(); c.font = ETROIT.replace("100px", "200px");
  const w = c.measureText(nom), large = w.actualBoundingBoxRight + w.actualBoundingBoxLeft;
  c.translate(x, y + h); c.scale(l / large, h / w.actualBoundingBoxAscent); c.fillStyle = couleur; c.fillText(nom, w.actualBoundingBoxLeft, 0); c.restore();
}
const AFFICHES = [
  // la photo entière, le nom qui la traverse en bas
  async (c, nom, im) => {
    aplat(c, TONS.cobalt, 0, 0, 1000, 1000);
    if (im) deuxTons(c, im, partie(im, 1000, 1000, 0.5, 0.35), [0, 0, 1000, 1000], "#0b1a7a", "#e6e8e2");
    plein(c, nom, 28, 968, 944, 270, TONS.papier);
  },
  // le nom debout, la photo en colonne
  async (c, nom, im) => {
    aplat(c, TONS.papier, 0, 0, 1000, 1000);
    if (im) deuxTons(c, im, partie(im, 560, 1000, 0.5, 0.4), [440, 0, 560, 1000], "#052a1e", "#c9ecd6", 90);
    debout(c, nom, 44, 30, 350, 940, TONS.emeraude);
  },
  // la photo dans un disque
  async (c, nom, im) => {
    aplat(c, TONS.emeraude, 0, 0, 1000, 1000);
    c.save(); c.beginPath(); c.arc(500, 372, 338, 0, 7); c.clip();
    aplat(c, TONS.nuit, 0, 0, 1000, 1000); if (im) deuxTons(c, im, partie(im, 676, 676, 0.5, 0.3), [162, 34, 676, 676], "#06281f", "#eceee6", 140);
    c.restore();
    plein(c, nom, 28, 970, 944, 225, TONS.nuit);
  },
  // le nom répété, une ligne sur deux en creux, la photo derrière
  async (c, nom, im) => {
    aplat(c, TONS.nuit, 0, 0, 1000, 1000);
    if (im) deuxTons(c, im, partie(im, 1000, 1000, 0.5, 0.45), [0, 0, 1000, 1000], "#06281f", "#e4f222", 110);
    aplat(c, TONS.nuit, 0, 0, 1000, 214); aplat(c, TONS.nuit, 0, 786, 1000, 214);
    plein(c, nom, 28, 186, 944, 158, TONS.acide); plein(c, nom, 28, 972, 944, 158, TONS.acide);
  },
  // le nom étiré sur la moitié de la feuille
  async (c, nom, im) => {
    aplat(c, TONS.papier, 0, 0, 1000, 1000);
    etirer(c, nom, 30, 30, 940, 400, TONS.cobalt);
    if (im) couvrir(c, im, 0, 462, 1000, 538, 0.5, 0.42); else aplat(c, TONS.cobalt, 0, 462, 1000, 538);
  },
];
export const TRANCHES_CLUBS = [TONS.cobalt, TONS.papier, TONS.emeraude, TONS.nuit, TONS.papier];
export const dessinClub = (nom, src, i) => toile(1152, async (c) => {
  const im = src && (await photo(src));
  await AFFICHES[i % AFFICHES.length](c, nom, im);
});

/* ---------- Artistes : étiquettes de 45 tours ---------- */

export const QUARANTE_CINQ = [
  { fond: TONS.papier, encre: TONS.nuit, absorbe: [2.6, 0.42, 1.5], ombre: [0.02, 0.3, 0.1] }, // émeraude
  { fond: TONS.acide, encre: TONS.nuit, absorbe: null },
  { fond: TONS.papier, encre: TONS.cobalt, absorbe: [2.6, 1.5, 0.16], ombre: [0.03, 0.09, 0.5] }, // cobalt
  { fond: TONS.emeraude, encre: TONS.nuit, absorbe: [0.34, 0.30, 0.42], ombre: [0.3, 0.33, 0.28] }, // presque clair
  { fond: TONS.cobalt, encre: TONS.papier, absorbe: null },
  { fond: TONS.nuit, encre: TONS.papier, absorbe: [1.9, 0.75, 0.55], ombre: [0.05, 0.22, 0.26] }, // canard
];
export const dessin45 = ({ fond, encre }) => toile(768, async (c) => {
  aplat(c, fond, 0, 0, 1000, 1000);
  aplat(c, encre, 0, 0, 1000, 300);
  await logo(c, 335, 105, 330, fond);
  contenu.styles.forEach((s, i) => plein(c, choisir(s), 330, 806 + i * 58, 340, 34, encre, "800 100px Brico"));
});

/* ---------- Platine ---------- */

const mois = (d) => new Intl.DateTimeFormat(langueActuelle() === "en" ? "en-GB" : "fr-FR", { month: "long" }).format(d.quand);
const PAIRES = [[TONS.papier, TONS.cobalt], [TONS.emeraude, TONS.nuit], [TONS.cobalt, TONS.papier], [TONS.nuit, TONS.papier]];
// Une date, une étiquette : le jour au-dessus du trou, le mois en dessous.
export const dessinDate = (d, i, n) => toile(n, async (c) => {
  const [fond, encre] = PAIRES[i % PAIRES.length];
  aplat(c, fond, 0, 0, 1000, 1000);
  const j = String(d.quand.getDate());
  c.save(); c.font = ETROIT.replace("100px", "470px"); c.textAlign = "center"; c.fillStyle = encre; c.fillText(j, 500, 432); c.restore();
  const m = mois(d); c.font = ETROIT.replace("100px", "200px");
  const l = Math.min(600, c.measureText(m).width * 1.02); plein(c, m, 500 - l / 2, 735, l, 150, encre);
  aplat(c, encre, 0, 508, 440, 5); aplat(c, encre, 560, 508, 440, 5);
  const a = String(d.quand.getFullYear()); plein(c, a, 420, 868, 160, 62, encre);
});
export const dessinPiste = (p, i) => toile(1024, async (c) => {
  const [fond, encre] = [[TONS.acide, TONS.nuit], [TONS.papier, TONS.emeraude], [TONS.cobalt, TONS.papier]][i % 3];
  aplat(c, fond, 0, 0, 1000, 1000);
  await logo(c, 190, 218, 620, encre);
  aplat(c, encre, 0, 618, 1000, 6);
  if (!p) return; // aucun morceau : l'étiquette ne porte que le logo
  plein(c, choisir(p.titre), 190, 716, 620, 58, encre);
  plein(c, p.duree, 420, 830, 160, 62, encre);
});
// Tout ce qui est imprimé sur la plaque d'aluminium. 1000 unités = 45 cm ; le centre du plateau est en (406.7, 388.9).
export const dessinPlaque = () => toile(1536, async (c) => {
  const k = 1000 / 4.5, X = (x) => (x - 0.42 + 2.25) * k, Y = (z) => (z + 1.75) * k, encre = "rgba(8,20,16,.86)";
  c.clearRect(0, 0, 1000, 778); c.fillStyle = c.strokeStyle = encre;
  c.lineWidth = 1.4;
  // repères de la réglette
  for (let i = -8; i <= 8; i++) { const z = 0.74 + i * 0.075, l = i % 4 ? 9 : 17; c.fillRect(X(2.07) - l, Y(z) - 0.7, l, 1.4); }
  c.font = "700 13px Brico"; c.textAlign = "right";
  for (const [i, m] of [[-8, "-8"], [-4, "-4"], [0, "0"], [4, "+4"], [8, "+8"]]) c.fillText(m, X(2.07) - 21, Y(0.74 + i * 0.075) + 4.5);
  c.textAlign = "center"; c.font = "700 12px Brico";
  c.fillText("33", X(-1.02), Y(1.39)); c.fillText("45", X(-0.76), Y(1.39));
  await logo(c, X(1.02), Y(1.52), 92, "#0a1a15");
}, 1000, 777.8);
export const dessinFeutrine = () => toile(1024, async (c) => {
  c.clearRect(0, 0, 1000, 1000);
  await logo(c, 120, 428, 760, "#c9ccc4");
});

/* ---------- Équipe et booking ---------- */

export const dessinVerso = () => toile(1024, async (c) => {
  aplat(c, TONS.papier, 0, 0, 1000, 1000);
  await logo(c, 718, 905, 218, TONS.nuit);
});
export const dessinJaune = () => toile(1024, async (c) => {
  aplat(c, TONS.acide, 0, 0, 1000, 1000);
  c.strokeStyle = TONS.nuit; c.lineWidth = 1.6;
  for (const r of [462, 470]) { c.beginPath(); c.arc(500, 500, r, 0, 7); c.stroke(); }
});

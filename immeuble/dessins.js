// Les petits imprimés de la maison : affiches, plaques, étiquettes, cadrans. Dessinés dans la page, dans la langue choisie.
import { formatDate, choisir, nomDeVille } from "../src/commun.js";

const C = { papier: "#f4eee3", terre: "#a5442f", brique: "#7d2f20", moutarde: "#d39a2c", canard: "#1d5f6b", cacao: "#2b1610", rose: "#dca898" };
const TITRE = '"Instrument Serif", serif', TEXTE = "Familjen, sans-serif";

function feuille(l, h, fond) {
  const c = Object.assign(document.createElement("canvas"), { width: l, height: h }), g = c.getContext("2d");
  g.fillStyle = fond; g.fillRect(0, 0, l, h);
  return [c, g];
}
// Écrit un mot le plus grand possible dans une largeur donnée.
function mot(g, texte, x, y, taille, large, police, align = "left") {
  g.textAlign = align;
  do g.font = police.replace("$", taille); while (g.measureText(texte).width > large && (taille -= 2) > 12);
  g.fillText(texte, x, y);
  return taille;
}
const disque = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };

const FONDS = [
  (g) => { [[470, C.brique], [370, "#c4573a"], [265, "#de8a5a"], [160, C.papier]].forEach(([r, c]) => disque(g, 320, 350, r, c)); return [C.terre, C.papier, C.cacao]; },
  (g) => { for (let i = 0; i < 9; i++) { g.strokeStyle = [C.moutarde, C.papier, C.rose][i % 3]; g.lineWidth = 26; g.beginPath(); g.arc(640, 0, 130 + i * 56, 0, 7); g.stroke(); } return [C.canard, C.papier, C.papier]; },
  (g) => { g.fillStyle = C.terre; for (let i = 0; i < 6; i++) g.fillRect(0, 70 + i * 74, 640 - i * 92, 40); return [C.papier, C.cacao, C.cacao]; },
  (g) => { g.fillStyle = C.brique; for (let i = 0; i < 5; i++) g.fillRect(i * 64, 520 - i * 104, 640 - i * 128, 104); disque(g, 320, 150, 92, C.papier); return [C.moutarde, C.cacao, C.cacao]; },
];
export function affiche(d, i, passee) {
  const [c, g] = feuille(640, 900, "#fff"), f = FONDS[i % 4];
  const [fond, encre] = f(g); // une première fois pour connaître les couleurs
  g.fillStyle = fond; g.fillRect(0, 0, 640, 900); f(g);
  g.fillStyle = fond; g.fillRect(0, 560, 640, 340);
  g.fillStyle = encre; g.textBaseline = "alphabetic";
  mot(g, formatDate(d.quand, { day: "numeric" }), 30, 832, 340, 330, `400 $px ${TITRE}`);
  mot(g, formatDate(d.quand, { month: "long" }), 612, 650, 74, 250, `italic 400 $px ${TITRE}`, "right");
  mot(g, choisir(d.lieu), 612, 734, 56, 270, `600 $px ${TEXTE}`, "right");
  mot(g, nomDeVille(d.ville), 612, 784, 44, 270, `500 $px ${TEXTE}`, "right");
  mot(g, formatDate(d.quand, { year: "numeric" }), 612, 834, 44, 250, `500 $px ${TEXTE}`, "right");
  mot(g, "DEVV", 28, 872, 34, 200, `650 $px ${TEXTE}`);
  if (passee) { g.fillStyle = "#cdb59acc"; g.globalAlpha = 0.62; g.fillRect(0, 0, 640, 900); }
  return c;
}
export function plaque(texte) {
  const [c, g] = feuille(640, 160, "#c9a25a"), d = g.createLinearGradient(0, 0, 640, 160);
  [[0, "#e6c98c"], [0.45, "#c39a4f"], [0.6, "#d9b872"], [1, "#b98f46"]].forEach(([a, b]) => d.addColorStop(a, b));
  g.fillStyle = d; g.fillRect(0, 0, 640, 160);
  for (const x of [26, 614]) disque(g, x, 80, 8, "#6d4d1c");
  g.fillStyle = C.cacao; mot(g, texte, 320, 116, 108, 520, `400 $px ${TITRE}`, "center");
  return c;
}
export function etiquette(role, nom) {
  const [c, g] = feuille(900, 400, "#d3ac7a");
  g.fillStyle = C.cacao; g.textBaseline = "alphabetic";
  mot(g, role, 60, 190, 134, 790, `400 $px ${TITRE}`); mot(g, nom, 62, 300, 86, 780, `500 $px ${TEXTE}`);
  return c;
}
export function cadran() {
  const [c, g] = feuille(512, 460, "#f7e6bd"), rayon = 300, [x, y] = [256, 430];
  const point = (a, r) => [x + Math.sin(a) * r, y - Math.cos(a) * r];
  g.lineWidth = 6; g.strokeStyle = C.cacao; g.beginPath(); g.arc(x, y, rayon, -Math.PI / 2 - 0.8, -Math.PI / 2 + 0.3); g.stroke();
  g.lineWidth = 22; g.strokeStyle = "#b8321f"; g.beginPath(); g.arc(x, y, rayon + 8, -Math.PI / 2 + 0.3, -Math.PI / 2 + 0.8); g.stroke();
  for (let i = 0; i <= 10; i++) { const a = -0.8 + i * 0.16; g.lineWidth = i % 2 ? 4 : 8; g.strokeStyle = a > 0.29 ? "#b8321f" : C.cacao; g.beginPath(); g.moveTo(...point(a, rayon)); g.lineTo(...point(a, rayon + (i % 2 ? 28 : 46))); g.stroke(); }
  g.fillStyle = C.cacao; mot(g, "VU", x, 262, 84, 200, `400 $px ${TITRE}`, "center");
  return c;
}

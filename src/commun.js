// Outils communs aux sites. Aucun style ici : chaque site garde son propre dessin.
import { contenu } from "./contenu.js";
import { lienWeb, nomFr, RELATIONS, slug, trierDates } from "./donnees.js";

export { contenu, lienWeb, nomFr, slug };

/* ---------- Langue (retenue d'un site à l'autre) ---------- */

const LANGUES = ["fr", "en"];
const lire = () => { try { return localStorage.getItem("langue"); } catch { return null; } };
const demandee = new URLSearchParams(location.search).get("lang");
let langue = [demandee, lire()].find((l) => LANGUES.includes(l)) ?? "fr";
const abonnes = new Set();

export const langueActuelle = () => langue;
export const surLangue = (fn) => (abonnes.add(fn), () => abonnes.delete(fn));
export function changerLangue(l) {
  if (!LANGUES.includes(l)) return;
  langue = l;
  try { localStorage.setItem("langue", l); } catch { /* navigation privée */ }
  document.documentElement.lang = l;
  abonnes.forEach((fn) => fn(l));
}
document.documentElement.lang = langue;

// Un texte du site par sa clé, et une valeur simple ou écrite { fr, en }.
export const t = (cle) => contenu.textes[langue][cle] ?? cle;
export const choisir = (v) => (v && typeof v === "object" ? v[langue] ?? v.fr : v ?? "");
// À utiliser pour toute valeur de contenu.js placée dans innerHTML.
export const html = (v) => String(choisir(v)).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---------- Données prêtes à afficher ---------- */

export const dates = () => trierDates(); // { aVenir, passees }, chaque date porte .quand (Date)
export const annees = () => [...contenu.annees].sort((a, b) => a.annee - b.annee);
export const relation = (artiste) => (RELATIONS[artiste.relation] ? t(RELATIONS[artiste.relation]) : "");
export const nomDeVille = (v) => {
  const nom = choisir(v);
  return langue === "en" ? contenu.villesEnAnglais?.[nom] ?? nom : nom;
};
export const formatDate = (quand, options = { weekday: "long", day: "numeric", month: "long", year: "numeric" }) =>
  new Intl.DateTimeFormat(langue === "en" ? "en-GB" : "fr-FR", options).format(quand);

/* ---------- Actions ---------- */

// Renvoie true si l'adresse est copiée. Sinon, sélectionner le texte et afficher t("copieEchec").
export async function copierEmail() {
  try { await navigator.clipboard.writeText(contenu.email); return true; } catch { return false; }
}

// Un seul lecteur pour toute la page. Rien ne démarre sans un clic.
let audio;
let piste = null;
const suiveurs = new Set();
const prevenir = () => suiveurs.forEach((fn) => fn(etatSon()));
export const etatSon = () => ({ piste, lecture: !!audio && !audio.paused, temps: audio?.currentTime ?? 0, duree: audio?.duration || 0 });
export const surSon = (fn) => (suiveurs.add(fn), () => suiveurs.delete(fn));
export function basculerSon(fichier) {
  if (!audio) {
    audio = new Audio();
    for (const e of ["play", "pause", "ended", "timeupdate", "loadedmetadata"]) audio.addEventListener(e, prevenir);
  }
  ecouterNiveaux(); // pendant le clic : l'iPhone refuse de le faire plus tard, et le son serait muet
  if (piste !== fichier) { piste = fichier; audio.src = fichier; }
  else if (!audio.paused) return audio.pause();
  // Fichier absent ou illisible : on revient sur « Écouter ». AbortError = on a juste changé de morceau.
  audio.play().catch((e) => { if (e.name !== "AbortError") audio.pause(); prevenir(); });
}
// Avance dans le morceau en cours : 0 = début, 1 = fin.
export function avancerSon(part) {
  if (!audio?.duration) return;
  audio.currentTime = Math.max(0, Math.min(part, 0.999)) * audio.duration;
  prevenir();
}

// Niveau du son de 0 à 1 par bande, pour faire réagir la 3D. Renvoie null tant que rien ne joue.
let analyseur;
function ecouterNiveaux() {
  if (!analyseur) {
    try {
      const ctx = new AudioContext();
      const a = ctx.createAnalyser();
      a.fftSize = 256;
      ctx.createMediaElementSource(audio).connect(a).connect(ctx.destination);
      analyseur = { ctx, a, tab: new Uint8Array(a.frequencyBinCount) };
    } catch { return; }
  }
  if (analyseur.ctx.state !== "running") analyseur.ctx.resume().catch(() => {});
}
export function spectre() {
  if (!audio || audio.paused || !analyseur) return null;
  analyseur.a.getByteFrequencyData(analyseur.tab);
  const moyenne = (de, a) => { let s = 0; for (let i = de; i < a; i++) s += analyseur.tab[i]; return s / (a - de) / 255; };
  return { graves: moyenne(1, 6), mediums: moyenne(6, 40), aigus: moyenne(40, 110) };
}

/* ---------- 3D : confort et batterie ---------- */

export const mouvementReduit = matchMedia("(prefers-reduced-motion: reduce)");
export const petitEcran = matchMedia("(max-width: 760px), (pointer: coarse)");
export const finesse = () => Math.min(devicePixelRatio || 1, petitEcran.matches ? 1.5 : 1.75);
export function webglPresent() {
  if (new URLSearchParams(location.search).has("sans3d")) return false; // pour tester la version de secours
  try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; }
}

// Appelle dessiner(temps, delta) à chaque image, seulement quand l'élément est visible.
export function boucle(element, dessiner) {
  let id = 0, visible = false, avant = 0, temps = 0;
  const tour = (ms) => {
    id = requestAnimationFrame(tour);
    const delta = Math.min((ms - (avant || ms)) / 1000, 0.05);
    avant = ms;
    temps += delta;
    dessiner(temps, delta);
  };
  const regler = () => {
    const tourner = visible && !document.hidden;
    if (tourner && !id) { avant = 0; id = requestAnimationFrame(tour); }
    if (!tourner && id) { cancelAnimationFrame(id); id = 0; }
  };
  const vue = new IntersectionObserver(([e]) => { visible = e.isIntersecting; regler(); });
  vue.observe(element);
  document.addEventListener("visibilitychange", regler);
  return () => { visible = false; regler(); vue.disconnect(); document.removeEventListener("visibilitychange", regler); };
}

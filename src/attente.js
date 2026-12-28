// L'attente : la page reste fermée tant que tout n'est pas prêt, puis elle s'ouvre d'un coup.
// Aucun dessin ici : chaque site a sa barre, dans son index.html et son style.css.
// La classe « charge » est posée sur <html> par une petite ligne dans l'en-tête de chaque page.
import { langueActuelle, surLangue, t } from "./commun.js";

window.__attente = true; // la page sait que ce fichier est bien arrivé
const racine = document.documentElement;
const ecran = document.querySelector(".attente");
const SILENCE = 15000; // plus rien n'avance pendant ce temps : on ouvre quand même
const MAXIMUM = 60000; // réseau très lent : on n'attend jamais plus

export const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
// Laisse le navigateur peindre entre deux gros travaux. Marche aussi dans un onglet caché.
export const souffler = () => new Promise((ok) => {
  const secours = setTimeout(ok, 90);
  requestAnimationFrame(() => { clearTimeout(secours); setTimeout(ok); });
});
const avecLimite = (promesse, ms) => Promise.race([promesse, pause(ms)]);

/* ---------- La barre ---------- */

let ferme = racine.classList.contains("charge") && !!ecran;
let dire, garde, total = 0, fait = 0, affiche = -1, inertes = [];
const ouverture = new Promise((ok) => (dire = ok));
export const estOuvert = () => !ferme;
export const quandOuvert = ouverture; // résolue au moment où la page s'ouvre

function montrer(part) {
  const p = Math.max(affiche, Math.min(100, Math.floor(part * 100))); // ne recule jamais
  if (p === affiche || !ecran) return;
  affiche = p;
  ecran.style.setProperty("--part", p / 100);
  ecran.style.setProperty("--pour-cent", p);
  ecran.setAttribute("aria-valuenow", p);
}
function nommer() {
  if (!ecran) return;
  ecran.setAttribute("aria-label", t("chargement"));
  ecran.querySelectorAll("[data-attente]").forEach((e) => (e.textContent = t("chargement")));
}
// Un signe de vie : la garde repart de zéro.
export const signe = () => { clearTimeout(garde); if (ferme) garde = setTimeout(silence, SILENCE); };

// Un fichier qui ne répond jamais ne doit pas laisser une page vide. limiter() l'abandonne quand plus
// rien n'avance : le site reçoit une erreur, et continue sans lui ou passe à ses images fixes.
// Un réseau lent mais vivant n'est jamais coupé avant MAXIMUM.
const enCours = new Set();
function abandonner() { const tous = [...enCours]; enCours.clear(); for (const non of tous) non(new Error("Un fichier ne répond pas.")); }
function silence() { if (!enCours.size) return ouvrir(); abandonner(); signe(); }
export function limiter(promesse) {
  if (!ferme) return promesse;
  return new Promise((ok, non) => {
    enCours.add(non);
    const fin = () => { enCours.delete(non); signe(); };
    promesse.then((v) => { fin(); ok(v); }, (e) => { fin(); non(e); });
  });
}
// Un travail qui doit finir avant l'ouverture. Si la page a dû s'ouvrir sans lui, c'est une erreur.
export const aTemps = (promesse) => Promise.race([promesse, ouverture.then(() => { throw new Error("La page s'est ouverte avant."); })]);

// Compte d'avance des travaux qui seront annoncés plus tard : la barre ne file pas trop vite au début.
let reserve = 0;
export const prevoir = (poids) => { reserve += poids; total += poids; };
// Annonce un travail et rend la fonction qui dit où il en est, de 0 à 1.
export function etape(poids = 1) {
  let la = 0;
  const deja = Math.min(reserve, poids);
  reserve -= deja;
  total += poids - deja;
  return (part = 1, vrai = true) => {
    if (part <= la) return;
    fait += (Math.min(part, 1) - la) * poids;
    la = Math.min(part, 1);
    if (vrai) signe();
    if (ferme) montrer((fait / total) * 0.99); // le 100 % est gardé pour l'ouverture
  };
}
// Un travail dont on ne connaît pas l'avancement (préparer la carte graphique) : la barre glisse
// doucement vers la fin, sans jamais l'atteindre. duree = ce qu'il prend à peu près, en ms.
export async function patienter(promesse, avance, duree = 3000) {
  const debut = performance.now();
  const rythme = setInterval(() => avance(0.92 * (1 - Math.exp((debut - performance.now()) / (duree * 0.6))), false), 200);
  try { return await promesse; } finally { clearInterval(rythme); avance(1); }
}
// Suit une promesse. Une erreur compte comme finie : un fichier absent ne bloque pas la page.
export function suivre(promesse, poids = 1) {
  const avance = etape(poids);
  const fini = () => avance(1);
  Promise.resolve(promesse).then(fini, fini);
  return promesse;
}

// Finit la barre, puis ouvre la page. Le site lance ses animations juste après « await ouvrir() ».
let demande;
export function ouvrir() {
  return (demande ??= (async () => {
    clearTimeout(garde);
    if (ferme) {
      montrer(1);
      await pause(520); // le temps de voir la barre pleine
      ferme = false;
      inertes.forEach((e) => (e.inert = false));
      window.__lenis?.start();
      racine.classList.replace("charge", "ouvre");
      setTimeout(() => { racine.classList.remove("ouvre"); ecran.remove(); }, 1600);
    }
    racine.dataset.attente = "finie";
    dire();
  })());
}

nommer();
surLangue(nommer);
if (ferme) {
  inertes = [...document.body.children].filter((e) => e !== ecran && !e.inert && e.tagName !== "SCRIPT");
  inertes.forEach((e) => (e.inert = true));
  montrer(0);
  signe();
  setTimeout(() => { abandonner(); setTimeout(ouvrir, 4000); }, MAXIMUM);
}

/* ---------- Les fichiers gardés en mémoire ---------- */

const gardes = new Map();
const presents = (document.querySelector('meta[name="photos"]')?.content ?? "").split(" ");
// Le clip d'une année, s'il a été déposé : /media/annees/2019.mp4
export const clipAnnee = (annee) => (presents.includes(`clips/${annee}`) ? `/media/annees/${annee}.mp4` : null);
const reseau = navigator.connection;
const econome = !!reseau?.saveData || /2g|3g/.test(reseau?.effectiveType ?? "");

// Télécharge un clip en entier. Ensuite adresseFilm() le rend sans passer par le réseau.
export function garderFilm(url, avance) {
  if (econome) { avance?.(1); return Promise.resolve(url); }
  if (!gardes.has(url)) gardes.set(url, { url, attente: telecharger(url, avance) });
  else gardes.get(url).attente.then(() => avance?.(1));
  return gardes.get(url).attente;
}
export const adresseFilm = (url) => gardes.get(url)?.url ?? url;
async function telecharger(url, avance) {
  // un clip muet pendant 6 secondes est laissé de côté : l'image fixe prend la place
  const arret = new AbortController(); let minuteur;
  const attendre = () => { clearTimeout(minuteur); minuteur = setTimeout(() => arret.abort(), 6000); };
  attendre();
  try {
    const r = await fetch(url, { signal: arret.signal }), type = r.headers.get("content-type") ?? "";
    if (!r.ok || !type.startsWith("video/")) return url; // absent : l'image fixe prend la place
    const taille = +r.headers.get("content-length"), lecteur = r.body.getReader(), morceaux = [];
    for (let recu = 0; ;) {
      const { done, value } = await lecteur.read();
      if (done) break;
      morceaux.push(value);
      recu += value.length;
      signe(); attendre();
      if (taille) avance?.((recu / taille) * 0.98);
    }
    return (gardes.get(url).url = URL.createObjectURL(new Blob(morceaux, { type })));
  } catch { return url; } finally { clearTimeout(minuteur); avance?.(1); }
}

// Attend la première image d'un clip. Certains téléphones ne la donnent qu'à la lecture : on n'insiste pas.
export function premiereImage(video, ms = 5000) {
  if (video.readyState >= 2) return Promise.resolve();
  return avecLimite(new Promise((ok) => { for (const e of ["loadeddata", "error"]) video.addEventListener(e, ok, { once: true }); }), ms);
}

// Charge et décode les images de la page, même celles du bas.
export function garderImages(dans = document) {
  return Promise.all([...dans.querySelectorAll("img")].filter((im) => im.checkVisibility?.() ?? true).map((im) => {
    im.loading = "eager";
    return suivre(avecLimite(im.decode().catch(() => {}), 12000), 0.5);
  }));
}
export const garderPolices = () => avecLimite(document.fonts.ready, 6000);

/* ---------- La 3D dessinée une fois d'avance ---------- */

// Envoie à la carte graphique tout ce que contient une scène, même ce qui est caché ou hors champ.
// La première vraie image n'a plus rien à préparer. cible : là où la scène est dessinée d'habitude.
export function amorcer(rendu, scene, camera, cible = null) {
  const avant = [], textures = new Set();
  const noter = (v) => { if (v?.isTexture) textures.add(v); else if (Array.isArray(v)) v.forEach(noter); };
  scene.traverse((o) => {
    avant.push([o, o.visible, o.frustumCulled]);
    o.visible = true;
    o.frustumCulled = false;
    for (const m of [o.material].flat()) {
      if (!m) continue;
      Object.values(m).forEach(noter);
      Object.values(m.uniforms ?? {}).forEach((u) => noter(u?.value));
    }
  });
  try {
    for (const x of textures) if (!x.isRenderTargetTexture && !x.isVideoTexture && x.image) rendu.initTexture(x);
    const la = rendu.getRenderTarget();
    rendu.setRenderTarget(cible);
    rendu.render(scene, camera);
    rendu.setRenderTarget(la);
  } catch { /* la scène se préparera à l'affichage, comme avant */ }
  avant.forEach(([o, v, f]) => { o.visible = v; o.frustumCulled = f; });
}
// Attend que la carte graphique ait vraiment fini son travail.
export function finirDessin(rendu) {
  const gl = rendu.getContext();
  gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
}

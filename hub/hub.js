import { boucle, changerLangue, finesse, langueActuelle, mouvementReduit, surLangue, webglPresent } from "../src/commun.js";
import { couleur, creerRendu } from "./rendu.js";
import { sites, textes } from "./sites.js";

const racine = document.documentElement;
const $ = (s) => document.querySelector(s);
const [scene, piste, canvas] = [$("#scene"), $("#piste"), $("#scene canvas")];
const borner = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const N = sites.length;
const COTE = 0.98; // angle des affiches vues de profil, en radians

/* ---------- La page : six liens, six feuilles, six repères ---------- */

$(".cartes").innerHTML = sites.map((s, i) => `
  <li><a class="carte" href="${s.adresse}"><span class="legende">
    <span class="numero">${i + 1}<span class="sur" aria-hidden="true"> / ${N}</span></span>
    <span class="nom"></span> <span class="note"></span>
    <span class="texte"><span class="phrase"></span> <span class="avis"><b></b><span></span></span></span>
  </span></a></li>`).join("");
$(".feuilles").innerHTML = sites.map(() => `<div class="feuille"></div>`).join("");
$(".reperes").innerHTML = sites.map(() => `<button type="button"></button>`).join("");
$(".rail").insertAdjacentHTML("beforeend", sites.map((_, i) => `<i class="arret" style="left:${(i * 100) / N}%"></i>`).join(""));
const liens = [...document.querySelectorAll(".carte")];
const legendes = [...document.querySelectorAll(".legende")];
const feuilles = [...document.querySelectorAll(".feuille")];
const reperes = [...document.querySelectorAll(".reperes button")];

function ecrire() {
  const l = langueActuelle(), mots = textes[l];
  document.title = mots.page;
  $('[data-t="titre"]').textContent = mots.titre;
  $(".langues").setAttribute("aria-label", mots.langue);
  $(".reperes").setAttribute("aria-label", mots.reperes);
  document.querySelectorAll("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === l));
  sites.forEach((s, i) => {
    liens[i].querySelector(".nom").textContent = s.nom[l];
    liens[i].querySelector(".phrase").textContent = s.phrase[l];
    liens[i].querySelector(".note").textContent = `${s.note.toLocaleString(l)}/10`;
    liens[i].querySelector(".avis b").textContent = mots.avis;
    liens[i].querySelector(".avis span").textContent = s.avis[l];
    reperes[i].setAttribute("aria-label", s.nom[l]);
  });
}
$(".langues").addEventListener("click", (e) => e.target.dataset.langue && changerLangue(e.target.dataset.langue));
surLangue(ecrire);
ecrire();

/* ---------- Mesures ---------- */

let W, H, D, w, h, lw, haut, sol, marge, etroit, large, avant, defile, rendu = null;
let actif = 0, ouvre = -1, avancee = 0;
try { actif = borner(sites.findIndex((s) => s.site === sessionStorage.getItem("affiche")), 0, N - 1); } catch { /* navigation privée */ }
const souris = { x: 0, y: 0, ox: 0, oy: 0 };

function mesurer() {
  const ici = actif;
  W = innerWidth;
  H = document.body.clientHeight;
  defile = W < H * 1.15 || W < 640;
  racine.classList.toggle("defile", defile);
  if (defile) {
    // Sous l'affiche, il faut la place de la note et de l'avis.
    w = Math.min(W * 0.8, H * (H < 620 ? 0.38 : H < 780 ? 0.43 : 0.48) * 0.8);
    lw = Math.max(w, Math.min(W * 0.84, 520));
    avant = 1;
    haut = -H / 2 + Math.max(82, H * 0.125);
  } else {
    w = Math.min(H * (H < 520 ? 0.36 : 0.44) * 0.8, W * 0.27);
    lw = w;
    avant = 1.17;
    haut = -H / 2 + Math.max(72, H * 0.125);
  }
  h = w / 0.8;
  D = Math.max(W, H) * 1.05;
  sol = haut + h * avant + Math.max(12, H * 0.022);
  marge = Math.max(24, W * 0.032);
  large = w * avant + W * 0.035;
  etroit = (W - 2 * marge - large) / (N - 1);
  racine.style.setProperty("--retrait", `${(W - lw) / 2}px`);
  scene.style.setProperty("--legende", `${sol + H / 2 + H * (defile ? 0.028 : 0.035)}px`);
  feuilles.forEach((f) => Object.assign(f.style, { width: `${w}px`, height: `${h}px`, marginLeft: `${-w / 2}px` }));
  $(".feuilles").style.perspective = `${D}px`;
  rendu?.taille(W, H, finesse());
  if (defile) piste.scrollLeft = ici * W;
  placerZones();
}

// Bord gauche de la place d'une affiche quand « a » est devant.
const bord = (i, a) => marge + i * etroit + (i > a ? large - etroit : 0);

function placerZones() {
  liens.forEach((a, i) => {
    const devant = i === actif;
    a.classList.toggle("active", devant);
    reperes[i].setAttribute("aria-current", devant);
    const [g, l] = defile
      ? devant ? [0, W] : [i < actif ? 0 : W - (W - w) / 2, (W - w) / 2]
      : [bord(i, actif), devant ? large : etroit];
    Object.assign(a.style, { left: `${g}px`, width: `${l}px`, zIndex: devant ? 1 : 2 });
    a.style.pointerEvents = defile && Math.abs(i - actif) > 1 ? "none" : "";
    a.style.setProperty("--place", `${W - g - marge * 1.5}px`);
    a.style.setProperty("--grand", Math.min(2.6, large / 150));
  });
}

function choisir(i) {
  i = borner(i, 0, N - 1);
  if (i === actif || ouvre >= 0) return;
  actif = i;
  placerZones();
  film();
  peindre();
}

/* ---------- Le mouvement ---------- */

// Un ressort : il part, dépasse un peu, revient.
const ressort = (o, cle, but, raideur, frein, dt) => {
  const v = `v${cle}`;
  o[v] = (o[v] ?? 0) + ((but - o[cle]) * raideur - (o[v] ?? 0) * frein) * dt;
  o[cle] += o[v] * dt;
};
const etats = sites.map(() => ({ x: 0, y: 0, z: 0, t: COTE, b: COTE, e: 1, s: 0, g: 0, bombe: 0, marge: 10, presente: 0, tourne: 0 }));
const piece = { devant: 0, r: 1, v: 1, b: 1 };

function but(i) {
  if (defile) {
    const d = i - piste.scrollLeft / W, a = Math.abs(d), p = borner(a), s = Math.sign(d);
    const x = s * (p * w * 0.75 + Math.max(0, a - 1) * w * 0.42);
    return { x, z: -p * w * 0.66, e: 1, t: Math.atan(-x / D) + COTE * p * p * (3 - 2 * p) };
  }
  const x = bord(i, actif) + (i === actif ? large : etroit) / 2 - W / 2;
  if (i !== actif) return { x: x * (1 + 0.42 * w / D), z: -0.42 * w, e: 1, t: Math.atan(-x / D) + COTE };
  return { x, z: 0, e: avant, t: Math.atan(-x / D) * 0.55 + souris.x * 0.1 };
}

function avancer(dt, temps) {
  const net = mouvementReduit.matches;
  souris.ox += (souris.x * W * 0.035 - souris.ox) * (1 - Math.exp(-dt * 4));
  souris.oy += (souris.y * H * 0.03 - souris.oy) * (1 - Math.exp(-dt * 4));
  if (net) souris.ox = souris.oy = 0;
  etats.forEach((o, i) => {
    const c = but(i);
    o.y = haut;
    if (net) { Object.assign(o, c, { b: c.t, s: 0, g: 0, bombe: 0 }); return; }
    const pas = 1 / 240, air = Math.sin(temps * 0.9 + i * 1.7) * 0.006;
    for (let r = Math.min(dt, 0.05); r > 1e-5; r -= pas) {
      const q = Math.min(pas, r), vx = o.vx ?? 0, ve = o.vz ?? 0;
      if (defile) { o.vx = borner((c.x - o.x) / dt, -4000, 4000); o.vz = 0; }
      else ressort(o, "x", c.x, 95, 17, q);
      ressort(o, "z", c.z, 95, 17, q);
      ressort(o, "e", c.e, 95, 18, q);
      ressort(o, "t", c.t, defile ? 260 : 80, defile ? 30 : 13, q);
      // Le bas suit le haut avec du retard : la feuille se vrille puis se détend.
      ressort(o, "b", o.t + air * 3, 70, 7.5, q);
      ressort(o, "s", borner(-o.vx * 0.00011, -0.16, 0.16) + air, 48, 5, q);
      ressort(o, "g", borner(-(o.vz ?? 0) * 0.00012, -0.12, 0.12) - 0.004, 48, 5, q);
      ressort(o, "bombe", borner((o.vt ?? 0) * -0.035, -0.12, 0.12) + 0.012 + air, 60, 9, q);
    }
    if (defile) o.x = c.x;
    o.t = borner(o.t, -2, 2);
  });
  // La lumière prend la teinte de l'affiche de devant.
  const vers = couleur(sites[actif].ambiance), k = net ? 1 : 1 - Math.exp(-dt * 3.5);
  ["r", "v", "b"].forEach((c, i) => { piece[c] += (vers[i] - piece[c]) * k; });
  piece.devant += (etats[actif].x - piece.devant) * k;
}

// Au clic, l'affiche se met à plat et vient remplir l'écran.
function vue(o, i) {
  if (ouvre < 0) return o;
  const k = avancee < 0.5 ? 4 * avancee ** 3 : 1 - (2 - 2 * avancee) ** 3 / 2, r = 1 - k;
  if (i !== ouvre) return { ...o, x: o.x + (i < ouvre ? -1 : 1) * W * 0.7 * k, z: o.z - k * 300 };
  const plein = Math.max(W / w, H / h) * 1.02;
  return {
    ...o, x: o.x * r, y: o.y * r - (h * plein * k) / 2, z: o.z * r + Math.sin(k * Math.PI) * 40, e: o.e * r + plein * k,
    t: o.t * r, b: o.b * r, s: o.s * r, g: o.g * r, bombe: o.bombe * r, marge: 10 * r,
  };
}

function peindre(temps = 0, dt = 0.016) {
  avancer(dt, temps);
  const vus = etats.map(vue), calme = ouvre < 0 ? 1 : 1 - avancee;
  const oeil = [souris.ox * calme, souris.oy * calme];
  if (rendu) {
    if (enFilm >= 0 && video.readyState > 2) rendu.film(video);
    etats.forEach((o, i) => {
      o.presente += ((images[i] ? 1 : 0) - o.presente) * (mouvementReduit.matches ? 1 : 1 - Math.exp(-dt * 6));
      o.tourne += ((i === enFilm && video.readyState > 2 ? 1 : 0) - o.tourne) * (1 - Math.exp(-dt * 8));
    });
    rendu.dessiner(vus, { w, h, haut, recul: D, oeil, sol: sol + (ouvre < 0 ? 0 : avancee ** 3 * H), devant: piece.devant, ambiance: [piece.r, piece.v, piece.b] });
  }
  $(".feuilles").style.perspectiveOrigin = `calc(50% + ${oeil[0]}px) calc(50% + ${oeil[1]}px)`;
  vus.forEach((o, i) => {
    if (!rendu || feuilles[i].classList.contains("vise")) feuilles[i].style.transform = `translate3d(${o.x}px,${o.y}px,${o.z}px) rotateY(${(o.t + o.b) / 2}rad) scale(${o.e})`;
    if (defile) {
      const d = i - piste.scrollLeft / W, g = i === actif ? 0 : i < actif ? 0 : W - (W - w) / 2;
      Object.assign(legendes[i].style, { left: `${(W - lw) / 2 - g}px`, width: `${lw}px`, right: "auto", opacity: borner(1 - Math.abs(d) * 2.4), transform: `translateX(${d * w * 0.5}px)` });
    } else {
      // La légende glisse avec son affiche au lieu de sauter.
      const x = etats[i].x - but(i).x;
      Object.assign(legendes[i].style, { left: `${i === actif ? (large - w * avant) / 2 : 0}px`, width: "", right: i === actif ? `${(large - w * avant) / 2}px` : "", opacity: "", transform: `translateX(${x.toFixed(1)}px)` });
    }
  });
}

/* ---------- Images et vidéos ---------- */

const images = sites.map(() => null);
function passerEnImages() {
  rendu = null;
  racine.classList.remove("webgl");
  feuilles.forEach((f, i) => { f.innerHTML = `<img src="/hub/${sites[i].site}.jpg" alt="" width="1200" height="1500" /><i></i>`; });
}
function chargerImages() {
  // L'affiche de devant d'abord, puis ses voisines.
  const ordre = sites.map((_, i) => i).sort((a, b) => Math.abs(a - actif) - Math.abs(b - actif));
  ordre.forEach(async (i, rang) => {
    const img = new Image();
    img.fetchPriority = rang ? "low" : "high";
    img.src = `/hub/${sites[i].site}.jpg`;
    try { await img.decode(); } catch { return; } // sans image, l'affiche garde sa couleur
    rendu?.image(i, img);
    images[i] = img;
    if (mouvementReduit.matches) peindre();
  });
}

const video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true });
let enFilm = -1, minuteur = 0;
function film() {
  clearTimeout(minuteur);
  if (enFilm >= 0) { video.pause(); enFilm = -1; }
  if (!sites[actif].video || !rendu || mouvementReduit.matches) return;
  const i = actif;
  minuteur = setTimeout(() => {
    enFilm = i;
    video.src = `/hub/${sites[i].site}.mp4`;
    video.play().catch(() => { enFilm = -1; });
  }, 180);
}

/* ---------- Les gestes ---------- */

const place = (x) => sites.findIndex((_, i) => x < bord(i, actif) + (i === actif ? large : etroit));
scene.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "touch") { souris.x = (e.clientX / W) * 2 - 1; souris.y = (e.clientY / H) * 2 - 1; }
  if (!defile) { const i = place(e.clientX); choisir(i < 0 ? N - 1 : i); }
});
racine.addEventListener("pointerleave", () => { souris.x = souris.y = 0; });

const aller = (i) => {
  i = borner(i, 0, N - 1);
  if (defile) piste.scrollTo({ left: i * W, behavior: mouvementReduit.matches ? "auto" : "smooth" });
  else choisir(i);
};
piste.addEventListener("scroll", () => {
  if (!defile) return;
  choisir(Math.round(piste.scrollLeft / W));
  if (mouvementReduit.matches) peindre();
}, { passive: true });
reperes.forEach((b, i) => b.addEventListener("click", () => aller(i)));

document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return; // l'intro est devant
  const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (!pas || e.metaKey || e.ctrlKey || e.altKey) return;
  e.preventDefault();
  liens[borner(actif + pas, 0, N - 1)].focus({ preventScroll: true });
});
liens.forEach((a, i) => {
  a.addEventListener("focus", () => {
    if (!a.matches(":focus-visible")) return;
    feuilles[i].classList.add("vise");
    aller(i);
    if (mouvementReduit.matches) peindre();
  });
  a.addEventListener("blur", () => feuilles[i].classList.remove("vise"));
  a.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // nouvel onglet : on laisse faire
    if (defile && i !== actif) { e.preventDefault(); aller(i); return; }
    try { sessionStorage.setItem("affiche", sites[i].site); } catch { /* navigation privée */ }
    if (mouvementReduit.matches) return;
    e.preventDefault();
    if (ouvre < 0) ouvrir(i);
  });
});

function ouvrir(i) {
  choisir(i);
  ouvre = i;
  racine.classList.add("ouvre");
  feuilles[i].classList.remove("vise");
  feuilles[i].style.zIndex = 9;
  const debut = performance.now(), duree = 780;
  const tour = () => { avancee = borner((performance.now() - debut) / duree); if (avancee < 1 && ouvre >= 0) requestAnimationFrame(tour); };
  tour();
  setTimeout(() => { location.href = liens[i].href; }, duree + 40);
}

// Retour en arrière : la page revient telle qu'elle était, on la remet au propre.
addEventListener("pageshow", (e) => {
  if (!e.persisted) return;
  ouvre = -1;
  avancee = 0;
  racine.classList.remove("ouvre");
  feuilles.forEach((f) => { f.style.zIndex = ""; });
  try { changerLangue(localStorage.getItem("langue") ?? langueActuelle()); } catch { /* navigation privée */ }
  mesurer();
  peindre();
});

/* ---------- Départ ---------- */

if (webglPresent()) {
  try { rendu = creerRendu(canvas, sites); racine.classList.add("webgl"); } catch { rendu = null; }
}
if (!rendu) passerEnImages();
canvas.addEventListener("webglcontextlost", passerEnImages);
mesurer();
// Entrée : les affiches arrivent serrées, de profil, puis celle de devant s'ouvre.
etats.forEach((o, i) => { const c = but(i); Object.assign(o, c, { t: Math.atan(-c.x / D) + COTE, e: 1, z: -0.42 * w, x: c.x * 0.72 }); o.b = o.t; });
couleur(sites[actif].ambiance).forEach((v, i) => { piece["rvb"[i]] = v; });
piece.devant = but(actif).x;
if (rendu) chargerImages();
film();
addEventListener("resize", () => { mesurer(); peindre(); });

let arreter = null, masquee = racine.classList.contains("intro");
const lancer = () => {
  arreter?.();
  arreter = null;
  if (masquee) return; // rien à dessiner derrière l'intro
  peindre();
  if (!mouvementReduit.matches) arreter = boucle(scene, peindre);
};
mouvementReduit.addEventListener("change", lancer);

const montrer = () => { masquee = false; racine.classList.remove("intro"); lancer(); };
if (masquee) {
  import("./intro.js")
    .then((m) => m.jouer({ montrer, cacher: () => { masquee = true; lancer(); }, fini: () => masquee && montrer() }))
    .catch(montrer);
} else lancer();

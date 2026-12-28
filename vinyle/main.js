import Lenis from "lenis";
import { annees, changerLangue, choisir, contenu, copierEmail, etatSon, html, langueActuelle, mouvementReduit, surLangue, surSon, t } from "../src/commun.js";
import { aTemps, clipAnnee, estOuvert, etape, garderFilm, garderImages, garderPolices, ouvrir, prevoir, suivre } from "../src/attente.js";
import { polices } from "./dessins.js";
import { avec3d, ici, page, sansRelief, SECTIONS } from "./page.js";
import { creerLecteur } from "./lecteur.js";
import { creerScene } from "./scene.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s) => document.querySelectorAll(s);
const racine = document.documentElement;
// Mêmes seuils que style.css : téléphone, debout ou couché. Les tranches se replient derrière les trois traits.
const replie = matchMedia("(max-aspect-ratio: 85/100), (max-height: 519px)");
const borne = (v) => Math.min(1, Math.max(0, v));

/* ---------- Textes ---------- */

function ecrire() {
  document.title = `${contenu.nom}, DJ`;
  $('meta[name="description"]').content = t("description");
  $(".evitement").textContent = t("allerAuContenu");
  const hub = $('[data-role="hub"]');
  hub.hidden = !contenu.comparaison; hub.textContent = t("tousLesSites");
  const langues = $(".langues"); langues.ariaLabel = t("langue");
  langues.innerHTML = ["fr", "en"].map((l) => `<button type="button" data-langue="${l}" aria-pressed="${l === langueActuelle()}">${l.toUpperCase()}</button>`).join("");
  $(".versbooking").textContent = t("booking");
  $(".tranches").ariaLabel = t("menu"); ouvrirMenu(false);
  $(".tranches").innerHTML = `
    ${replie.matches
      ? `<a class="tranche or" href="#booking"><span>${html(t("booking"))}</span><small>${html(contenu.email)}</small></a>`
      : `<button type="button" class="tranche or" data-copier aria-label="${html(t("booking"))}, ${html(t("copier"))}, ${html(contenu.email)}"><span>${html(contenu.email)}</span><small>${html(ici("copier"))}</small></button>`}
    <ol>${SECTIONS.map(([id, cle]) => `<li><a class="tranche" href="#${id}"><span>${html(t(cle))}</span></a></li>`).join("")}</ol>`;
  $("#courbe textPath").textContent = contenu.styles.map(choisir).join("\u2002");
  $("main").innerHTML = page();
  if (!avec3d) $$("main > section").forEach((s) => s.insertAdjacentHTML("afterbegin", `<picture class="repli"><source media="(max-aspect-ratio: 85/100)" srcset="/vinyle/repli/${s.id}-haut.webp" /><img src="/vinyle/repli/${s.id}-large.webp" alt="" loading="${s.id === "accueil" ? "eager" : "lazy"}" /></picture>`));
}
document.addEventListener("error", (e) => e.target.matches?.(".photos img") && e.target.remove(), true); // une photo retirée ne laisse pas de trou

/* ---------- Le menu du téléphone ---------- */

function ouvrirMenu(ouvert, rendre = false) {
  const b = $(".menu");
  racine.classList.toggle("ouvert", ouvert); b.setAttribute("aria-expanded", ouvert); b.ariaLabel = t(ouvert ? "menuFermer" : "menuOuvrir");
  $("main").inert = ouvert || !estOuvert();
  ouvert || !estOuvert() ? window.__lenis?.stop() : window.__lenis?.start();
  if (rendre) b.focus({ preventScroll: true });
}
$(".menu").addEventListener("click", () => ouvrirMenu(!racine.classList.contains("ouvert")));
addEventListener("keydown", (e) => e.key === "Escape" && racine.classList.contains("ouvert") && ouvrirMenu(false, true));
ecrire();

/* ---------- Copier l'adresse ---------- */

let minuteur;
function annoncer(texte) {
  const a = $(".annonce"); a.textContent = texte; a.classList.add("vue");
  clearTimeout(minuteur); minuteur = setTimeout(() => a.classList.remove("vue"), 2600);
}
document.addEventListener("click", async (e) => {
  const l = e.target.closest("[data-langue]")?.dataset.langue;
  if (l) { changerLangue(l); $(`[data-langue="${l}"]`)?.focus(); }
  const bouton = e.target.closest("[data-copier]");
  if (!bouton) return;
  if (await copierEmail()) return annoncer(t("copie"));
  getSelection().selectAllChildren(bouton.matches(".or") ? $("span", bouton) : $(".mail")); annoncer(t("copieEchec"));
});

/* ---------- Défilement ---------- */

let lenis;
if (!mouvementReduit.matches) window.__lenis = lenis = new Lenis({ lerp: 0.1, autoRaf: true });
if (!estOuvert()) lenis?.stop();
const aller = (y) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y));

let places = [];
const mesurer = () => {
  ajuster();
  places = [...$$("main > section")].map((s) => { const tenue = $(".tenue", s); return { id: s.id, haut: s.offsetTop, reste: tenue ? tenue.offsetHeight - innerHeight : 0, cadre: $(".cadre", s), s }; });
};
// L'adresse de booking remplit la largeur, quelle que soit sa longueur.
function ajuster() {
  const b = $(".adresse"), m = $(".mail"); if (!b) return;
  const place = b.parentElement.clientWidth - 2 * parseFloat(getComputedStyle(b.parentElement).paddingLeft);
  let taille = 10; // deux passes : le dessin de la lettre change un peu avec la taille
  for (let i = 0; i < 3; i++) { b.style.fontSize = `${taille}px`; taille = Math.min(taille * (place / m.getBoundingClientRect().width) * 0.995, innerHeight * 0.36); }
  b.style.fontSize = `${taille}px`;
}
mesurer(); addEventListener("resize", mesurer); document.fonts.ready.then(mesurer);

// Pour chaque section : a = son arrivée, k = l'avancée une fois en place, n = sa durée en écrans.
function avancee() {
  const H = innerHeight, y = scrollY, v = {};
  for (const { id, haut, reste } of places) {
    v[`a.${id}`] = borne((y - haut) / (H * 0.9) + 1);
    v[`k.${id}`] = reste > 1 ? borne((y - haut) / reste) : 0;
    v[`n.${id}`] = reste / H;
    v[`s.${id}`] = borne((y - haut - reste) / (H * 0.6)); // le chemin fait après l'arrêt
  }
  v["a.bac"] = borne((v["k.annees"] * v["n.annees"] - 0.28) / 0.62);
  return v;
}

const marquer = () => {
  const y = scrollY + innerHeight * 0.5, moi = places.findLast((p) => p.haut <= y)?.id;
  $$("li .tranche").forEach((a) => a.setAttribute("aria-current", a.hash === `#${moi}`));
  racine.dataset.section = moi;
  // sur ordinateur, les tranches se rangent contre le bord tant qu'une liste passe à leur hauteur
  const haut = $("#dates .cadre > :last-child").getBoundingClientRect().top, bas = $(".pistes").getBoundingClientRect().bottom;
  racine.classList.toggle("range", haut < innerHeight && bas > innerHeight - 365);
};
marquer(); addEventListener("scroll", marquer, { passive: true });

/* ---------- Aller à une section : la tranche cliquée recouvre l'écran, puis se retire ---------- */

const rideau = $(".rideau");
let scene;
// Au doigt, sur un grand écran, le premier appui ressort les tranches rangées.
const pile = $(".tranches");
let sortie = false;
document.addEventListener("pointerdown", (e) => { sortie = e.pointerType !== "mouse" && racine.classList.contains("range") && !pile.classList.contains("sorties") && pile.contains(e.target); pile.classList.toggle("sorties", pile.contains(e.target)); });
document.addEventListener("click", (e) => { if (sortie && pile.contains(e.target)) { sortie = false; e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener("click", async (e) => {
  const a = e.target.closest('a[href^="#"]'), but = a && $(a.hash);
  if (!but || e.metaKey || e.ctrlKey) return;
  e.preventDefault();
  const arrive = () => { ouvrirMenu(false); aller(but.offsetTop); scene?.sauter(); marquer(); history.replaceState(null, "", a.hash); but.tabIndex = -1; but.focus({ preventScroll: true }); };
  if (!scene || mouvementReduit.matches || !a.matches(".tranche, .versbooking")) return arrive();
  const r = a.getBoundingClientRect(), menu = racine.classList.contains("ouvert"), style = { duration: 420, easing: "cubic-bezier(.7,0,.2,1)", fill: "forwards" };
  const petit = `inset(${r.top}px ${innerWidth - r.right}px ${innerHeight - r.bottom}px ${r.left}px)`;
  rideau.style.background = getComputedStyle(a).getPropertyValue("--fond");
  rideau.hidden = false;
  await rideau.animate({ clipPath: [petit, "inset(0)"] }, style).finished;
  arrive();
  await Promise.race([Promise.resolve(scene.pret(but.id)).catch(() => {}), new Promise((ok) => setTimeout(ok, 2500))]);
  await new Promise((ok) => setTimeout(ok, 120));
  await rideau.animate({ clipPath: ["inset(0)", menu || replie.matches ? "inset(0 0 100% 0)" : "inset(0 0 0 100%)"] }, { ...style, duration: 520 }).finished;
  rideau.hidden = true;
});

// Au clavier, la page se cale sur la section qui reçoit le focus : son plan est en place, le texte est visible.
document.addEventListener("focusin", (e) => {
  const s = scene && e.target.matches("a:focus-visible, button:focus-visible, input:focus-visible") && e.target.closest("main section");
  if (s && s.getBoundingClientRect().top > 1) requestAnimationFrame(() => { aller(s.offsetTop); scene.sauter(); marquer(); });
});

/* ---------- Scène ---------- */

// Les styles longent le bord du disque, même quand on le tire.
const chemin = $("#bord"), courbe = $("#courbe text");
let avant = "";
function surImage({ pile, visible, p, projeter, format: { haut, L, H }, arret }) {
  racine.classList.toggle("jaune", arret === "booking");
  // sur téléphone, la prochaine date s'efface dès le départ : elle ne glisse pas sur le portrait
  $(".prochaine")?.style.setProperty("opacity", haut ? Math.max(0, 1 - p * 16) : 1);
  const o = Math.max(0, Math.min(1 - p * 5, pile.sorti * 4 - 3)) * visible;
  courbe.style.opacity = o;
  if (o <= 0) return;
  const pts = haut ? pile.longer(projeter, 0.13, Math.PI, 0) : pile.longer(projeter, 0.15, Math.PI * 0.5, -Math.PI * 0.46);
  const d = "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  if (d === avant) return;
  avant = d; chemin.setAttribute("d", d);
  courbe.style.fontSize = `${haut ? Math.min(L * 0.076, H * 0.036) : Math.min(H * 0.082, L * 0.047)}px`;
}

const lecteur = creerLecteur(() => scene?.platine);
suivre(garderPolices());
replie.addEventListener("change", () => { ecrire(); mesurer(); marquer(); lecteur.montrer(etatSon()); });
surLangue(() => { const ouvert = racine.classList.contains("ouvert"); ecrire(); if (ouvert) ouvrirMenu(true); mesurer(); marquer(); lecteur.montrer(etatSon()); scene?.langue(); });
if (avec3d) {
  // tout est prêt avant d'ouvrir : les clips, les plans, les photos de la page
  prevoir(14); // sept plans et la carte graphique
  const clips = mouvementReduit.matches ? [] : annees().map((a) => clipAnnee(a.annee)).filter(Boolean).map((u) => garderFilm(u, etape(1.5)));
  const photos = garderImages();
  try {
    await polices();
    scene = await aTemps(creerScene($("#scene"), { avancee, surImage }));
    racine.classList.add("prete");
    await Promise.all([...clips, photos]);
  } catch (e) { console.error(e.stack ?? e); sansRelief(); ecrire(); }
}
if (!avec3d) { racine.classList.add("sans3d"); await garderImages(); } // les images fixes prennent la place
mesurer(); marquer();
surSon((e) => { lecteur.montrer(e); marquer(); });
mesurer();
await ouvrir();
scene?.lancer();

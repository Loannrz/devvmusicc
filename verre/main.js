import Lenis from "lenis";
import { avancerSon, basculerSon, boucle, changerLangue, contenu, copierEmail, dates, etatSon, finesse, formatDate, html, langueActuelle, mouvementReduit, nomDeVille, spectre, surLangue, surSon, t, webglPresent } from "../src/commun.js";
import { etape, garderFilm, garderImages, garderPolices, limiter, ouvrir, patienter, prevoir, souffler, suivre } from "../src/attente.js";
import { jourMois, reseaux, sections } from "./sections.js";
import { textes } from "./textes.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const racine = document.documentElement;
// Téléphone, ou écran plus haut que large : les lettres se rangent sur deux lignes.
const petitEcran = matchMedia("(max-width: 700px), (max-aspect-ratio: 9/10)");
petitEcran.addEventListener("change", () => location.reload());
const mot = (cle) => textes[langueActuelle()][cle];

/* ---------- Textes ---------- */

const CHAPITRES = [
  ["D", [["annees", "menuAnnees"]]],
  ["E", [["clubs", "menuClubs"], ["artistes", "menuArtistes"]]],
  ["V", [["dates", "menuDates"], ["sons", "menuSons"]]],
  ["V", [["equipe", "menuEquipe"], ["booking", "booking"]]],
];

function ecrire() {
  $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
  $$("[data-t-label]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.tLabel)));
  $$("[data-p]").forEach((e) => (e.textContent = mot(e.dataset.p)));
  $$("[data-p-label]").forEach((e) => e.setAttribute("aria-label", mot(e.dataset.pLabel)));
  $('meta[name="description"]').content = t("description");
  $(".hub").hidden = !contenu.comparaison;

  const langues = $(".langues");
  $("#chapitres").innerHTML = CHAPITRES.map(([l, liens]) => `<div class="chapitre"><b aria-hidden="true">${l}</b><ul>${liens.map(([id, cle]) => `<li><a href="#${id}">${t(cle)}</a></li>`).join("")}</ul><i></i></div>`).join("");
  $("#chapitres").prepend(langues.cloneNode(true));
  $$("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === langueActuelle()));

  const d = dates().aVenir[0];
  $("#prochaine").innerHTML = d
    ? `<p class="chiffres" aria-hidden="true">${jourMois(d)}</p>
       <dl><dt>${mot("prochaine")}</dt><dd>${formatDate(d.quand, { day: "numeric", month: "long", year: "numeric" })}</dd><dd>${html(d.lieu)}, ${html(nomDeVille(d.ville))}</dd>${d.exemple ? `<dd>${t("exemple")}</dd>` : ""}</dl>`
    : `<p>${t("aucuneDate")}</p>`;
  $("#styles").innerHTML = contenu.styles.map((s) => `<li>${html(s)}</li>`).join("");

  $("#fiche").innerHTML = `
    <div class="fiche-haut"><h2 id="fiche-titre">${t("booking")}</h2><button type="button" data-fermer>${mot("fermer")}</button></div>
    <span class="adresse">${html(contenu.email).replace("&#64;", "<wbr>@")}</span>
    <div class="actions">
      <button type="button" data-copier>${t("copier")}</button>
      <a href="mailto:${html(contenu.email)}">${t("ecrire")}</a>
      <a download href="${html(contenu.pressKit)}">${t("pressKit")}</a>
    </div>
    ${reseaux(mot)}`;

  for (const [id, code] of Object.entries(sections(mot))) $(`#${id} .vue`).innerHTML = code;
  suivreSon(etatSon());
}

const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// Lecture en cours : seuls le bouton et la barre changent, le texte n'est pas réécrit.
function suivreSon({ piste, lecture, temps, duree }) {
  $$("[data-piste]").forEach((li) => {
    const ici = li.dataset.piste === piste, joue = ici && lecture, part = ici && duree ? temps / duree : 0, barre = $(".barre", li), b = $("[data-son]", li), nom = t(joue ? "pause" : "ecouter");
    li.classList.toggle("joue", joue);
    // La barre sert dès que le morceau est chargé.
    barre.disabled = !(ici && duree);
    barre.value = part;
    barre.style.setProperty("--part", part);
    const ou = `${minutes(ici ? temps : 0)} / ${minutes(ici ? duree : 0)}`;
    if (barre.getAttribute("aria-valuetext") !== ou) barre.setAttribute("aria-valuetext", ou);
    if (b.textContent === nom) return;
    b.textContent = nom;
    b.setAttribute("aria-label", `${nom} ${$("h3", li).textContent}`);
  });
}
ecrire();
surLangue(ecrire);
surSon(suivreSon);

/* ---------- Actions ---------- */

const fiche = $("#fiche");
const annoncer = (texte) => ($(".annonce").textContent = texte);
const menu = (ouvert) => {
  racine.classList.toggle("menu-ouvert", ouvert);
  $(".ouvrir").setAttribute("aria-expanded", ouvert);
};
document.addEventListener("click", async (e) => {
  const b = e.target.closest("a, button");
  if (e.target === fiche) return fiche.close();
  if (!b) return;
  if (b.dataset.langue) changerLangue(b.dataset.langue);
  if (b.matches(".ouvrir")) menu(!racine.classList.contains("menu-ouvert"));
  if (b.closest(".chapitre")) menu(false);
  if (b.matches(".reserver")) { menu(false); fiche.showModal(); }
  if ("fermer" in b.dataset) fiche.close();
  if (b.dataset.son) basculerSon(b.dataset.son);
  if ("copier" in b.dataset) {
    const ok = await copierEmail();
    if (!ok) getSelection().selectAllChildren($(".adresse", b.closest("dialog, section")));
    b.textContent = t(ok ? "copie" : "copieEchec");
    annoncer(b.textContent);
    setTimeout(() => (b.textContent = t("copier")), 2600);
  }
});
document.addEventListener("input", (e) => { if (e.target.matches(".barre")) avancerSon(+e.target.value); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && racine.classList.contains("menu-ouvert")) { menu(false); $(".ouvrir").focus(); } });

/* ---------- Le verre ---------- */

// Sans animation ou sans WebGL : chaque section devient une page fixe, avec une image du verre faite d'avance.
const fixe = (...classes) => {
  racine.classList.add("fixe", ...classes);
  const nuits = $$(".nuit, #clubs, #sons"), sousTete = new Map();
  const vue = new IntersectionObserver((liste) => {
    liste.forEach((e) => sousTete.set(e.target, e.isIntersecting));
    racine.classList.toggle("est-nuit", [...sousTete.values()].some(Boolean));
  }, { rootMargin: "-32px 0px -94% 0px" });
  nuits.forEach((e) => vue.observe(e));
};
// Page rouverte plus bas : tant que la scène se prépare, l'en-tête garde un fond clair.
const plusBas = () => racine.classList.toggle("plus-bas", scrollY > innerHeight * 0.5);
addEventListener("scroll", plusBas, { passive: true });
plusBas();
if (mouvementReduit.matches) fixe();
// La page ne s'ouvre qu'une fois tout prêt : polices, images, clip et décors en verre.
suivre(garderPolices());
suivre(garderImages());
const secours = (e) => { fixe("sans3d"); garderImages().then(ouvrir); if (e && import.meta.env.DEV) throw e; };
if (webglPresent()) prevoir(16); // le clip, les six décors et la carte graphique
if (webglPresent()) suivre(limiter(import("./parcours.js")), 2).then((m) => m.demarrer({ Lenis, boucle, finesse, spectre, surLangue, mouvementReduit, petitEcran, contenu, etape, garderFilm, ouvrir, patienter, souffler })).catch(secours);
else secours();

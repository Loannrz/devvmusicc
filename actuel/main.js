import Lenis from "lenis";
import { avancerSon, basculerSon, changerLangue, etatSon, surSon } from "../src/commun.js";
import { clipAnnee, estOuvert, etape, garderFilm, garderImages, garderPolices, ouvrir, prevoir, quandOuvert, suivre } from "../src/attente.js";
import { contenu } from "../src/contenu.js";
import { lienWeb, nomFr, RELATIONS, slug, trierDates } from "../src/donnees.js";
import { demarrerVideos, relancerSiRefusee, suivreVideos } from "./videos.js";

const $ = (s, racine = document) => racine.querySelector(s);
const $$ = (s, racine = document) => [...racine.querySelectorAll(s)];
const racine = document.documentElement;
const page = $("#page");
const annonce = $("#annonce");
const anime = racine.classList.contains("anime");

/* ---------- Langue ---------- */

const LANGUES = ["fr", "en"];
const memoire = {
  lire: () => { try { return localStorage.getItem("langue"); } catch { return null; } },
  ecrire: (v) => { try { localStorage.setItem("langue", v); } catch { /* navigation privée */ } },
};
// Un lien en ?lang=en ouvre directement la version anglaise.
const demandee = new URLSearchParams(location.search).get("lang");
let langue = [demandee, memoire.lire()].find((l) => LANGUES.includes(l)) ?? "fr";
if (demandee !== null) {
  if (demandee === langue) memoire.ecrire(langue);
  history.replaceState(history.state, "", location.pathname + location.hash);
  changerLangue(langue);
}

const t = (cle) => contenu.textes[langue][cle] ?? cle;
const choisir = (v) => (v && typeof v === "object" ? v[langue] ?? v.fr : v ?? "");
const html = (v) => String(choisir(v)).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---------- Morceaux ---------- */

const emailProvisoire = /@ex[ae]mple\./i.test(contenu.email);
const exemple = (o) => (o.exemple ? `<span class="exemple">${html(t("exemple"))}</span>` : "");
// Toute la liste est en exemple : une seule mention, près du titre. Sinon, une par ligne.
const mentions = (liste) => {
  const tout = liste.every((o) => o.exemple);
  return { titre: exemple({ exemple: tout }), ligne: (o) => (tout ? "" : exemple(o)) };
};
const nomDeVille = (v) => {
  const nom = choisir(v);
  return langue === "en" ? contenu.villesEnAnglais?.[nom] ?? nom : nom;
};
const lienExterne = (url, texte, classe = "") =>
  `<a class="${classe}"${classe === "bouton" ? ' data-fond="sombre"' : ""} href="${html(url)}" target="_blank" rel="noopener">${html(texte)}<span aria-hidden="true"> ↗</span><span class="invisible"> (${html(t("nouvelOnglet"))})</span></a>`;

// Chaque mot monte de derrière une ligne invisible.
const monter = (texte) =>
  html(texte).split(" ").map((m, i) => `<span class="mot"><span style="--i:${i}">${m}</span></span>`).join(" ");

const ouverture = (id, cle, mention = "") => `
    <header class="ouverture"><h2 class="titre voir" id="titre-${id}">${monter(t(cle))}</h2>${mention}</header>`;

// Nombre de lettres à faire tenir sur une ligne : le CSS en déduit la taille du nom.
const lettres = (nom) => Math.max(...nom.split(/\s+/).map((m) => m.length), Math.min(nom.length, 12));

const film = (chemin, classe = "", clip = `${chemin}.mp4`) => `
  <span class="film ${classe}" aria-hidden="true">
    <img src="${chemin}.jpg" alt="" decoding="async" />
    ${clip ? `<video data-src="${clip}" muted loop playsinline preload="auto" tabindex="-1" disableremoteplayback></video>` : ""}
  </span>`;
const photo = (chemin, classe) =>
  `<span class="photo ${classe}" aria-hidden="true"><img src="${chemin}.jpg" alt="" decoding="async" /></span>`;

// Photo déposée dans public/media, ou rien si elle n'existe pas encore.
const photosPresentes = new Set($('meta[name="photos"]')?.content.split(" "));
const photoDeposee = (nom, classe) => (photosPresentes.has(nom) ? photo(`/media/${nom}`, classe) : "");

// L'année en rouleaux : chaque chiffre tourne depuis l'année précédente.
const compteur = (annee, avant) => {
  const de = String(avant).padStart(4, "0");
  return `<span class="invisible">${annee}</span><span class="compteur" aria-hidden="true">${[...String(annee)].map((c, i) =>
    `<span class="chiffre"><span class="rouleau" style="--de:${de[i]};--a:${c};--i:${i}">${[..."0123456789"].map((n) => `<b>${n}</b>`).join("")}</span></span>`).join("")}</span>`;
};

const portrait = matchMedia("(max-aspect-ratio: 4/5)");

function accueil() {
  const chemin = `/media/accueil/accueil-${portrait.matches ? "vertical" : "horizontal"}`;
  return `
  <section class="accueil" id="haut" data-fond="sombre">
    <div class="scene">
      <div class="capsule">${film(chemin)}<span class="capsule-voile"></span></div>
      <h1 class="nom"><span class="invisible">${html(contenu.nom)}</span><span class="nom-1 marque" aria-hidden="true"></span><img class="detoure" src="/media/accueil/devv.webp" alt="" onerror="this.remove()" /></h1>
      <p class="styles">${contenu.styles.map((s, i) => `<span class="style" style="--i:${i}"><span>${html(s)}</span></span>`).join(" ")}</p>
    </div>
  </section>`;
}

const couleurs = ["bleu", "rouge", "blanc"];
function annees() {
  const liste = [...contenu.annees].sort((a, b) => a.annee - b.annee);
  let rang = 0;
  return `
  <section class="annees" id="annees" data-fond="clair" tabindex="-1" aria-labelledby="titre-annees">
    <h2 class="titre voir" id="titre-annees">${monter(t("titreAnnees"))}</h2>
    <div class="pile" style="timeline-scope:${liste.map((a) => `--a${a.annee}`).join(",")}">${liste.map((a, i) => {
      const chemin = `/media/annees/${a.annee}`;
      const suivante = liste[i + 1]?.annee;
      const modele = a.grand ? "plein" : ["cote", "centre", "trio"][rang % 3];
      const couleur = a.grand ? "nuit" : couleurs[rang++ % 3];
      return `
      <article class="annee voir ${modele} ${couleur}" style="--moi:--a${a.annee};--apres:${suivante ? `--a${suivante}` : "none"}">
        <div class="boite" data-fond="${couleur === "blanc" ? "clair" : "sombre"}">
          <h3 class="an">${compteur(a.annee, liste[i - 1]?.annee ?? a.annee - 1)}</h3>
          ${film(chemin, "principal", clipAnnee(a.annee))}
          ${a.grand ? "" : photo(`${chemin}-2`, "p2") + photo(`${chemin}-3`, "p3")}
          <ul class="moments">${a.moments.map((m, j) => `
            <li style="--i:${j}"><strong>${html(m.titre)}</strong><span>${html(m.detail)}</span></li>`).join("")}</ul>
          ${exemple(a)}
        </div>
      </article>`;
    }).join("")}</div>
  </section>`;
}

function clubs() {
  const liste = contenu.clubs ?? [];
  if (!liste.length) return "";
  const mention = mentions(liste);
  return `
  <section class="clubs feuille" id="clubs" data-fond="sombre" tabindex="-1" aria-labelledby="titre-clubs">
    ${ouverture("clubs", "titreClubs", mention.titre)}
    <ul class="salles" role="list" style="--n:${liste.length};timeline-scope:${liste.map((_, i) => `--club-${i}`).join(",")}">${liste.map((c, i) => {
      const nom = choisir(c.nom);
      return `
      <li class="salle monte voir" style="--i:${i + 1};--club:--club-${i};--l:${lettres(nom)}">
        ${photoDeposee(`clubs/${slug(nomFr(c.nom))}`, "affiche") || `<span class="photo affiche vide" aria-hidden="true"></span>`}
        <div class="enseigne">
          <h3>${html(nom)}</h3>
          <p>${c.ville ? `<span class="etiquette">${html(nomDeVille(c.ville))}</span>` : ""}${mention.ligne(c)}</p>
        </div>
      </li>`;
    }).join("")}</ul>
  </section>`;
}

function artistes() {
  const liste = contenu.talent ?? [];
  if (!liste.length) return "";
  const mention = mentions(liste);
  return `
  <section class="artistes feuille" id="artistes" data-fond="clair" tabindex="-1" aria-labelledby="titre-artistes">
    ${ouverture("artistes", "titreArtistes", mention.titre)}
    <ul role="list">${liste.map((a, i) => {
      const nom = choisir(a.nom);
      const infos = [RELATIONS[a.relation] && t(RELATIONS[a.relation]), nomDeVille(a.ville)].filter(Boolean).join(", ");
      const ligne = (contenuDuNom) => `<span class="passage"><span class="nom-artiste">${contenuDuNom}</span>${infos ? `<span class="etiquette">${html(infos)}</span>` : ""}${mention.ligne(a)}</span>`;
      // La même ligne deux fois : la seconde, en couleurs inversées, s'ouvre au centre de l'écran.
      return `
      <li class="artiste monte voir ${couleurs[i % 2]}" style="--l:${lettres(nom)}">
        <h3 class="ligne">${ligne(lienWeb(a.lien) ? lienExterne(lienWeb(a.lien), nom) : html(nom))}</h3>
        <div class="ligne bande" aria-hidden="true">${ligne(html(nom) + (lienWeb(a.lien) ? "<span> ↗</span>" : ""))}</div>
      </li>`;
    }).join("")}</ul>
  </section>`;
}

function dates() {
  const { aVenir, passees } = trierDates();
  const mention = mentions(aVenir);
  const ecrire = (quand, options) => html(new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", options).format(quand));
  return `
  <section class="dates feuille" id="dates" data-fond="sombre" tabindex="-1" aria-labelledby="titre-dates">
    ${ouverture("dates", "titreDates", aVenir.length ? mention.titre : "")}
    ${aVenir.length ? `<ul role="list">${aVenir.map((d) => `
      <li class="date monte voir">
        <div class="billet" data-fond="clair">
          <p class="jour" data-fond="sombre" aria-hidden="true"><b>${d.jour.slice(8)}</b><span>${ecrire(d.quand, { month: "short" })}</span></p>
          <div class="ou">
            <h3>${html(nomDeVille(d.ville))}</h3>
            <p>${d.lieu ? `<strong>${html(d.lieu)}</strong>` : ""}<time datetime="${d.jour}">${ecrire(d.quand, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</time>${mention.ligne(d)}</p>
          </div>
          ${lienWeb(d.billetterie) ? lienExterne(lienWeb(d.billetterie), t("billets"), "bouton") : `<span class="bouton a-venir">${html(t("billetsAVenir"))}</span>`}
        </div>
      </li>`).join("")}</ul>` : `
    <div class="billet aucune" data-fond="clair"><p>${html(t("aucuneDate"))}</p><a class="bouton" data-fond="sombre" href="#booking">${html(t("aucuneDateLien"))}</a></div>`}
    ${passees.length ? `<div class="passees"><h3>${html(t("datesPassees"))}</h3>${mentions(passees).titre}<ul role="list">${passees.map((d) => `
      <li><time datetime="${d.jour}">${ecrire(d.quand, { day: "numeric", month: "long", year: "numeric" })}</time><strong>${html(nomDeVille(d.ville))}</strong><span>${html(d.lieu)}${mentions(passees).ligne(d)}</span></li>`).join("")}</ul></div>` : ""}
  </section>`;
}

// Une ligne par set et par son : un grand bouton d'écoute, le titre, le téléchargement.
function sons() {
  const { sets = [], sons = [] } = contenu;
  const liste = [...sets, ...sons];
  if (!liste.length) return "";
  const mention = mentions(liste);
  return `
  <section class="sons feuille" id="sons" data-fond="sombre" tabindex="-1" aria-labelledby="titre-sons">
    ${ouverture("sons", "titreSons", mention.titre)}
    <ul role="list">${liste.map((s) => `
      <li class="piste monte voir" data-piste="${html(s.fichier)}">
        <div class="billet" data-fond="clair">
          <button type="button" class="jour jouer" data-fond="sombre">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path class="lire" d="M4 1.5v21L23 12z" /><path class="arreter" d="M3 2h6.5v20H3zM14.5 2H21v20h-6.5z" /></svg>
            <span class="action">${html(t("ecouter"))}</span><span class="invisible"> ${html(s.titre)}</span>
          </button>
          <div class="ou">
            <h3>${html(s.titre)}</h3>
            <p><span class="temps">${html(s.duree)}</span>${mention.ligne(s)}</p>
            <input class="reglage" type="range" min="0" max="100" step="0.5" value="0" aria-label="${html(t("avancer"))}, ${html(s.titre)}" hidden>
          </div>
          <a class="bouton" href="${html(s.fichier)}" download>${html(t("telecharger"))}<span aria-hidden="true"> ↓</span><span class="invisible"> ${html(s.titre)}</span></a>
        </div>
      </li>`).join("")}</ul>
  </section>`;
}

const teintes = ["bleu", "rouge", "clair", "nuit"];
function equipe() {
  const liste = contenu.equipe ?? [];
  if (!liste.length) return "";
  const mention = mentions(liste);
  return `
  <section class="equipe feuille" id="equipe" data-fond="clair" tabindex="-1" aria-labelledby="titre-equipe">
    ${ouverture("equipe", "titreEquipe", mention.titre)}
    <ul role="list">${liste.map((p, i) => `
      <li class="membre monte voir" style="--i:${i % 4}">
        <div class="portrait ${teintes[i % 4]}" data-fond="${teintes[i % 4] === "clair" ? "clair" : "sombre"}">
          ${photoDeposee(`equipe/${slug(nomFr(p.role))}`, "visage") || `<span class="initiale" aria-hidden="true">${html([...choisir(p.role)][0]?.toUpperCase())}</span>`}
        </div>
        <h3>${html(p.nom)}</h3>
        <p>${html(p.role)}${mention.ligne(p)}</p>
      </li>`).join("")}</ul>
  </section>`;
}

function booking() {
  return `
  <section class="booking feuille" id="booking" data-fond="sombre" tabindex="-1" aria-labelledby="titre-booking">
    <h2 class="titre voir" id="titre-booking">${monter(t("titreBooking"))}</h2>
    <button type="button" class="copier" data-fond="clair" data-copier>
      <span class="email">${html(contenu.email).replace("@", "<wbr>@")}</span>
      <span class="copie" data-fond="sombre" id="copie">${html(t("copier"))}</span>
    </button>
    ${exemple({ exemple: emailProvisoire })}
    <ul class="liens">
      <li><a class="pastille" href="${html(contenu.pressKit)}" download>${html(t("pressKit"))}<span aria-hidden="true"> ↓</span></a></li>
      ${contenu.reseaux.map((r) => `<li>${lienWeb(r.lien) ? lienExterne(lienWeb(r.lien), r.nom, "pastille") : `<span class="pastille a-venir">${html(r.nom)} <small>${html(t("reseauAVenir"))}</small></span>`}</li>`).join("")}
    </ul>
  </section>`;
}

/* ---------- Affichage ---------- */

if (!contenu.comparaison) $(".sites").remove(); // réglage "comparaison" de contenu.js

let regard = null;
function rendre() {
  racine.lang = langue;
  document.title = contenu.nom;
  $('meta[name="description"]').content = t("description");
  $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  $$("[data-t-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.tLabel)));
  $$("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === langue));

  const dejaVus = $$(".voir", page).map((el) => el.classList.contains("vu"));
  page.innerHTML = accueil() + annees() + clubs() + artistes() + dates() + sons() + equipe() + booking();
  // Une liste vide dans contenu.js retire la section et son lien.
  $$(".menu a").forEach((a) => (a.hidden = !$(a.getAttribute("href"))));
  // Changer de langue ne rejoue pas les animations déjà vues.
  $$(".voir", page).forEach((el, i) => dejaVus[i] && el.classList.add("vu", "sans-jeu"));

  if (estOuvert()) regarder();
  majSons();
  majTete();
}
// Les entrées en scène ne commencent qu'une fois la page ouverte.
function regarder() {
  regard?.disconnect();
  regard = new IntersectionObserver((vues) => {
    for (const { isIntersecting, target } of vues) {
      if (!isIntersecting) continue;
      target.classList.add("vu");
      regard.unobserve(target);
    }
  }, { rootMargin: "0px 0px -38% 0px" });
  $$(".voir:not(.vu)", page).forEach((el) => regard.observe(el));

  suivreVideos(page);
}

/* ---------- Sets et sons : le bouton et l'avancée suivent le lecteur ---------- */

const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function majSons() {
  const { piste, lecture, temps, duree } = etatSon();
  for (const ligne of $$(".piste", page)) {
    const choisie = ligne.dataset.piste === piste;
    ligne.classList.toggle("joue", choisie && lecture);
    ligne.style.setProperty("--avance", choisie && duree ? temps / duree : 0);
    $(".action", ligne).textContent = t(choisie && lecture ? "pause" : "ecouter");
    const reglage = $(".reglage", ligne);
    reglage.hidden = !(choisie && duree);
    if (!reglage.hidden) {
      reglage.value = (temps / duree) * 100;
      reglage.setAttribute("aria-valuetext", `${minutes(temps)} / ${minutes(duree)}`);
    }
    const total = $(".temps", ligne);
    total.dataset.total ??= total.textContent;
    total.textContent = choisie && temps ? `${minutes(temps)} / ${total.dataset.total}` : total.dataset.total;
  }
}
surSon(majSons);
page.addEventListener("input", (e) => { if (e.target.matches(".reglage")) avancerSon(e.target.value / 100); });

/* ---------- Barre du haut : elle suit ce qui passe derrière ---------- */

const logo = $("#logo");
const boutonMenu = $("#bouton-menu");
const surFondClair = (el) => {
  const { left, top, width, height } = el.getBoundingClientRect();
  const derriere = document.elementsFromPoint(left + width / 2, top + height / 2)
    .find((e) => page.contains(e))?.closest("[data-fond], .film, .photo");
  return derriere?.dataset.fond === "clair";
};
// Un titre ou une date passe sous le logo : il s'efface le temps de laisser lire.
const surTexte = (el) => {
  const { left, right, top, bottom } = el.getBoundingClientRect(), zone = document.createRange();
  const vus = new Set([0.1, 0.5, 0.9].flatMap((x) => [0.25, 0.75].flatMap((y) => document.elementsFromPoint(left + (right - left) * x, top + (bottom - top) * y))));
  return [...vus].some((e) => page.contains(e) && [...e.childNodes].some((n) => {
    if (n.nodeType !== 3 || !n.data.trim()) return false;
    zone.selectNodeContents(n);
    return [...zone.getClientRects()].some((r) => r.left < right && r.right > left && r.top < bottom - 8 && r.bottom > top + 8);
  }));
};
function majTete() {
  if (page.inert) return; // menu ouvert : couleurs fixées par le CSS
  logo.classList.toggle("fonce", surFondClair(logo));
  // Le petit logo prend le relais quand le grand est sorti de l'écran.
  logo.classList.toggle("cache", $(".nom-1").getBoundingClientRect().bottom > 0 || surTexte(logo));
  // Le lien de la section au milieu de l'écran.
  const ici = $$("section", page).findLast((s) => s.getBoundingClientRect().top <= innerHeight / 2)?.id;
  $$(".menu a").forEach((a) => (a.hash === `#${ici}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
let tetePrevue = 0;
const suivreTete = () => { tetePrevue ||= requestAnimationFrame(() => { tetePrevue = 0; majTete(); }); };
addEventListener("scroll", suivreTete, { passive: true });
addEventListener("resize", suivreTete);

/* ---------- Copie de l'adresse ---------- */

let minuterieCopie = 0;
async function copier() {
  let ok = true;
  try {
    await navigator.clipboard.writeText(contenu.email);
  } catch {
    ok = false;
    getSelection().selectAllChildren($(".email"));
  }
  clearTimeout(minuterieCopie);
  $("#copie").textContent = annonce.textContent = t(ok ? "copie" : "copieEchec");
  minuterieCopie = setTimeout(() => {
    annonce.textContent = "";
    $("#copie").textContent = t("copier");
  }, 2400);
}

/* ---------- Défilement doux (souris seulement, le toucher reste natif) ---------- */

const doux = anime ? new Lenis({ autoRaf: true, lerp: 0.085, wheelMultiplier: 0.95 }) : null;
doux?.stop(); // relancé à l'ouverture

function allerA(id, { focus = true } = {}) {
  const cible = document.getElementById(id);
  if (!cible) return;
  if (doux) doux.scrollTo(cible, { duration: 1.6 });
  else cible.scrollIntoView();
  if (focus && cible.tabIndex === -1) cible.focus({ preventScroll: true });
}

/* ---------- Menu du téléphone ---------- */

const telephone = matchMedia("(max-width: 760px)");
const menuOuvert = () => boutonMenu.ariaExpanded === "true";
function basculerMenu(ouvrir) {
  if (ouvrir === menuOuvert()) return;
  racine.classList.toggle("menu-ouvert", ouvrir);
  boutonMenu.ariaExpanded = ouvrir;
  boutonMenu.dataset.tLabel = ouvrir ? "menuFermer" : "menuOuvrir"; // relu par rendre()
  boutonMenu.ariaLabel = t(boutonMenu.dataset.tLabel);
  // La page derrière ne défile plus et sort du parcours au clavier.
  page.inert = $(".saut").inert = ouvrir;
  ouvrir ? doux?.stop() : doux?.start();
  majTete();
}
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || !menuOuvert()) return;
  basculerMenu(false);
  boutonMenu.focus();
});
telephone.addEventListener("change", () => basculerMenu(false));

/* ---------- Entrée ---------- */

const entree = $("#entree");
const site = $("#site");
let entre = !racine.classList.contains("a-entrer");
site.inert = !entre || !estOuvert();

function entrer() {
  if (entre || !estOuvert()) return;
  entre = true;
  try { sessionStorage.setItem("entre", "1"); } catch { /* navigation privée */ }
  site.inert = false;
  majTete();
  doux?.start();
  racine.classList.add("trou");
  const fin = () => {
    racine.classList.remove("a-entrer", "trou");
    page.focus({ preventScroll: true });
  };
  anime ? setTimeout(fin, 1300) : fin();
}

/* ---------- Clics ---------- */

document.addEventListener("click", (e) => {
  const cible = e.target.closest("a, button");
  relancerSiRefusee();
  if (!cible) return;
  if (cible.id === "entrer") return entrer();
  if (cible === boutonMenu) return basculerMenu(!menuOuvert());
  if (cible.dataset.langue) {
    if (cible.dataset.langue === langue) return;
    langue = cible.dataset.langue;
    memoire.ecrire(langue);
    changerLangue(langue); // commun.js garde la même langue
    return rendre();
  }
  if ("copier" in cible.dataset) return copier();
  if (cible.matches(".jouer")) return basculerSon(cible.closest(".piste").dataset.piste);

  if (cible.tagName !== "A" || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const ancre = cible.getAttribute("href");
  if (!ancre.startsWith("#") || ancre === "#page") return;
  e.preventDefault();
  basculerMenu(false); // avant de défiler : le défilement est bloqué tant que le menu est ouvert
  if (location.hash !== ancre) history.pushState(null, "", ancre);
  allerA(ancre.slice(1));
});

/* ---------- Départ ---------- */

prevoir(12);
demarrerVideos();
rendre();
portrait.addEventListener("change", rendre);
const allerAuLien = () => {
  try { document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); } catch { /* adresse mal écrite */ }
};
requestAnimationFrame(allerAuLien);

// Tout est en mémoire avant d'ouvrir : lettres, photos, vidéos. Sans animations, les vidéos restent des photos.
// L'ouverture est réglée d'abord : même si un fichier manque, la page s'ouvre entière.
quandOuvert.then(() => {
  site.inert = !entre;
  if (entre) doux?.start();
  window.__lenis = doux;
  regarder();
  majTete();
});
suivre(garderPolices());
let montee;
while (montee !== page.firstElementChild) { // téléphone tourné pendant l'attente : la page est refaite, on recommence
  montee = page.firstElementChild;
  const clips = anime ? $$("video[data-src]", page).map((v) => garderFilm(v.dataset.src, etape(2))) : [];
  await Promise.all([garderImages(), ...clips]);
}
if (!estOuvert()) await suivre(suivreVideos(page));
allerAuLien();
await ouvrir();

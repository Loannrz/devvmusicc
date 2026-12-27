import Lenis from "lenis";
import { contenu } from "./contenu.js";
import { lienWeb } from "./donnees.js";
import { basculerSon, demarrerSon, sonActif } from "./son.js";
import { changerPause, demarrerVideos, estEnPause, relancerSiRefusee, suivreVideos } from "./videos.js";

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
}

const t = (cle) => contenu.textes[langue][cle] ?? cle;
const choisir = (v) => (v && typeof v === "object" ? v[langue] ?? v.fr : v ?? "");
const html = (v) => String(choisir(v)).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/* ---------- Morceaux ---------- */

const emailProvisoire = /@ex[ae]mple\./i.test(contenu.email);
const exemple = (o) => (o.exemple ? `<span class="exemple">${html(t("exemple"))}</span>` : "");
const lienExterne = (url, texte, classe = "") =>
  `<a class="${classe}" href="${html(url)}" target="_blank" rel="noopener">${html(texte)}<span aria-hidden="true"> ↗</span><span class="invisible"> (${html(t("nouvelOnglet"))})</span></a>`;

// Chaque mot monte de derrière une ligne invisible.
const monter = (texte) =>
  html(texte).split(" ").map((m, i) => `<span class="mot"><span style="--i:${i}">${m}</span></span>`).join(" ");

const film = (chemin, classe = "") => `
  <span class="film ${classe}" aria-hidden="true">
    <img src="${chemin}.jpg" alt="" loading="lazy" decoding="async" />
    <video data-src="${chemin}.mp4" muted loop playsinline preload="auto" tabindex="-1" disableremoteplayback></video>
  </span>`;
const photo = (chemin, classe) =>
  `<span class="photo ${classe}" aria-hidden="true"><img src="${chemin}.jpg" alt="" loading="lazy" decoding="async" /></span>`;

// L'année en rouleaux : chaque chiffre tourne depuis l'année précédente.
const compteur = (annee, avant) => {
  const de = String(avant).padStart(4, "0");
  return `<span class="invisible">${annee}</span><span class="compteur" aria-hidden="true">${[...String(annee)].map((c, i) =>
    `<span class="chiffre"><span class="rouleau" style="--de:${de[i]};--a:${c};--i:${i}">${[..."0123456789"].map((n) => `<b>${n}</b>`).join("")}</span></span>`).join("")}</span>`;
};

const portrait = matchMedia("(max-aspect-ratio: 4/5)");

function accueil() {
  const chemin = `/media/accueil/accueil-${portrait.matches ? "vertical" : "horizontal"}`;
  const [un, ...deux] = contenu.nom.split(" ");
  return `
  <section class="accueil" id="haut">
    <div class="scene">
      <div class="capsule">${film(chemin).replace('loading="lazy" ', "")}<span class="capsule-voile"></span></div>
      <h1 class="nom" aria-label="${html(contenu.nom)}"><span class="nom-1" aria-hidden="true">${html(un)}</span><span class="nom-2" aria-hidden="true">${html(deux.join(" "))}</span></h1>
      <img class="detoure" id="detoure" alt="" hidden />
      <p class="styles">${contenu.styles.map((s, i) => `<span class="style" style="--i:${i}"><span>${html(s)}</span></span>`).join(" ")}</p>
    </div>
  </section>`;
}

const couleurs = ["bleu", "rouge", "blanc"];
function annees() {
  const liste = [...contenu.annees].sort((a, b) => a.annee - b.annee);
  let rang = 0;
  return `
  <section class="annees" id="annees" tabindex="-1" aria-labelledby="titre-annees">
    <h2 class="titre voir" id="titre-annees">${monter(t("titreAnnees"))}</h2>
    <div class="pile" style="timeline-scope:${liste.map((a) => `--a${a.annee}`).join(",")}">${liste.map((a, i) => {
      const chemin = `/media/annees/${a.annee}`;
      const suivante = liste[i + 1]?.annee;
      const modele = a.grand ? "plein" : ["cote", "pilule", "arches"][rang % 3];
      const couleur = a.grand ? "nuit" : couleurs[rang++ % 3];
      return `
      <article class="annee voir ${modele} ${couleur}" style="--moi:--a${a.annee};--apres:${suivante ? `--a${suivante}` : "none"}">
        <div class="boite">
          <h3 class="an">${compteur(a.annee, liste[i - 1]?.annee ?? a.annee - 1)}</h3>
          ${film(chemin, "principal")}
          ${a.grand ? "" : photo(`${chemin}-2`, "p2") + photo(`${chemin}-3`, "p3")}
          <ul class="moments">${a.moments.map((m, j) => `
            <li style="--i:${j}"><strong>${html(m.titre)}</strong><span>${html(m.detail)}</span></li>`).join("")}</ul>
          ${exemple(a)}
        </div>
      </article>`;
    }).join("")}</div>
  </section>`;
}

function booking() {
  return `
  <section class="booking" id="booking" tabindex="-1" aria-labelledby="titre-booking">
    <h2 class="titre voir" id="titre-booking">${monter(t("titreBooking"))}</h2>
    <button type="button" class="copier" data-copier>
      <span class="email">${html(contenu.email).replace("@", "<wbr>@")}</span>
      <span class="copie" id="copie">${html(t("copier"))}</span>
    </button>
    ${exemple({ exemple: emailProvisoire })}
    <ul class="liens">
      <li><a class="pastille" href="${html(contenu.pressKit)}" download>${html(t("pressKit"))}<span aria-hidden="true"> ↓</span></a></li>
      ${contenu.reseaux.map((r) => `<li>${lienWeb(r.lien) ? lienExterne(lienWeb(r.lien), r.nom, "pastille") : `<span class="pastille attente">${html(r.nom)} <small>${html(t("reseauAVenir"))}</small></span>`}</li>`).join("")}
    </ul>
  </section>`;
}

/* ---------- Affichage ---------- */

let regard = null;
function rendre() {
  racine.lang = langue;
  document.title = contenu.nom;
  $('meta[name="description"]').content = t("description");
  $$("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  $$("[data-t-label]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.tLabel)));
  $$("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === langue));

  const dejaVus = $$(".voir", page).map((el) => el.classList.contains("vu"));
  page.innerHTML = accueil() + annees() + booking();
  // Changer de langue ne rejoue pas les animations déjà vues.
  $$(".voir", page).forEach((el, i) => dejaVus[i] && el.classList.add("vu", "sans-jeu"));

  // La photo détourée de DEVV apparaît dès que le fichier existe.
  const d = $("#detoure");
  d.onload = () => { d.hidden = false; racine.classList.add("avec-photo"); };
  d.src = "/media/accueil/devv.png";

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
  majSon();
  majPause();
}

/* ---------- Son, pause, copie ---------- */

function majSon() {
  $("#son").classList.toggle("actif", sonActif());
  $("#son").setAttribute("aria-label", t(sonActif() ? "sonCouper" : "sonActiver"));
}
function majPause() {
  $("#pause").classList.toggle("arret", estEnPause());
  $("#pause").setAttribute("aria-label", t(estEnPause() ? "videoLecture" : "videoPause"));
}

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
if (racine.classList.contains("a-entrer")) doux?.stop();

function allerA(id, { focus = true } = {}) {
  const cible = document.getElementById(id);
  if (!cible) return;
  if (doux) doux.scrollTo(cible, { duration: 1.6 });
  else cible.scrollIntoView();
  if (focus && cible.tabIndex === -1) cible.focus({ preventScroll: true });
}

/* ---------- Entrée ---------- */

const entree = $("#entree");
const site = $("#site");
let entre = !racine.classList.contains("a-entrer");
site.inert = !entre;

function entrer(avecSon) {
  if (entre) return;
  entre = true;
  try { sessionStorage.setItem("entre", "1"); } catch { /* navigation privée */ }
  if (avecSon && !sonActif()) basculerSon();
  site.inert = false;
  doux?.start();
  racine.classList.add("ouvre");
  const fin = () => {
    racine.classList.remove("a-entrer", "ouvre");
    page.focus({ preventScroll: true });
  };
  anime ? setTimeout(fin, 1300) : fin();
}

/* ---------- Clics ---------- */

document.addEventListener("click", (e) => {
  const cible = e.target.closest("a, button");
  if (cible?.id !== "pause") relancerSiRefusee();
  if (!cible) return;
  if (cible.id === "entrer") return entrer(true);
  if (cible.id === "entrer-muet") return entrer(false);
  if (cible.id === "son") return basculerSon();
  if (cible.id === "pause") return changerPause(!estEnPause());
  if (cible.dataset.langue) {
    if (cible.dataset.langue === langue) return;
    langue = cible.dataset.langue;
    memoire.ecrire(langue);
    return rendre();
  }
  if ("copier" in cible.dataset) return copier();

  if (cible.tagName !== "A" || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const ancre = cible.getAttribute("href");
  if (!ancre.startsWith("#") || ancre === "#page") return;
  e.preventDefault();
  if (location.hash !== ancre) history.pushState(null, "", ancre);
  allerA(ancre.slice(1));
});

/* ---------- Départ ---------- */

demarrerVideos(majPause);
demarrerSon(majSon);
rendre();
portrait.addEventListener("change", rendre);
if (location.hash) requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());

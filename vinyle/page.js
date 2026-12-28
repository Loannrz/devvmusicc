// Tout le texte de la page, écrit à partir de contenu.js.
import { annees, choisir, contenu, dates, formatDate, html, langueActuelle, lienWeb, nomDeVille, nomFr, relation, slug, t, webglPresent } from "../src/commun.js";
import { ANNEES, GRANDE } from "./dessins.js";
import { textes } from "./textes.js";

export const ici = (cle) => textes[langueActuelle()][cle];
export const SECTIONS = [["annees", "menuAnnees"], ["clubs", "menuClubs"], ["artistes", "menuArtistes"], ["dates", "menuDates"], ["sons", "menuSons"], ["equipe", "menuEquipe"]];
export const PAR_DATE = 0.8; // le tour du disque dure une demi-seconde, la date reste nette tout le reste
// Durée de chaque arrêt, en hauteurs d'écran, en plus de l'écran lui-même.
export const TENUES = {
  annees: () => 0.95 + 1.3 * contenu.annees.length - 0.3,
  clubs: () => 0.9 + 0.95 * contenu.clubs.length,
  artistes: () => 0.75 * Math.max(0, contenu.talent.length - 1) + 0.3,
  dates: () => PAR_DATE * Math.max(0, dates().aVenir.length - 1) + 0.3,
  sons: () => 0.9,
  equipe: () => 0.5,
  booking: () => 0,
};

// « Exemple » : une fois près du titre si toute la liste est fausse, sinon ligne par ligne.
const mention = (o) => (o?.exemple ? `<small class="exemple">${html(t("exemple"))}</small>` : "");
const exemples = (liste) => { const tout = liste.length > 0 && liste.every((o) => o.exemple); return { titre: tout ? mention({ exemple: true }) : "", ligne: (o) => (tout ? "" : mention(o)) }; };
const dehors = (url, texte, classe = "") => `<a class="${classe}" href="${html(url)}" target="_blank" rel="noopener">${html(texte)}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>`;
const photosPresentes = new Set(document.querySelector('meta[name="photos"]')?.content.split(" "));

const section = (id, tenu, libre = "", titre = "") => `
  <section id="${id}" tabindex="-1" aria-labelledby="titre-${id}"><div class="tenue" style="--tenue:${TENUES[id]()}">${titre}<div class="cadre">${tenu}</div></div>${libre}</section>`;
const h2 = (id, cle, plus = "") => `<h2 id="titre-${id}">${html(t(cle))}${plus && " "}${plus}</h2>`;

// Sans la 3D, les photos de la pochette suivent dans la page.
export let avec3d = webglPresent();
export const sansRelief = () => { avec3d = false; }; // la scène n'a pas pu se monter
const photos = (a) => `<div class="photos">${["", "-2", "-3"].map((n) => `<img src="/media/annees/${html(a.annee)}${n}.jpg" alt="" loading="lazy" />`).join("")}</div>`;
function lesAnnees() {
  let rang = 0;
  const pages = annees().map((a, i) => {
    const s = a.grand ? GRANDE : ANNEES[rang++ % ANNEES.length];
    return `<article class="colle annee${a.grand ? " grande" : ""}" data-annee="${i}" style="--encre:${s.encre};--fond:${s.fond}">${avec3d ? "" : photos(a)}<h3>${html(a.annee)}${mention(a)}</h3>
      <ul>${a.moments.map((m) => `<li><strong>${html(m.titre)}</strong> <span>${html(m.detail)}</span></li>`).join("")}</ul></article>`;
  });
  return section("annees", h2("annees", "titreAnnees"), pages.join(""));
}

function lesClubs() {
  const e = exemples(contenu.clubs);
  return section("clubs", "", contenu.clubs.map((c, i) => `
    <article class="colle club" data-club="${i}"><h3 class="cache">${html(c.nom)}</h3><p>${html(nomDeVille(c.ville))}${e.ligne(c)}</p></article>`).join(""),
    `<div class="colle surpapier" data-clubs>${h2("clubs", "titreClubs", e.titre)}</div>`);
}

function lesArtistes() {
  const liste = contenu.talent, e = exemples(liste);
  return section("artistes", `${h2("artistes", "titreArtistes", e.titre)}${liste.length ? "" : `<p>${html(t("aucunTalent"))}</p>`}
    <div class="fiches">${liste.map((a, i) => `<article data-artiste="${i}"><h3${a.lien ? "" : ' class="cache"'}>${a.lien ? dehors(lienWeb(a.lien), choisir(a.nom)) : html(a.nom)}</h3>
      <p>${[relation(a), nomDeVille(a.ville)].filter(Boolean).map((x) => `<span>${html(x)}</span>`).join(" ")}${e.ligne(a)}</p></article>`).join("")}</div>`);
}

const jour = (d) => `<time datetime="${html(d.jour)}">${html(formatDate(d.quand, { day: "numeric", month: "long", year: "numeric" }))}</time>`;
function lesDates() {
  const { aVenir, passees } = dates(), e = exemples(aVenir), f = exemples(passees);
  return section("dates", `${h2("dates", "titreDates", e.titre)}
    ${aVenir.length ? `<ol class="avenir">${aVenir.map((d, i) => `<li data-date="${i}">${jour(d)}<span class="lieu"><strong>${html(d.lieu)}</strong> ${html(nomDeVille(d.ville))}${e.ligne(d)}</span>
      ${d.billetterie ? dehors(lienWeb(d.billetterie), t("billets"), "lien") : `<span class="a-venir">${html(t("billetsAVenir"))}</span>`}</li>`).join("")}</ol>` : `<p class="vide">${html(t("aucuneDate"))}</p>`}`,
    passees.length ? `<div class="passees"><h3>${html(t("datesPassees"))} ${f.titre}</h3><ol>${passees.map((d) => `<li>${jour(d)}<span class="lieu"><strong>${html(nomDeVille(d.ville))}</strong> ${html(d.lieu)}${f.ligne(d)}</span></li>`).join("")}</ol></div>` : "");
}

export const pistes = () => [...contenu.sets, ...contenu.sons];
function lesSons() {
  const liste = pistes(), e = exemples(liste);
  return section("sons", `${h2("sons", "titreSons", e.titre)}<ol class="pistes">${liste.map((p, i) => `
    <li data-piste="${i}"><button type="button" class="jouer" data-jouer="${html(p.fichier)}" aria-pressed="false"><i aria-hidden="true"></i><span class="cache">${html(t("ecouter"))}</span><strong>${html(p.titre)}</strong><time>${html(p.duree)}</time></button>
    <a class="lien" download href="${html(p.fichier)}">${html(t("telecharger"))}<span class="cache"> ${html(p.titre)}</span></a>${e.ligne(p)}
    <input class="avance" type="range" min="0" max="1000" value="0" aria-label="${html(ici("avancer"))} ${html(p.titre)}" hidden /></li>`).join("")}</ol>`);
}

function lEquipe() {
  const e = exemples(contenu.equipe);
  return section("equipe", "", `<div class="colle credits" data-equipe><div>${h2("equipe", "titreEquipe", e.titre)}
    <dl>${contenu.equipe.map((p) => {
      const photo = `equipe/${slug(nomFr(p.role))}`;
      return `<div><dt>${html(p.role)}</dt><dd>${photosPresentes.has(photo) ? `<img src="/media/${photo}.jpg" alt="" loading="lazy" />` : ""}${html(p.nom)}${e.ligne(p)}</dd></div>`;
    }).join("")}</dl></div><p>${contenu.styles.map(html).join(", ")}</p></div>`);
}

const leBooking = () => section("booking", `${h2("booking", "booking")}
  <button type="button" class="adresse" data-copier><span class="cache">${html(t("copier"))}, </span><span class="mail">${html(contenu.email)}</span></button>
  <div class="suite"><button type="button" class="lien copie" data-copier>${html(t("copier"))}</button><a class="lien fort" download href="${html(contenu.pressKit)}">${html(t("pressKit"))}</a>
  <ul class="reseaux">${contenu.reseaux.map((r) => `<li>${r.lien ? dehors(lienWeb(r.lien), r.nom) : `<span>${html(r.nom)} <small>${html(t("reseauAVenir"))}</small></span>`}</li>`).join("")}</ul></div>`);

function laProchaine() {
  const [d] = dates().aVenir;
  return d ? `<a class="prochaine" href="#dates"><span>${html(ici("prochaine"))}</span><strong>${html(formatDate(d.quand, { day: "numeric", month: "long", year: "numeric" }))}</strong><span>${html(d.lieu)}, ${html(nomDeVille(d.ville))} ${mention(d)}</span></a>` : "";
}

export const page = () => `
  <section id="accueil"><h1>${html(contenu.nom)}, DJ</h1><p class="cache">${contenu.styles.map(html).join(", ")}</p><p class="consigne">${html(ici("attraper"))}</p>${laProchaine()}</section>
  ${lesAnnees()}${lesClubs()}${lesArtistes()}${lesDates()}${lesSons()}${lEquipe()}${leBooking()}`;

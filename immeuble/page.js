// Écrit la page à partir de src/contenu.js. Un bloc .arret par plan de la visite.
import { annees, choisir, contenu, dates, formatDate, html, langueActuelle, lienWeb, nomDeVille, relation, t } from "../src/commun.js";
import { TEXTES } from "./textes.js";

export const T = () => TEXTES[langueActuelle()];
export const SECTIONS = ["styles", "artistes", "dates", "annees", "clubs", "equipe", "sons", "booking"];
const TITRES = { artistes: "titreArtistes", dates: "titreDates", annees: "titreAnnees", clubs: "titreClubs", equipe: "titreEquipe", sons: "titreSons", booking: "titreBooking" };
const FORMES = {
  styles: "M.8 3.5V-1.8Q.8-3.3 2.3-3.3H6.3Q7.8-3.3 7.8-1.8V3.5Z", artistes: "M-7.8 3.5V.3H-1.2V3.5Z", dates: "M-14.4 0V-2.8H-8.8V0Z", annees: "M-7.8 0V-3.3H-1.2V0Z",
  clubs: "M-7.8-3.6V-6.6H-1.2V-3.6ZM.8-3.6V-6.6H7.8V-3.6Z", equipe: "M.8-7.1V-11L3.1-9.8V-11L5.4-9.8V-11L7.8-9.7V-7.1Z", sons: "M-7.8-7.1V-10.2L-4.4-9.7-1.2-10.2V-7.1Z", booking: "M-8-10.6V-15H4.1V-12H-1.3V-10.6Z",
};
const coupe = (id) => `<svg viewBox="-15 -15.4 23.4 19.4" aria-hidden="true"><path d="M-14.8 0H-7.8V3.8H8V-10H-7.8V0" /><path class="plein" d="${FORMES[id]}" /></svg>`;

const exemple = (o) => (o?.exemple ? `<span class="exemple">${t("exemple")}</span>` : "");
const tous = (l) => (l.length && l.every((o) => o.exemple) ? `<p>${exemple(l[0])}</p>` : "");
const versPlan = (id, liste, nom) => `<ul class="vers">${liste.map((o, i) => `<li><a href="#${id}-${i + 1}" data-vers="${id}-${i + 1}">${html(nom(o))}</a></li>`).join("")}</ul>`;
const externe = (url, texte) => `<a class="lien" href="${html(url)}" target="_blank" rel="noopener">${texte}<span class="lu"> (${t("nouvelOnglet")})</span></a>`;
const bouton = (s) => `<button class="jouer" type="button" data-son="${html(s.fichier)}" data-titre="${html(s.titre)}"><i></i><span></span></button>`;
const barre = (s) => `<input class="barre" type="range" min="0" max="1000" step="10" value="0" data-barre="${html(s.fichier)}" aria-label="${html(T().avancer(choisir(s.titre)))}" />`;
const saut = (d) => (morceaux().length > 1 ? `<button class="saut" type="button" data-saut="${d}" aria-label="${T()[d < 0 ? "precedent" : "suivant"]}"><i></i></button>` : "");
const telecharger = (s) => `<a class="lien" download href="${html(s.fichier)}">${t("telecharger")}<span class="lu"> ${html(s.titre)}</span></a>`;
const morceaux = () => [...contenu.sets, ...contenu.sons];

// Un arrêt de la visite. colle : le texte se pose sur un objet de la maquette.
const arret = (cle, contenuHtml, { colle, id = `id="${cle}"`, classe = "" } = {}) => `<div class="arret ${classe}" ${id} data-plan="${cle}" tabindex="-1"><div class="mot"><div class="${colle ? "colle" : "colonne"}">${contenuHtml}</div></div></div>`;
const premier = (cle, h, o) => arret(cle, `<h2>${cle === "styles" ? T().pieces.styles : t(TITRES[cle])}</h2>${h}`, { id: "", ...o });

const ligneDate = (d, i) => `<li class="${i ? "" : "une"}">${i ? "" : `<b>${T().prochaine}</b>`}<time datetime="${d.jour}">${formatDate(d.quand, i ? { day: "numeric", month: "long" } : undefined)}</time><span>${html(d.lieu)}, ${html(nomDeVille(d.ville))}</span>${lienWeb(d.billetterie) ? externe(d.billetterie, t("billets")) : `<em>${t("billetsAVenir")}</em>`}</li>`;

const ECRIRE = {
  styles: () => premier("styles", `<ul class="styles">${contenu.styles.map((s) => `<li>${html(s)}</li>`).join("")}</ul>${morceaux().slice(0, 1).map((s) => `<div class="son"><p>${html(s.titre)} ${exemple(s)}</p>${bouton(s)}${telecharger(s)}</div>`).join("")}<p class="note" data-trait>${T().salle}</p>`),
  artistes: () => premier("artistes", contenu.talent.length ? tous(contenu.talent) + versPlan("artistes", contenu.talent, (a) => a.nom) : `<p>${t("aucunTalent")}</p>`)
    + contenu.talent.map((a, i) => arret(`artistes-${i + 1}`, `<h3>${html(a.nom)}</h3>${relation(a) ? `<p class="detail">${relation(a)}</p>` : ""}${a.ville ? `<p>${html(nomDeVille(a.ville))}</p>` : ""}${lienWeb(a.lien) ? externe(a.lien, t("ecouter")) : ""}<p>${exemple(a)}</p>`, { colle: true })).join(""),
  dates: () => {
    const { aVenir, passees } = dates();
    return premier("dates", `${tous([...aVenir, ...passees])}<ul class="dates">${aVenir.map(ligneDate).join("") || `<li>${t("aucuneDate")}</li>`}</ul>
      ${passees.length ? `<details><summary>${t("datesPassees")}</summary><ul class="passees">${passees.map((d) => `<li><time datetime="${d.jour}">${formatDate(d.quand, { day: "numeric", month: "short", year: "numeric" })}</time><span>${html(nomDeVille(d.ville))}</span></li>`).join("")}</ul></details>` : ""}`);
  },
  annees: () => premier("annees", versPlan("annees", annees(), (a) => a.annee))
    + annees().map((a, i) => arret(`annees-${i + 1}`, `<h3>${html(a.annee)}</h3><ul class="moments">${a.moments.map((m) => `<li><b>${html(m.titre)}</b>${html(m.detail)}</li>`).join("")}</ul><p>${exemple(a)}</p>`, { colle: true })).join(""),
  clubs: () => premier("clubs", tous(contenu.clubs) + versPlan("clubs", contenu.clubs, (c) => c.nom))
    + contenu.clubs.map((c, i) => arret(`clubs-${i + 1}`, `<h3>${html(c.nom)}</h3><p class="ou">${c.ville ? html(nomDeVille(c.ville)) : ""} ${exemple(c)}</p>`, { classe: `club-${"abcde"[i % 5]}` })).join(""),
  equipe: () => premier("equipe", tous(contenu.equipe) + versPlan("equipe", contenu.equipe, (e) => e.role))
    + contenu.equipe.map((e, i) => arret(`equipe-${i + 1}`, `<h3>${html(e.role)}</h3><p>${html(e.nom)}</p>`, { colle: true })).join(""),
  sons: () => premier("sons", `<ul class="morceaux">${morceaux().map((s) => `<li>${bouton(s)}<p>${html(s.titre)}<small>${html(s.duree)} ${exemple(s)}</small></p>${telecharger(s)}${barre(s)}</li>`).join("")}</ul>`)
    + (morceaux().length ? arret("sons-1", `<div class="plaque">${saut(-1)}${bouton(morceaux()[0])}${saut(1)}<p><b data-titre-joue>${html(morceaux()[0].titre)}</b><span data-temps>0:00</span></p>${barre(morceaux()[0])}</div><p class="note">${T().vumetre}</p>`) : ""),
  booking: () => premier("booking", `<p class="adresse" style="--n:${contenu.email.length}"><a href="mailto:${html(contenu.email)}">${html(contenu.email)}</a></p>
      <div class="actions"><button class="plein-bouton" type="button" data-copier>${t("copier")}</button><a class="lien" download href="${html(contenu.pressKit)}">${t("pressKit")}</a></div>
      <ul class="reseaux">${contenu.reseaux.map((r) => `<li>${lienWeb(r.lien) ? externe(r.lien, html(r.nom)) : `<b>${html(r.nom)}</b> ${t("reseauAVenir")}`}</li>`).join("")}</ul>
      <p class="retour"><span>${T().fin}</span><a class="lien" href="#accueil" data-vers="accueil">${T().entree}</a></p>`)
    + `<div class="arret" data-plan="fin" tabindex="-1"></div>`,
};

const menu = (id) => ({ artistes: "menuArtistes", dates: "menuDates", annees: "menuAnnees", clubs: "menuClubs", equipe: "menuEquipe", sons: "menuSons", booking: "booking" })[id];
export const nomMenu = (id) => (menu(id) ? t(menu(id)) : T().sections[id]);

export function ecrirePage($, $$) {
  for (const e of $$("[data-t]")) e.textContent = t(e.dataset.t);
  for (const e of $$("[data-aria]")) e.setAttribute("aria-label", e.dataset.aria === "plan" ? T().plan : t(e.dataset.aria));
  for (const b of $$("[data-langue]")) b.setAttribute("aria-pressed", b.dataset.langue === langueActuelle());
  for (const e of $$(".hub")) e.hidden = !contenu.comparaison;
  $("h1").innerHTML = T().titre.map((l) => `<span>${l}</span>`).join(" ");
  for (const [c, k] of [[".intro", "intro"], [".descendre", "descendre"], [".fermer", "fermer"]]) $(c).textContent = T()[k];
  $(".ouvre-plan").setAttribute("aria-label", T().ouvrir);
  $(".boutons").innerHTML = SECTIONS.map((id) => `<li><a href="#${id}" data-vers="${id}" aria-label="${T().pieces[id]}, ${nomMenu(id)}">${coupe(id)}</a></li>`).join("");
  $(".plan-grand").innerHTML = [...SECTIONS].reverse().map((id) => `<li><a href="#${id}" data-vers="${id}">${coupe(id)}<span><b>${T().pieces[id]}</b>${nomMenu(id)}</span></a></li>`).join("");
  for (const id of SECTIONS) $(`#${id}`).innerHTML = ECRIRE[id]();
}

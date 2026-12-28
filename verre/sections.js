// Le contenu des sept sections, écrit dans la langue choisie.
import { annees, choisir, contenu, dates, formatDate, html, lienWeb, nomDeVille, relation, t } from "../src/commun.js";

export const jourMois = (d) => formatDate(d.quand, { day: "2-digit", month: "2-digit" }).replace("/", ".");
export const noms = () => contenu.talent.map((x) => String(choisir(x.nom)));
// Images préparées dans public/verre, reprises en boucle s'il y a plus de lignes.
const photo = (genre, i) => (genre === "annees" ? `/verre/annee-${(i % 4) + 1}.webp` : `/verre/club-${(i % 10) + 1}.webp`);
export const PAR_CLUB = 2;
export const photosAnnees = () => annees().map((_, i) => photo("annees", i));
export const photosClubs = () => contenu.clubs.flatMap((_, i) => Array.from({ length: PAR_CLUB }, (_, j) => photo("clubs", i * PAR_CLUB + j)));

// Derrière les plaques de l'équipe : la foule, la cabine, un téléphone levé, les lumières. Jamais le visage d'un membre.
export const photosEquipe = () => [1, 2, 3, 4].map((i) => `/verre/equipe-${i}.webp`);

const exemple = (x) => (x.exemple ? `<small>${t("exemple")}</small>` : "");
// Si toute la liste est en exemple, une seule mention près du titre suffit.
const titre = (cle, liste = []) => {
  const tous = liste.length > 0 && liste.every((x) => x.exemple);
  return { h2: `<h2>${t(cle)}${tous ? ` <small>${t("exemple")}</small>` : ""}</h2>`, ex: tous ? () => "" : exemple };
};
const onglet = `target="_blank" rel="noopener"`;

const ligne = (ex, billets, rang = 0) => (d, i) => {
  const lien = lienWeb(d.billetterie);
  const achat = lien ? `<a href="${html(lien)}" ${onglet}>${t("billets")}<span class="cache"> ${html(d.lieu)}, ${t("nouvelOnglet")}</span></a>` : `<span class="a-venir">${t("billetsAVenir")}</span>`;
  return `<li data-rang="${i + rang}">
    <time datetime="${html(d.jour)}">${jourMois(d)}</time>
    <p class="lieu"><strong>${html(d.lieu)}</strong><span>${html(nomDeVille(d.ville))}</span></p>
    <p class="jour">${formatDate(d.quand, billets ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { year: "numeric" })} ${ex(d)}</p>
    ${billets ? achat : ""}
  </li>`;
};

export const reseaux = (mot) => `<ul class="reseaux" aria-label="${mot("reseaux")}">${contenu.reseaux.map((r) => {
  const lien = lienWeb(r.lien);
  return `<li>${lien ? `<a href="${html(lien)}" ${onglet}>${html(r.nom)}<span class="cache"> ${t("nouvelOnglet")}</span></a>` : `<span>${html(r.nom)}</span><span>${t("reseauAVenir")}</span>`}</li>`;
}).join("")}</ul>`;

export function sections(mot) {
  const a = annees(), d = dates();
  const sons = [...contenu.sets.map((s) => ({ ...s, genre: mot("sets") })), ...contenu.sons.map((s) => ({ ...s, genre: mot("sons") }))];
  const ta = titre("titreAnnees", a), tc = titre("titreClubs", contenu.clubs), tr = titre("titreArtistes", contenu.talent), td = titre("titreDates", d.aVenir), tp = titre("datesPassees", d.passees), ts = titre("titreSons", sons), te = titre("titreEquipe", contenu.equipe);
  return {
    annees: `${ta.h2}<ol class="etapes">${a.map((x, i) => `<li>
      <h3>${html(x.annee)} ${ta.ex(x)}</h3><img src="${photo("annees", i)}" alt="" width="900" height="1200" loading="lazy" />
      <div class="moments">${x.moments.map((m) => `<p><strong>${html(m.titre)}</strong>${html(m.detail)}</p>`).join("")}</div></li>`).join("")}</ol>`,

    clubs: `${tc.h2}<ol class="etapes">${contenu.clubs.map((c, i) => `<li><img src="${photo("clubs", i * PAR_CLUB)}" alt="" width="1080" height="800" loading="lazy" /><h3>${html(c.nom)}</h3><p>${html(c.ville)} ${tc.ex(c)}</p></li>`).join("")}</ol>`,

    artistes: `${tr.h2}<ol class="etapes">${contenu.talent.map((x) => `<li><h3>${html(x.nom)}</h3><p>${[html(relation(x)), html(nomDeVille(x.ville))].filter(Boolean).join("<br>")} ${tr.ex(x)}</p></li>`).join("")}</ol>`,

    dates: `<div class="feuille">${td.h2}
      ${d.aVenir.length ? `<ol class="lignes">${d.aVenir.map(ligne(td.ex, true)).join("")}</ol>` : `<p>${t("aucuneDate")}</p>`}
      ${d.passees.length ? `${tp.h2.replaceAll("h2", "h3")}<ol class="lignes passees">${d.passees.map(ligne(tp.ex, false, d.aVenir.length)).join("")}</ol>` : ""}</div>`,

    sons: `${ts.h2}<ol class="pistes">${sons.map((s) => `<li data-piste="${html(s.fichier)}">
      <input class="barre" type="range" min="0" max="1" step="any" value="0" disabled aria-label="${mot("position")}, ${html(s.titre)}">
      <h3>${html(s.titre)}</h3><p>${s.genre}, ${html(s.duree)} ${ts.ex(s)}</p>
      <button type="button" data-son="${html(s.fichier)}" aria-label="${t("ecouter")} ${html(s.titre)}">${t("ecouter")}</button>
      <a download href="${html(s.fichier)}">${t("telecharger")}<span class="cache"> ${html(s.titre)}</span></a></li>`).join("")}</ol>`,

    equipe: `${te.h2}<ol class="roles">${contenu.equipe.map((x) => `<li><h3>${html(x.role)}</h3><p>${html(x.nom)} ${te.ex(x)}</p></li>`).join("")}</ol>`,

    booking: `<h2>${t("titreBooking")}</h2>
      <p class="adresse">${html(contenu.email).replace("&#64;", "<wbr>@")}</p>
      <div class="actions"><button type="button" data-copier>${t("copier")}</button><a href="mailto:${html(contenu.email)}">${t("ecrire")}</a><a download href="${html(contenu.pressKit)}">${t("pressKit")}</a></div>
      ${reseaux(mot)}`,
  };
}

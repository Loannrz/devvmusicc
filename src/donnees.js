// Transforme contenu.js en listes prêtes à afficher. Aucun accès à la page ici.
import { contenu } from "./contenu.js";

// Une soirée finit tard : la date reste dans DATES jusqu'au lendemain à 6 h,
// heure de Paris, où que soit le visiteur.
const HEURE_DE_BASCULE = 6;
const jourDeParis = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Paris", year: "numeric", month: "2-digit", day: "2-digit",
});

const LETTRES = { œ: "oe", æ: "ae", ø: "o", ł: "l", ß: "ss", đ: "d", ı: "i" };

export const slug = (nom) =>
  nom
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[œæøłßđı]/g, (l) => LETTRES[l])
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// Un nom simple ou écrit { fr, en } : le français sert de repère (tri, fichiers).
export const nomFr = (v) => String((v && typeof v === "object" ? v.fr ?? v.en : v) ?? "").trim();

// Relation écrite dans contenu.js, et le texte du site qui lui correspond.
export const RELATIONS = { b2b: "relationB2b", affiche: "relationAffiche", ouverture: "relationOuverture" };

// "2027-03-20" lu à l'heure du visiteur (new Date("2027-03-20") serait en UTC).
export function lireJour(texte) {
  const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(texte).trim());
  if (!m) return null;
  const [a, mo, j] = m.slice(1).map(Number);
  const d = new Date(a, mo - 1, j);
  return d.getMonth() === mo - 1 && d.getDate() === j ? d : null;
}

const deuxChiffres = (n) => String(n).padStart(2, "0");

// Un lien écrit sans https:// est complété. Renvoie "" si ce n'est pas un lien web.
export function lienWeb(texte) {
  const url = String(texte ?? "").trim();
  if (/^https?:\/\/\S+$/i.test(url)) return url;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(url) ? `https://${url}` : "";
}

export function trierDates(maintenant = new Date(), dates = contenu.dates) {
  const limite = jourDeParis.format(new Date(maintenant.getTime() - HEURE_DE_BASCULE * 3600e3));
  const aVenir = [];
  const passees = [];
  for (const date of dates) {
    const quand = lireJour(date.jour);
    const ville = nomFr(date.ville);
    if (!quand || !slug(ville)) continue; // signalé par verifierContenu
    const jour = `${quand.getFullYear()}-${deuxChiffres(quand.getMonth() + 1)}-${deuxChiffres(quand.getDate())}`;
    (jour < limite ? passees : aVenir).push({ ...date, jour, ville, quand });
  }
  aVenir.sort((a, b) => a.quand - b.quand);
  passees.sort((a, b) => b.quand - a.quand);
  return { aVenir, passees };
}

// Fautes de saisie dans contenu.js, en phrases simples. Lu par vite.config.js.
export function verifierContenu({ annees = [], clubs = [], dates = [], talent = [], equipe = [], reseaux = [] } = contenu) {
  const fautes = [];
  const lien = (url, ou) => String(url ?? "").trim() && !lienWeb(url) && fautes.push(`${ou} : le lien « ${url} » n'est pas une adresse web.`);
  const nommes = (liste, quoi) => liste.forEach((o, i) => nomFr(o.nom) || fautes.push(`${quoi} numéro ${i + 1} : il manque le nom.`));

  annees.forEach((a, i) => {
    if (!Number.isInteger(a.annee) || a.annee < 1000 || a.annee > 9999) fautes.push(`Année numéro ${i + 1} : écris l'année en quatre chiffres, sans guillemets, par exemple 2026.`);
    else if (annees.findIndex((b) => b.annee === a.annee) < i) fautes.push(`Année ${a.annee} : elle est écrite deux fois.`);
    if (!Array.isArray(a.moments) || !a.moments.length) fautes.push(`Année ${a.annee ?? `numéro ${i + 1}`} : il manque au moins un moment dans "moments".`);
  });
  nommes(clubs, "Club");
  nommes(talent, "Artiste");
  nommes(equipe, "Équipe, personne");
  equipe.forEach((p, i) => nomFr(p.role) || fautes.push(`Équipe, personne numéro ${i + 1} : il manque le rôle.`));
  for (const d of dates) {
    const ou = `Date « ${d.jour} », ${nomFr(d.ville) || "ville absente"}`;
    if (!lireJour(d.jour)) fautes.push(`${ou} : écris le jour ainsi, "2027-03-20".`);
    if (!slug(nomFr(d.ville))) fautes.push(`${ou} : il manque le nom de la ville, en lettres latines.`);
    lien(d.billetterie, ou);
  }
  for (const a of talent) {
    const ou = `Artiste « ${nomFr(a.nom)} »`;
    if (a.relation && !RELATIONS[a.relation]) fautes.push(`${ou} : la relation s'écrit "b2b", "affiche" ou "ouverture".`);
    lien(a.lien, ou);
  }
  for (const r of reseaux) lien(r.lien, `Réseau ${r.nom}`);
  return fautes;
}

// Une ville par nom, la plus récente en premier, avec toutes ses dates passées.
export function listerVilles(maintenant) {
  const villes = new Map();
  for (const date of trierDates(maintenant).passees) {
    const id = slug(date.ville);
    if (!villes.has(id)) villes.set(id, { id, nom: date.ville, dates: [] });
    villes.get(id).dates.push(date);
  }
  return [...villes.values()];
}

// La page de questions pour DEVV. Les textes sont dans contenu.js.
// /questions/ : la page à remplir. /questions/?papier : tout déplié et numéroté, pour le PDF.
import * as contenu from "./contenu.js";

// Les espaces insécables : un « ? » ne passe jamais seul à la ligne.
const { bases, categories, fin } = JSON.parse(JSON.stringify({ ...contenu }).replace(/ ([?!:»])/g, "\u00a0$1").replace(/« /g, "«\u00a0"));

const CLE = "devv-questions";
const papier = new URLSearchParams(location.search).has("papier");
document.documentElement.classList.toggle("sur-papier", papier);
const $ = (s, d = document) => d.querySelector(s);
const el = (nom, props = {}, ...enfants) => {
  const e = Object.assign(document.createElement(nom), props);
  e.append(...enfants.filter(Boolean));
  return e;
};
const trait = () => {
  const s = document.createElement("span");
  s.className = "trait";
  s.innerHTML = '<svg viewBox="0 0 600 24" preserveAspectRatio="none" aria-hidden="true"><use href="#trait" /><use href="#trait" /></svg>';
  return s;
};

/* ---------- La mémoire : seulement sur l'appareil de DEVV ---------- */

let garde = { choix: {}, rep: {}, pret: {} };
try { garde = { ...garde, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* navigation privée */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(garde)); } catch { /* navigation privée */ } };
const voulue = (c) => papier || !("niveau" in c) || (garde.choix[c.id] ?? !!c.deja);
const cle = (c, i) => `${c.id}-${i}`;
const reponse = (c, i) => (garde.rep[cle(c, i)] ?? "").trim();

/* ---------- Le choix des catégories ---------- */

for (const c of categories) {
  const case_ = el("input", { type: "checkbox", checked: !papier && voulue(c), id: `c-${c.id}` });
  case_.addEventListener("change", () => { garde.choix[c.id] = case_.checked; garder(); accorder(); });
  const niveau = el("em", { className: c.niveau === "En plus" ? "" : "fort", textContent: c.niveau });
  $(c.deja ? "#deja" : "#ajouts").append(el("li", {}, el("label", {}, case_,
    el("strong", {}, c.nom, trait()),
    el("span", { textContent: c.voit + (c.long ? " C’est plus long\u00a0: on l’ajoutera après le lancement." : "") }), niveau)));
}

/* ---------- Les questions ---------- */

const toutes = [...bases, ...categories, ...fin];
let numero = 0;
const blocs = toutes.map((c) => {
  const compte = el("small");
  const corps = el("div", { className: "corps" });
  c.q.forEach((q, i) => {
    const id = `q-${cle(c, i)}`;
    const ecrire = (v) => { garde.rep[cle(c, i)] = v; garder(); compter(); };
    const titre = [papier && el("i", { textContent: ++numero }), q.t, q.demain && " ", q.demain && el("b", { className: "urgent", textContent: "Pour le lancement" })];
    let champ;
    if (q.choix) {
      champ = el("fieldset", {}, el("legend", {}, ...titre), q.aide && el("p", { className: "aide", textContent: q.aide }));
      const rangee = el("div", { className: "options" });
      const autre = "\n";
      const [dite, precision = ""] = (garde.rep[cle(c, i)] ?? "").split(autre);
      const plus = el("input", { type: "text", value: precision, placeholder: "Une précision ?", ariaLabel: `Une précision : ${q.t}`, className: "ecran" });
      const maj = () => ecrire([rangee.querySelector(":checked")?.value ?? "", plus.value].join(autre));
      q.choix.forEach((o) => {
        const r = el("input", { type: "radio", name: id, value: o, checked: o === dite });
        r.addEventListener("change", maj);
        rangee.append(el("label", {}, r, el("span", { textContent: o })));
      });
      plus.addEventListener("input", maj);
      champ.append(rangee, plus);
    } else {
      const zone = el("textarea", { id, rows: q.lignes ?? 1, placeholder: "Ta réponse", value: garde.rep[cle(c, i)] ?? "" });
      const grandir = () => { if (!CSS.supports("field-sizing", "content")) { zone.style.height = "auto"; zone.style.height = `${zone.scrollHeight + 2}px`; } };
      zone.addEventListener("input", () => { ecrire(zone.value); grandir(); });
      zone.addEventListener("focus", grandir);
      if (q.aide) zone.setAttribute("aria-describedby", `${id}-aide`);
      champ = el("div", {}, el("label", { htmlFor: id }, ...titre), q.aide && el("p", { className: "aide", id: `${id}-aide`, textContent: q.aide }), !papier && zone);
    }
    champ.classList.add("question");
    champ.classList.toggle("tard", !q.demain);
    corps.append(champ);
  });
  if (c.envoyer) {
    const liste = el("ul");
    c.envoyer.forEach((t, i) => {
      const k = el("input", { type: "checkbox", checked: !!garde.pret[cle(c, i)] });
      k.addEventListener("change", () => { garde.pret[cle(c, i)] = k.checked; garder(); compter(); });
      liste.append(el("li", {}, el("label", {}, k, el("span", { textContent: t }))));
    });
    corps.append(el("div", { className: `fichiers ${c.envoyerDemain ? "" : "tard"}` }, el("h4", {}, "À nous envoyer ", c.envoyerDemain && el("b", { className: "urgent", textContent: "Pour le lancement" })), c.envoyerAide && el("p", { className: "aide", textContent: c.envoyerAide }), el("p", { className: "aide ecran", textContent: "Coche quand c’est prêt." }), liste));
  }
  const bloc = el("details", { open: papier || c === bases[0], id: `b-${c.id}` },
    el("summary", {}, el("h3", { textContent: c.nom }), compte),
    c.image && el("img", { src: `${import.meta.env.BASE_URL}questions/${c.image}.jpg`, alt: "", loading: papier ? "eager" : "lazy" }), corps);
  bloc.classList.toggle("sans-urgence", !c.q.some((q) => q.demain));
  $("#questions").append(bloc);
  return { c, bloc, compte };
});

/* ---------- Tout remettre d'accord ---------- */

function accorder() {
  for (const { c, bloc } of blocs) bloc.hidden = !voulue(c);
  compter();
}
function compter() {
  let urgentes = 0, dites = 0, fichiers = 0, prets = 0;
  for (const { c, compte } of blocs) {
    if (!voulue(c)) continue;
    const n = c.q.filter((_, i) => reponse(c, i)).length;
    c.q.forEach((q, i) => { if (q.demain) { urgentes++; if (reponse(c, i)) dites++; } });
    if (c.envoyerDemain) c.envoyer.forEach((_, i) => { fichiers++; if (garde.pret[cle(c, i)]) prets++; });
    compte.textContent = papier ? "" : n === c.q.length ? "Complet" : n ? `${n} sur ${c.q.length}` : c.q.length > 1 ? `${c.q.length} questions` : "1 question";
    compte.classList.toggle("complet", n === c.q.length);
  }
  $("#compte").textContent = `${dites + prets} sur ${urgentes + fichiers}`;
  $(".barre").style.setProperty("--part", (dites + prets) / (urgentes + fichiers));
  const manque = urgentes - dites;
  const reste = [manque && `${manque} ${manque > 1 ? "réponses" : "réponse"}`, prets < fichiers && "tes photos et tes vidéos"].filter(Boolean).join(", ");
  $("#bilan").textContent = reste
    ? `Pour le lancement, il manque ${reste}. Tu peux envoyer maintenant et compléter plus tard.`
    : "Tout y est pour le lancement. Envoie !";
}
$("#urgent").addEventListener("change", (e) => {
  document.body.classList.toggle("urgence", e.target.checked);
  if (e.target.checked) blocs.forEach(({ bloc }) => (bloc.open = !bloc.classList.contains("sans-urgence")));
});

/* ---------- Envoyer ---------- */

function message() {
  const noms = (l) => l.map((c) => c.nom).join(", ") || "rien";
  const lignes = ["DEVV, mes réponses pour le site", "", `Je veux : ${noms(categories.filter(voulue))}`];
  const retirees = categories.filter((c) => c.deja && !voulue(c));
  if (retirees.length) lignes.push(`À enlever de Lumière : ${noms(retirees)}`);
  const manque = [];
  for (const { c } of blocs) {
    if (!voulue(c)) continue;
    const dit = c.q.flatMap((q, i) => (reponse(c, i) ? [`- ${q.t}`, `  ${reponse(c, i).split("\n").filter(Boolean).join("\n  ")}`] : []));
    const pret = (c.envoyer ?? []).filter((_, i) => garde.pret[cle(c, i)]).map((t) => `- Prêt à envoyer : ${t}`);
    if (dit.length || pret.length) lignes.push("", c.nom.toUpperCase(), ...dit, ...pret);
    c.q.forEach((q, i) => q.demain && !reponse(c, i) && manque.push(`- ${q.t}`));
    if (c.envoyerDemain) c.envoyer.forEach((t, i) => garde.pret[cle(c, i)] || manque.push(`- À envoyer : ${t}`));
  }
  if (manque.length) lignes.push("", "IL MANQUE ENCORE POUR LE LANCEMENT", ...manque);
  return lignes.join("\n");
}
async function copier() {
  const texte = message();
  try {
    await navigator.clipboard.writeText(texte);
    $("#retour").textContent = "C’est copié. Colle le texte dans notre conversation.";
  } catch {
    const s = $("#secours");
    s.hidden = false;
    s.value = texte;
    s.focus();
    s.select();
    $("#retour").textContent = "Copie le texte ci-dessous et colle-le dans notre conversation.";
  }
}
$("#copier").addEventListener("click", copier);
$("#envoyer").addEventListener("click", async () => {
  if (!navigator.share) return copier();
  try { await navigator.share({ text: message() }); $("#retour").textContent = "Merci ! On s’occupe de la suite."; }
  catch (e) { if (e.name !== "AbortError") copier(); }
});

accorder();

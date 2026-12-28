import Lenis from "lenis";
import { annees, avancerSon, basculerSon, boucle, changerLangue, choisir, contenu, copierEmail, dates, etatSon, formatDate, html, langueActuelle, lienWeb, mouvementReduit, nomDeVille, relation, surLangue, surSon, t, webglPresent } from "../src/commun.js";
import { aTemps, estOuvert, etape, garderFilm, garderImages, garderPolices, limiter, ouvrir, prevoir, suivre as compter } from "../src/attente.js";
import { artisteActif, clubActif } from "./decoupe.js";
import { textes } from "./textes.js";

const $ = (s, d = document) => d.querySelector(s), $$ = (s, d = document) => [...d.querySelectorAll(s)];
const mot = (cle) => textes[langueActuelle()][cle];
const racine = document.documentElement;
const exemple = (v) => (v ? ` <em class="ex">${html(t("exemple"))}</em>` : "");
const tous = (liste) => liste.length > 0 && liste.every((v) => v.exemple);
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/* ---------- Contenu ---------- */

const CHAPITRES = [["annees", "menuAnnees"], ["clubs", "menuClubs"], ["artistes", "menuArtistes"], ["dates", "menuDates"], ["sons", "menuSons"], ["equipe", "menuEquipe"], ["booking", "booking"]];
const ANS = annees(), PISTES = [...contenu.sets, ...contenu.sons];
// Chaque année est écrite d'une façon différente. La première suit l'ouverture, les autres alternent.
const MANIERES = ["pluie", "file"];
const maniere = (a, i) => (i === 0 ? "buste" : a.grand ? "ruban" : MANIERES[(i - 1) % MANIERES.length]);

function ecrire() {
  document.title = "DEVV, DJ";
  $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
  $$("[data-aria]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.aria)));
  $$("[data-langue]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.langue === langueActuelle()));
  $(".hub").hidden = !contenu.comparaison;
  $("#chapitres").innerHTML = CHAPITRES.map(([id, cle]) => `<li><a href="#${id}">${html(t(cle))}</a></li>`).join("");
  $("#styles").innerHTML = contenu.styles.map((s) => `<li>${html(s)}</li>`).join("");

  const { aVenir, passees } = dates(), [d] = aVenir;
  $("#prochaine").innerHTML = d
    ? `<p>${html(mot("prochaine"))}${exemple(d.exemple)}</p><p class="quand"><time datetime="${html(d.jour)}">${html(formatDate(d.quand, { day: "numeric", month: "long" }))}</time></p><p>${html(d.lieu)}, ${html(nomDeVille(d.ville))}</p>`
    : `<p>${html(t("aucuneDate"))}</p>`;

  $("#annees").innerHTML = ANS.map((a, i) => `<div class="station an an-${maniere(a, i)}"><div class="colle">${i ? "" : `<h2>${html(t("titreAnnees"))}</h2>`}
    <article><h3>${a.annee}${exemple(a.exemple)}</h3>${a.moments.map((m) => `<div><h4>${html(m.titre)}</h4><p>${html(m.detail)}</p></div>`).join("")}</article></div></div>`).join("");

  const C = contenu.clubs;
  $("#clubs").style.setProperty("--n", C.length);
  $("#clubs").innerHTML = `<div class="colle"><h2>${html(t("titreClubs"))}</h2>${C.length ? `<ol>${C.map((c) => `<li><h3>${html(c.nom)}</h3><p>${html(nomDeVille(c.ville))}${exemple(c.exemple)}</p></li>`).join("")}</ol>` : `<p>${html(t("aucuneVille"))}</p>`}</div>`;

  const A = contenu.talent;
  $("#artistes").style.setProperty("--n", Math.max(A.length, 1));
  $("#artistes").innerHTML = `<div class="colle"><h2>${html(t("titreArtistes"))}${exemple(tous(A))}</h2>${A.length ? `<ol>${A.map((a) => { const l = lienWeb(a.lien), n = html(a.nom), i = [relation(a), nomDeVille(a.ville)].filter(Boolean).join(", "); return `<li><h3>${l ? `<a href="${html(l)}" target="_blank" rel="noopener">${n}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>` : n}</h3>${i ? `<p>${html(i)}</p>` : ""}${tous(A) ? "" : exemple(a.exemple)}</li>`; }).join("")}</ol>` : `<p>${html(t("aucunTalent"))}</p>`}</div>`;

  const toutes = [...aVenir, ...passees];
  const quand = (x) => `<time datetime="${html(x.jour)}">`;
  $("#dates").innerHTML = `<h2 data-fondu>${html(t("titreDates"))}${exemple(tous(toutes))}</h2>
    ${aVenir.length ? `<ul class="avenir">${aVenir.map((x) => { const l = lienWeb(x.billetterie); return `<li data-fondu data-fil>${quand(x)}<b>${html(formatDate(x.quand, { day: "numeric" }))}</b><span>${html(formatDate(x.quand, { month: "long" }))}<br>${html(formatDate(x.quand, { year: "numeric" }))}</span></time><div><h3>${html(nomDeVille(x.ville))}</h3><p>${html(x.lieu)}${tous(toutes) ? "" : exemple(x.exemple)}</p></div>${l ? `<a class="billets" href="${html(l)}" target="_blank" rel="noopener">${html(t("billets"))}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>` : `<p class="billets">${html(t("billetsAVenir"))}</p>`}</li>`; }).join("")}</ul>` : `<p class="rien" data-fondu>${html(t("aucuneDate"))} <a href="#booking">${html(t("aucuneDateLien"))}</a></p>`}
    ${passees.length ? `<div class="passees"><h3 data-fondu>${html(t("datesPassees"))}</h3><ul>${passees.map((x) => `<li data-fondu>${quand(x)}${html(formatDate(x.quand, { day: "numeric", month: "short", year: "numeric" }))}</time><span>${html(nomDeVille(x.ville))}</span><span>${html(x.lieu)}</span></li>`).join("")}</ul></div>` : ""}`;

  $("#sons").innerHTML = `<div class="colle"><h2>${html(t("titreSons"))}${exemple(tous(PISTES))}</h2><ul>${PISTES.map((p, i) => `<li><h3>${html(p.titre)}${tous(PISTES) ? "" : exemple(p.exemple)}</h3><input type="range" data-avance min="0" max="1000" step="10" value="0" aria-label="${html(mot("avancer"))} ${html(p.titre)}" disabled><div class="commandes"><button type="button" data-piste="${i}"><span class="etat">${html(t("ecouter"))}</span><span class="cache"> ${html(p.titre)}</span></button><span class="duree">${html(p.duree)}</span><a download href="${html(p.fichier)}">${html(t("telecharger"))}<span class="cache"> ${html(p.titre)}</span></a></div></li>`).join("")}</ul></div>`;

  const E = contenu.equipe;
  $("#equipe").style.setProperty("--n", Math.max(E.length, 1));
  $("#equipe").innerHTML = `<div class="colle"><h2>${html(t("titreEquipe"))}${exemple(tous(E))}</h2><p class="geste">${html(mot("lampe"))}</p><ul>${E.map((e, i) => `<li><button type="button" data-lampe="${i}"><strong>${html(e.role)}</strong><span>${html(e.nom)}</span></button>${tous(E) ? "" : exemple(e.exemple)}</li>`).join("")}</ul></div>`;

  $("#booking").innerHTML = `<h2><span>${html(t("titreBooking")).replace(/ \?/, "&nbsp;?")}</span></h2>
    <div class="adresse"><a class="mail" href="mailto:${html(contenu.email)}">${html(contenu.email).replace("@", "<wbr>@")}</a><button type="button" data-copier>${html(t("copier"))}</button></div>
    <div class="suite"><a class="kit" download href="${html(contenu.pressKit)}">${html(t("pressKit"))}</a>
    <ul>${contenu.reseaux.map((r) => { const l = lienWeb(r.lien); return `<li>${l ? `<a href="${html(l)}" target="_blank" rel="noopener">${html(r.nom)}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>` : `<span>${html(r.nom)} <small>${html(t("reseauAVenir"))}</small></span>`}</li>`; }).join("")}</ul></div>`;
  montrerSon(etatSon());
}

function montrerSon({ piste, lecture, temps, duree }) {
  $$("[data-piste]").forEach((b) => {
    const p = PISTES[b.dataset.piste], active = p.fichier === piste, joue = active && lecture;
    $(".etat", b).textContent = t(joue ? "pause" : "ecouter");
    const li = b.closest("li"), m = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
    li.classList.toggle("active", active);
    $(".duree", li).textContent = active && duree ? `${m(temps)} / ${m(duree)}` : p.duree;
    // La barre n'existe que pour le morceau en cours. Pendant qu'on la tient, le doigt commande.
    const barre = $("[data-avance]", li), part = active && duree ? temps / duree : 0;
    barre.disabled = !(active && duree);
    if (!barre.matches(":active")) barre.value = part * 1000;
    barre.style.setProperty("--part", barre.value / 1000);
    barre.setAttribute("aria-valuetext", `${m(temps)} / ${m(duree)}`);
  });
}
ecrire();
surSon(montrerSon);
surLangue(() => { ecrire(); mesurer(); suivre(); if (scene && immobile) scene.redessiner?.(); });

/* ---------- Gestes ---------- */

const ouvrirMenu = (oui) => {
  racine.classList.toggle("menu-ouvert", oui);
  const b = $(".pose-ouvrir");
  b.dataset.aria = oui ? "menuFermer" : "menuOuvrir"; // repris tel quel si on change de langue
  b.setAttribute("aria-expanded", oui);
  b.setAttribute("aria-label", t(b.dataset.aria));
};
const immobile = mouvementReduit.matches, avec3d = webglPresent();
let scene = null;
const lenis = immobile ? null : new Lenis({ lerp: 0.085, syncTouch: false });
if (lenis) {
  const tour = (ms) => { lenis.raf(ms); requestAnimationFrame(tour); };
  requestAnimationFrame(tour);
  window.__lenis = lenis;
  if (!estOuvert()) lenis.stop();
}
const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));
const allerA = (y) => (lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo({ top: y, behavior: "instant" }));

// Un clic de menu fait une coupe : noir, saut, nouvelle exposition.
let coupe = 0;
async function couper(but) {
  const y = but.id === "haut" ? 0 : but.getBoundingClientRect().top + scrollY, moi = ++coupe;
  if (!scene || immobile) return allerA(y);
  const rideau = async (vers, ms) => { const de = scene.etat.rideau, t0 = performance.now(); for (let p = 0; p < 1 && moi === coupe; ) { await new Promise(requestAnimationFrame); p = borne((performance.now() - t0) / ms); scene.etat.rideau = de + (vers - de) * p * p * (3 - 2 * p); } };
  racine.classList.add("coupe");
  await rideau(0, 180);
  await Promise.race([scene.attendre(y), attendre(2500)]);
  if (moi !== coupe) return;
  allerA(y); scene.aller(y, true); suivre();
  racine.classList.remove("coupe");
  await rideau(1, 620);
}
addEventListener("click", async (e) => {
  const vers = (s) => e.target.closest(s);
  const langue = vers("[data-langue]"), lien = vers('a[href^="#"]'), copier = vers("[data-copier]"), piste = vers("[data-piste]");
  if (langue) changerLangue(langue.dataset.langue);
  if (vers(".pose-ouvrir")) ouvrirMenu(!racine.classList.contains("menu-ouvert"));
  if (piste) basculerSon(PISTES[piste.dataset.piste].fichier);
  if (lien) {
    const but = $(lien.getAttribute("href"));
    if (!but) return;
    e.preventDefault();
    ouvrirMenu(false);
    history.replaceState(null, "", lien.hash);
    couper(but);
    but.tabIndex = -1;
    but.focus({ preventScroll: true });
  }
  if (copier) {
    const ok = await copierEmail();
    if (!ok) getSelection().selectAllChildren($(".mail"));
    copier.textContent = $("#annonce").textContent = t(ok ? "copie" : "copieEchec");
    setTimeout(() => (copier.textContent = t("copier")), 2600);
  }
});
addEventListener("input", (e) => { if (e.target.matches("[data-avance]")) avancerSon(e.target.value / 1000); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && racine.classList.contains("menu-ouvert")) { ouvrirMenu(false); $(".pose-ouvrir").focus(); } });
// Au clavier, on amène la station du lien visé à l'écran : son texte n'est montré que là.
addEventListener("focusin", (e) => {
  const s = scene && e.target.matches(":focus-visible") && stations.find((s) => s.el !== e.target && s.el.contains(e.target));
  if (s && s.el.id !== "dates" && !s.el.classList.contains("vu")) allerA(s.y + 2);
});
// Un rôle visé ou atteint au clavier déplace la lampe ; un artiste visé s'écrit tout de suite.
for (const n of ["pointerover", "focusin", "click"]) addEventListener(n, (e) => {
  const role = e.target.closest?.("[data-lampe]"), li = e.target.closest?.(".artistes li");
  if (scene && role) scene.etat.lampe = { i: +role.dataset.lampe, n: contenu.equipe.length, t: performance.now() };
  if (scene && e.pointerType !== "touch") scene.etat.artiste = li ? [...li.parentNode.children].indexOf(li) : null;
  if (scene && immobile) scene.redessiner?.();
});

/* ---------- Où l'on se trouve dans la page ---------- */

// Chaque station : l'élément qui la porte, sa hauteur, et de quoi savoir quand montrer son texte.
// Entre deux stations, le texte de la première reste jusqu'à ce que celui de la suivante prenne sa place.
const FENETRES = { clubs: [-0.03, 1.4], artistes: [-0.58, 1.14], sons: [-0.42, 1.45], equipe: [-0.45, 1.47] };
let stations = [], titre = { haut: 0, bas: 0, feu: 0 };
function mesurer() {
  const haut = (e) => e.getBoundingClientRect().top + scrollY;
  stations = [...$$(".an"), ...["clubs", "artistes", "dates", "sons", "equipe", "booking"].map((id) => document.getElementById(id))].map((el, i) => ({ el, y: haut(el), h: el.offsetHeight, fenetre: FENETRES[el.id] ?? [-0.42, i === ANS.length - 1 ? 1.3 : 1.44] }));
  const b = $("#booking"), s = $("h2 span", b), css = getComputedStyle(b);
  titre = { taille: s.offsetHeight, haut: parseFloat(css.paddingTop), bas: parseFloat(css.paddingBottom), feu: $(".feu").offsetHeight };
  b.style.setProperty("--titre", `${titre.taille}px`);
  scene?.mesurer();
}
const ecrits = new Map();
const style = (el, nom, v) => { const c = ecrits.get(el) ?? ecrits.set(el, {}).get(el); if (c[nom] !== v) { c[nom] = v; typeof v === "boolean" ? el.classList.toggle(nom, v) : el.style.setProperty(nom, v); } };
function suivre() {
  const y = scrollY, h = innerHeight;
  scene?.aller(y);
  for (const s of stations) {
    const t = y - s.y, c = Math.max(s.h - h, 0), x = t < 0 ? t / h : t < c ? t / (c || 1) : 1 + (t - c) / h;
    const id = s.el.id;
    style(s.el, "vu", id === "booking" ? y >= Math.min(s.y, racine.scrollHeight - h) - 24 : /* pas avant : le texte passerait par-dessus le menu */ id === "dates" ? x > -1 && x < 2 : x > s.fenetre[0] && x < s.fenetre[1]);
    if (s.fenetre) style(s.el, "tenu", x > s.fenetre[0] - 0.35 && x < s.fenetre[1] + 0.35);
    if (id === "booking" && scene) {
      // La question arrive en bas pendant que la pellicule brûle, puis monte prendre sa place de titre.
      const f = 1 + t / titre.feu, tient = t < 0 && t > -titre.feu - h * 0.45, p = borne((f - 0.76) / 0.22);
      style(s.el, "tient", tient);
      style(s.el, "--monte", `${tient ? Math.round((1 - p * p * (3 - 2 * p)) * (h - titre.haut - titre.bas - titre.taille)) : 0}px`);
    }
    if (id === "clubs") { const a = clubActif(borne(x), contenu.clubs.length); s.el.dataset.actif = a; $$("li", s.el).forEach((li, i, tous) => li.classList.toggle("actif", i === Math.min(a, tous.length - 1))); }
    if (id === "artistes") { const a = artisteActif(x, contenu.talent.length); $$("li", s.el).forEach((li, i) => li.classList.toggle("actif", i === a)); }
    // Les lignes de dates s'éteignent avant de passer sous l'en-tête ou le menu.
    if (id === "dates" && x > -1 && x < 2) $$("[data-fondu]", s.el).forEach((e) => { const r = e.getBoundingClientRect(); style(e, "opacity", borne(Math.min((r.top - 48) / 42, (h - 66 - r.bottom) / 40)).toFixed(2)); });
  }
  racine.style.setProperty("--ouvert", Math.max(0, 1 - (y / h) * 3.2).toFixed(3));
  if (!scene) racine.classList.toggle("jour", y > stations.at(-1).y - h * 0.5);
  // Le trait se remplit jusqu'au nom du chapitre où l'on se trouve.
  const n = CHAPITRES.length, reperes = [[0, 0], ...CHAPITRES.map(([id], i) => [document.getElementById(id).offsetTop, (i + 0.5) / n])];
  let p = 1 - 0.5 / n;
  for (let i = 1; i < reperes.length; i++) if (y < reperes[i][0]) { const [a, va] = reperes[i - 1], [b, vb] = reperes[i]; p = va + ((vb - va) * (y - a)) / (b - a || 1); break; }
  if (y >= racine.scrollHeight - h - 2) p = 1;
  racine.style.setProperty("--pose", p.toFixed(4));
  const ici = CHAPITRES.filter(([id]) => document.getElementById(id).offsetTop <= y + h * 0.4).at(-1)?.[0];
  $$("#chapitres a").forEach((a) => (a.hash === `#${ici}` ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
}
mesurer();
addEventListener("scroll", suivre, { passive: true });
addEventListener("resize", () => { mesurer(); suivre(); });
document.fonts.ready.then(() => { mesurer(); suivre(); });
suivre();

/* ---------- La scène ---------- */

// Sans la 3D, les photos sont des fonds de page : on les attend aussi.
async function secours() {
  racine.classList.add("sans3d");
  const fonds = $$("main, main *").flatMap((e) => [null, "::before", "::after"].map((p) => getComputedStyle(e, p).backgroundImage)).join(" ");
  await Promise.all([garderImages(), ...[...new Set([...fonds.matchAll(/url\("([^"]+)"\)/g)].map((m) => m[1]))].map((src) => compter(Object.assign(new Image(), { src }).decode()).catch(() => {}))]);
  mesurer(); suivre();
  await ouvrir();
}
compter(garderPolices());
if (!avec3d) secours();
else {
  prevoir(16); // les plateaux, puis un passage devant chacun
  const film = immobile ? null : garderFilm("/commun/videos/club-bleu.mp4", etape(2));
  const toile = $("#pellicule");
  try {
    const { creerScene } = await limiter(import("./scene.js"));
    await garderPolices(); mesurer();
    await film; // le plateau des sons part avec son clip en mémoire
    const place = (e) => ({ haut: e.getBoundingClientRect().top + scrollY, taille: e.offsetHeight });
    const station = (id, genre, options, mesure = () => place(document.getElementById(id))) => ({ id, genre, options, mesure });
    const lignes = () => $$("[data-fil]");
    scene = await aTemps(creerScene(toile, [
      station("ouverture", "ouverture", { annee: ANS[0].annee }, () => { const a = place($(".an")); return { haut: 0, mi: a.haut, taille: a.haut + a.taille }; }),
      ...ANS.slice(1).map((a, i) => station(`an-${i + 1}`, "annee", { annee: a.annee, maniere: maniere(a, i + 1) }, () => place($$(".an")[i + 1]))),
      station("clubs", "clubs", { clubs: contenu.clubs }), station("artistes", "artistes", { noms: () => contenu.talent.map((a) => choisir(a.nom)) }),
      station("dates", "dates", { lignes }), station("sons", "sons", {}), station("equipe", "equipe", { n: contenu.equipe.length }),
      station("feu", "feu", {}, () => { const f = place($(".feu")), b = place($("#booking")); return { haut: f.haut, mi: b.haut - f.haut, taille: b.haut + b.taille - f.haut }; }),
    ], immobile));
    mesurer(); scene.aller(scrollY, true); suivre();
    // Le nom du rôle éclairé ressort, l'encre passe au noir quand la pellicule a brûlé.
    let eclaire;
    const jour = () => { racine.classList.toggle("jour", scene.etat.brulure > 0.707); const i = scene.etat.eclaire; if (i !== eclaire) $$(".equipe li").forEach((li, j) => li.classList.toggle("eclaire", j === i)); eclaire = i; };
    if (immobile) {
      const une = async () => { scene.dessiner(0, true); jour(); await scene.attendre(scrollY); scene.dessiner(0, true); jour(); };
      scene.redessiner = une;
      await une();
      racine.classList.add("prete");
      await ouvrir();
      addEventListener("scroll", () => requestAnimationFrame(une), { passive: true });
      addEventListener("resize", () => requestAnimationFrame(une));
    } else {
      scene.dessiner(0, false); jour();
      racine.classList.add("prete");
      await ouvrir();
      boucle(toile, (_, delta) => { scene.dessiner(delta, false); jour(); });
      for (const n of ["touchstart", "touchmove"]) addEventListener(n, (e) => scene.toucher(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
      addEventListener("pointermove", (e) => e.pointerType !== "touch" && scene.toucher(e.clientX, e.clientY), { passive: true });
    }
  } catch (erreur) {
    scene = null;
    racine.classList.remove("prete");
    secours();
    throw erreur;
  }
}

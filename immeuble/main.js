import { avancerSon, basculerSon, boucle, changerLangue, contenu, copierEmail, etatSon, finesse, annees, mouvementReduit, petitEcran, slug, spectre, surLangue, surSon, t, webglPresent } from "../src/commun.js";
import { amorcer, aTemps, etape, finirDessin, garderImages, garderPolices, limiter, ouvrir, patienter, prevoir, souffler, suivre } from "../src/attente.js";
import { ecrirePage, nomMenu, T } from "./page.js";
import { creerPlans, PIECES_VUES, pieceDe, vueCage, vueDe } from "./plans.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const corps = document.body, large = matchMedia("(min-width: 761px) and (min-aspect-ratio: 1/1)");
const mel = (a, b, k) => a + (b - a) * k, borne = (v) => Math.min(1, Math.max(0, v)), pas = (a, b, x) => { const u = borne((x - a) / (b - a)); return u * u * (3 - 2 * u); };
const doux = (x) => x * x * x * (x * (x * 6 - 15) + 10);

const PLANS = creerPlans({ artistes: contenu.talent.length, annees: annees().length, clubs: contenu.clubs.length, equipe: contenu.equipe.length, sons: contenu.sets.length + contenu.sons.length });
let blocs = [], ici = -1, vol = null, survol = null;

function ecrire() {
  const p = blocs.length ? avancee() : -1;
  ecrirePage($, $$); document.title = T().onglet;
  $("#etiquettes").innerHTML = PIECES_VUES.map((e) => `<a href="#${e.id}" data-vers="${e.id}" class="${e.etiquette[0] < 0 ? "g" : "d"}"><b>${T().pieces[e.id]}</b>${nomMenu(e.id)}</a>`).join("");
  blocs = PLANS.map((q, i) => {
    const e = $(`[data-plan="${q.cle}"]`), suivant = PLANS[i + 1], trajet = !suivant ? 0 : suivant.lift ? 1.65 : suivant.recul ? 1.1 : suivant.piece === q.piece && !suivant.fin ? 0.6 : 0.75;
    e.style.setProperty("--trajet", `${trajet * 100}svh`); e.classList.toggle("lift", !!q.lift);
    return { e, mot: $(".mot", q.fin ? $('[data-plan="booking"]') : e), colle: $(".colle", e), trajet, debut: 0, fin: 0, o: -1 }; // le contact du toit reste jusqu'au bout
  });
  mesurer(); suivreSon(); ici = -1;
  if (p > 0) scrollTo({ top: position(p), behavior: "instant" });
}

/* ---------- Le son ---------- */

const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const liste = () => $$("#sons .morceaux [data-son]").map((b) => b.dataset.son);
const sauter = (d) => { const l = liste(), i = l.indexOf($(".plaque [data-son]").dataset.son); basculerSon(l[(i + d + l.length) % l.length]); };
let fini = "", attente = null; // attente : un morceau lancé par sa barre, avant que sa durée soit connue
document.addEventListener("input", ({ target: b }) => {
  if (!b.matches("[data-barre]")) return;
  const e = etatSon(), part = b.value / 1000;
  b.style.setProperty("--k", part);
  if (e.piste === b.dataset.barre && e.duree) avancerSon(part); else attente = { piste: b.dataset.barre, part };
});
document.addEventListener("change", () => { if (attente && attente.piste !== etatSon().piste) basculerSon(attente.piste); });
function suivreSon() {
  const e = etatSon();
  for (const b of $$("[data-son]")) {
    const joue = e.lecture && e.piste === b.dataset.son;
    b.setAttribute("aria-pressed", joue); $("span", b).textContent = t(joue ? "pause" : "ecouter"); b.setAttribute("aria-label", `${t(joue ? "pause" : "ecouter")}, ${b.dataset.titre}`);
  }
  if (attente && attente.piste === e.piste && e.duree) { const { part } = attente; attente = null; return avancerSon(part); }
  for (const b of $$("[data-barre]")) {
    if (attente?.piste === b.dataset.barre) continue;
    const joue = b.dataset.barre === e.piste && e.duree, k = joue ? e.temps / e.duree : 0;
    b.value = Math.round(k * 1000); b.style.setProperty("--k", k); b.classList.toggle("en-cours", !!joue);
    b.setAttribute("aria-valuetext", joue ? `${minutes(e.temps)} / ${minutes(e.duree)}` : "0:00");
  }
  const console_ = $(".plaque [data-son]");
  if (!console_ || !e.piste) return;
  // Le bouton de la console suit le morceau choisi plus haut.
  const choisi = $(`#sons .morceaux [data-son="${CSS.escape(e.piste)}"]`);
  if (choisi && console_.dataset.son !== e.piste) { Object.assign(console_.dataset, choisi.dataset); const b = $(".plaque .barre"); b.dataset.barre = e.piste; b.setAttribute("aria-label", T().avancer(choisi.dataset.titre)); $("[data-titre-joue]").textContent = choisi.dataset.titre; suivreSon(); }
  $("[data-temps]").textContent = `${minutes(e.temps)} / ${minutes(e.duree)}`;
  // Un morceau fini laisse la place au suivant, jusqu'au dernier.
  if (!e.lecture && e.duree && e.temps >= e.duree - 0.05 && fini !== e.piste) { fini = e.piste; const l = liste(); if (l.indexOf(e.piste) < l.length - 1) sauter(1); }
  if (e.lecture) fini = "";
}
surSon(suivreSon);

/* ---------- Où en est le défilement : 0 = accueil, 1 = grande salle... ---------- */

let H = 1; // la hauteur de l'écran, barre du navigateur comprise
function mesurer() {
  H = $("#sonde").offsetHeight;
  const plat = corps.classList.contains("sans3d");
  for (const b of blocs) { // un texte plus haut que l'écran allonge son arrêt d'autant
    b.h = b.mot.offsetHeight;
    b.e.style.setProperty("--plus", `${large.matches && !plat ? Math.max(0, b.h - H) : 0}px`);
  }
  for (const b of blocs) b.debut = b.e.getBoundingClientRect().top + scrollY + (!plat && b.e.classList.contains("lift") ? 0.9 * H : 0);
  blocs.forEach((b, i) => (b.fin = Math.max(b.debut, (blocs[i + 1]?.debut ?? b.debut) - b.trajet * H)));
}
function avancee() {
  const y = scrollY + 1;
  for (let i = blocs.length - 1; i > 0; i--) {
    if (y >= blocs[i].debut) return i;
    if (y > blocs[i - 1].fin) return i - 1 + (y - blocs[i - 1].fin) / (blocs[i].debut - blocs[i - 1].fin);
  }
  return 0;
}
const position = (p) => { const i = Math.floor(p), b = blocs[i]; return i === p || !blocs[i + 1] ? b.debut : mel(b.fin, blocs[i + 1].debut, p - i); };
const rang = (cle) => PLANS.findIndex((q) => q.cle === cle);

function aller(cle, { focus = true, net = false } = {}) {
  const i = rang(cle), e = i < 0 ? null : blocs[i].e;
  if (!e) return;
  if ($(".feuille").open) $(".feuille").close();
  const pres = Math.abs(avancee() - i) <= 1.05 && !net && !mouvementReduit.matches;
  scrollTo({ top: blocs[i].debut, behavior: pres ? "smooth" : "instant" });
  if (focus) e.focus({ preventScroll: true });
  history.replaceState(null, "", `#${cle}`);
}

/* ---------- Gestes ---------- */

const viser = (id) => { if (id === survol) return; survol = id; for (const e of $$("[data-vers]")) e.classList.toggle("survol", e.dataset.vers === id); corps.classList.toggle("vise", !!id); nommer(); };
const nommer = () => { const id = survol ?? PLANS[Math.max(0, ici)].piece; $(".etage").textContent = id ? T().pieces[id] : ""; };
document.addEventListener("click", async (ev) => {
  const de = (s) => ev.target.closest(s), v = de("[data-vers]"), l = de("[data-langue]"), s = de("[data-son]"), c = de("[data-copier]");
  if (v) { ev.preventDefault(); aller(v.dataset.vers); }
  else if (survol && ici === 0 && !de("a, button")) aller(survol);
  if (l) changerLangue(l.dataset.langue);
  if (s) basculerSon(s.dataset.son);
  if (de("[data-saut]")) sauter(+de("[data-saut]").dataset.saut);
  if (c) {
    const ok = await copierEmail();
    c.textContent = t(ok ? "copie" : "copieEchec");
    if (!ok) getSelection().selectAllChildren($(".adresse"));
    setTimeout(() => (c.textContent = t("copier")), 2600);
  }
  if (de(".ouvre-plan")) $(".feuille").showModal();
  if (de(".fermer")) $(".feuille").close();
});
document.addEventListener("pointerover", (ev) => { const v = ev.target.closest?.("#etiquettes a, .boutons a"); if (v) viser(v.dataset.vers); });
document.addEventListener("pointerout", (ev) => { if (ev.target.closest?.("#etiquettes a, .boutons a")) viser(null); });
// Au clavier, la visite suit l'élément choisi.
document.addEventListener("focusin", (ev) => {
  const e = ev.target.closest(".arret"), i = blocs.findIndex((b) => b.e === e);
  if (i >= 0 && ev.target !== e && ev.target.matches(":focus-visible") && Math.abs(avancee() - i) > 0.3 && !(PLANS[i].cle === "booking" && avancee() > i)) scrollTo({ top: blocs[i].debut, behavior: "instant" });
});

function marquer(p) {
  const n = Math.round(p), plan = PLANS[n];
  corps.classList.toggle("a-l-accueil", p < 0.12);
  if (n === ici) return;
  ici = n;
  corps.classList.toggle("nuit", plan.piece === "booking");
  if (n) viser(null);
  nommer();
  for (const a of $$(".boutons a, .plan-grand a")) a.dataset.vers === plan.piece ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
  for (const a of $$(".vers a")) a.dataset.vers === plan.cle ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
}

/* ---------- La maquette ---------- */

const FOND = [[0.76, 0.632, 0.553], [0.4, 0.285, 0.252], [0.026, 0.0135, 0.0215]]; // matin, soir, nuit, en lumière linéaire
const melVue = (a, b, k) => {
  const v = {};
  for (const c in a) v[c] = Array.isArray(a[c]) ? a[c].map((q, i) => mel(q, b[c][i], k)) : c === "h" ? a.h * (b.h / a.h) ** k : mel(a[c], b[c], k);
  return v;
};
// Colle un rectangle de w sur h pixels sur quatre points de l'écran.
function coller([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], w, h) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d, i = (dx1 * sy - sx * dy1) / d;
  const m = [(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + i * x3) / h, (y3 - y0 + i * y3) / h, 0, i / h, 0, 0, 1, 0, x0, y0, 0, 1];
  return `matrix3d(${m.map((q) => q.toFixed(7)).join()})`;
}

async function monter() {
  prevoir(28); // la maquette, ce qui bouge dedans, les matières, puis un tour de la maison
  suivre(garderPolices());
  large.addEventListener("change", () => location.reload()); // l'autre mise en page a d'autres cadres
  const [{ creerScene }, { creerMobiles }] = await limiter(Promise.all([import("./scene.js"), import("./mobiles.js")]));
  const toile = $("#toile"), petit = petitEcran.matches, s = await aTemps(creerScene(toile, { petit, ratio: finesse(), suivre }));
  const photos = ($('meta[name="photos"]')?.content ?? "").split(" ");
  const mobiles = creerMobiles(s, { photos, slug, large: large.matches, petit });
  await aTemps(mobiles.pret); await garderPolices();
  let vues = [], pointeur = [0, 0], pench = [0, 0], p = avancee(), debut = -1, lent = 0, images = 0, creux = 0, son = [0, 0, 0], bornes = [[1, 0], [1, 0], [1, 0]], dernier = -1, sale = true, encore = false, haut = 64, bande = -1;
  let montre = null, cabine = 0; // la vue affichée à la dernière image
  const puis = new Float32Array(16), dalle = $("#dalle"), traits = $("#traits"), etiquettes = $("#etiquettes");
  const lh = () => toile.clientHeight;
  const bandeDe = (b) => (large.matches ? 0 : b.h + lh() - H);
  function dimensionner() {
    mesurer();
    haut = $(".tete").offsetHeight;
    s.dimensionner(toile.clientWidth, lh());
    vues = PLANS.map((q, i) => vueDe(q, large.matches, toile.clientWidth, lh(), haut, bandeDe(blocs[i])));
    sale = true;
  }
  dimensionner();
  addEventListener("resize", dimensionner);
  new ResizeObserver(dimensionner).observe($("main"));
  document.addEventListener("toggle", dimensionner, true); // « Dates passées » ouvert : la bande de texte grandit avec lui
  addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    pointeur = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
    if (ici !== 0 || e.target.closest?.("a, button")) return;
    const [x, y] = s.viser(e.clientX, e.clientY); // survoler une pièce allume sa lampe
    viser(PIECES_VUES.find(({ boite: b }) => x > b[0] && x < b[2] && y > b[1] && y < b[3])?.id ?? null);
  });
  // Au doigt : on se penche en glissant de côté sur la maquette.
  let doigt = null;
  addEventListener("touchstart", (e) => (doigt = e.target.matches?.("input") ? null : e.touches[0].clientX), { passive: true });
  addEventListener("touchmove", (e) => { if (doigt !== null) pointeur[0] = Math.max(-1, Math.min(1, ((e.touches[0].clientX - doigt) / innerWidth) * 2.6)); }, { passive: true });
  addEventListener("touchend", () => { doigt = null; pointeur = [0, 0]; });

  // La vue entre deux plans : à travers la cage d'ascenseur quand on change d'étage.
  function vueA(p) {
    const i = Math.min(PLANS.length - 2, Math.floor(p)), k = borne(p - i), A = vues[i], B = vues[i + 1], a = PLANS[i], b = PLANS[i + 1];
    if (b.lift) {
      const ya = a.cabine, yb = b.cabine, y = mel(ya, yb, pas(0.27, 0.73, k)), cage = vueCage(y + 1.15, large.matches ? 3.3 : 4.2);
      return { v: k < 0.5 ? melVue(A, cage, pas(0, 0.4, k)) : melVue(cage, B, pas(0.6, 1, k)), y, i, k };
    }
    const e = doux(k), v = melVue(A, B, b.fin ? pas(0, 0.6, k) : e);
    if (b.fin) { const t = pas(0.3, 1, k); v.cible[1] = mel(A.cible[1], B.cible[1], t); v.dy = mel(A.dy, B.dy, t); } // l'enseigne passe à droite, puis monte : elle ne croise jamais le contact
    if (i) v.h *= 1 + Math.sin(e * Math.PI) * (b.recul ? 2.4 : b.fin ? 0 : 0.16); // on recule un peu entre deux arrêts
    return { v, y: mel(a.cabine, b.cabine, e), i, k: e };
  }

  const ordre = [1, 13, 14, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 11, 15]; // l'allumage, de bas en haut
  const BANDE = [0, 0, 1, 1, 0, 1, 0, 1, 0, 2, 1, 2, 1, 1, 1, 2], GAIN = [0, 1.7, 0.9, 0.9, 1.3, 1.2, 1.3, 1.1, 1.3, 0.8, 0.8, 0.9, 0.5, 0.6, 0.6, 0.7]; // chaque pièce suit les graves, les médiums ou les aigus

  function dessiner(temps, delta) {
    const fixe = mouvementReduit.matches, maintenant = performance.now() / 1000;
    if (debut < 0) debut = maintenant;
    const age = fixe ? 99 : maintenant - debut, but = avancee(), saut = Math.abs(but - p) > 1.6;
    if (saut && !fixe && montre) vol = { v: montre, y: cabine, jour: s.u.uJour.value.x, t: maintenant, nuit: s.u.uEnseigne.value };
    p = fixe ? Math.round(but) : saut ? but : mel(p, but, 1 - Math.exp(-delta * 7));
    let { v, y, i, k } = vueA(p), vk = 1;
    if (vol) { // un arrêt lointain : l'appareil y va tout droit, en prenant un peu de recul
      vk = borne((maintenant - vol.t) / 1.15);
      const e = doux(vk), loin = Math.min(1, Math.hypot(v.cible[0] - vol.v.cible[0], v.cible[1] - vol.v.cible[1]) / 6);
      v = melVue(vol.v, v, e); v.h *= 1 + Math.sin(e * Math.PI) * 0.9 * loin; y = mel(vol.y, y, e);
      if (vk === 1) vol = null;
    }
    montre = { ...v }; cabine = y;
    for (const q of [0, 1]) pench[q] = fixe ? 0 : mel(pench[q], pointeur[q], 1 - Math.exp(-delta * 3.2));
    const proche = v.fov > 30 ? 0.1 : 0.075, ampleur = i ? proche : mel(0.055, 0.075, k), entree = Math.exp(-age * 0.9);
    v.lacet += pench[0] * ampleur - entree * 0.05; v.tangage += -pench[1] * ampleur * 0.55 + entree * 0.02; v.h *= 1 + entree * 0.06;

    // Chaque bande est mesurée entre son creux et son sommet récents : la maison bat, même sur un morceau très plein.
    const spec = spectre(), niveaux = [0, 0, 0];
    if (spec) [spec.graves, spec.mediums, spec.aigus].forEach((n, q) => {
      const b = bornes[q]; b[0] = Math.min(n, mel(b[0], n, 1 - Math.exp(-delta * 0.35))); b[1] = Math.max(n, mel(b[1], n, 1 - Math.exp(-delta * 0.35)));
      niveaux[q] = borne((n - b[0]) / Math.max(0.1, b[1] - b[0])) ** 1.6 * 0.62 * borne(n * 4);
    });
    son = son.map((q, n) => mel(q, niveaux[n], 1 - Math.exp(-delta * (niveaux[n] > q ? 26 : 9))));
    const plan = PLANS[Math.round(p)], foyer = plan.piece ? pieceDe(plan.piece) : null, vise = survol && ici === 0 ? pieceDe(survol) : null, seul = plan.piece === "clubs" && plan.n >= 0 ? 4 + (plan.n % 5) : 0;
    let change = sale || encore || !!vol || Math.abs(but - p) > 1e-4 || Math.abs(pench[0] - pointeur[0]) + Math.abs(pench[1] - pointeur[1]) > 2e-3 || age < 6 || !!spec || son[0] > 1e-3 || creux > 1e-3;
    creux = mel(creux, spec ? (plan.piece === "booking" ? 0.45 : 0.24) : 0, 1 - Math.exp(-delta * 3)); // de loin, la maison bat plus fort
    ordre.forEach((n, q) => {
      let c = !foyer || plan.fin ? 1 : seul ? (n === seul ? [0.62, 0.85, 0.85, 0.85, 0.6][n - 4] : 0.4) : foyer.pieces.includes(n) || n > 12 ? 1 : 0.62;
      if (vise) c = vise.pieces.includes(n) ? 1.5 : c * 0.72;
      const h = Math.max(0, age - 0.5 - q * 0.16), allume = age > 6 ? 1 : h <= 0 ? 0 : Math.min(1, h * 3) * (h < 0.32 && Math.sin(h * 70 + n) < -0.2 ? 0.35 : 1); // le néon hésite
      puis[n] = mel(puis[n], c, 1 - Math.exp(-delta * 6));
      if (Math.abs(puis[n] - c) > 4e-3) change = true;
      const niveau = son[BANDE[n]];
      s.puissance[n] = puis[n] * allume * (1 - creux + niveau * GAIN[n] * (1 + creux * 1.6));
    });
    s.puissance[0] = 1;
    // Le jour baisse d'étage en étage, puis la nuit tombe sur le toit.
    const jour0 = mel(PLANS[i].jour, PLANS[i + 1].jour, k), jour = vol ? mel(vol.jour, jour0, doux(vk)) : jour0, soir = borne((1 - jour) / 0.55), nuit = pas(0.34, 0.08, jour);
    const cle = jour * mel(0.35, 1, Math.min(1, age / 1.6));
    s.u.uJour.value.set(cle, cle * mel(1, 0.93, soir), cle * mel(mel(1, 0.9, soir), 1.25, nuit));
    s.u.uFond.value.set(...FOND[0].map((c, q) => mel(mel(c, FOND[1][q], soir), FOND[2][q], nuit)));
    s.u.uCabine.value = y;
    const toit = rang("booking"), allumee = p < toit - 0.75 ? 1 : fixe ? 1 : pas(toit - 0.42, toit - 0.02, p); // l'enseigne s'éteint au crépuscule, puis se rallume
    s.u.uEnseigne.value = p < toit - 0.75 ? 1 - pas(toit - 1, toit - 0.76, p) : allumee * (vol ? vk : 1);
    s.puissance[15] *= p > toit - 0.75 ? mel(0.1, 1, s.u.uEnseigne.value) : 1 - 0.9 * pas(toit - 1, toit - 0.76, p);
    marquer(p);

    // Rien ne bouge : douze images par seconde suffisent, pour le grain.
    const tic = fixe ? 0 : Math.floor(temps * 12);
    if (!change && tic === dernier) return;
    dernier = tic; sale = false;
    s.cadrer(v);
    const mk = vol ? pas(0.35, 1, vk) : 1, pres = (c) => { const n = rang(c); return n < 0 ? 0 : borne(1 - Math.abs(p - n)) * mk; };
    // Au téléphone, la bande prend la hauteur du texte affiché.
    const voulue = large.matches ? 0 : p < 0.4 ? lh() - H : bandeDe(blocs[Math.max(1, Math.round(p))]);
    bande = fixe || bande < 0 || Math.abs(voulue - bande) < 0.5 ? voulue : mel(bande, voulue, 1 - Math.exp(-delta * 10));
    encore = bande !== voulue;
    encore = mobiles.bouger({ p, rang, pres, pench, fixe, delta, temps, spec, son: son[0], bande, haut, H: lh() }) || encore;
    s.dessiner(temps);
    textes(p, fixe ? Math.abs(but - p) : 0, mk);
    if (!large.matches) dalle.style.transform = `translateY(${(lh() - bande).toFixed(1)}px)`;
    legender(p);
    corps.classList.add("pret");
    if (age > 2.6) corps.classList.add("allume");
    // Machine lente : on allège l'image par paliers.
    if (age > 3 && change) { lent += delta; if (++images === 45) { if (lent / 45 > 0.024) s.alleger(); images = lent = 0; } }
  }

  // Chaque texte reste pendant tout son arrêt. Au téléphone, il attend le suivant. Ceux qui sont collés suivent leur objet.
  const toit = rang("booking");
  function textes(p, ecart, mk) { // ecart : sans mouvement, le texte attend que la page soit posée
    blocs.forEach((b, i) => {
      if (PLANS[i].fin) return;
      const d = p - i, apres = PLANS[i + 1], cle = PLANS[i].cle, e = Math.abs(d), lift = d > 0 ? apres.lift : PLANS[i].lift;
      let o;
      if (i === toit) o = large.matches ? d > -0.55 && mk > 0.5 : Math.round(p) >= i;
      else if (!large.matches && i) o = i === 1 && d < 0 ? p >= 0.4 : Math.round(p) === i;
      else if (b.colle) o = borne(((cle.startsWith("artistes") ? 0.38 : 0.34) - e) * 14) * borne((mk - 0.7) / 0.3);
      else o = e < (!i && !large.matches ? 0.14 : lift || cle === "annees" ? 0.17 : 0.38) && ecart < 0.17 && mk > 0.5;
      o = +o;
      if (Math.abs(o - b.o) > 0.004 || (o !== b.o && (o === 0 || o === 1))) { b.o = o; b.mot.style.opacity = o; b.mot.classList.toggle("actif", o > 0.5); }
      if (i === toit) { const f = large.matches ? pas(0.05, 0.7, d).toFixed(3) : 1; if (f !== b.f) { b.f = f; b.mot.style.setProperty("--f", f); b.mot.classList.toggle("au-bout", f > 0.7); } }
      if (!b.colle || !o || !large.matches || !mobiles.ancres[cle]) return;
      const c = mobiles.ancres[cle]();
      if (c) b.colle.style.transform = coller(c, b.colle.offsetWidth, b.colle.offsetHeight);
    });
  }

  // Les traits fins, de l'étiquette jusqu'à l'objet.
  function legender(p) {
    let d = "", ronds = "";
    const o0 = Math.max(0, 1 - p * 5), glisse = o0 ? blocs[0].mot.getBoundingClientRect().top : 0;
    if (large.matches && innerWidth > 1080 && corps.classList.contains("allume")) {
      etiquettes.style.opacity = o0; etiquettes.style.visibility = o0 ? "visible" : "hidden";
      if (o0) for (const el of etiquettes.children) {
        const e = pieceDe(el.dataset.vers), gauche = e.etiquette[0] < 0, [x1, y1] = s.projeter(e.repere), [lx, ly] = s.projeter([...e.etiquette, 0]);
        const w = el.offsetWidth, x = gauche ? Math.max(14, lx - w) : Math.min(lx, innerWidth - w - 14), x0 = gauche ? x + w + 7 : x - 7;
        el.style.transform = `translate(${x.toFixed(1)}px, ${(ly - 24 - glisse).toFixed(1)}px)`;
        d += `<path opacity="${o0.toFixed(2)}" d="M${x0.toFixed(1)} ${ly.toFixed(1)}H${mel(x0, x1, 0.35).toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}" />`;
        ronds += `<circle opacity="${o0.toFixed(2)}" cx="${x1.toFixed(1)}" cy="${y1.toFixed(1)}" r="2.4" />`;
      }
      const o1 = Math.max(0, 1 - Math.abs(p - 1) * 6), mot = $("[data-trait]");
      if (o1 && mot.offsetHeight) { // du mot jusqu'au soleil : trait foncé sur le fond, clair devant la maquette
        const r = mot.getBoundingClientRect(), y = r.top + 13, [ax, ay] = s.projeter([6.72, -0.35, -4.45]), [bx] = s.projeter([8.6, 0, 0]), mx = s.projeter([7.9, 0, 0])[0];
        d += `<path opacity="${o1.toFixed(2)}" d="M${(r.left - 10).toFixed(1)} ${y.toFixed(1)}H${bx.toFixed(1)}" /><path class="clair" opacity="${o1.toFixed(2)}" d="M${bx.toFixed(1)} ${y.toFixed(1)}H${mx.toFixed(1)}L${ax.toFixed(1)} ${ay.toFixed(1)}" />`;
        ronds += `<circle class="clair" opacity="${o1.toFixed(2)}" cx="${ax.toFixed(1)}" cy="${ay.toFixed(1)}" r="3" />`;
      }
    }
    traits.innerHTML = d + ronds;
  }
  surLangue(() => { mobiles.redessiner(); dimensionner(); });
  // Tout est envoyé à la carte graphique et dessiné une fois, puis la maison s'ouvre, lampes éteintes.
  const tour = etape(4);
  await aTemps(patienter(s.compiler(), etape(4), 1500));
  amorcer(s.rendu, s.scene, s.camera, s.image);
  await souffler();
  if (location.hash) aller(location.hash.slice(1), { focus: false, net: true });
  p = avancee();
  for (const [i, v] of vues.entries()) { s.cadrer(v); s.dessiner(0); finirDessin(s.rendu); tour((i + 1) / vues.length); if (i % 3 === 2) await souffler(); }
  dessiner(0, 0);
  await ouvrir();
  debut = -1; sale = true; puis.fill(0);
  boucle(toile, dessiner);
}

// Sans 3D : une photo de la maquette par pièce, collée à côté de son texte, et les vraies photos des années et des clubs.
function secours() {
  corps.classList.add("sans3d", "pret");
  const photos = ($('meta[name="photos"]')?.content ?? "").split(" ");
  const image = (src, alt = "", l = 1100, h = 1100) => Object.assign(new Image(l, h), { className: "vue", loading: "lazy", decoding: "async", alt, src });
  const poser = () => {
    const a = $("#accueil .vue") ?? image(...(large.matches ? ["/immeuble/vue-accueil.webp", "", 1600, 938] : innerWidth > 600 ? ["/immeuble/vue-accueil-tablette.webp", "", 1230, 1770] : ["/immeuble/vue-accueil-petit.webp", "", 780, 1500]));
    a.loading = "eager"; a.alt = T().maquette; $("#accueil").prepend(a);
    for (const { id } of PIECES_VUES) $(`#${id}`).prepend(image(`/immeuble/vue-${id}.webp`));
    annees().forEach((n, i) => $(`#annees-${i + 1} .mot`).prepend(image(`/media/annees/${n.annee}.jpg`, "", 900, 1200)));
    contenu.clubs.forEach((c, i) => photos.includes(`clubs/${slug(c.nom)}`) && $(`#clubs-${i + 1} .mot`).prepend(image(`/media/clubs/${slug(c.nom)}.jpg`, "", 900, 1200)));
    mesurer();
  };
  poser(); surLangue(poser);
  garderImages().then(ouvrir);
  addEventListener("scroll", () => marquer(avancee()), { passive: true });
}

ecrire();
marquer(0);
surLangue(ecrire);
if (location.hash) aller(location.hash.slice(1), { focus: false, net: true });
webglPresent() ? monter().catch(secours) : secours();

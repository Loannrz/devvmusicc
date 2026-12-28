// La page : textes, chemin, sons, booking. La promenade en 3D est dans scene.js.
import Lenis from "lenis";
import { annees, avancerSon, basculerSon, changerLangue, choisir, contenu, copierEmail, dates, etatSon, formatDate, html, langueActuelle, lienWeb, mouvementReduit, nomDeVille, nomFr, petitEcran, relation, slug, surLangue, surSon, t, webglPresent } from "../src/commun.js";
import { aTemps, estOuvert, etape as avancement, garderFilm, garderImages, limiter, ouvrir, prevoir, suivre as attendre } from "../src/attente.js";
import { FILMS, REGARD, TEXTES } from "./textes.js";

const mot = (k) => TEXTES[langueActuelle()][k];
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ETAPES = [["ouverture", () => mot("ouverture")], ["annees", () => t("menuAnnees")], ["clubs", () => t("menuClubs")], ["artistes", () => t("menuArtistes")], ["dates", () => t("menuDates")], ["sons", () => t("menuSons")], ["equipe", () => t("menuEquipe")], ["booking", () => t("booking")]];
const deposees = ($('meta[name="photos"]')?.content ?? "").split(" ");
const photoClub = (c) => { const f = `clubs/${slug(nomFr(c.nom))}`; return deposees.includes(f) ? `/media/${f}.jpg` : null; };
const pistes = [...contenu.sets, ...contenu.sons], ANNEES = annees(), CLUBS = contenu.clubs, TALENT = contenu.talent, EQUIPE = contenu.equipe;

/* ---------- Petits morceaux ---------- */
const boutonsLangue = () => `<div class="langues" role="group" aria-label="${html(t("langue"))}">${["fr", "en"].map((l) => `<button type="button" data-langue="${l}" lang="${l}" aria-label="${l === "fr" ? "Français" : "English"}" aria-pressed="${l === langueActuelle()}">${l.toUpperCase()}</button>`).join("")}</div>`;
const lienHub = () => (contenu.comparaison ? `<a class="hub" data-role="hub" href="/">${html(t("tousLesSites"))}</a>` : "");
const etapes = () => ETAPES.map(([id, nom]) => `<li><a href="#${id}">${html(nom())}</a></li>`).join("");
const exemple = (oui) => (oui ? `<small class="exemple">${html(t("exemple"))}</small>` : "");
// Quand toute une liste est un exemple, on le dit une fois, près du titre.
const tous = (l) => l.length > 0 && l.every((x) => x.exemple);
// Une vue est plus haute que l'écran : ce qu'elle contient reste en place un moment, le temps de lire (voir .ecran dans style.css).
const vue = (id, dedans, classe = "", balise = "article") => `<${balise} class="vue ${classe}" data-vue="${id}"><div class="ecran">${dedans}</div></${balise}>`;
const titre = (id, cle, liste) => vue(`${id}-titre`, `<div class="mots"><h2>${html(t(cle))}</h2>${exemple(tous(liste))}</div>`, "tete", "header");
const image = (src, l, h) => (src ? `<img class="image" src="${html(src)}" alt="" loading="lazy" decoding="async" width="${l}" height="${h}">` : "");
const infosDate = (d) => [nomDeVille(d.ville), choisir(d.lieu)].filter(Boolean);

/* ---------- Les lieux ---------- */
const lieux = {
  annees: () => titre("annees", "titreAnnees", ANNEES) + ANNEES.map((a, k) => vue(`annees-${k}`, `${image(`/media/annees/${a.annee}.jpg`, 900, 1124)}<div class="mots feuille"><h3 class="an">${html(a.annee)}</h3>${exemple(a.exemple && !tous(ANNEES))}
      <ul class="moments">${a.moments.map((m) => `<li><strong>${html(m.titre)}</strong><span>${html(m.detail)}</span></li>`).join("")}</ul></div>`)).join(""),
  clubs: () => titre("clubs", "titreClubs", CLUBS) + CLUBS.map((c, k) => vue(`clubs-${k}`, `${image(photoClub(c), 1000, 1500)}<div class="mots feuille"><h3 class="grand">${html(c.nom)}</h3>${choisir(c.ville) ? `<p>${html(c.ville)}</p>` : ""}${exemple(c.exemple && !tous(CLUBS))}</div>`, k % 2 ? "droite" : "")).join(""),
  artistes: () => titre("artistes", "titreArtistes", TALENT) + (TALENT.length ? TALENT.map((a, k) => { const u = lienWeb(a.lien), r = [relation(a), nomDeVille(a.ville)].filter(Boolean); return vue(`artistes-${k}`, `<div class="mots"><h3 class="grand flottant">${html(a.nom)}</h3>${r.length ? `<p>${r.map(html).join(", ")}</p>` : ""}${u ? `<a class="lien" href="${html(u)}" target="_blank" rel="noopener">${html(a.nom)}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>` : ""}${exemple(a.exemple && !tous(TALENT))}</div>`); }).join("") : vue("artistes-0", `<p class="mots">${html(t("aucunTalent"))}</p>`)),
  dates: () => { const { aVenir, passees } = dates(), ex = tous([...aVenir, ...passees]); const jour = (d, o) => `<time datetime="${html(d.jour)}">${html(formatDate(d.quand, o))}</time>`; return `
    ${vue("dates-ciel", `<div class="mots"><h2>${html(t("titreDates"))}</h2>${exemple(ex)}</div>`, "tete", "header")}
    <div class="vue libre" data-vue="dates-liste"><div class="papier">
      ${aVenir.length ? `<ol class="avenir">${aVenir.map((d) => { const u = lienWeb(d.billetterie), [v, l] = infosDate(d); return `<li>${jour(d, { weekday: "short", day: "numeric", month: "long", year: "numeric" })}<div><strong>${html(v ?? "")}</strong><span>${html(l ?? "")}</span>${exemple(d.exemple && !ex)}</div>${u ? `<a class="action" href="${html(u)}" target="_blank" rel="noopener">${html(t("billets"))}<span class="cache"> ${html(v ?? "")}, ${html(l ?? "")} (${html(t("nouvelOnglet"))})</span></a>` : `<em>${html(t("billetsAVenir"))}</em>`}</li>`; }).join("")}</ol>` : `<div class="vide"><p>${html(t("aucuneDate"))}</p><a class="lien" href="#booking">${html(t("aucuneDateLien"))}</a></div>`}
      ${passees.length ? `<h3>${html(t("datesPassees"))}</h3><ol class="passees">${passees.map((d) => `<li>${jour(d, { day: "numeric", month: "short", year: "numeric" })}<span>${infosDate(d).map(html).join(", ")}</span></li>`).join("")}</ol>` : ""}</div></div>`; },
  sons: () => titre("sons", "titreSons", pistes) + pistes.map((s, k) => vue(`sons-${k}`, `<div class="mots son" data-son="${html(s.fichier)}"><h3 class="grand">${html(s.titre)}</h3>${exemple(s.exemple && !tous(pistes))}
      ${s.fichier ? `<input class="barre" type="range" min="0" max="100" step="any" value="0" autocomplete="off" aria-label="${html(mot("avancee"))}, ${html(s.titre)}"><p class="temps"><span>0:00</span><span>${html(s.duree)}</span></p>
      <div class="actions"><button class="action" type="button" data-jouer="${html(s.fichier)}" aria-pressed="false"><span>${html(t("ecouter"))}</span><span class="cache"> ${html(s.titre)}</span></button><a class="lien" href="${html(s.fichier)}" download>${html(t("telecharger"))}<span class="cache"> ${html(s.titre)}</span></a></div>` : `<p>${html(mot("sonAVenir"))}</p>`}</div>`)).join(""),
  equipe: () => titre("equipe", "titreEquipe", EQUIPE) + EQUIPE.map((e, k) => vue(`equipe-${k}`, `<div class="mots"><h3 class="grand">${html(e.role)}</h3><p>${html(e.nom)}</p>${exemple(e.exemple && !tous(EQUIPE))}</div>`, k % 2 ? "droite" : "")).join(""),
};
const page = () => `
  <a class="saut" href="#contenu">${html(t("allerAuContenu"))}</a>
  <header class="haut">${lienHub()}<div class="cote">${boutonsLangue()}<a class="action" href="#booking">${html(t("booking"))}</a><button class="ouvrir" type="button" aria-haspopup="dialog" aria-label="${html(t("menuOuvrir"))}"><i></i><i></i><i></i></button></div></header>
  <nav class="chemin" aria-label="${html(mot("promenade"))}"><ol>${etapes()}</ol><i aria-hidden="true"></i></nav>
  <dialog class="menu" aria-label="${html(t("menu"))}"><button class="fermer" type="button">${html(t("menuFermer"))}</button><ol>${etapes()}</ol><div class="pied">${boutonsLangue()}${lienHub()}</div></dialog>
  <main id="contenu" tabindex="-1">
    <section id="ouverture"><div class="vue" data-vue="ouverture-0"><div class="ecran"><div class="mots"><h1>${html(contenu.nom ?? "DEVV")}, ${mot("metier")}</h1><p>${contenu.styles.map(html).join(", ")}</p></div></div></div></section>
    ${Object.entries(lieux).map(([id, f]) => `<section id="${id}">${f()}</section>`).join("")}
    <section id="booking"><div class="vue" data-vue="booking-0"><div class="ecran"><div class="mots"><h2>${html(t("titreBooking"))}</h2>
      <p class="adresse" id="adresse">${html(contenu.email)}</p>
      <div class="actions"><button class="action" type="button" data-copier>${html(t("copier"))}</button><a class="lien" href="${html(contenu.pressKit)}" download>${html(t("pressKit"))}</a></div>
      <p class="etat" role="status"></p>
      <ul class="reseaux" aria-label="${mot("reseaux")}">${contenu.reseaux.map((r) => { const u = lienWeb(r.url ?? r.lien); return `<li>${u ? `<a class="lien" href="${html(u)}" target="_blank" rel="noopener">${html(r.nom)}<span class="cache"> (${html(t("nouvelOnglet"))})</span></a>` : `<span>${html(r.nom)}, ${html(t("reseauAVenir")).toLowerCase()}</span>`}</li>`; }).join("")}</ul></div></div></div></section>
  </main>`;

const app = $("#app"), toile = document.createElement("canvas"), racine = document.documentElement; toile.id = "toile"; toile.setAttribute("aria-hidden", "true"); document.body.prepend(toile);
let lenis, scene, vues = [], reperes = [], etape = -1;

// Sans 3D : l'arrêt sur image du lieu, affiché une fois chargé ; le suivant se prépare.
const arrets = [];
const arret = (i) => { if (arrets[i]) return arrets[i]; const m = (arrets[i] = new Image()); m.src = `/japon/arrets/${ETAPES[i][0]}${matchMedia("(max-aspect-ratio: 1/1)").matches ? "-mobile" : ""}.webp`; return m; };
const fond = (i) => { const m = arret(i), poser = () => i === etape && racine.style.setProperty("--fond", `url("${m.src}")`); m.decode().then(poser, poser); if (ETAPES[i + 1]) arret(i + 1); };
const secours = async () => {
  scene = null; racine.classList.add("sans3d"); toile.remove(); etape = -1; refaire();
  await Promise.all([garderImages(), ...ETAPES.map((_, i) => attendre(arret(i).decode().catch(() => {}), 0.5))]); ouvrir();
};

/* ---------- Avancée : quel écran est au milieu de la fenêtre ? ---------- */
function mesurer() {
  const h = innerHeight; vues = $$("[data-vue]"); reperes = [];
  vues.forEach((v, i) => { const r = v.getBoundingClientRect(), a = r.top + scrollY, b = a + r.height; if (v.matches(".libre")) reperes.push([a + h / 2, i], [b - h / 2, i + 0.12]); else reperes.push([(a + b) / 2, i]); });
}
function position() {
  const y = scrollY + innerHeight / 2; let i = 0; while (i < reperes.length - 2 && y >= reperes[i + 1][0]) i++;
  const [a, ua] = reperes[i], [b, ub] = reperes[i + 1], f = Math.min(1, Math.max(0, (y - a) / (b - a))), d = f * f * (3 - 2 * f); return ua + (ub - ua) * (f + (d - f) * 0.8); // on ralentit devant chaque vue
}
// Vrai tant que la feuille des dates passe derrière les liens du haut ou du bas.
const feuillePosee = () => { const r = $(".papier")?.getBoundingClientRect(); return Boolean(r) && r.top < innerHeight - 40 && r.bottom > 40 && getComputedStyle($(".papier")).opacity > 0.3; };
function suivre() {
  if (!reperes.length) return; let u = position(); if (mouvementReduit.matches) u = Math.round(u);
  vues.forEach((v, i) => { const d = Math.max(-1, Math.min(1, u - i)); if (v._d !== d) { v._d = d; v.style.setProperty("--d", d.toFixed(3)); v.classList.toggle("loin", Math.abs(d) > 0.49); } });
  const i0 = Math.min(vues.length - 1, Math.max(0, Math.round(u))), id = vues[i0].dataset.vue.split("-")[0], i = ETAPES.findIndex((e) => e[0] === id), debut = vues.findIndex((v) => v.dataset.vue.startsWith(id + "-")), nb = vues.filter((v) => v.dataset.vue.startsWith(id + "-")).length;
  const lieu = (id === "clubs" && i0 > debut) || (id === "artistes" && u < debut - 0.1) ? "galerie" : id; racine.dataset.lieu = lieu; racine.classList.toggle("liste", id === "dates" && feuillePosee()); // sous le toit de la galerie, les liens restent clairs
  racine.style.setProperty("--avance", Math.min(1, Math.max(0, (i + Math.min(1, Math.max(0, (u - debut) / nb))) / (ETAPES.length - 1))));
  if (i !== etape) { etape = i; if (racine.classList.contains("sans3d")) fond(i); for (const n of $$(".chemin, .menu")) $$("a[href^='#']", n).forEach((l, k) => (k === i ? l.setAttribute("aria-current", "step") : l.removeAttribute("aria-current"))); }
  if (scene) { scene.etat.avance = u; scene.redessiner(); }
}

function monter() {
  const ouvert = $(".menu")?.open; app.innerHTML = page(); etape = -1; mesurer(); suivre(); afficherSon(etatSon()); scene?.langue(); if (ouvert) $(".menu").showModal();
}
const aller = (id, vite) => { const c = document.getElementById(id), v = c && $("[data-vue]", c); if (!v) return; const r = v.getBoundingClientRect(), y = Math.max(0, r.top + scrollY + r.height / 2 - innerHeight / 2); lenis && !vite ? lenis.scrollTo(y, { duration: Math.min(2.6, 1.2 + Math.abs(y - scrollY) / innerHeight / 12) }) : scrollTo(0, y); };

/* ---------- Sons ---------- */
const enSecondes = (texte) => String(texte ?? "").split(":").reduce((s, n) => s * 60 + (Number(n) || 0), 0), voulu = {}; // voulu : l'endroit choisi dans un morceau avant de l'écouter
const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
function afficherSon(e) {
  if (e.duree && e.piste in voulu) { const a = voulu[e.piste]; delete voulu[e.piste]; return avancerSon(a); } // le morceau vient de se charger : il part de l'endroit choisi
  for (const b of $$('[data-son]:not([data-son=""])')) {
    const f = b.dataset.son, moi = f === e.piste, joue = moi && e.lecture, a = voulu[f] ?? (moi && e.duree ? e.temps / e.duree : 0), total = (moi && e.duree) || enSecondes($(".temps span + span", b).textContent), barre = $(".barre", b), bouton = $("[data-jouer]", b); b.classList.toggle("joue", joue);
    bouton.setAttribute("aria-pressed", joue); bouton.firstElementChild.textContent = t(joue ? "pause" : "ecouter"); barre.style.setProperty("--a", a); barre.value = a * 100; $(".temps span", b).textContent = minutes(a * total); barre.setAttribute("aria-valuetext", `${minutes(a * total)} ${mot("sur")} ${minutes(total)}`);
  }
}
surSon(afficherSon);
// La barre : on glisse, on clique, ou on utilise les flèches. Sur un morceau qui ne joue pas encore, elle choisit le point de départ.
const viser = (barre) => { const f = barre.closest("[data-son]").dataset.son, e = etatSon(); voulu[f] = Math.min(0.999, barre.value / 100); afficherSon(e); };
app.addEventListener("input", (e) => e.target.matches(".barre") && viser(e.target));
app.addEventListener("click", (e) => { if (!e.target.matches(".barre") || !e.detail) return; const r = e.target.getBoundingClientRect(); e.target.value = ((e.clientX - r.left - 7) / (r.width - 14)) * 100; viser(e.target); }); // Safari sur iPhone ne le fait pas seul

app.addEventListener("click", async (e) => {
  const c = e.target.closest("button, a"); if (!c) return;
  if (c.dataset.langue) { changerLangue(c.dataset.langue); $$(`[data-langue="${c.dataset.langue}"]`).find((b) => b.checkVisibility())?.focus({ preventScroll: true }); }
  else if (c.dataset.jouer) basculerSon(c.dataset.jouer);
  else if (c.matches(".ouvrir")) { $(".menu").showModal(); lenis?.stop(); }
  else if (c.matches(".fermer")) $(".menu").close();
  else if ("copier" in c.dataset) {
    const ok = await copierEmail(); $(".etat").textContent = t(ok ? "copie" : "copieEchec");
    if (!ok) getSelection().selectAllChildren($("#adresse"));
  } else if (c.hash && c.pathname === location.pathname) {
    e.preventDefault(); $(".menu").open && $(".menu").close(); lenis?.start(); const id = c.hash.slice(1); history.replaceState(null, "", c.hash); aller(id);
    const s = document.getElementById(id); s.tabIndex = -1; s.focus({ preventScroll: true });
  }
});
app.addEventListener("close", () => lenis?.start(), true);
// Au clavier, l'élément visé est toujours ramené au milieu de son lieu.
app.addEventListener("focusin", (e) => { const v = e.target.closest("[data-vue]"); if (v && e.target.matches(":focus-visible") && Math.abs(v._d ?? 0) > 0.2 && !v.matches(".libre")) { const r = v.getBoundingClientRect(); lenis ? lenis.scrollTo(r.top + scrollY + r.height / 2 - innerHeight / 2) : v.scrollIntoView({ block: "center" }); } });

monter(); surLangue(monter);
const refaire = () => { mesurer(); suivre(); };
addEventListener("scroll", suivre, { passive: true }); addEventListener("resize", refaire); document.fonts?.ready.then(refaire); new ResizeObserver(refaire).observe($("#app"));

/* ---------- Défilement et vent ---------- */
if (!mouvementReduit.matches && !petitEcran.matches) {
  lenis = new Lenis({ lerp: 0.085 }); window.__lenis = lenis; if (!estOuvert()) lenis.stop();
  const tour = (h) => { lenis.raf(h); requestAnimationFrame(tour); }; requestAnimationFrame(tour);
}
let y0 = scrollY, x0 = null;
addEventListener("scroll", () => { scene?.souffler(Math.min(0.12, Math.abs(scrollY - y0) / 1400)); y0 = scrollY; }, { passive: true });
addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || !scene) return;
  scene.etat.souris.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  if (x0 !== null) scene.souffler(Math.min(0.06, Math.abs(e.clientX - x0) / 2600)); x0 = e.clientX;
}, { passive: true });

/* ---------- Scène, ou images fixes si la 3D n'est pas possible ---------- */
if (webglPresent()) {
  const { aVenir, passees } = dates(), court = (d) => () => `${formatDate(d.quand, { day: "2-digit", month: "2-digit", year: "2-digit" }).replaceAll("/", ".")}  ${nomDeVille(d.ville)}`;
  const infos = {
    annees: ANNEES.map((a) => ({ annee: String(a.annee), exemple: a.exemple && (() => t("exemple")), photo: `/media/annees/${a.annee}.jpg`, film: FILMS.includes(a.annee) ? `/media/annees/${a.annee}.mp4` : null, fx: REGARD[a.annee]?.[0], fy: REGARD[a.annee]?.[1] })),
    clubs: CLUBS.map((c) => ({ photo: photoClub(c) })), artistes: TALENT.length ? TALENT.map((a) => ({ nom: () => choisir(a.nom) })) : [{ nom: () => "" }], aVenir: aVenir.map((d) => ({ court: court(d) })), passees: passees.map((d) => ({ court: court(d) })), sons: pistes, equipe: EQUIPE,
  };
  const polices = limiter(Promise.all(['400 40px "Shippori Mincho"', '520 40px "Hanken Grotesk"'].map((f) => document.fonts.load(f, "Aé0")))).catch(() => {});
  // Les clips de la page, gardés en mémoire avant l'ouverture.
  prevoir(13.5 + 0.16 * (vues.length * 2 - 1)); // les lieux, puis un passage devant chaque vue
  const clips = mouvementReduit.matches ? [] : infos.annees.filter((a) => a.film).map((a) => garderFilm(a.film, avancement(2)));
  Promise.all([attendre(limiter(import("./scene.js")), 2), attendre(polices, 0.5), garderImages()])
    .then(async ([{ creerScene }]) => { await Promise.all(clips); return aTemps(creerScene(toile, { vues: vues.map((v) => v.dataset.vue), infos })); })
    .then(async (s) => { scene = s; suivre(); s.montrer(); racine.classList.add("pret"); await ouvrir(); s.lancer(); })
    .catch((e) => { console.error(e); secours(); });
} else secours();
if (location.hash) requestAnimationFrame(() => aller(location.hash.slice(1), true));

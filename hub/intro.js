// L'intro qui taquine DEVV avant la page de garde. Les textes sont dans intro-textes.js.
import "./intro.css";
import { choisir, langueActuelle, mouvementReduit } from "../src/commun.js";
import { pantins } from "./intro-pantins.js";
import { mots, scenes } from "./intro-textes.js";

const CLE = "devv-intro-vue"; // la même que dans index.html
const IMAGE = 1000 / 12; // douze images par seconde, comme du papier filmé à la main
const PASSER_APRES = 13; // « Passer » se montre à partir de cette scène
const hasard = (a, b) => a + Math.random() * (b - a);
const sin = (t, v) => Math.sin(t * v * Math.PI * 2);

/* ---------- Les gestes : l'angle voulu de chaque pièce à l'instant t ---------- */

const GESTES = {
  repos: (t) => ({ "bras-g": 4 + sin(t, 0.4) * 3, "bras-d": -4 - sin(t, 0.4) * 3, "main-g": 0, "main-d": 0, tete: sin(t, 0.35) * 2.5 }),
  coucou: (t) => ({ "bras-g": 84, "main-g": 4 + sin(t, 1.7) * 26, "bras-d": -6, "main-d": 4, tete: -5 + sin(t, 0.85) * 3 }),
  hausse: (t) => ({ "bras-g": 20 + sin(t, 0.9) * 5, "main-g": 12, "bras-d": -20 - sin(t, 0.9) * 5, "main-d": -12, tete: 9 + sin(t, 0.45) * 2 }),
  joie: (t) => ({ "bras-g": 92 + sin(t, 1.5) * 9, "main-g": sin(t, 3) * 14, "bras-d": -92 + sin(t, 1.5) * 9, "main-d": sin(t, 3) * 14, tete: sin(t, 1.5) * 6 }),
  non: (t) => ({ tete: sin(t, 1.3) * 7, tout: sin(t, 1.3) * 4 }),
  oui: (t) => ({ tete: sin(t, 1) * 3, tout: sin(t, 1.1) * 1.6 }),
};

export function jouer({ montrer, cacher, fini }) {
  const net = mouvementReduit.matches;
  const boite = document.createElement("dialog");
  boite.className = "intro-devv";
  boite.lang = langueActuelle();
  boite.innerHTML = `
    <div class="pan droite"><i></i></div><div class="pan gauche"><i></i></div><div class="uni"></div>
    <h1 class="lu" id="intro-titre"></h1><p class="lu" aria-live="polite"></p>
    <div class="jeu">
      <div class="scene-pantin" aria-hidden="true"></div>
      <div class="bulle" aria-hidden="true"><p></p></div>
      <div class="boutons"><button class="bouton" type="button" aria-disabled="true" autofocus></button></div>
    </div>
    <button class="passer" type="button" hidden></button>`;
  boite.setAttribute("aria-labelledby", "intro-titre");
  const $ = (s) => boite.querySelector(s);
  const [bulle, lu, bouton, rangee, plateau, passer] = [$(".bulle p"), $("p.lu"), $(".bouton"), $(".boutons"), $(".scene-pantin"), $(".passer")];
  $("#intro-titre").textContent = mots[langueActuelle()].titre;
  passer.textContent = mots[langueActuelle()].passer;
  dechirer();

  /* ---------- Le temps : tout s'arrête net si on ferme l'intro ---------- */

  let ferme = false, presser = null, attendClic = null, ouvertA = 0;
  const JAMAIS = new Promise(() => {});
  // Un appui pendant une phrase la finit tout de suite.
  const pause = (ms, pressable = true) => new Promise((ok) => {
    const suite = () => { clearTimeout(id); if (presser === suite) presser = null; ok(ferme ? JAMAIS : undefined); };
    const id = setTimeout(suite, ms);
    if (pressable) presser = suite;
  });
  boite.addEventListener("click", (e) => {
    if (e.target.closest(".passer")) return;
    let b = e.target.closest(".bouton");
    if (!b && bouton.classList.contains("minuscule")) { // trop petit pour un doigt : à côté, ça compte
      const r = bouton.getBoundingClientRect();
      if (Math.hypot(e.clientX - r.x - r.width / 2, e.clientY - r.y - r.height / 2) < 56) b = bouton;
    }
    if (attendClic && b && b.getAttribute("aria-disabled") !== "true") {
      if (performance.now() - ouvertA < 220) return; // un double appui ne compte pas deux fois
      const suite = attendClic;
      attendClic = null;
      return suite(b);
    }
    if (!attendClic) { vite = true; presser?.(); }
  });

  /* ---------- Le pantin ---------- */

  let acteur = null, nomActeur = "", geste = "repos", bouche = 0, parle = false, pieces = [], angles = {};
  const image = (nom, p) => `/hub/intro/${nom}-${p.nom}.webp`;
  function entrer(nom, g) {
    geste = g;
    if (nom === nomActeur) return;
    nomActeur = nom;
    boite.dataset.pantin = nom;
    angles = {};
    const modele = pantins[nom];
    acteur = document.createElement("div");
    acteur.className = `acteur entre ${nom}`;
    acteur.style.setProperty("--r", modele.ratio);
    const par = {};
    pieces = (nom === "foule" ? rangs() : modele.pieces).map((p) => {
      const el = document.createElement("div");
      el.className = "piece";
      const img = Object.assign(new Image(), { src: image(nom, nom === "foule" ? modele.pieces[0] : p), alt: "" });
      if (nom === "foule") Object.entries(p.place).forEach(([c, v]) => el.style.setProperty(c, v));
      else Object.assign(img.style, { left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${p.l * 100}%` });
      el.append(img);
      if (p.pivot) {
        el.style.transformOrigin = `${p.pivot[0] * 100}% ${p.pivot[1] * 100}%`;
        if (/bras|main/.test(p.nom)) el.insertAdjacentHTML("beforeend", `<u style="left:${p.pivot[0] * 100}%;top:${p.pivot[1] * 100}%"></u>`);
      }
      par[p.nom] = el;
      (p.parent ? par[p.parent] : acteur).append(el);
      return { ...p, el };
    });
    // L'attache reste au-dessus de la pièce qu'elle tient.
    plateau.replaceChildren(acteur);
    bouger(0, true);
  }
  function rangs() {
    const debout = innerWidth < innerHeight, n = debout ? [3, 4] : [5, 6];
    return n.flatMap((nb, r) => Array.from({ length: nb }, (_, i) => ({
      nom: `voix-${r}-${i}`, phase: hasard(0, 0.3),
      place: { "--g": `${((i + 0.5) / nb) * 100}%`, "--b": `${r ? -14 : debout ? 13 : 12}svh`, "--h": debout ? "44svh" : "62svh" },
    })));
  }
  function bouger(t, sec = false) {
    const but = GESTES[geste](t), k = sec || net ? 1 : 0.5;
    const vers = (c, v) => (angles[c] = (angles[c] ?? 0) + (v - (angles[c] ?? 0)) * k);
    bouche = parle && !net ? [0.15, 1, 0.45, 0.85][Math.floor(t * 12) % 4] * hasard(0.7, 1.1) : 0;
    for (const p of pieces) {
      if (p.phase !== undefined) { p.el.style.transform = `rotate(${(net ? 0 : sin(t + p.phase, 1.3) * 7).toFixed(1)}deg)`; continue; }
      const a = p.nom === "haut" ? bouche * -2 : vers(p.nom, but[p.nom] ?? 0);
      const s = p.saut ? `translate(${(p.saut[0] * bouche * 100).toFixed(2)}%, ${(p.saut[1] * bouche * 100).toFixed(2)}%) ` : "";
      p.el.style.transform = `${s}rotate(${a.toFixed(1)}deg)`;
    }
    if (acteur && nomActeur !== "foule") acteur.style.rotate = `${vers("tout", but.tout ?? 0).toFixed(1)}deg`;
  }
  let debut = performance.now(), avant = 0, tour = 0;
  const film = (ms) => {
    tour = requestAnimationFrame(film);
    if (ms - avant < IMAGE - 4) return;
    avant = ms;
    const t = (ms - debut) / 1000;
    if (!net) boite.style.setProperty("--tache", taches[Math.floor(t * 3) % taches.length]);
    bouger(t);
  };

  /* ---------- Parler ---------- */

  let vite = false;
  const visible = () => document.hidden && new Promise((ok) => document.addEventListener("visibilitychange", ok, { once: true }));
  async function dire(phrase, derniere) {
    while (document.hidden) await visible(); // onglet ouvert derrière : on attend DEVV
    if (ferme) return JAMAIS;
    const texte = choisir(phrase);
    bulle.dataset.taille = texte.length < 7 ? "enorme" : texte.length < 22 ? "grand" : "";
    const liste = texte.replace(/ ([!?:;])/g, "\u00a0$1").split(" ");
    lu.textContent = texte;
    bulle.innerHTML = "";
    const el = liste.map((m) => Object.assign(document.createElement("span"), { textContent: m }));
    el.forEach((e, i) => bulle.append(i ? " " : "", e));
    vite = false;
    parle = true;
    for (const [i, e] of el.entries()) {
      e.className = "dit";
      if (!vite) await pause(70 + liste[i].length * 26);
    }
    parle = false;
    vite = false;
    await pause(derniere ? 180 : 750 + texte.length * 22, !derniere);
  }

  /* ---------- Le bouton ---------- */

  function proposer(texte, b = bouton) {
    b.textContent = choisir(texte);
    b.classList.remove("plein");
    b.setAttribute("aria-disabled", "false");
    ouvertA = performance.now();
  }
  const retirer = () => rangee.querySelectorAll(".bouton").forEach((b) => b.setAttribute("aria-disabled", "true"));
  const clic = () => new Promise((ok) => { attendClic = ok; }).then((b) => (ferme ? JAMAIS : b));
  async function demander(texte) {
    proposer(texte);
    await clic();
    retirer();
  }

  /* ---------- Les tours ---------- */

  const JEUX = {
    async chargement(s) {
      bouton.classList.add("plein");
      const avancer = (v) => { bouton.style.setProperty("--p", `${v}%`); bouton.textContent = `${v} %`; };
      for (const v of [0, 8, 21, 34, 47, 62, 78, 91, 97, 99]) { avancer(v); await pause(210, false); }
      await pause(1300, false);
      for (const v of [98, 71, 40, 12, 0]) { avancer(v); await pause(70, false); }
      geste = "hausse";
      boite.dataset.fond = "rose";
      bouton.classList.remove("plein");
      await dire(s.apres[0], true);
      await demander(s.bouton);
      bouton.style.removeProperty("--p");
    },
    async fuite(s) {
      proposer(s.bouton);
      bouton.classList.add("libre");
      let essais = 0, x, y, bas, plafond;
      // Téléphone tourné : le bouton revient à sa place, sinon il finirait hors de l'écran.
      const ranger = () => {
        ["--bx", "--by", "--br"].forEach((c) => bouton.style.removeProperty(c));
        ({ x, y } = rangee.getBoundingClientRect());
        bas = $(".bulle").getBoundingClientRect();
        plafond = innerWidth < innerHeight ? bas.bottom + 40 : 70;
      };
      ranger();
      addEventListener("resize", ranger);
      const filer = () => {
        bouton.textContent = choisir(s.apres[Math.min(essais, s.apres.length - 1)]);
        essais++;
        const l = bouton.offsetWidth, h = bouton.offsetHeight;
        let nx = x, ny = y;
        const sousBulle = () => nx < bas.right + 20 && nx + l > bas.left - 20 && ny < bas.bottom + 20 && ny + h > bas.top - 20;
        for (let i = 0; i < 80 && (Math.hypot(nx - x, ny - y) < Math.min(innerWidth, innerHeight) * 0.38 || sousBulle()); i++) {
          nx = hasard(20, innerWidth - l - 20);
          ny = hasard(plafond, innerHeight - h - 24);
        }
        [x, y] = [nx, ny];
        const centre = rangee.getBoundingClientRect();
        bouton.style.setProperty("--bx", `${x + l / 2 - centre.x - centre.width / 2}px`);
        bouton.style.setProperty("--by", `${y - centre.y}px`);
        bouton.style.setProperty("--br", `${hasard(-12, 12)}deg`);
        ouvertA = performance.now();
      };
      // La souris le fait fuir en s'approchant, le doigt en appuyant.
      const souris = (e) => { if (e.pointerType === "mouse" && essais < s.apres.length && performance.now() - ouvertA > 120) filer(); };
      bouton.addEventListener("pointerenter", souris);
      for (;;) {
        await clic();
        if (essais >= s.apres.length) break;
        filer();
      }
      bouton.removeEventListener("pointerenter", souris);
      removeEventListener("resize", ranger);
      retirer();
      bouton.classList.remove("libre");
      ranger();
    },
    async question(s) {
      const autre = Object.assign(document.createElement("button"), { type: "button", className: "bouton second" });
      rangee.append(autre);
      proposer(s.bouton);
      proposer(s.apres[0], autre);
      const non = (await clic()) === autre;
      autre.remove();
      bouton.focus({ preventScroll: true });
      retirer();
      geste = non ? "joie" : "non";
      await dire(s.apres[non ? 2 : 1]);
    },
    async rideau(s) {
      await pause(250, false);
      montrer();
      ecarter(innerWidth < innerHeight ? "34vw" : "30vw");
      await pause(net ? 1200 : 2300, false);
      boite.classList.remove("ouvert");
      await pause(net ? 0 : 750, false);
      cacher();
      geste = "hausse";
      await dire(s.apres[0], true);
      await demander(s.bouton);
    },
    async assis(s) {
      for (const phrase of s.apres) {
        await demander(s.bouton);
        geste = "non";
        await dire(phrase, true);
        geste = "repos";
      }
      await demander(s.bouton);
    },
    async compteur(s) {
      for (let n = 10; n > 1; n--) { proposer({ fr: String(n), en: String(n) }); ouvertA = 0; await clic(); }
      proposer({ fr: "1", en: "1" });
      await clic();
      const gros = new Intl.NumberFormat(langueActuelle()).format(10000);
      proposer({ fr: gros, en: gros });
      bouton.classList.add("plein");
      bouton.setAttribute("aria-disabled", "true");
      await dire(s.apres[0]);
      retirer();
      bouton.classList.remove("plein");
      await demander(s.bouton);
    },
    async rebours(s) {
      await dire(s.apres[0], true);
      await demander(s.bouton);
    },
    async minuscule(s) {
      bouton.classList.add("minuscule");
      await demander(s.bouton);
      bouton.classList.remove("minuscule");
    },
    async fin() {
      montrer();
      ecarter("56vw");
      await pause(net ? 0 : 800, false);
      finir();
    },
  };

  const ecarter = (part) => { boite.style.setProperty("--part", part); boite.classList.add("ouvert"); };

  /* ---------- Le décor : des bords de papier jamais droits ---------- */

  function dechirer() {
    const bord = (n, min, max) => Array.from({ length: n + 1 }, (_, i) => [hasard(min, max), (i / n) * 100]);
    const coupe = (pts, envers) => `polygon(${[[0, 0], ...pts, [0, 100]].map(([x, y]) => `${(envers ? 100 - x : x).toFixed(2)}% ${y.toFixed(2)}%`).join(",")})`;
    for (const [cote, envers] of [["gauche", false], ["droite", true]]) {
      const blanc = bord(26, 98.3, 100), couleur = blanc.map(([x, y]) => [x - hasard(0.7, 1.8), y]);
      const pan = $(`.pan.${cote}`);
      pan.style.clipPath = coupe(blanc, envers);
      pan.firstElementChild.style.clipPath = coupe(couleur, envers);
    }
  }
  const taches = [0, 1, 2].map(() => `polygon(${Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2, r = (i % 2 ? 40 : 48) + hasard(-1, 1);
    return `${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`;
  }).join(",")})`);
  boite.style.setProperty("--tache", taches[0]);

  /* ---------- Début et fin ---------- */

  function finir() {
    if (ferme) return;
    ferme = true;
    cancelAnimationFrame(tour);
    try { localStorage.setItem(CLE, "1"); } catch { /* navigation privée */ }
    // Un retour en arrière ne doit pas relancer l'intro.
    const url = new URL(location.href);
    url.searchParams.delete("intro");
    history.replaceState(history.state, "", url);
    if (boite.open) boite.close();
    boite.remove();
    // Un appui de trop, lancé sur l'intro, ne doit pas ouvrir une carte.
    const garder = (e) => { e.preventDefault(); e.stopPropagation(); };
    const gestes = ["pointerdown", "pointerup", "click"];
    gestes.forEach((g) => addEventListener(g, garder, true));
    setTimeout(() => gestes.forEach((g) => removeEventListener(g, garder, true)), 700);
    fini();
  }
  // Le cadre du bouton ne se montre qu'à ceux qui se servent du clavier.
  boite.addEventListener("keydown", () => boite.classList.add("clavier"));
  boite.addEventListener("pointerdown", () => boite.classList.remove("clavier"));
  passer.addEventListener("click", finir);
  boite.addEventListener("close", finir); // Échap, ou le geste retour du téléphone

  async function derouler() {
    const voulue = parseInt(new URLSearchParams(location.search).get("intro"), 10) - 1;
    const depart = scenes[voulue] ? voulue : 0;
    // Le pantin d'abord ; les autres arrivent pendant qu'il parle.
    const noms = [...new Set(scenes.slice(depart).map((s) => s.pantin))];
    const charger = (n) => Promise.all(pantins[n].pieces.map((p) => Object.assign(new Image(), { src: image(n, p) }).decode().catch(() => {})));
    const pretes = {};
    await Promise.race([(pretes[noms[0]] = charger(noms[0])), pause(6000, false)]);
    noms.slice(1).reduce((p, n) => p.then(() => (pretes[n] ??= charger(n))), Promise.resolve());
    if (ferme) return;
    for (const [i, s] of scenes.entries()) {
      if (i < depart) continue;
      await Promise.race([(pretes[s.pantin] ??= charger(s.pantin)), pause(4000, false)]);
      if (ferme) return;
      passer.hidden = i < PASSER_APRES - 1;
      boite.dataset.fond = s.fond;
      entrer(s.pantin, s.geste);
      for (const [j, phrase] of s.dit.entries()) await dire(phrase, j === s.dit.length - 1 && !!(s.bouton || s.jeu));
      if (s.jeu) await JEUX[s.jeu](s);
      else if (s.bouton) await demander(s.bouton);
    }
    finir();
  }

  document.body.append(boite);
  boite.dataset.fond = scenes[0].fond;
  try { boite.showModal(); } catch (e) { boite.remove(); throw e; } // très vieux navigateur : page de garde directe
  tour = requestAnimationFrame(film);
  derouler().catch((e) => { console.error(e); finir(); });
}

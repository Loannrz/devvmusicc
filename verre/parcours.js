// Le mouvement : défilement, inclinaison à la main, décors préparés avant l'ouverture, qualité.
import * as THREE from "three";
import { aTemps } from "../src/attente.js";
import { creerScene } from "./scene.js";
import { chargerPolices, chasse, ETROIT, planche } from "./decors.js";
import { creerPistes } from "./pistes.js";
import { ecrirePoses, mesurer, PAS_EQUIPE, PAS_PHOTO, RYTHME, SECTIONS } from "./poses.js";
import { jourMois, noms, photosAnnees, photosClubs, photosEquipe } from "./sections.js";
import { annees, choisir, dates } from "../src/commun.js";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const serrer = (v, a, b) => Math.min(Math.max(v, a), b);

export async function demarrer({ Lenis, boucle, finesse, spectre, surLangue, mouvementReduit, petitEcran, contenu, etape, garderFilm, ouvrir, patienter, souffler }) {
  const toile = $("#scene"), racine = document.documentElement;
  const leger = petitEcran.matches, fixe = mouvementReduit.matches;
  const s = creerScene(toile, leger);
  const { etat, main } = s;

  /* ---------- Taille et qualité ---------- */
  let qualite = 1;
  const tailler = () => {
    const f = Math.min(finesse(), leger ? 1.25 : 1.5) * qualite;
    s.taille(Math.round(toile.clientWidth * f), Math.round(toile.clientHeight * f));
  };
  tailler();

  /* ---------- Ouverture, selon l'écran ---------- */
  etat.acte = 0;
  Object.assign(etat.photo, { x: 6.2, y: 1.42, h: 2.84, z: -2.2 });
  Object.assign(etat.video, { x: 0.6, y: 1.05, h: 6.6, z: -2.6 });
  etat.mots.y = 0.616;
  if (leger) {
    Object.assign(etat, { champ: 34, lacet: 0.34 });
    Object.assign(etat.cam, { x: -2.2, y: 1.1, z: 10.6 });
    Object.assign(etat.vise, { x: 0, y: 2.22, z: 0 });
    Object.assign(etat.portrait, { x: 0.12, y: 1.29, h: 6, z: -1.7 }); // la jambe, coupée sur la photo, passe sous le sol
    Object.assign(etat.photo, { x: 5, y: 2.5, h: 5, z: -2.6 });
    Object.assign(etat.video, { x: 0, y: 2.7, h: 8, z: -2.2 });
    etat.mots.y = 1.236;
  }
  const depart = JSON.stringify(etat);
  const remettre = (o, v) => { for (const [k, x] of Object.entries(v)) typeof x === "object" ? remettre(o[k], x) : (o[k] = x); };

  /* ---------- Les décors, un jeu par partie, tous prêts avant l'ouverture ---------- */
  await chargerPolices();
  let mesures, pistes, prets = new Map(), listeJours = [];
  const video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: "auto" });
  const film = new Promise((ok) => video.addEventListener("loadeddata", () => {
    const v = new THREE.VideoTexture(video);
    v.generateMipmaps = true; v.minFilter = THREE.LinearMipmapLinearFilter;
    v.userData.ratio = video.videoWidth / video.videoHeight;
    ok(v);
  }, { once: true }));
  const pasFilm = fixe ? null : etape(3), pasDecors = Array.from({ length: fixe ? 1 : 6 }, () => etape(1.5));
  const filmLa = fixe ? null : garderFilm("/commun/videos/club-bleu.mp4", pasFilm).then((adresse) => { video.src = adresse; video.load(); });
  const q = leger ? (innerWidth > 700 ? 0.75 : 0.5) : 1;
  const mot = (nom, corps) => () => s.pret(mesures[nom].dessiner(corps * q));
  const DECORS = [
    { Mots: mot("styles", 560), Portrait: () => s.image(`/verre/devv${leger ? "-petit" : ""}.webp`, true), Photo: () => s.image("/commun/photos/studio-8026.webp"), Video: () => film },
    { Mots: mot("annees", 900), Photo: async () => s.pret(await planche(photosAnnees(), leger ? { l: 420, h: 560, pasX: 560 * PAS_PHOTO(true) } : { l: 465, h: 620, pasX: 620 * PAS_PHOTO(false) })) },
    { Mots: mot("noms", 380), Photo: async () => s.pret(await planche(photosClubs().map((a) => (leger ? a.replace(".webp", "-petit.webp") : a)), leger ? { l: 540, h: 720, pasY: 740, parRang: 1 } : { l: 1080, h: 800, pasY: 818, parRang: 1 })) },
    { Mots: mot("jours", 420), Video: () => film },
    { Mots: mot("roles", 520), Photo: async () => s.pret(await planche(photosEquipe(), { l: 480, h: 432, pasX: PAS_EQUIPE(leger).x * 480, pasY: PAS_EQUIPE(leger).y * 432, parRang: leger ? 2 : 4 })) },
    { Mots: mot("email", 700), Portrait: () => s.image(`/verre/devv-bras${leger ? "-petit" : ""}.webp`, true) },
  ];
  const preparer = (a) => {
    if (!DECORS[a]) return;
    if (!prets.has(a)) prets.set(a, Object.fromEntries(Object.entries(DECORS[a]).map(([nom, faire]) => {
      const place = { texture: null };
      place.attente = Promise.resolve().then(faire).then((t) => { place.texture = t; if (etat.acte === a) s.poser(nom, t); }).catch(() => {});
      return [nom, place];
    })));
    // La vidéo arrive quand on la lance : on ne l'attend pas.
    return Promise.all(Object.entries(prets.get(a)).filter(([nom]) => nom !== "Video").map(([, p]) => p.attente));
  };
  // Changement de langue : seuls les mots changent. Celui que l'on regarde d'abord, les autres juste après.
  let tour = 0;
  async function refaireMots() {
    const ici = ++tour, ordre = [...prets.keys()].sort((a, b) => Math.abs(a - acte) - Math.abs(b - acte));
    for (const a of ordre) {
      const place = prets.get(a).Mots, avant = place.texture;
      place.texture = DECORS[a].Mots();
      if (etat.acte === a || acte === a) s.poser("Mots", place.texture);
      avant?.dispose();
      await souffler();
      if (ici !== tour) return;
    }
  }
  let acte = -1;
  function changerActe(a) {
    acte = a;
    preparer(a);
    for (const nom of ["Mots", "Photo", "Portrait", "Video"]) s.poser(nom, prets.get(a)[nom]?.texture);
    s.couper();
    regle = false; images = duree = precedent = bons = 0; // chaque décor a son propre coût
  }

  // Les mots géants suivent la langue : on mesure, puis on réécrit la table des poses.
  function construire() {
    const d = dates();
    listeJours = [...d.aVenir, ...d.passees].map(jourMois);
    mesures = mesurer({ styles: contenu.styles, annees: annees().map((a) => String(a.annee)), noms: noms(), jours: listeJours.length ? listeJours : [" "], email: contenu.email, roles: contenu.equipe.map((x) => String(choisir(x.role))) }, leger);
    remettre(etat, JSON.parse(depart));
    pistes = creerPistes(etat);
    $("#booking .adresse").style.setProperty("--long", chasse(contenu.email, ETROIT) * 0.96);
    ecrirePoses({ etat, vers: pistes.vers, leger, m: mesures, nClubs: photosClubs().length, libre: $("#booking h2").offsetTop });
    pistes.caler(SECTIONS);
  }
  construire();
  surLangue(() => {
    construire();
    refaireMots();
    lignes = lireLignes(); acte = -1; suivi = 1e9;
    if (fixe) preparer(0).then(() => figer());
  });

  /* ---------- Défilement ---------- */
  if (!fixe && !leger) {
    const lenis = new Lenis({ lerp: 0.085, anchors: true });
    window.__lenis = lenis;
    if (racine.classList.contains("charge")) lenis.stop();
    boucle(document.body, () => lenis.raf(performance.now()));
  }
  // Le cadrage de Booking dépend de la place libre : on le recalcule. Pas quand seule la barre d'adresse du téléphone bouge.
  let largeur = innerWidth, recadrage;
  addEventListener("resize", () => {
    tailler(); pistes.caler(SECTIONS);
    if (fixe) return preparer(0).then(() => figer());
    if (leger && innerWidth === largeur) return;
    largeur = innerWidth;
    clearTimeout(recadrage);
    recadrage = setTimeout(() => { construire(); suivi = 1e9; }, 180);
  });
  new ResizeObserver(() => pistes.caler(SECTIONS)).observe($("#page"));

  // Le HTML suit la même table : la ligne active, et le texte qui s'efface avant le passage suivant.
  const lireLignes = () => Object.fromEntries(SECTIONS.map((id) => [id, $$(`#${id} :is(.etapes, .roles) > li`)]));
  let lignes = lireLignes();
  const chapitres = [["annees"], ["clubs", "artistes"], ["dates", "sons"], ["equipe", "booking"]];
  function page(y) {
    for (const id of SECTIONS) {
      const t = pistes.avance(id, y), r = RYTHME[id], li = lignes[id];
      if (!r || t < -0.6 || t > 1.6) continue;
      const e = document.getElementById(id).classList;
      e.toggle("parti", t > r.fin);
      e.toggle("attend", y < pistes.bornes()[id].haut - innerHeight * 0.06); // le texte paraît une fois en place, il ne croise pas le verre
      if (!li.length) continue;
      const ici = serrer(Math.floor(((t - r.debut) / (r.fin - r.debut)) * li.length), 0, li.length - 1);
      li.forEach((e, i) => { e.classList.toggle("ici", i === ici); e.classList.toggle("fait", i < ici); });
    }
    const b = pistes.bornes();
    $$(".chapitre").forEach((e, i) => { const c = chapitres[i], a = b[c[0]].haut, z = b[c.at(-1)].fin; e.style.setProperty("--part", serrer((y + innerHeight * 0.5 - a) / (z - a), 0, 1).toFixed(3)); });
  }

  /* ---------- Dates : le V grossit la ligne survolée, ou celle du milieu de l'écran ---------- */
  let choisie = null, jourY = null;
  const pointer = (e) => { const li = e.target.closest?.("[data-rang]"); if (li) choisie = +li.dataset.rang; };
  $("#dates").addEventListener("pointerover", (e) => { if (e.pointerType === "mouse") pointer(e); });
  $("#dates").addEventListener("focusin", pointer);
  addEventListener("scroll", () => (choisie = null), { passive: true });
  function placerJour(dt) {
    let k = choisie;
    if (k === null) {
      const vus = $$("#dates [data-rang]"), ligne = innerHeight * (leger ? 0.62 : 0.5);
      k = scrollY < pistes.bornes().dates.haut + 40 ? 0 : +(vus.find((e) => e.getBoundingClientRect().bottom > ligne) ?? vus.at(-1))?.dataset.rang || 0;
    }
    const n = listeJours.length, but = 0.5 - etat.mots.h * (0.5 - (k + 0.5) / n);
    jourY = jourY === null ? but : jourY + (but - jourY) * (1 - Math.exp(-dt * 7));
    etat.mots.y = jourY;
    $$("#dates [data-rang]").forEach((e) => e.classList.toggle("vue-ici", +e.dataset.rang === k));
  }

  /* ---------- Tourner le verre : lourd, avec de l'élan ---------- */
  const vise = { lacet: 0, tangage: 0 }, vit = { lacet: 0, tangage: 0 };
  let souris = 0, tire = null, elan = 0, tourne = 0; // tourne : ce que la main a donné, il en reste quelque chose
  addEventListener("pointermove", (e) => {
    if (tire) {
      elan = (e.clientX - tire.x) * 0.0042; tire.x = e.clientX;
      tourne = serrer(tourne + elan, -0.8, 0.8);
    } else if (e.pointerType === "mouse") {
      souris = (e.clientX / innerWidth - 0.5) * 0.3;
      vise.tangage = (e.clientY / innerHeight - 0.5) * 0.1;
    }
  }, { passive: true });
  addEventListener("pointerdown", (e) => { if (!e.target.closest("a, button, dialog, nav, h2, h3, p, li, #dates")) { tire = { x: e.clientX }; racine.classList.add("tire"); } }, { passive: true });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (tire) tourne = serrer(tourne + elan * 6, -0.8, 0.8); tire = null; elan = 0; racine.classList.remove("tire"); }, { passive: true });


  /* ---------- Chaque image ---------- */
  let onde = 0, images = 0, duree = 0, precedent = 0, bons = 0, regle = false, avant = 0, suivi = 1e9;
  const placer = (temps, dt) => {
    const y = scrollY;
    // La scène suit le défilement avec un peu de poids. Un grand saut (menu) ne traverse pas toute la page.
    if (Math.abs(y - suivi) > innerHeight * 2.4) { suivi = y; s.couper(); } else suivi += (y - suivi) * (1 - Math.exp(-dt * (leger ? 9 : 6)));
    pistes.suivre(suivi);
    if (etat.acte !== acte) changerActe(etat.acte);
    if (acte === 0) etat.mots.x -= 3 * Math.sin(temps * 0.055);
    if (acte === 3 && etat.sol) placerJour(dt);
    page(suivi);
    // Bandeau clair derrière l'en-tête quand quelque chose passe dessous : dans le D, sur les dates, et tant que la nuit gagne ou se retire.
    const papier = !!etat.dedans || (etat.nuit > 0.02 && etat.nuit < 0.5) || (acte === 3 && etat.nuit < 0.5 && y > pistes.bornes().dates.haut + 20);
    const film_ = etat.video.a > 0 || (acte === 0 && etat.nuit > 0.02) || (acte === 3 && etat.nuit > 0.2);
    if (film_ === video.paused) film_ ? video.play().catch(() => {}) : video.pause();
    racine.classList.toggle("est-nuit", etat.nuit >= 0.5);
    racine.classList.toggle("sur-papier", papier);
  };
  const dessiner = (temps, dt) => {
    if (!tire) tourne *= Math.exp(-dt * 0.12);
    vise.lacet = souris + tourne;
    for (const k of ["lacet", "tangage"]) {
      vit[k] += ((vise[k] - main[k]) * 9 - vit[k] * 5.2) * dt;
      main[k] += vit[k] * dt;
    }
    const son = spectre();
    onde += ((son ? 0.15 + son.graves * 0.9 : 0) - onde) * Math.min(dt * 5, 1);
    s.verre.uOnde.value = onde;
    placer(temps, dt);
    const ici = suivi + (jourY ?? 0) * 100;
    const calme = Math.abs(ici - avant) < 0.3 ? 1 - Math.min((Math.abs(vit.lacet) + Math.abs(vit.tangage)) * 30 + onde * 3, 1) : 0;
    avant = ici;
    s.dessiner(temps, calme);
    // Si l'appareil peine, l'image devient un peu moins fine plutôt que saccadée. Si cela n'aide pas, on revient en arrière.
    if (dt <= 0 || regle) return;
    duree += dt;
    if (++images < 50) return;
    const d = duree / images;
    images = duree = 0;
    if (precedent && d > precedent * 0.93) { qualite = Math.min(1, qualite / 0.84); regle = true; tailler(); }
    else if (d > 0.0205 && qualite > 0.6) { precedent = d; qualite *= 0.84; tailler(); }
    else regle = ++bons > 12;
  };

  // Une image fixe, à une hauteur donnée : version sans mouvement, et images de secours.
  function figer(y = 0) { suivi = 1e9; placer(0, 0); suivi = y; pistes.suivre(y); if (etat.acte === 3) placerJour(9); for (let i = 0; i < 24; i++) s.dessiner(0, 1); }
  const programmes = patienter(s.compiler(), etape(4), 4000).catch(() => {});
  for (const [a, pas] of pasDecors.entries()) { await aTemps(preparer(a)); pas(); await souffler(); }
  if (filmLa) await Promise.race([filmLa.then(() => film), new Promise((ok) => setTimeout(ok, 6000))]);
  await aTemps(programmes);
  // Un premier dessin complet, caché : la carte graphique compile et range tout maintenant.
  figer(fixe ? 0 : scrollY);
  s.fini();
  racine.classList.add("pret");
  await ouvrir();
  suivi = 1e9;
  if (!fixe) boucle(toile, dessiner);
  if (import.meta.env.DEV) window.__verre = { s, etat, main, figer, pistes: () => pistes, preparer, qualite: () => qualite };
}

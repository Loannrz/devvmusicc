// Ce qui bouge dans la maison : portes, affiches, cadres, photos des clubs, étiquettes, bobines et aiguilles.
import { Group, Matrix4, Quaternion, Vector3 } from "three";
import { choisir, contenu, dates, etatSon, annees as lireAnnees } from "../src/commun.js";
import { affiche, cadran, etiquette, plaque } from "./dessins.js";
import { CREUX, PORTES } from "./formes.js";
import { charger, creerObjets } from "./objets.js";
import { PIECES as P } from "./pieces.js";
import { placeAnnee, POSTES } from "./plans.js";
import { adresseFilm, clipAnnee, garderFilm, suivre } from "../src/attente.js";

const mel = (a, b, k) => a + (b - a) * k, borne = (v) => Math.min(1, Math.max(0, v)), pas = (a, b, x) => { const t = borne((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const RESSORT = (t) => 1 - Math.exp(-6 * t) * Math.cos(9 * t);
const BOIS = { mat: 1, c: "#6b3f24" }, LAITON = { mat: 2, c: "#c9a25a" }, PAPIER = { c: "#f4eee3" };

export function creerMobiles(s, { photos, slug, large, petit }) {
  const { objet, voile, texture, film, recadrer } = creerObjets(s), { scene, camera } = s;
  const suivis = [], redessiner = [], aCharger = []; // tout ce que la page attend avant de s'ouvrir
  const groupe = (x, y, z, ...e) => { const g = new Group(); g.position.set(x, y, z); if (e.length) g.add(...e); scene.add(g); return g; };
  const v3 = new Vector3(), v3b = new Vector3();
  const coins = (o, liste) => { o.updateWorldMatrix(true, false); return liste.map((p) => s.projeter(v3.set(...p).applyMatrix4(o.matrixWorld).toArray())); };
  const ancres = {}; // cle -> () => quatre coins à l'écran, pour y coller le texte de la page
  const taille = {}; // cle -> largeur et hauteur en mètres

  /* ---------- Les loges : une porte par artiste ---------- */

  const TEINTES = ["#1d5f6b", "#a5442f", "#d9a698", "#46291f", "#4f6b46", "#b9862a"], LUEURS = [[1.5, 0.75, 0.32], [0.45, 1.05, 1.1], [1.55, 0.62, 0.45], [1.5, 1.0, 0.35], [1.3, 0.5, 0.6], [0.6, 1.1, 0.75]];
  PORTES.forEach((x, i) => {
    const s1 = i < 3 ? 1 : -1, sens = -s1, dans = contenu.talent.filter((_, q) => q % 6 === i);
    // Repère sur les gonds : la feuille part vers sens, puis s'ouvre vers nous.
    const feuille = objet({ mur: "loges", piece: P.loges, repos: [x + s1 * 0.4, -3.5, -3.855] }, (k) => {
      k.boite(sens * 0.4, 0.01, 0, 0.79, 2.06, 0.04, { c: TEINTES[i], faces: { z: { c: "#f3e8d2" } } });
      for (const [y, h] of [[0.16, 0.72], [1.0, 0.5]]) k.boite(sens * 0.4, y, 0.02, 0.56, h, 0.016, { c: TEINTES[i], sauf: "z" });
      for (const z of [0.045, -0.045]) k.place({ x: sens * 0.71, y: 0.98, z }, () => k.boule(0.032, 12, LAITON));
    });
    const plaques = texture(plaque("")), nom = objet({ mur: "loges", piece: P.loges, repos: [x + s1 * 0.4, -3.5, -3.855], image: plaques, propre: [1.1, 1.05, 0.95, 0.45] }, (k) => k.plan([sens * 0.4 - 0.27, 1.62, 0.03], [0.54, 0, 0], [0, 0.135, 0], { mat: 3, uv: [0, 0, 1, 1] }));
    nom.position.set(0, 0, 0); feuille.add(nom);
    const lueur = objet({ mur: "loges", piece: P.loges, repos: [x, -3.5, -5.5] }, (k) => k.plan([-0.47, 0, 0], [0.96, 0, 0], [0, 2.9, 0], { mat: 4, c: LUEURS[i].map((v) => v * 0.62), uv: [0, 0, 1, 1] }));
    const sol = voile([[x - 0.75, -3.488, -2.2], [1.5, 0, 0], [0, 0, -1.72]], [0, 0, 0, 1], [0.36, 0.8, 0.36, 0.01]);
    scene.add(feuille, lueur, sol);
    redessiner.push(() => { const a = dans[0]; plaques.image = plaque(a ? choisir(a.nom) : ""); plaques.needsUpdate = true; });
    let angle = 0;
    contenu.talent.forEach((_, q) => {
      if (q % 6 !== i) return;
      const cle = `artistes-${q + 1}`, [g, d] = s1 > 0 ? [0, -0.79] : [0.79, 0];
      taille[cle] = [0.79, 2.06];
      ancres[cle] = () => coins(feuille, [[g, 2.07, -0.021], [d, 2.07, -0.021], [d, 0.01, -0.021], [g, 0.01, -0.021]]);
    });
    suivis.push(({ pres, delta, fixe, son }) => {
      let e = 0; dans.forEach((a) => { e = Math.max(e, pres(`artistes-${contenu.talent.indexOf(a) + 1}`)); });
      const but = pas(0.2, 0.8, e);
      angle = fixe ? but : mel(angle, but, 1 - Math.exp(-delta * 5));
      feuille.rotation.y = -sens * angle * 2.9;
      feuille.r.uPropre.value.set(...[1.1, 0.78, 0.5].map((v, q) => mel(v, [1.15, 1.02, 0.86][q], angle)), 0.8 + 0.1 * angle);
      lueur.r.uForce.value = 0.04 + angle * (1 + son * 0.7);
      sol.r.uTon.value.set(...LUEURS[i].map((v) => v * 0.34), angle);
      return Math.abs(but - angle) > 1e-3;
    });
  });

  /* ---------- La rue : les affiches collées ---------- */

  const PLACES = [[-0.05, 1.78, 2.05], [1.72, 2.22, 1.36], [1.78, 0.86, 1.3], [-1.75, 2.2, 1.34], [-1.7, 0.84, 1.28], [0.62, 0.72, 1.1], [-0.9, 2.5, 1.1]];
  const collees = [];
  function coller() {
    for (const a of collees.splice(0)) { scene.remove(a.o, a.ombre); a.o.geometry.dispose(); a.o.material.dispose(); a.t.dispose(); }
    const { aVenir, passees } = dates();
    const poser = (d, place, k, passee) => {
      const [x, y, h] = PLACES[place], w = (h * 640) / 900, t = texture(affiche(d, k, passee)), rz = (((k * 37 + place * 17) % 9) - 4) * 0.011;
      const o = objet({ mur: "rue", piece: P.rue, repos: [-11.8 + x, 0.09 + y, -4.925 + collees.length * 0.004], image: t }, (q) => q.grille([0, w], Array.from({ length: 13 }, (_, i) => (i / 12) * h), (i, j) => [(i - 0.5) * w, (j / 12 - 0.5) * h, 0], { mat: 3, uv: [0, 0, 1, 1] }, () => [0, 0, 1]));
      const ombre = voile([[-w / 2 - 0.05, -h / 2 - 0.09, -0.003], [w + 0.1, 0, 0], [0, h + 0.1, 0]], [0, 0, 0, 0.5], [0.09, 0.09, 0.09, 0.05]);
      o.renderOrder = 1; ombre.position.copy(o.position); ombre.rotation.z = o.rotation.z = rz; scene.add(o, ombre);
      collees.push({ o, ombre, t, repos: o.position.clone(), rz, passee });
    };
    passees.slice(0, 6).forEach((d, i) => poser(d, [3, 4, 5, 6, 1, 2][i], i + 1, true));
    aVenir.slice(0, 6).reverse().forEach((d, i, l) => { const n = l.length - 1 - i; poser(d, n % 7, n, false); });
  }
  redessiner.push(coller);
  let colle = 9;
  suivis.push(({ p, rang, delta, fixe }) => {
    const r = rang("dates");
    if (p > 0.6 && p < r - 0.42) colle = 0; else colle += delta;
    if (fixe) colle = 9;
    const neuves = collees.filter((a) => !a.passee);
    neuves.forEach((a, i) => {
      const t = borne((colle - 0.15 - i * 0.42) / 0.95), e = pas(0, 1, t), l = 1 - e;
      a.o.visible = a.ombre.visible = t > 0;
      a.o.position.set(a.repos.x + l * 0.5, a.repos.y + l * 0.35, a.repos.z + l * 1.6);
      a.o.rotation.z = a.rz + l * 0.22; a.o.r.uRoule.value = l * 0.6 + Math.sin(t * Math.PI) * 0.08; a.ombre.r.uTon.value.w = 0.5 * e * e;
    });
    return colle < 0.6 + neuves.length * 0.42 + 1;
  });

  /* ---------- Le hall : les cadres des années ---------- */

  const cadres = [], ANNEES = lireAnnees(), reste = new Quaternion(), penche = new Quaternion(), m4 = new Matrix4();
  const [LC, HC] = large ? [1.5, 1] : [1, 1.25];
  const texteCadre = [0.185, 0.45, 0.7, -0.45];
  async function monterAnnee(a, i) {
    const url = `/media/annees/${a.annee}`, images = await Promise.all(["", "-2", "-3"].map((q) => charger(`${url}${q}.jpg`, petit ? 800 : 1200).catch(() => null)));
    const [grand] = images, debout = grand && grand.height > grand.width;
    const cases = large
      ? debout ? [[-0.7, -0.45, -0.17, 0.45], [-0.15, 0.01, 0.13, 0.45], [-0.15, -0.45, 0.13, -0.01]] : [[-0.7, -0.02, 0.13, 0.45], [-0.7, -0.45, -0.295, -0.04], [-0.275, -0.45, 0.13, -0.04]]
      : debout ? [[-0.45, -0.575, 0.13, 0.575], [0.15, 0.01, 0.45, 0.575], [0.15, -0.575, 0.45, -0.01]] : [[-0.45, 0.06, 0.45, 0.575], [-0.45, -0.575, -0.01, 0.04], [0.01, -0.575, 0.45, 0.04]];
    const { x, e } = placeAnnee(i, ANNEES.length), repos = [x, 1.42, -5.5], sorte = { mur: `mur${P.hall}`, piece: P.hall, repos };
    const cadre = objet(sorte, (k) => {
      k.boite(0, -HC / 2, -0.012, LC, HC, 0.02, PAPIER);
      for (const q of [-1, 1]) { k.boite(q * (LC / 2 + 0.01), -HC / 2 - 0.02, 0, 0.032, HC + 0.04, 0.06, BOIS); k.boite(0, q * (HC / 2 + 0.01) - 0.016, 0, LC + 0.05, 0.032, 0.06, BOIS); }
    });
    const vues = images.map((im, q) => {
      if (!im) return null;
      const [x0, y0, x1, y1] = cases[q], t = texture(im), o = objet({ ...sorte, image: t }, (k) => k.plan([x0, y0, 0.002], [x1 - x0, 0, 0], [0, y1 - y0, 0], { mat: 3, uv: [0, 0, 1, 1] }));
      recadrer(o, im, (x1 - x0) / (y1 - y0)); o.position.set(0, 0, 0); cadre.add(o); return o;
    });
    const ombre = voile([[-LC / 2 - 0.14, -HC / 2 - 0.22, 0], [LC + 0.28, 0, 0], [0, HC + 0.3, 0]], [0, 0, 0, 0.6], [0.13, 0.2, 0.13, 0.1]);
    ombre.position.set(x, 1.42, -5.556);
    // Un petit cartel de laiton sous chaque cadre, avec l'année.
    const t = texture(plaque(String(a.annee))), cartel = objet({ ...sorte, repos: [x, 0.74, -5.55], image: t, propre: [1, 0.95, 0.85, 0.3] }, (k) => k.plan([-0.2, -0.05, 0], [0.4, 0, 0], [0, 0.1, 0], { mat: 3, uv: [0, 0, 1, 1] }));
    scene.add(cadre, ombre, cartel);
    let video = null;
    const clip = clipAnnee(a.annee);
    if (clip && vues[0]) {
      video = Object.assign(document.createElement("video"), { muted: true, loop: true, playsInline: true, preload: adresseFilm(clip) === clip ? "none" : "auto", src: adresseFilm(clip) }); // pas gardé en mémoire : rien ne se télécharge avant la lecture
      video.addEventListener("playing", () => { if (video.pret) return; video.pret = true; vues[0].r.uPhotos.value = film(video); const [x0, y0, x1, y1] = cases[0]; recadrer(vues[0], video, (x1 - x0) / (y1 - y0)); }, { once: true });
    }
    cadres[i] = { cadre, vues, ombre, video, cle: `annees-${i + 1}`, repos: new Vector3(...repos), e: e * (large ? 0.86 : 0.95) };
  }
  if (large) ANNEES.forEach((_, i) => { const cle = `annees-${i + 1}`; taille[cle] = [texteCadre[2] - texteCadre[0], texteCadre[1] - texteCadre[3]]; ancres[cle] = () => { const c = cadres[i], [a, b, d, f] = texteCadre; return c && coins(c.cadre, [[a, b, 0], [d, b, 0], [d, f, 0], [a, f, 0]]); }; });
  // Les clips d'abord, en mémoire, puis les cadres qui les montrent.
  ANNEES.forEach((a, i) => aCharger.push(suivre(Promise.resolve(clipAnnee(a.annee) && !matchMedia("(prefers-reduced-motion: reduce)").matches && garderFilm(clipAnnee(a.annee))).then(() => monterAnnee(a, i)), 1.5)));
  suivis.push(({ p, rang, pres, pench, fixe, bande, haut, H }) => {
    let actif = false;
    for (const c of cadres) {
      if (!c) continue;
      const e = pas(0.34, 0.8, pres(c.cle)), P0 = camera.projectionMatrix.elements, vis = 2 / P0[5], libre = large ? 1 : (H - haut - bande) / H;
      const d = Math.max(HC / ((large ? 0.8 : 0.93 * libre) * vis), LC / (0.9 * vis * camera.aspect));
      const ny = large ? -0.045 : 1 - (2 * (haut + (H - haut - bande) / 2)) / H;
      v3.set((P0[8] * d) / P0[0], ((ny + P0[9]) * d) / P0[5], -d).applyMatrix4(camera.matrixWorld);
      c.cadre.position.lerpVectors(c.repos, v3, e); c.cadre.position.y += Math.sin(e * Math.PI) * 0.1;
      penche.setFromRotationMatrix(m4.makeRotationFromEuler(camera.rotation)).multiply(new Quaternion().setFromEuler(new Group().rotation.set(pench[1] * 0.07, pench[0] * 0.12, 0)));
      c.cadre.quaternion.slerpQuaternions(reste, penche, e);
      c.cadre.scale.setScalar(mel(c.e, 1, e));
      for (const o of [c.cadre, ...c.vues]) o?.r.uPropre.value.set(0.98, 0.95, 0.9, e * 0.96);
      c.ombre.scale.setScalar(c.e * (1 + e * 0.15)); c.ombre.r.uTon.value.w = 0.6 * (1 - e * 0.7);
      if (e > 0) s.nettete(d, 0.35, e);
      if (c.video) {
        const jouer = e > 0.55 && !fixe;
        if (jouer && c.video.paused && !c.video.refus) { c.video.play().catch(() => (c.video.refus = true)); }
        if (!jouer && !c.video.paused) c.video.pause();
        actif ||= jouer;
      }
    }
    return actif;
  });

  /* ---------- Les petits clubs : la vraie photo en fond de scène ---------- */

  const scenes = [];
  contenu.clubs.forEach((c, i) => aCharger.push(suivre(monterClub(c, i))));
  async function monterClub(c, i) {
    const nom = `clubs/${slug(c.nom)}`;
    if (!photos.includes(nom)) return;
    const im = await charger(`/media/${nom}.jpg`, petit ? 700 : 1000).catch(() => null);
    if (!im) return;
    const piece = P.clubA + (i % 5), rideau = i % 5 === 3, contour = rideau ? [[1.82, 3.92], [3.48, 3.92], [3.48, 6.1], [1.82, 6.1]] : CREUX[piece].map(([x, y]) => [x, y]);
    const xs = contour.map((q) => q[0]), ys = contour.map((q) => q[1]), format = (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys));
    const o = objet({ mur: `mur${piece}`, piece, image: texture(im) }, (k) => k.decoupe([contour], -5.56, rideau ? -5.5 : -5.545, { mat: 3, c: "#fff", uv: [0, 0, 1, 1], sauf: "z", tranche: { rien: 1 } }));
    recadrer(o, im, format, i % 5 === 4 ? 0.05 : 0.35); o.visible = i < 5; scene.add(o);
    scenes[i] = { o };
  }
  const MILIEUX = [-6.865, -4.38, -2, 2.65, 6.25], ECARTS = large ? [0.2, 0.5, 0.42, 0, 1.1] : [0.6, 0.75, 0.75, 0, 1.1];
  suivis.push(({ p, rang, pres, son }) => {
    const loge = large ? 0 : pres(`artistes-${contenu.talent.length}`);
    // On approche : les gens font de la place, dans le club que l'on quitte et dans le suivant.
    contenu.clubs.forEach((_, i) => { const e = pres(`clubs-${i + 1}`); if (e > 0) s.u.uEcart.value[i % 2].set(P.clubA + (i % 5), MILIEUX[i % 5], ECARTS[i % 5] * pas(0.1, 0.65, e), -9); });
    if (loge > 0) s.u.uEcart.value[0].set(P.loges, -3, 1.5 * pas(0.1, 0.65, loge), -2.6); // au téléphone, la personne assise cachait la dernière porte
    scenes.forEach((c, i) => {
      if (!c?.o) return;
      const e = pas(0.3, 1, pres(`clubs-${i + 1}`)), l = 0.8 + e * 0.35 + son * 0.5 * e;
      c.o.r.uPropre.value.set(l, l, l, mel(0.55, 0.94, e));
      if (contenu.clubs.length > 5) c.o.visible = e > 0 || (i < 5 && !scenes.some((q, j) => j !== i && j % 5 === i % 5 && pres(`clubs-${j + 1}`) > 0.3));
    });
  });

  /* ---------- Le bureau : une étiquette pendue au-dessus de chaque poste ---------- */

  contenu.equipe.forEach((e, i) => {
    const x = POSTES[i % 4], z = -2.3, y = 9.76, bas = 0.14, [w, h] = [1.1, 0.49], t = texture(etiquette("", ""));
    const o = objet({ mur: `mur${P.bureau}`, piece: P.bureau, repos: [x, y, z] }, (k) => {
      k.boite(0, -bas - h, 0, w, h, 0.022, { c: "#dfbd8d", tranche: 1 });
      for (const q of [-1, 1]) { k.tige([q * 0.42, 0.05, 0], [q * 0.42, -bas - 0.05, 0], 0.005, { c: "#2b1610" }, 5); k.place({ x: q * 0.42, y: -bas - 0.05, z: 0.016, rx: Math.PI / 2 }, () => k.cylindre(0.024, 0.006, 14, LAITON)); }
    });
    o.r.uPropre.value.set(1.05, 0.98, 0.88, 0.5);
    const m = objet({ mur: `mur${P.bureau}`, piece: P.bureau, repos: [x, y, z], image: t, propre: [1.05, 0.98, 0.88, 0.5] }, (k) => k.plan([-w / 2, -bas - h, 0.013], [w, 0, 0], [0, h, 0], { mat: 3, uv: [0, 0, 1, 1] })); m.position.set(0, 0, 0); o.add(m); redessiner.push(() => { t.image = etiquette(choisir(e.role), choisir(e.nom)); t.needsUpdate = true; });
    scene.add(o);
    const cle = `equipe-${i + 1}`;
    taille[cle] = [w, h]; ancres[cle] = () => coins(o, [[-w / 2, -bas, 0.013], [w / 2, -bas, 0.013], [w / 2, -bas - h, 0.013], [-w / 2, -bas - h, 0.013]]);
    let a = 0, va = 0, vu = 0;
    suivis.push(({ pres, delta, fixe, pench }) => {
      const e1 = Math.max(pres("equipe"), ...contenu.equipe.map((_, q) => pres(`equipe-${q + 1}`)));
      if (e1 > 0.45 && !vu) { vu = 1; va = 1.5 + (i % 3) * 0.4; } if (e1 < 0.1) vu = 0;
      if (fixe) a = va = 0;
      for (let q = 0; q < 3; q++) { va += (-(a - pench[0] * 0.05) * 26 - va * 1.1) * (delta / 3); a += va * (delta / 3); }
      o.rotation.set(a * 0.8, 0, a * 0.22);
      return e1 > 0 && Math.abs(va) > 4e-3;
    });
  });

  /* ---------- Le studio : bobines, aiguilles, écran, haut-parleurs ---------- */

  const chez = { mur: `mur${P.studio}`, piece: P.studio };
  const bobines = [-0.5, 0.5].map((dx) => {
    const repos = [-4.5 + dx, 9.17, -5.26], tau = Math.PI * 2, rond = (r, n, a0 = 0) => Array.from({ length: n }, (_, i) => [Math.cos(a0 + (i / n) * tau) * r, Math.sin(a0 + (i / n) * tau) * r]);
    const trou = (a) => [...Array.from({ length: 7 }, (_, i) => { const b = a - 0.42 + i * 0.14; return [Math.cos(b) * 0.3, Math.sin(b) * 0.3]; }), ...Array.from({ length: 5 }, (_, i) => { const b = a + 0.3 - i * 0.15; return [Math.cos(b) * 0.13, Math.sin(b) * 0.13]; })];
    const roue = objet({ ...chez, repos, propre: [1.05, 0.95, 0.8, 0.45] }, (k) => {
      k.decoupe([rond(0.36, 56), trou(0.4), trou(0.4 + tau / 3), trou(0.4 + (2 * tau) / 3)], 0.045, 0.055, { mat: 2, c: "#d6d1c6", sauf: "z" });
      k.place({ z: 0.055, rx: Math.PI / 2 }, () => k.cylindre(0.05, 0.03, 20, LAITON));
    });
    const bande = objet({ ...chez, repos, propre: [1.05, 0.95, 0.8, 0.3] }, (k) => k.place({ rx: Math.PI / 2 }, () => k.cylindre(1, 0.04, 48, { mat: 8, c: "#5a3220" })));
    const fond = objet({ ...chez, repos, propre: [1.05, 0.95, 0.8, 0.3] }, (k) => k.decoupe([rond(0.36, 48)], -0.012, -0.004, { mat: 2, c: "#bdb7aa", sauf: "z" }));
    scene.add(roue, bande, fond);
    return { roue, bande };
  });
  scene.add(objet({ ...chez, repos: [-4.5, 8.42, -5.24], propre: [1, 0.9, 0.8, 0.3] }, (k) => { // la bande qui passe devant les têtes
    for (const q of [-1, 1]) k.fil([[q * 0.72, 0.62, 0.02], [q * 0.62, 0.21, 0.03], [q * 0.3, 0.16, 0.05], [0, 0.17, 0.06]], 0.006, 5, { mat: 8, c: "#5a3220" });
  }));
  const face = texture(cadran()), aiguilles = [-0.625, -0.235].map((dx) => {
    const repos = [-4.5 + dx, 7.895, -4.425], w = 0.36, h = 0.324;
    const fond = objet({ ...chez, repos, image: face, propre: [1.5, 1.2, 0.8, 0.9] }, (k) => k.plan([-w / 2, 0, 0], [w, 0, 0], [0, h, 0], { mat: 3, uv: [0, 0, 1, 1] }));
    const a = objet({ ...chez, repos: [repos[0], repos[1] + 0.02, repos[2] + 0.008] }, (k) => { k.boite(0, 0, 0, 0.006, 0.245, 0.003, { mat: 8, c: "#140c0a" }); k.place({ z: 0.002, rx: Math.PI / 2 }, () => k.cylindre(0.022, 0.006, 16, { mat: 8, c: "#140c0a" })); });
    scene.add(fond, a); return { a, fond, v: 0 };
  });
  const toileBarres = Object.assign(document.createElement("canvas"), { width: 384, height: 192 }), pinceau = toileBarres.getContext("2d"), barres = texture(toileBarres), passe = Array.from({ length: 48 }, () => [0, 0, 0]);
  const ecran = objet({ ...chez, repos: [-4.07, 7.9, -4.425], image: barres, propre: [1.7, 1.6, 1.5, 1] }, (k) => k.plan([-0.37, 0, 0], [0.74, 0, 0], [0, 0.37, 0], { mat: 3, uv: [0, 0, 1, 1] }));
  scene.add(ecran);
  const dessinerBarres = () => {
    pinceau.fillStyle = "#1b1410"; pinceau.fillRect(0, 0, 384, 192);
    passe.forEach((b, i) => b.forEach((v, q) => { const h = Math.max(2, v * [88, 74, 60][q]), y = 188 - [0, 62, 122][q]; pinceau.fillStyle = ["#d9694a", "#e0a63a", "#7fb8b4"][q]; pinceau.fillRect(i * 8 + 1, y - Math.min(56, h), 6, Math.min(56, h)); }));
    barres.needsUpdate = true;
  };
  dessinerBarres();
  const cones = [-1.12, 1.12].map((dx) => {
    const g = groupe(-4.5 + dx, 7.84, -4.45), m = objet({ ...chez, repos: [-4.5 + dx, 8.04, -4.45] }, (k) => k.place({ y: 0.2, z: 0.172, rx: Math.PI / 2 }, () => { k.tour([[0.1, 0.012], [0.05, 0.0], [0.045, 0.012], [0, 0.026]], 28, { mat: 8, c: "#7b3a28" }); }));
    m.position.set(0, 0, 0); g.rotation.y = dx < 0 ? 0.3 : -0.3; g.add(m); return m;
  });
  let tourne = 0, prochain = 0;
  suivis.push(({ spec, delta, temps }) => {
    const e = etatSon(), joue = e.lecture, k = e.duree ? e.temps / e.duree : 0;
    tourne = mel(tourne, joue ? 1 : 0, 1 - Math.exp(-delta * 3));
    const rayons = [Math.sqrt(mel(0.112, 0.012, k)), Math.sqrt(mel(0.012, 0.112, k))];
    bobines.forEach((b, i) => { b.roue.rotation.z -= (delta * tourne * 0.9) / (rayons[i] + 0.1); b.bande.scale.set(rayons[i], rayons[i], 1); });
    aiguilles.forEach((a, i) => {
      const but = spec ? borne((i ? spec.mediums * 1.5 : spec.graves * 1.12) + 0.02) : 0;
      a.v = mel(a.v, but, 1 - Math.exp(-delta * (but > a.v ? 22 : 7)));
      a.a.rotation.z = mel(0.82, -0.78, a.v);
    });
    cones.forEach((m) => (m.position.z = spec ? Math.max(0, spec.graves - 0.45) * 0.07 : 0));
    if (temps > prochain && (spec || passe.some((b) => b[0] > 0.01))) { prochain = temps + 0.055; passe.shift(); passe.push(spec ? [spec.graves ** 2, spec.mediums * 0.95, spec.aigus * 1.1] : [0, 0, 0]); dessinerBarres(); }
    return tourne > 0.01;
  });

  const tous = () => redessiner.forEach((f) => f());
  aCharger.push(document.fonts.load('400 40px "Instrument Serif"').then(() => Promise.all(['italic 400 40px "Instrument Serif"', "600 40px Familjen"].map((f) => document.fonts.load(f)))).catch(() => {}).then(() => { tous(); face.image = cadran(); face.needsUpdate = true; }));
  tous();
  return { pret: Promise.all(aCharger), ancres, taille, redessiner: tous, bouger: (c) => suivis.map((f) => f(c)).some(Boolean) };
}

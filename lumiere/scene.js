// Le moteur : il enchaîne les plateaux, les superpose comme une double exposition, puis tire l'image.
import * as THREE from "three";
import { finesse, petitEcran, spectre } from "../src/commun.js";
import { amorcer, etape, finirDessin, patienter, souffler } from "../src/attente.js";
import { agrandirF, melangeF, pleinV, reduireF, tirageF } from "./nuanceurs.js";
import { borne, doux, TAN, V3 } from "./outils.js";
import { creerTrait, tableau } from "./trait.js";

const MAIN = 128;
const GENRES = {
  ouverture: () => import("./plateau-ouverture.js"), annee: () => import("./plateau-annee.js"), clubs: () => import("./plateau-clubs.js"), artistes: () => import("./plateau-artistes.js"),
  dates: () => import("./plateau-dates.js"), sons: () => import("./plateau-sons.js"), equipe: () => import("./plateau-equipe.js"), feu: () => import("./plateau-feu.js"),
};

// Un nuage qui se répète sans couture, et le grain de la pellicule, dans une seule petite image.
function nuage() {
  const T = 256, d = new Uint8Array(T * T * 4), g = new Float32Array(T * T);
  let z = 12345;
  const r = () => ((z = (z * 16807) % 2147483647) - 1) / 2147483646;
  const grille = (n) => { const v = Float32Array.from({ length: n * n }, r); return (x, y) => {
    const X = (x / T) * n, Y = (y / T) * n, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
    const q = (p, o) => v[((o + n) % n) * n + ((p + n) % n)];
    return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t; }; };
  const o = [[4, 0.5], [8, 0.27], [16, 0.13], [32, 0.07], [64, 0.03]].map(([n, p]) => [grille(n), p]);
  const a = grille(5), b = grille(5);
  for (let i = 0; i < T * T; i++) g[i] = r() + r() - 1;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = y * T + x, k = i * 4;
    d[k] = a(x, y) * 255; d[k + 1] = b(x, y) * 255;
    d[k + 2] = o.reduce((s, [f, p]) => s + f(x, y) * p, 0) * 255;
    const v = g[i] * 0.62 + (g[y * T + ((x + 1) % T)] + g[((y + 1) % T) * T + x]) * 0.28;
    d[k + 3] = borne(0.5 + v * 0.5) * 255;
  }
  const t = new THREE.DataTexture(d, T, T, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}


// stations : [{ genre, options, mesure() → { haut, taille, mi } }], dans l'ordre de la page.
export async function creerScene(canvas, stations, immobile) {
  const petit = petitEcran.matches;
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: "high-performance" });
  rendu.toneMapping = THREE.NoToneMapping;
  rendu.autoClear = false;
  rendu.setClearColor(0, 0);
  let ratio = Math.min(finesse(), 1.4); // le grain de la pellicule cache le reste
  const vapeur = nuage();
  const communs = { uPixel: { value: 0.001 }, uFoyer: { value: 10 }, uOuverture: { value: 0.012 }, uTemps: { value: 0 } };
  const etat = { t: 0, y: 0, but: 0, intro: 0, vitesse: 0, graves: 0, cx: 0, cy: 0, rideau: 1, son: null };
  const souris = { x: 0, y: 0, actif: 0, points: [], dernier: null, monde: V3() };

  // La main du visiteur : même matière que le grand trait.
  const mainTab = new Float32Array(MAIN * 8), mainTex = tableau(mainTab, MAIN);
  const main = creerTrait(mainTex, MAIN, petit ? 26 : 24, 254, communs, 99), um = main.material.uniforms;
  um.uTete.value = MAIN + 5; um.uEcriture.value = 0; um.uBraise.value = 1; um.uGain.value = petit ? 2.2 : 1.7;
  main.visible = false;
  const sMain = new THREE.Scene().add(main);

  /* ---------- Tirage : halo, fumée, pellicule ---------- */
  const cible = () => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const image = cible(), autre = cible(), bas = Array.from({ length: petit ? 5 : 6 }, () => cible()), hauts = bas.slice(0, -1).map(() => cible()), large = cible();
  const plein = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)));
  plein.frustumCulled = false;
  const sPlein = new THREE.Scene().add(plein), cPlein = new THREE.Camera();
  const matiere = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: pleinV, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const mReduire = matiere(reduireF, { uSource: { value: null }, uPas: { value: new THREE.Vector2() } });
  const mAgrandir = matiere(agrandirF, { uSource: { value: null }, uAjout: { value: null }, uPas: { value: new THREE.Vector2() }, uMelange: { value: 0.5 } });
  const mMelange = matiere(melangeF, { uAutre: { value: autre.texture }, uPoids: { value: new THREE.Vector2(1, 0) } });
  Object.assign(mMelange, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.SrcAlphaFactor });
  const vec = (n) => ({ value: n === 2 ? new THREE.Vector2() : n === 3 ? V3() : new THREE.Vector4() }), num = (v = 0) => ({ value: v });
  const mTirage = matiere(tirageF, {
    uScene: { value: image.texture }, uFin: { value: hauts[0].texture }, uLarge: { value: large.texture }, uNuage: { value: vapeur }, uTemps: communs.uTemps,
    uCam: vec(3), uDroite: vec(3), uHaut: vec(3), uAvant: vec(3), uDemi: vec(2), uRes: vec(2), uGrain: num(1), uRideau: num(1),
    uHalo: vec(3), uFumee: vec(3), uFond: vec(3), uBas: vec(2), uFoyerFeu: vec(2), uOmbre: vec(4), uFile: vec(2), uFuite: num(), uLisible: num(), uGris: num(), uExpo: num(1), uBrulure: num(), uOmbreForce: num(),
  });
  const NOMS = { halo: "uHalo", fumee: "uFumee", fond: "uFond", bas: "uBas", feu: "uFoyerFeu", ombre: "uOmbre", file: "uFile", fuite: "uFuite", lisible: "uLisible", gris: "uGris", expo: "uExpo", brulure: "uBrulure", ombreForce: "uOmbreForce" };
  const passe = (m, dest) => { plein.material = m; rendu.setRenderTarget(dest); rendu.render(sPlein, cPlein); };
  const texel = (m, t) => m.uniforms.uPas.value.set(1 / t.width, 1 / t.height);
  function agrandir(source, ajout, dest, melange) {
    const u = mAgrandir.uniforms;
    u.uSource.value = source.texture; u.uAjout.value = ajout?.texture ?? null; u.uMelange.value = ajout ? melange : 0;
    texel(mAgrandir, source); passe(mAgrandir, dest);
  }

  let L = 0, H = 0, largeur = 0;
  function regler() {
    L = canvas.clientWidth; H = canvas.clientHeight;
    rendu.setPixelRatio(ratio);
    rendu.setSize(L, H, false);
    const w = Math.round(L * ratio), h = Math.round(H * ratio);
    image.setSize(w, h); autre.setSize(w, h);
    bas.forEach((t, i) => t.setSize(Math.max(1, w >> (i + 1)), Math.max(1, h >> (i + 1))));
    hauts.forEach((t, i) => t.setSize(bas[i].width, bas[i].height));
    large.setSize(bas[2].width, bas[2].height);
    communs.uPixel.value = (2 * TAN) / h;
    mTirage.uniforms.uRes.value.set(w, h);
    mTirage.uniforms.uGrain.value = Math.max(1, ratio * 0.92);
  }
  const mesurer = () => stations.forEach((s) => Object.assign(s, s.mesure()));
  function redimensionner() {
    regler(); mesurer();
    if (Math.abs(largeur - L) > 2) { largeur = L; for (const s of stations) s.plateau?.placer(L / H, L, H); }
  }

  /* ---------- Les plateaux, tous préparés avant d'ouvrir la page ---------- */
  const outils = { communs, petit, etat, souris, vapeur, rendu, taille: () => [L, H] };
  function preparer(s) {
    return (s.attente ??= (async () => {
      const p = await (await GENRES[s.genre]()).creer({ ...outils, options: s.options });
      p.placer(L / H, L, H);
      rendu.setRenderTarget(image);
      await rendu.compileAsync(p.scene, p.camera);
      s.plateau = p;
      return p;
    })().catch((e) => { s.perdu = true; console.error(e); }));
  }
  // Où en est une station : -1 à 0 elle arrive, 0 à 1 elle est en place, 1 à 2 elle part.
  function place(s, y) {
    const h = innerHeight, t = y - s.haut, c = Math.max(s.taille - h, 0), x = t < 0 ? t / h : t < c ? t / c : 1 + (t - c) / h;
    return { x, k: s.mi ? (t < s.mi ? Math.max(t, 0) / s.mi : t < c ? 1 + (0.55 * (t - s.mi)) / (c - s.mi) : 1.55 + 0.2 * ((t - c) / h)) : x };
  }

  /* ---------- La main ---------- */
  let vedette = null;
  const versMonde = (x, y, d) => V3(x * TAN * vedette.camera.aspect * d, y * TAN * d, -d).applyMatrix4(vedette.camera.matrixWorld);
  function toucher(x, y) {
    souris.x = (x / L) * 2 - 1; souris.y = 1 - (y / H) * 2;
    souris.actif = Math.min(1, souris.actif + 0.25);
    if (!vedette) return;
    const p = versMonde(souris.x, souris.y, vedette.main?.() ?? 8), d = souris.dernier;
    if (d && etat.t - d.t < 0.18) {
      const pas = p.distanceTo(d.p), n = Math.min(10, Math.floor(pas / 0.09));
      for (let i = 1; i <= n; i++) souris.points.push({ p: d.p.clone().lerp(p, i / n), t: etat.t, v: borne(pas / 0.9) });
      if (n) souris.dernier = { p, t: etat.t };
    } else { souris.points.push({ p: p.clone(), t: etat.t, v: 0, coupe: true }); souris.dernier = { p, t: etat.t }; }
    while (souris.points.length > MAIN) souris.points.shift();
  }
  function peindre() {
    const pts = souris.points;
    while (pts.length && etat.t - pts[0].t > 2.4) pts.shift();
    main.visible = pts.length > 3;
    if (!main.visible) return;
    const manque = MAIN - pts.length;
    for (let i = 0; i < MAIN; i++) {
      const q = pts[Math.max(0, i - manque)], age = etat.t - q.t, vie = borne(1 - age / 2.4);
      // Retombe et refroidit, comme un fil incandescent.
      const x = q.p.x + Math.sin(q.p.y * 5 + etat.t * 0.9) * 0.05 * age, y = q.p.y - 0.11 * age * age;
      mainTab.set([x, y, q.p.z, i < manque || q.coupe ? 0 : vie ** 2.6 * (1.5 - q.v * 0.7)], i * 4);
      const l = 0.17 * (0.35 + 0.65 * vie) * Math.min(1, (MAIN - i) / 7 + 0.25);
      mainTab.set([Math.cos(1) * l, Math.sin(1) * l, 0, l], (MAIN + i) * 4);
    }
    mainTex.needsUpdate = true;
  }


  /* ---------- Une image ---------- */
  const tmp = V3();
  const appliquer = (g, p, vide) => { for (const n in NOMS) { const u = mTirage.uniforms[NOMS[n]], v = g[n]; if (typeof v === "number") u.value = vide ? v * p : u.value + v * p; else { if (vide) u.value.set(0, 0, 0, 0); ["x", "y", "z", "w"].forEach((a, i) => { if (i < v.length) u.value[a] += v[i] * p; }); } } };
  function choisir(fixe) {
    const vus = stations.map((s) => ({ s, ...place(s, etat.y) })).filter((v) => v.x > -1 && v.x < 2);
    if (fixe) { // sans mouvement : une seule image à la fois, sur une position stable
      const v = vus.filter((v) => v.x > -0.5 && v.x < 1.5).at(-1) ?? vus[0];
      if (!v) return [];
      v.k = v.x = v.s.plateau?.fixes?.(v.k) ?? borne(v.x);
      return [{ ...v, p: 1 }];
    }
    return vus.map((v) => ({ ...v, p: v.s.plateau?.poids?.(v.x) ?? doux(-0.75, -0.05, v.x) * (1 - doux(1, 1.75, v.x)) })).filter((v) => v.p > 0.004).sort((a, b) => b.p - a.p).slice(0, 2);
  }
  function dessiner(delta, fixe) {
    const e = etat;
    e.t += delta;
    communs.uTemps.value = e.t;
    const avant = e.y;
    e.y += (e.but - e.y) * (fixe ? 1 : 1 - Math.exp(-delta * 9));
    e.vitesse += ((delta ? (e.y - avant) / delta / innerHeight : 0) - e.vitesse) * 0.2;
    e.intro = fixe ? 1 : Math.min(1, e.intro + delta / 3.4);
    e.son = spectre();
    e.graves += ((e.son?.graves ?? 0) - e.graves) * 0.25;
    e.cx += ((fixe ? 0 : souris.x) - e.cx) * (1 - Math.exp(-delta * 2.4));
    e.cy += ((fixe ? 0 : souris.y) - e.cy) * (1 - Math.exp(-delta * 2.4));
    souris.actif *= Math.exp(-delta * 0.9);

    for (const s of stations) if (!s.attente && e.y > s.haut - innerHeight * 1.8 && e.y < s.haut + s.taille + innerHeight * 0.8) preparer(s);
    const vus = choisir(fixe).filter((v) => v.s.plateau), total = vus.reduce((n, v) => n + v.p, 0) || 1;
    if (vus[0] && vus[0].s.plateau !== vedette) { vedette = vus[0].s.plateau; souris.points.length = 0; souris.dernier = null; }
    if (vedette) souris.monde.copy(versMonde(souris.x, souris.y, (vedette.main?.() ?? 8) + 0.6));
    e.brulure = 0; // seul le dernier chapitre l'allume : en le quittant d'un coup, l'encre redevient claire
    vus.forEach((v, i) => {
      const plateau = v.s.plateau, g = plateau.dessiner({ x: v.x, k: v.k, delta, fixe, vitesse: e.vitesse, y: e.y, brut: e.but, haut: v.s.haut });
      appliquer(g, v.p / total, !i);
      if (!i) {
        const u = mTirage.uniforms, c = plateau.camera;
        u.uCam.value.copy(c.position); c.matrixWorld.extractBasis(u.uDroite.value, u.uHaut.value, tmp);
        u.uAvant.value.copy(tmp).negate(); u.uDemi.value.set(TAN * c.aspect, TAN);
      }
      rendu.setRenderTarget(i ? autre : image); rendu.clear(); rendu.render(plateau.scene, plateau.camera);
      if (!i && !fixe) { peindre(); if (main.visible) rendu.render(sMain, plateau.camera); }
    });
    if (!vus.length) { rendu.setRenderTarget(image); rendu.clear(); }
    else if (vus.length > 1 || vus[0].p < 0.995) { mMelange.uniforms.uPoids.value.set(vus[0].p, vus[1]?.p ?? 0); passe(mMelange, image); }
    mTirage.uniforms.uRideau.value = e.rideau;

    let source = image;
    for (const t of bas) { mReduire.uniforms.uSource.value = source.texture; texel(mReduire, source); passe(mReduire, t); source = t; }
    const d = bas.length - 1;
    for (let j = d - 1; j >= 3; j--) agrandir(j === d - 1 ? bas[d] : hauts[j + 1], bas[j], hauts[j], 0.55);
    agrandir(hauts[3], null, large, 0);
    agrandir(bas[2], bas[1], hauts[1], 0.55);
    agrandir(hauts[1], bas[0], hauts[0], 0.5);
    passe(mTirage, null);

    // Si l'appareil peine, on affine moins l'image plutôt que de perdre en fluidité.
    if (!fixe && delta) {
      e.lent = (e.lent ?? 0) * 0.97 + (delta > 0.0225 ? 1 : 0) * 0.03;
      if (e.lent > 0.72 && ratio > 0.8 && e.t - (e.baisse ?? 1.5) > 2.5) { e.baisse = e.t; e.lent = 0; ratio *= 0.82; regler(); }
    }
  }

  redimensionner();
  addEventListener("resize", redimensionner);
  // Tout est construit, envoyé à la carte graphique, puis dessiné une fois à chaque endroit de la page.
  const pas = stations.map(() => etape(1)), passages = stations.map(() => etape(0.4));
  for (const [i, s] of stations.entries()) {
    const p = await patienter(preparer(s), pas[i], 600);
    if (p) amorcer(rendu, p.scene, p.camera, image);
    else if (!i) throw new Error("Le premier plateau manque."); // jamais d'accueil noir : les images fixes prennent la place
    await souffler();
  }
  for (const [i, s] of stations.entries()) {
    for (const part of [-0.4, 0.25, 0.75]) { etat.y = etat.but = Math.max(0, part < 0 ? s.haut + part * innerHeight : s.haut + part * s.taille); dessiner(0, immobile); }
    finirDessin(rendu); passages[i](1);
    await souffler();
  }
  etat.vitesse = 0;
  return {
    dessiner, toucher, etat, mesurer, redimensionner,
    aller: (y, net) => { etat.but = y; if (net) { etat.y = y; etat.vitesse = 0; } },
    // Tout ce qu'il faut pour afficher l'endroit y, prêt avant d'y sauter.
    attendre: (y) => Promise.all(stations.filter((s) => { const { x } = place(s, y); return x > -0.7 && x < 1.7; }).map(preparer)),
  };
}

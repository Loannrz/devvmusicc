// La promenade filmée : une seule caméra traverse huit lieux, de l'aube à la nuit.
// Chaque lieu est décrit dans lieux/. Ici : l'image, la caméra, le vent, la préparation de tous les lieux avant l'ouverture.
// Écorce : bark_willow_02 de Poly Haven (CC0), reprise du projet ez-tree de Dan Greenheck (licence MIT).
import * as THREE from "three";
import { boucle, finesse, petitEcran, mouvementReduit, spectre } from "../src/commun.js";
import { amorcer, etape, finirDessin, souffler as laisserPeindre } from "../src/attente.js";
import { lumiere } from "./heures.js";
import * as G from "./shaders.js";
import { creerAtelier } from "./atelier.js";
import ouverture from "./lieux/ouverture.js";
import annees from "./lieux/annees.js";
import clubs from "./lieux/clubs.js";
import artistes from "./lieux/artistes.js";
import dates from "./lieux/dates.js";
import sons from "./lieux/sons.js";
import equipe from "./lieux/equipe.js";
import booking from "./lieux/booking.js";

const LIEUX = [ouverture, annees, clubs, artistes, dates, sons, equipe, booking];
const lerp = THREE.MathUtils.lerp, borne = THREE.MathUtils.clamp, doux = THREE.MathUtils.smoothstep;
const petit = petitEcran.matches;

/* ---------- Trajet : une courbe sans à-coup qui passe par toutes les vues ---------- */
function courbe(cles) {
  const n = cles.length, k = cles[0].v.length, pentes = cles.map(() => new Float64Array(k)), sortie = new Float64Array(k);
  for (let c = 0; c < k; c++) for (let i = 1; i < n - 1; i++) {
    const h0 = cles[i].u - cles[i - 1].u, h1 = cles[i + 1].u - cles[i].u, a = (cles[i].v[c] - cles[i - 1].v[c]) / h0, b = (cles[i + 1].v[c] - cles[i].v[c]) / h1; if (a * b > 0) pentes[i][c] = (3 * (h0 + h1)) / ((2 * h1 + h0) / a + (h1 + 2 * h0) / b);
  }
  return (u) => {
    u = borne(u, cles[0].u, cles[n - 1].u); let i = 0; while (i < n - 2 && u > cles[i + 1].u) i++;
    const A = cles[i], B = cles[i + 1], h = B.u - A.u, t = (u - A.u) / h, t2 = t * t, t3 = t2 * t;
    for (let c = 0; c < k; c++) sortie[c] = (2 * t3 - 3 * t2 + 1) * A.v[c] + (t3 - 2 * t2 + t) * h * pentes[i][c] + (3 * t2 - 2 * t3) * B.v[c] + (t3 - t2) * h * pentes[i + 1][c];
    return sortie;
  };
}

// vues : la liste des écrans de la page, dans l'ordre ("annees-0", "annees-1"...). infos : ce que les lieux doivent montrer.
export async function creerScene(canvas, { vues, infos } = {}) {
  const rendu = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance", alpha: false });
  rendu.outputColorSpace = THREE.LinearSRGBColorSpace; rendu.toneMapping = THREE.NoToneMapping; rendu.autoClear = false; rendu.info.autoReset = false;

  /* Réglages partagés par tous les matériaux */
  const U = Object.fromEntries(["uZenith", "uMilieu", "uBrume", "uHalo", "uSoleil", "uOmbre", "uFleur", "uPoids", "uSoleilDir", "uVue"].map((k) => [k, { value: new THREE.Vector3() }]));
  Object.assign(U, { uDens: { value: 0 }, uHaut: { value: 3 }, uTemps: { value: 0 }, uVent: { value: 0 }, uMiroir: { value: 1 }, uPlan: { value: 0 }, uCalme: { value: 1 }, uMur: { value: new THREE.Vector2(60, 90) }, uNuage: { value: new THREE.Vector4() }, uAllege: { value: petit ? 0.42 : 0.55 }, uLampes: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 0)) }, uLumChaude: { value: new THREE.Vector3(1.0, 0.50, 0.19) }, uOmbreMat: { value: new THREE.Matrix4() }, uOmbres: { value: null }, uOmbreForce: { value: 0 }, uReflet: { value: null }, uRefletMat: { value: new THREE.Matrix4() } });
  const TO = petit ? 1024 : 1536, cOmbre = new THREE.WebGLRenderTarget(TO, TO, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  cOmbre.depthTexture = new THREE.DepthTexture(TO, TO, THREE.UnsignedIntType); Object.assign(cOmbre.depthTexture, { compareFunction: THREE.LessEqualCompare, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }); U.uOmbres.value = cOmbre.depthTexture;
  rendu.setRenderTarget(cOmbre); rendu.clear(); rendu.setRenderTarget(null); // sinon la carte d'ombre n'existe pas encore à la première image
  const A = await creerAtelier(rendu, U, petit);

  /* Ce qui suit la caméra partout : le ciel, l'eau, les pétales au vent */
  const scene = new THREE.Scene(), avant = new THREE.Scene(), sOmbre = new THREE.Scene(); for (const s of [scene, avant, sOmbre]) s.matrixWorldAutoUpdate = false;
  const poser = (m, ordre, s = scene) => { m.frustumCulled = false; m.renderOrder = ordre; s.add(m); return m; };
  poser(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), A.mat(G.CIEL_V, G.CIEL_F, {}, { side: THREE.DoubleSide, depthWrite: false, depthTest: false })), -1);
  const eau = poser(new THREE.Mesh(new THREE.PlaneGeometry(260, 130).rotateX(-Math.PI / 2), A.mat(G.EAU_V, G.EAU_F)), 5);
  const gPet = new THREE.PlaneGeometry(1, 1, 6, 6); { const p = gPet.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) * 2, y = p.getY(i) + 0.5, l = Math.sin(Math.PI * Math.min(0.985, y * 0.95 + 0.03) ** 1.25) ** 0.6 * 0.42, e = y > 0.99 ? 0.13 * (1 - Math.abs(x)) : 0; p.setXYZ(i, x * l, y - 0.5 - e, 0.55 * x * x * l * l + 0.22 * (y - 0.5) ** 2 + 0.05 * Math.sin(y * 7) * x); } gPet.computeVertexNormals(); }
  const voler = (n, boite, taille, s) => {
    const g = new THREE.InstancedBufferGeometry(); g.index = gPet.index; for (const k of ["position", "normal", "uv"]) g.setAttribute(k, gPet.attributes[k]);
    for (const k of ["iA", "iB"]) g.setAttribute(k, new THREE.InstancedBufferAttribute(Float32Array.from({ length: n * 4 }, Math.random), 4)); g.instanceCount = n;
    const u = { uBoite: { value: new THREE.Vector3(...boite) }, uCentre: { value: new THREE.Vector3() }, uTaillePetale: { value: taille }, uDerive: { value: 0 } };
    return { u, n, g, m: poser(new THREE.Mesh(g, A.mat(G.PETALE_V, G.PETALE_F, u, { side: THREE.DoubleSide })), 60, s) };
  };
  const vols = [voler(petit ? 700 : 2200, [13, 6.5, 13], 0.024, scene), voler(petit ? 130 : 320, [4.6, 3.0, 3.4], 0.021, scene), voler(petit ? 18 : 36, [2.6, 2.4, 1.5], 0.019, avant)];

  /* ---------- Les lieux, posés bout à bout ---------- */
  let z = 0;
  const lieux = LIEUX.map((plan, i) => {
    const l = { plan, i, z0: z, n: vues.filter((v) => v.split("-")[0] === plan.id).length, base: vues.findIndex((v) => v.split("-")[0] === plan.id), g: new THREE.Group(), avant: new THREE.Group(), ombre: new THREE.Group(), touffes: [], tranches: [], troncs: [], contacts: [], lampes: [], compte: 0, pret: false };
    l.long = plan.longueur(infos); z -= l.long; for (const [g, s] of [[l.g, scene], [l.avant, avant], [l.ombre, sOmbre]]) { g.visible = false; s.add(g); } return l;
  });
  const lieuDe = (u) => { let i = 0; for (const l of lieux) if (u >= l.base - 0.5) i = l.i; return lieux[i]; };
  const construire = async (l) => {
    if (l.pret || l.enCours) return l.enCours; l.enCours = (async () => {
      await l.plan.construire(A, l, infos); for (const g of [l.g, l.avant, l.ombre]) g.updateMatrixWorld(true);
      await rendu.compileAsync(l.g, cam, scene).catch(() => {}); l.cadre = A.cadre; l.pret = true; cadrer(); amorcer(rendu, l.g, cam, C.scene); return l;
    })(); return l.enCours;
  };

  /* ---------- Caméra et cadrage ---------- */
  const cam = new THREE.PerspectiveCamera(36, 1, 0.1, 400), miroir = new THREE.PerspectiveCamera(), S = new THREE.Matrix4(); miroir.matrixAutoUpdate = miroir.matrixWorldAutoUpdate = false; cam.rotation.order = "YXZ";
  const etat = { avance: 0, porte: 0, heure: 0, ton: 0, souris: new THREE.Vector2(), vue: new THREE.Vector2(), vent: 0, rafale: 0, derive: 0, fondu: 0, son: null, graves: 0, fond: 0, coup: 0, por: 1, delta: 0, temps: 0 };
  let trajet;
  const cadrer = () => {
    const a = canvas.clientWidth / canvas.clientHeight, por = doux(a, 0.8, 1.15), ml = (x, y) => lerp(x, y, por); etat.por = por; etat.format = cam.aspect = a; const cles = [];
    for (const l of lieux) for (const c of l.plan.chemin(ml, infos, a)) { const [vg = 0, vd = 0, vb = 0, vh = 0] = c.v ?? [], [m0, m1] = c.mur ?? l.plan.mur; cles.push({ u: c.u + l.base, v: [c.p[0], c.p[1], c.p[2] + l.z0, c.o[0], c.o[1], c.f, c.d?.[0] ?? 0, c.d?.[1] ?? 0, c.h, vg, vd, vb, vh, c.nuit ?? 0, m0, m1, c.pied ?? ml(0.58, 0.24), c.om ?? 0] }); }
    cles.sort((x, y) => x.u - y.u); trajet = courbe(cles); for (const l of lieux) l.plan.cadrer?.(l, ml, a);
  };

  /* ---------- Chaîne d'images ---------- */
  const HF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter }, toile = (o = {}) => new THREE.WebGLRenderTarget(4, 4, { ...HF, ...o });
  const C = { scene: toile({ depthBuffer: true, samples: petit ? 2 : 4 }), reflet: toile({ depthBuffer: true }), avant: toile({ depthBuffer: true, samples: 2 }), flou: toile(), rayons: toile(), bas: Array.from({ length: 5 }, () => toile()), haut: Array.from({ length: 4 }, () => toile()) };
  U.uReflet.value = C.reflet.texture;
  const plein = new THREE.Mesh(new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))), sPlein = new THREE.Scene().add(plein), cPlein = new THREE.Camera(); plein.frustumCulled = false;
  const passe = (f, u) => { const m = new THREE.ShaderMaterial({ vertexShader: G.PLEIN_V, fragmentShader: f, depthTest: false, depthWrite: false, uniforms: Object.fromEntries(Object.entries(u).map(([k, v]) => [k, { value: v }])) }); return (cible, val = {}) => { for (const k in val) m.uniforms[k].value = val[k]; plein.material = m; rendu.setRenderTarget(cible); rendu.render(sPlein, cPlein); }; };
  const V2 = () => new THREE.Vector2(), flou = passe(G.FLOU_F, { uTex: null, uPas: V2() }), baisse = passe(G.BAISSE_F, { uTex: null, uPas: V2(), uSeuil: 0 }), monte = passe(G.MONTE_F, { uTex: null, uBase: null, uPas: V2() }), rayons = passe(G.RAYONS_F, { uTex: null, uAstre: V2(), uVoir: 1 });
  const fin = passe(G.FINAL_F, { uScene: C.scene.texture, uAvant: C.flou.texture, uEclat: C.haut[0].texture, uRayons: C.rayons.texture, uBruit: U.uBruit.value, uExpo: 1, uGrain: 0, uFondu: 0, uTemps: 0, uVoiles: new THREE.Vector4(), uPied: 0.58, uOmbrage: 0, uTon: new THREE.Vector3(), uFonduTon: new THREE.Vector3() });
  let W = 0, H = 0, qualite = 1, tour = 0, calme = 0, attente = 4; const pas = V2();
  const taille = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const r = Math.min(finesse(), Math.sqrt((petit ? 1.1e6 : 2.1e6) / (w * h))) * qualite; rendu.setPixelRatio(r); rendu.setSize(w, h, false); W = Math.floor(w * r); H = Math.floor(h * r);
    C.scene.setSize(W, H); const d = (t, k) => t.setSize(Math.max(2, Math.round(W / k)), Math.max(2, Math.round(H / k)));
    d(C.reflet, petit ? 2.4 : 2); d(C.avant, 2.5); d(C.flou, 2.5); d(C.rayons, 4); C.bas.forEach((t, i) => d(t, 2 ** (i + 1))); C.haut.forEach((t, i) => d(t, 2 ** (i + 1))); cadrer();
  };

  /* ---------- Une image ---------- */
  const astre = new THREE.Vector3(), regard = new THREE.Vector3(), noir = new THREE.Color(0), oCam = new THREE.OrthographicCamera(-19, 19, 19, -19, 1, 150), BIAIS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1), voiles = new THREE.Vector4(), ton = new THREE.Vector3(), tonFondu = new THREE.Vector3();
  const CLAIR = [0.965, 0.935, 0.925], SOMBRE = [0.030, 0.040, 0.075], ombres = { x: 1e9, z: 0, h: -1, age: 99 };
  const cartes = [["uZenith", "zenith"], ["uMilieu", "milieu"], ["uBrume", "brume"], ["uHalo", "halo"], ["uSoleil", "soleil"], ["uOmbre", "ombre"], ["uFleur", "fleur"], ["uPoids", "poids"]];
  function image(temps, delta) {
    /* Où en est-on sur le chemin ? Un grand saut passe derrière un rideau de brume. */
    const ecart = Math.abs(etat.avance - etat.porte), cibleLieu = lieuDe(etat.avance), saut = ecart > 1.6 || !lieuDe(etat.porte).pret; if (saut) etat.rideau = true;
    if (etat.rideau) { etat.fondu = Math.min(1, etat.fondu + delta / 0.3); if ((etat.fondu >= 1 || delta === 0 || !etat.vu) && cibleLieu.pret) { etat.porte = etat.avance; etat.rideau = false; ombres.age = 99; } } else { etat.fondu = Math.max(0, etat.fondu - delta / 0.7); etat.porte += (etat.avance - etat.porte) * Math.min(1, delta * 5); }
    // Image fixe : on y est tout de suite, ou dans la brume si le lieu n'est pas encore construit.
    if (delta === 0) { if (cibleLieu.pret) { etat.porte = etat.avance; etat.rideau = false; ombres.age = 99; } else etat.rideau = true; etat.fondu = etat.rideau ? 1 : 0; }  etat.temps = temps; etat.delta = delta;
    // L'ombre posée sous un texte reste entière tant qu'on le lit, et change en même temps que lui, à mi-chemin.
    const rang = Math.floor(etat.porte), V = trajet(rang + doux(etat.porte - rang, 0.42, 0.58)).slice(9, 18), k = trajet(etat.porte), ici = lieuDe(etat.porte);

    // Le vent : défilement, souris et graves du son, puis il retombe.
    const s = etat.son = spectre(); etat.graves += ((s ? borne((s.graves - 0.35) * 1.7, 0, 1) : 0) - etat.graves) * Math.min(1, delta * (s ? 16 : 3)); etat.rafale *= Math.exp(-delta * 1.1);
    // Un coup de grave, c'est ce qui dépasse le niveau moyen du morceau : on le voit même quand la basse est continue.
    etat.fond += (etat.graves - etat.fond) * Math.min(1, delta * 1.6); etat.coup = Math.max(etat.coup * Math.exp(-delta * 5), s ? borne((etat.graves - etat.fond) * 5, 0, 1) : 0); const vise = Math.min(1, etat.rafale + (s ? 0.25 + 0.75 * etat.coup : 0)); etat.vent += (vise - etat.vent) * Math.min(1, delta * 2.2); etat.derive += (0.12 + etat.vent * 2.6 + etat.coup * 2.4) * delta;
    etat.vue.lerp(etat.souris, Math.min(1, delta * 1.8));

    const L = lumiere((etat.heure = k[8])); for (const [u, c] of cartes) U[u].value.fromArray(L[c]);
    U.uSoleilDir.value.fromArray(L.dir).normalize(); U.uDens.value = L.dens * (ici.plan.brume ?? 1); U.uHaut.value = L.haut; U.uNuage.value.set(L.nuage[0], L.nuage[1], L.nuage[2], 0.12); U.uTemps.value = temps; U.uVent.value = etat.vent; U.uMur.value.set(k[14], k[15]);

    /* Caméra : au pas, avec un léger souffle de main et la souris */
    const main = mouvementReduit.matches ? 0 : 1; cam.position.set(k[0] + etat.vue.x * 0.10 + main * Math.sin(temps * 0.31) * 0.012, k[1] - etat.vue.y * 0.05 + main * Math.sin(temps * 0.35) * 0.010, k[2]);
    cam.rotation.set(THREE.MathUtils.degToRad(k[4] - etat.vue.y * 0.5 + main * Math.sin(temps * 0.27) * 0.05), THREE.MathUtils.degToRad(-k[3] - etat.vue.x * 1.1 + main * Math.sin(temps * 0.23) * 0.07), 0); cam.fov = k[5]; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    cam.projectionMatrix.elements[8] -= 2 * k[6]; cam.projectionMatrix.elements[9] -= 2 * k[7]; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); // décalage d'objectif : le sujet laisse la place au texte
    U.uVue.value.copy(cam.position); cam.getWorldDirection(regard);
    const [loin, moyen, pres] = vols; loin.u.uCentre.value.copy(cam.position).addScaledVector(regard, 8.2).setY(Math.max(U.uPlan.value + 2.9, cam.position.y + regard.y * 6)); moyen.u.uCentre.value.copy(cam.position).addScaledVector(regard, 3.6); pres.u.uCentre.value.copy(cam.position).addScaledVector(regard, 1.35);
    const envol = ici.plan.petales ? ici.plan.petales(etat, etat.porte - ici.base) : 0.3; for (const v of vols) { v.u.uDerive.value = etat.derive; v.g.instanceCount = Math.max(1, Math.round(v.n * borne(envol / 2.4, 0, 1))); v.m.visible = envol > 0.01; }

    /* Quels lieux voit-on, et quelles tranches sont devant la caméra ? */
    let avecEau = false; const cz = (etat.z = cam.position.z); etat.fixe = mouvementReduit.matches;
    for (const l of lieux) {
      const vu = l.pret && cz > l.z0 - l.long - (l.plan.apres ?? 2) && l.z0 - (l.plan.avant ?? -4) > cz - k[15]; l.g.visible = l.avant.visible = l.ombre.visible = vu; if (!vu) continue; avecEau ||= l.plan.eau;
      for (const t of l.tranches) t.m.visible = t.z > cz - k[15] - 2 && t.z - 6 < cz; l.plan.animer?.(l, etat, etat.porte - l.base, infos);
    }
    eau.visible = avecEau; eau.position.set(cam.position.x, 0, cz - 62);

    /* Les huit lampes les plus proches éclairent vraiment ce qui les entoure */
    const liste = []; for (const l of lieux) if (l.g.visible) for (const a of l.lampes) if (a.vie > 0.003) { const d = Math.hypot(a.x - cam.position.x - regard.x * 5, a.z - cz - regard.z * 5); if (d < 20) liste.push([d, a]); }
    liste.sort((a, b) => a[0] - b[0]); const bord = liste[8]?.[0] ?? 21; U.uLampes.value.forEach((v, i) => { const e = liste[i]; if (e) v.set(e[1].x, e[1].y, e[1].z, e[1].force * e[1].vie * (1 - doux(e[0], bord * 0.72, bord))); else v.set(0, -999, 0, 0); });

    rendu.info.reset(); scene.updateMatrixWorld();
    /* Ombres portées du soleil, refaites quand on a bougé */
    const force = L.portee * (ici.plan.ombres ?? 1); U.uOmbreForce.value = force;
    if (force > 0.02 && (++ombres.age > 5 || Math.hypot(cam.position.x - ombres.x, cz - ombres.z) > 1.2)) {
      Object.assign(ombres, { x: cam.position.x, z: cz, age: 0 }); const d = U.uSoleilDir.value; oCam.position.set(cam.position.x + regard.x * 11, 1.5, cz + regard.z * 11).addScaledVector(d, 60); oCam.lookAt(oCam.position.x - d.x, oCam.position.y - d.y, oCam.position.z - d.z); oCam.updateMatrixWorld(); oCam.updateProjectionMatrix();
      U.uOmbreMat.value.multiplyMatrices(BIAIS, oCam.projectionMatrix).multiply(oCam.matrixWorldInverse); const m = U.uOmbres.value; U.uOmbres.value = null; rendu.setRenderTarget(cOmbre); rendu.clear(); rendu.render(sOmbre, oCam); U.uOmbres.value = m;
    }
    /* Reflet : la même scène vue depuis dessous, une image sur deux */
    const plan = typeof ici.plan.reflet === "function" ? ici.plan.reflet(etat.porte - ici.base) : ici.plan.reflet; U.uPlan.value = plan ?? -50; U.uCalme.value = ici.plan.calme ?? 1;
    if (plan !== undefined && cam.position.y > plan + 0.05 && (tour++ % 2 === 0 || delta === 0)) {
      S.makeScale(1, -1, 1); S.elements[13] = 2 * plan; miroir.projectionMatrix.copy(cam.projectionMatrix); miroir.projectionMatrixInverse.copy(cam.projectionMatrixInverse); miroir.matrixWorld.multiplyMatrices(S, cam.matrixWorld); miroir.matrixWorldInverse.copy(miroir.matrixWorld).invert(); U.uRefletMat.value.multiplyMatrices(cam.projectionMatrix, miroir.matrixWorldInverse);
      U.uMiroir.value = -1; U.uVue.value.y = 2 * plan - cam.position.y; const e = eau.visible; eau.visible = false; vols[0].m.visible = false; U.uReflet.value = null; rendu.setRenderTarget(C.reflet); rendu.setClearColor(noir, 1); rendu.clear(); rendu.render(scene, miroir);
      U.uReflet.value = C.reflet.texture; U.uMiroir.value = 1; U.uVue.value.y = cam.position.y; eau.visible = e; vols[0].m.visible = envol > 0.01;
    }
    rendu.setRenderTarget(C.scene); rendu.setClearColor(noir, 1); rendu.clear(); rendu.render(scene, cam);
    rendu.setRenderTarget(C.avant); rendu.setClearColor(noir, 0); rendu.clear(); rendu.render(avant, cam);
    flou(C.flou, { uTex: C.avant.texture, uPas: pas.set((0.0115 * H) / W, 0.0115) });
    // Éclat : l'image réduite cinq fois, puis remontée.
    let t = C.scene.texture; C.bas.forEach((b, i) => { baisse(b, { uTex: t, uPas: pas.set(1 / b.width, 1 / b.height), uSeuil: i ? 0 : 0.9 }); t = b.texture; });
    for (let i = 3; i >= 0; i--) { const h = C.haut[i]; monte(h, { uTex: t, uBase: C.bas[i].texture, uPas: pas.set(1 / h.width, 1 / h.height) }); t = h.texture; }
    astre.copy(U.uSoleilDir.value).multiplyScalar(100).add(cam.position).project(cam); const devant = U.uSoleilDir.value.dot(regard) > 0.2 ? 1 : 0;
    rayons(C.rayons, { uTex: C.bas[1].texture, uAstre: pas.set(borne(astre.x * 0.5 + 0.5, -1, 2), borne(astre.y * 0.5 + 0.5, -1, 2)), uVoir: devant * (ici.plan.rayons ?? 1) });
    etat.ton = k[13]; ton.set(...CLAIR.map((x, i) => lerp(x, SOMBRE[i], V[4]))); fin(null, { uExpo: L.expo * (ici.plan.expo ?? 1), uTemps: temps, uVoiles: voiles.set(V[0], V[1], V[2], V[3]), uPied: V[7], uOmbrage: V[8], uTon: ton, uFondu: doux(etat.fondu, 0, 1), uFonduTon: tonFondu.copy(ton).multiplyScalar(V[4] > 0.5 ? 1.6 : 0.93), uGrain: mouvementReduit.matches ? 0 : (temps * 24) % 1 }); etat.vu = true;
  }

  /* ---------- Mise en route ---------- */
  // Les lieux se construisent un par un, puis on passe une fois devant chaque vue sans la montrer :
  // au premier défilement, la carte graphique a déjà tout vu.
  const fixe = () => image(6, 0), batis = lieux.map((l) => etape(l.i ? 1.5 : 3)), arrets = Array.from({ length: vues.length * 2 - 1 }, (_, i) => i / 2), passage = arrets.map(() => etape(0.16));
  let batie = false;
  addEventListener("resize", () => { taille(); tour = 0; if (batie && mouvementReduit.matches) fixe(); });
  taille(); await laisserPeindre();
  for (const l of lieux) { await construire(l); batis[l.i](); await laisserPeindre(); }
  for (const [i, u] of arrets.entries()) { etat.avance = u; fixe(); finirDessin(rendu); passage[i](); await laisserPeindre(); }
  batie = true;
  let n = 0, cumul = 0;
  const dessiner = (temps, delta) => {
    image(temps + 6, delta);
    // Si la machine peine, on baisse la finesse plutôt que la fluidité, puis on la remonte prudemment.
    if (delta > 0 && temps > 2.5) { cumul += delta; if (++n === 50) { const m = cumul / n; if (m > 0.0215 && qualite > 0.6) { qualite = Math.max(0.6, qualite - 0.12); taille(); calme = 0; attente *= 2; } else if (m < 0.0175 && qualite < 1 && ++calme > attente) { qualite = Math.min(1, qualite + 0.12); taille(); calme = 0; } n = cumul = 0; } }
  };
  window.__japon = { get touffes() { return lieux.reduce((s, l) => s + (l.g.visible ? l.compte : 0), 0); }, C, fin, infos: rendu.info, qualite: () => qualite, etat, lieux, cam }; // pour les mesures
  return { etat, souffler: (f) => { etat.rafale = Math.min(1, etat.rafale + f); }, langue: () => { A.redessiner(); if (mouvementReduit.matches) fixe(); }, redessiner: () => { if (mouvementReduit.matches) fixe(); }, montrer: fixe, lancer: () => { if (!mouvementReduit.matches) boucle(canvas, dessiner); } };
}

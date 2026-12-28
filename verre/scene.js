// La sculpture : quatre blocs de verre, un studio, un sol, et ce qui passe derrière.
import * as THREE from "three";
import { finirDessin, limiter } from "../src/attente.js";
import { lettres, RAYON } from "./lettres.js";
import * as nuances from "./nuances.js";

const { MathUtils, Matrix4, Vector2, Vector3, Vector4 } = THREE;
const VIDE = new THREE.DataTexture(new Uint8Array(4), 1, 1);
VIDE.needsUpdate = true;

// En rangée sur grand écran. En deux étages sur téléphone : D E, puis V V.
export const RANGS = (leger) => (leger ? [[-0.66, 1.52], [0.73, 1.52], [-0.665, 0.5], [0.655, 0.5]] : lettres.map((l, i) => [l.x + (i - 1.5) * 0.014, 0.5]));
// Les plaques de l'équipe : demi-largeur, demi-hauteur.
export const PLAQUE = (leger) => (leger ? [0.4, 0.33] : [0.4, 0.36]);

export function creerScene(toile, leger) {
  const rendu = new THREE.WebGLRenderer({ canvas: toile, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: "high-performance" });
  rendu.setPixelRatio(1);
  rendu.autoClear = false;
  rendu.outputColorSpace = THREE.LinearSRGBColorSpace; // la conversion est faite dans le tirage

  // Réglages animés au défilement.
  const etat = {
    cam: { x: -1.5, y: 0.62, z: 6.25 }, vise: { x: 0.06, y: 1.06, z: 0 }, champ: 31, decalX: 0, decalY: 0,
    lacet: 0.42, tangage: 0, ecart: 0, epaisseur: 0.33, pivot: 0,
    l: RANGS(leger).map(([x, y]) => ({ x, y, z: 0, r: 0, t: 0, e: 1 })), // un bloc loin (x > 7) n'est plus calculé
    portrait: { x: 0.42, y: 1.3, h: 3, z: -1.75, a: 1 },
    photo: { x: 0, y: 1.4, h: 3, z: -2.6, a: 0 },
    video: { x: 0, y: 1.2, h: 3.4, z: -2.4, a: 0 },
    mots: { x: 0, y: 0.52, h: 1.35, z: -2.7, a: 1 },
    nuit: 0, dense: 1.2, aretes: 1, papier: 0, sol: 0, cache: 0, dedans: 0, plaques: 0, main: 1,
  };
  const main_ = { lacet: 0, tangage: 0 }; // ajouté par la souris ou le doigt

  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  const page = new THREE.Scene().add(quad);
  const oeil = new THREE.Camera();
  const passe = (fragmentShader, uniforms, plus = {}) =>
    new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: `precision highp float; in vec3 position; in vec2 uv;${nuances.plein}`, fragmentShader, uniforms, depthTest: false, depthWrite: false, ...plus });
  const peindre = (matiere, cible) => { quad.material = matiere; rendu.setRenderTarget(cible); rendu.render(page, oeil); };
  const tampon = (l, h, plus = {}) => new THREE.WebGLRenderTarget(l, h, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, ...plus });

  /* ---------- Les formes, calculées une seule fois ---------- */
  const [tl, th] = leger ? [512, 320] : [1024, 640];
  const dessinerFormes = (liste) => {
    const formes = tampon(tl * 2, th * 2);
    const u = { uSeg: { value: null }, uN: { value: 0 }, uRayon: { value: RAYON } };
    const m = passe(nuances.formes, u);
    liste.forEach((segments, i) => {
      const t = new THREE.DataTexture(new Float32Array(segments.flat()), segments.length, 1, THREE.RGBAFormat, THREE.FloatType);
      t.needsUpdate = true;
      u.uSeg.value = t;
      u.uN.value = segments.length;
      formes.viewport.set((i & 1) * tl, (i >> 1) * th, tl, th);
      peindre(m, formes);
      t.dispose();
    });
    m.dispose();
    return formes.texture;
  };
  const formes = dessinerFormes(lettres.map((l) => l.segments));
  const [pa, pb] = PLAQUE(leger);
  const plaques = dessinerFormes(lettres.map(() => [[-pa, -pb, pa, -pb], [pa, -pb, pa, pb], [pa, pb, -pa, pb], [-pa, pb, -pa, -pb]]));

  /* ---------- Le studio ---------- */
  const cube = new THREE.WebGLCubeRenderTarget(leger ? 256 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const boites = [], plateau = new THREE.Scene(), oeilCube = new THREE.CubeCamera(0.1, 50, cube);
  {
    const geo = new THREE.PlaneGeometry(1, 1);
    const pose = (x, y, z, l, h, couleur, force, creux = 0) => {
      const m = new THREE.RawShaderMaterial({
        glslVersion: THREE.GLSL3, side: THREE.DoubleSide, transparent: true, premultipliedAlpha: true,
        vertexShader: `precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix;${nuances.boite.sommets}`, fragmentShader: nuances.boite.pixels,
        uniforms: { uCouleur: { value: new THREE.Color(couleur).multiplyScalar(force) }, uCreux: { value: creux }, uForce: { value: 1 } },
      });
      const p = new THREE.Mesh(geo, m);
      p.position.set(x, y, z); p.scale.set(l, h, 1); p.lookAt(0, 0, 0);
      plateau.add(p);
      if (creux) boites.push(m.uniforms.uForce);
    };
    const noir = "#0a121c";
    // Panneaux noirs : ce sont eux qui dessinent les bords du verre sur fond clair.
    pose(-5, 1, -1.6, 1.5, 7, noir, 1); pose(5, 1, -1.9, 1.3, 7, noir, 1);
    pose(-4.4, 0.6, 3.4, 1.3, 6, noir, 1); pose(2.4, 0.2, 5, 1, 6, noir, 1);
    pose(0, 5, -3.4, 9, 1.1, noir, 1);
    // Boîtes de lumière : de grandes bandes que l'on voit glisser sur les faces quand le verre tourne.
    pose(-5, 1.6, 1.2, 1.7, 6.5, "#f2f8ff", 7, 0.8);
    pose(5, 2, 0.4, 2, 5, "#eaf3ff", 11, 0.8);
    pose(0.6, 5.2, 0.6, 6.5, 2.4, "#ffffff", 11, 0.7);
    pose(3.9, 2.1, 3.3, 1.7, 3.6, "#ffffff", 20, 0.9);
    pose(-0.4, 2.3, 5.4, 1.1, 3.2, "#ffffff", 18, 0.8);
    pose(-2.4, 1.8, 4.8, 0.35, 4.4, "#ffffff", 14, 0.4);
    pose(3.6, 1.1, -4.2, 0.35, 5, "#ffffff", 12, 0.3);
    pose(-3.4, 1.1, -4.4, 0.25, 5, "#ffffff", 12, 0.3);
    // Écran étroit : trois fils de lumière de plus, allumés seulement quand le studio est éteint.
    if (leger) { pose(4.4, 0.6, 2.2, 0.7, 6, "#e6f1ff", 48, 0.2); pose(0, 4.6, 2, 10, 0.8, "#ffffff", 48, 0.2); pose(-4.9, 0.8, 1.4, 0.4, 5, "#dcecff", 24, 0.3); }
  }
  // Les boîtes s'éteignent une par une, les bandes fines en dernier : elles tiennent les arêtes. Puis la lumière bleue monte.
  const doux = MathUtils.smoothstep, fin = [0.3, 0.2, 0.08, 0.42, 0.54];
  let eclaire = "";
  function eclairer() {
    const n = etat.nuit, seules = 1 + 3.5 * doux(n, 0.4, 0.58) * (1 - doux(n, 0.78, 0.92)), forces = boites.map((_, i) => (i < 5 ? Math.max(1 - doux(n, fin[i], fin[i] + 0.045) * 0.97, doux(n, 0.76 + i * 0.03, 0.84 + i * 0.03)) : etat.aretes * (i < 8 ? seules : seules - 1)));
    const cle = forces.map((f) => f.toFixed(2)).join();
    if (cle === eclaire) return;
    eclaire = cle;
    forces.forEach((f, i) => (boites[i].value = f));
    rendu.setClearColor(0x000000, 0);
    rendu.autoClear = true;
    oeilCube.update(rendu, plateau);
    rendu.autoClear = false;
    u.uPalier.value = 0.52 + 0.096 * forces.slice(0, 5).reduce((a, f) => a + f, 0);
  }

  /* ---------- Bulles et inclusions, posées à la main dans la matière ---------- */
  const bulles = [
    [-0.6, 0.31, 0.08, 0.014], [-0.5, -0.3, 0.02, 0.016], [0.58, 0.05, 0.1, 0.012], [0.1, 0.36, -0.04, 0.009], [-0.62, 0.02, -0.02, 0.008],
    [-0.42, 0.1, 0.09, 0.017], [-0.38, -0.31, -0.06, 0.011], [0.12, -0.36, 0.1, 0.02], [0.2, 0.37, -0.1, 0.01], [-0.46, 0.33, 0, 0.007],
    [-0.35, 0.3, 0.06, 0.016], [0.1, -0.34, -0.08, 0.02], [0.4, 0.26, 0.08, 0.011], [-0.02, -0.18, 0.1, 0.008], [0.22, -0.05, -0.04, 0.013],
    [-0.4, 0.28, -0.07, 0.013], [0, -0.3, 0.1, 0.018], [0.42, 0.33, 0.02, 0.012], [0.2, 0.02, 0.09, 0.009], [-0.12, -0.12, -0.08, 0.015],
  ].map((b) => new Vector4(...b));

  const verre = {
    uFormes: { value: formes }, uInv: { value: lettres.map(() => new Matrix4()) }, uMat: { value: lettres.map(() => new Matrix4()) },
    uDemi: { value: lettres.map((l) => new Vector3(l.demi, 0.5, 0.27)) }, uBulles: { value: bulles },
    uBombe: { value: 0.085 }, uBiseau: { value: 0.05 }, uTemps: { value: 0 }, uOnde: { value: 0 }, uIndice: { value: 1.5 },
    uVerre: { value: new Vector3(0.82, 0.44, 0.23) }, uSol: { value: new Vector4(0.6, 1.2, 4.6, 3.4) },
  };

  /* ---------- Caustiques ---------- */
  // Peu de rayons à chaque image, moyennés dans le temps : la lumière suit le verre avec un léger retard.
  const cote = leger ? 36 : 64, nPhotons = cote * cote * 4 * 2, taillePoint = leger ? 4 : 5;
  const caustique = tampon(leger ? 512 : 1024, leger ? 384 : 768);
  const soleil = new Vector3(-0.62, 0.86, -0.72).normalize();
  const px = ((2 * 4.6) / caustique.width) * ((2 * 3.4) / caustique.height);
  const grains = new THREE.Points(
    new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(new Uint8Array(nPhotons * 4), 4)),
    new THREE.RawShaderMaterial({
      glslVersion: THREE.GLSL3, vertexShader: `in vec4 position;${nuances.caustiqueSommets}`.replace(/^in vec4 position;\s*precision highp float;/, "precision highp float; in vec4 position;"), fragmentShader: nuances.caustiquePixels,
      uniforms: { ...verre, uSoleil: { value: soleil }, uCote: { value: cote }, uGraine: { value: 0 }, uTaillePoint: { value: taillePoint }, uPoids: { value: (2.1 * 1.7) / (cote * cote) / soleil.y / (px * 0.995 * (taillePoint / 2) ** 2) } },
      depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
    }),
  );
  grains.frustumCulled = false;
  const pluie = new THREE.Scene().add(grains);
  const poids = grains.material.uniforms.uPoids.value;
  const voile = passe(nuances.voile, { uPart: { value: 1 } }, { transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.OneMinusSrcAlphaFactor });

  /* ---------- L'image ---------- */
  const u = {
    ...verre, uStudio: { value: cube.texture }, uCaustique: { value: caustique.texture },
    uPortrait: { value: VIDE }, uPhoto: { value: VIDE }, uVideo: { value: VIDE }, uMots: { value: VIDE },
    uRPortrait: { value: new Vector4() }, uRPhoto: { value: new Vector4() }, uRVideo: { value: new Vector4() }, uRMots: { value: new Vector4() },
    uZPortrait: { value: 0 }, uZPhoto: { value: 0 }, uZVideo: { value: 0 }, uZMots: { value: 0 },
    uAPortrait: { value: 0 }, uAPhoto: { value: 0 }, uAVideo: { value: 0 }, uAMots: { value: 0 },
    uTaille: { value: new Vector2(1, 1) }, uJit: { value: new Vector2() }, uDecal: { value: new Vector2() },
    uCam: { value: new Vector3() }, uVue: { value: new THREE.Matrix3() }, uFocale: { value: 1 }, uNuit: { value: 0 }, uDense: { value: 1 }, uPalier: { value: 1 }, uPapier: { value: 0 }, uMotsAuSol: { value: 0 }, uCache: { value: 0 }, uDedans: { value: 0 }, uSoleil: { value: soleil },
    uEncre: { value: new THREE.Color("#0c1622") },
  };
  const matImage = passe(nuances.image, u, { defines: leger ? { PAS_DEHORS: 26, PAS_DEDANS: 16, REBONDS: 3, TRAVERSEES: 1 } : { PAS_DEHORS: 34, PAS_DEDANS: 22, REBONDS: 5, TRAVERSEES: 3, DISPERSION: 1 } });
  const uL = { uNeuf: { value: null }, uAvant: { value: null }, uPart: { value: 1 } };
  const matLisse = passe(nuances.lissage, uL);
  const uT = { uImage: { value: null }, uGrain: { value: 0 } };
  const matTirage = passe(nuances.tirage, uT);
  let neuf, a, b, frais = 2, n = 0;

  function taille(l, h) {
    if (neuf && neuf.width === l && neuf.height === h) return;
    [neuf, a, b].forEach((t) => t?.dispose());
    neuf = tampon(l, h); a = tampon(l, h); b = tampon(l, h);
    rendu.setSize(l, h, false);
    u.uTaille.value.set(l, h);
    frais = 2;
  }

  /* ---------- Placement ---------- */
  const groupe = new Matrix4(), bloc = new Matrix4(), rot = new THREE.Euler(), quat = new THREE.Quaternion(), un = new Vector3(1, 1, 1);
  const avant = new Vector3(), droite = new Vector3(), haut = new Vector3();
  // Écartement : chaque bloc part à sa façon.
  const depart = [[-0.9, 0.5, 0.5], [-0.25, -0.2, -0.35], [0.35, 0.3, 0.3], [1, -0.4, -0.5]];

  function placer() {
    const lacet = etat.lacet + main_.lacet * etat.main, tangage = etat.tangage + main_.tangage * etat.main;
    rot.set(tangage, lacet, 0);
    groupe.compose(new Vector3(etat.pivot, Math.abs(Math.sin(tangage)) * etat.epaisseur, 0), quat.setFromEuler(rot), un).multiply(bloc.makeTranslation(-etat.pivot, 0, 0));
    verre.uFormes.value = etat.plaques ? plaques : formes;
    etat.l.forEach((l, i) => {
      const e = etat.ecart, d = depart[i];
      bloc.compose(new Vector3(l.x + d[0] * e, l.y, l.z + d[2] * e), quat.setFromEuler(rot.set(l.t, l.r + d[1] * e, 0)), un);
      verre.uMat.value[i].multiplyMatrices(groupe, bloc);
      verre.uInv.value[i].copy(verre.uMat.value[i]).invert();
      verre.uDemi.value[i].set(etat.plaques ? pa + 0.03 : lettres[i].demi, etat.plaques ? pb + 0.03 : 0.5, Math.abs(l.x) > 7 ? 0 : etat.epaisseur * l.e);
    });
    const c = etat.cam, v = etat.vise;
    u.uCam.value.set(c.x, c.y, c.z);
    avant.set(c.x - v.x, c.y - v.y, c.z - v.z).normalize();
    droite.set(0, 1, 0).cross(avant).normalize();
    haut.copy(avant).cross(droite);
    u.uVue.value.set(droite.x, haut.x, avant.x, droite.y, haut.y, avant.y, droite.z, haut.z, avant.z);
    // Fenêtre plus étroite que prévu : on élargit le champ, la sculpture reste entière.
    const largeur = u.uTaille.value.x / u.uTaille.value.y / (leger ? 0.455 : 1.68);
    u.uFocale.value = Math.min(largeur, 1) / Math.tan(MathUtils.degToRad(etat.champ) / 2);
    u.uDecal.value.set(etat.decalX, etat.decalY);
    for (const nom of ["Portrait", "Photo", "Video", "Mots"]) {
      const r = etat[nom.toLowerCase()], t = u[`u${nom}`].value, ratio = t.userData.ratio ?? 1;
      u[`uR${nom}`].value.set(r.x, r.y, (r.h * ratio) / 2, r.h / 2);
      u[`uZ${nom}`].value = r.z;
      u[`uA${nom}`].value = t === VIDE ? 0 : r.a * (t.userData.la ?? 1);
    }
    u.uNuit.value = etat.nuit;
    u.uDense.value = etat.dense;
    u.uPapier.value = etat.papier; u.uMotsAuSol.value = etat.sol; u.uCache.value = etat.cache;
    u.uDedans.value = etat.dedans;
  }

  const halton = (i, base) => { let f = 1, r = 0; for (; i > 0; i = Math.floor(i / base)) { f /= base; r += f * (i % base); } return r; };

  // calme : 0 = tout bouge, 1 = presque immobile, l'image s'affine alors davantage.
  function dessiner(temps, calme = 0) {
    verre.uTemps.value = temps;
    placer();
    eclairer();
    n++;
    const part = Math.max(1 / Math.min(n, 60), calme > 0.5 ? 0.03 : 0.09);
    voile.uniforms.uPart.value = part;
    grains.material.uniforms.uPoids.value = poids * part;
    grains.material.uniforms.uGraine.value = n % 997;
    peindre(voile, caustique);
    rendu.render(pluie, oeil);
    u.uJit.value.set(halton((n % 16) + 1, 2) - 0.5, halton((n % 16) + 1, 3) - 0.5);
    peindre(matImage, neuf);
    uL.uNeuf.value = neuf.texture; uL.uAvant.value = a.texture;
    uL.uPart.value = frais ? 1 : MathUtils.lerp(0.32, 0.09, calme);
    peindre(matLisse, b);
    [a, b] = [b, a];
    uT.uImage.value = a.texture; uT.uGrain.value = n % 64;
    peindre(matTirage, null);
    if (frais) frais--;
  }

  // Les programmes de la carte graphique, préparés à côté : la page reste vivante pendant ce temps.
  const compiler = async () => {
    const tous = [rendu.compileAsync(pluie, oeil)];
    for (const m of [matImage, matLisse, matTirage, voile]) { quad.material = m; tous.push(rendu.compileAsync(page, oeil)); }
    await Promise.all(tous);
  };
  const poser = (nom, texture) => (u[`u${nom}`].value = texture ?? VIDE);
  const couper = () => (frais = 2); // après un saut, on oublie l'image précédente
  const pret = (t) => {
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.userData.ratio = t.image.width / t.image.height;
    rendu.initTexture(t);
    return t;
  };
  const image = async (adresse, detoure) => {
    const t = await limiter(new THREE.TextureLoader().loadAsync(adresse));
    t.colorSpace = detoure ? THREE.NoColorSpace : THREE.SRGBColorSpace;
    t.premultiplyAlpha = true;
    return pret(t);
  };

  return { etat, main: main_, verre, u, rendu, taille, dessiner, image, poser, pret, couper, fini: () => finirDessin(rendu), compiler };
}

// La maquette à l'écran : matières, caméra, mise au point, lampes.
import {
  BufferAttribute, BufferGeometry, Color, ClampToEdgeWrapping, DataTexture, DepthTexture, GLSL3, HalfFloatType, ImageBitmapLoader, LinearFilter, LinearMipmapLinearFilter,
  Mesh, NoBlending, NoColorSpace, OrthographicCamera, PerspectiveCamera, PlaneGeometry, RawShaderMaterial, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, Texture,
  UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget, CustomBlending, OneFactor, OneMinusSrcAlphaFactor,
} from "three";
import { limiter } from "../src/attente.js";
import { hasard, teinte } from "./trousse.js";
import { FINIR_F, FLOUTER_F, MAQUETTE_F, MAQUETTE_V, PLEIN_V, PLEXI_F, PREPARER_F } from "./nuances.js";

const charger = async (url) => {
  const img = await limiter(new ImageBitmapLoader().setOptions({ imageOrientation: "none", premultiplyAlpha: "none", colorSpaceConversion: "none" }).loadAsync(url));
  const t = new Texture(img);
  t.colorSpace = NoColorSpace; t.flipY = false; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true;
  return t;
};

// Grain répété sans couture : r = fibres de papier, g = fil du bois, b = relief.
function grain(n = 512) {
  const r = hasard(7), d = new Uint8Array(n * n * 4);
  const bruit = (fx, fy) => {
    const g = Float32Array.from({ length: fx * fy }, () => r());
    return (x, y) => {
      const u = (x / n) * fx, v = (y / n) * fy, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b);
      const q = (p, o) => g[((o % fy) * fx) + (p % fx)];
      return (q(i, j) * (1 - s) + q(i + 1, j) * s) * (1 - t) + (q(i, j + 1) * (1 - s) + q(i + 1, j + 1) * s) * t;
    };
  };
  const p = [bruit(8, 8), bruit(32, 32), bruit(128, 128), bruit(256, 256)], fibre = [bruit(40, 200), bruit(200, 40)], fil = [bruit(4, 24), bruit(6, 90), bruit(16, 256)];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4;
    d[i] = 255 * (p[0](x, y) * 0.3 + p[1](x, y) * 0.25 + fibre[0](x, y) * 0.2 + fibre[1](x, y) * 0.15 + p[3](x, y) * 0.1);
    const onde = fil[0](x, y);
    d[i + 1] = 255 * Math.min(1, Math.max(0, onde * 0.35 + (0.5 + 0.5 * Math.sin(onde * 26 + fil[1](x, y) * 3)) * 0.3 + fil[1](x, y) * 0.2 + fil[2](x, y) * 0.25));
    d[i + 2] = 255 * (p[2](x, y) * 0.35 + p[3](x, y) * 0.4 + fibre[0](x, y) * 0.25);
    d[i + 3] = 255;
  }
  const t = new DataTexture(d, n, n, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}

export async function creerScene(toile, { petit, ratio, suivre }) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: false, powerPreference: "high-performance", stencil: false, depth: false });
  rendu.setPixelRatio(ratio);
  rendu.autoClear = false;

  const suite = petit ? "-petit" : "";
  const fabriquer = new Promise((ok, non) => { const w = new Worker(new URL("./atelier.js", import.meta.url), { type: "module" }); w.onmessage = (e) => { ok(e.data); w.terminate(); }; w.onerror = non; });
  const [m, studio, pieces, photos] = await Promise.all([fabriquer, ...[`lumiere-studio${suite}`, `lumiere-pieces${suite}`, "planche"].map((n) => charger(`/immeuble/${n}.webp`))].map((q, i) => suivre(q, i ? 1 : 2)));
  photos.generateMipmaps = true; photos.minFilter = LinearMipmapLinearFilter; photos.anisotropy = 8;

  const forme = new BufferGeometry();
  for (const [nom, k, net] of [["position", 3], ["normal", 3, true], ["couleur", 3, true], ["info", 3], ["uv", 2], ["lum", 2]]) forme.setAttribute(nom, new BufferAttribute(m[nom], k, net));
  forme.setIndex(new BufferAttribute(m.index, 1));
  forme.addGroup(0, m.plein, 0); forme.addGroup(m.plein, m.clair, 1);

  const u = {
    uStudio: { value: studio }, uPieces: { value: pieces }, uPhotos: { value: photos }, uGrain: { value: grain() },
    uPuissance: { value: new Float32Array(16).fill(1) }, uJour: { value: new Vector3(1, 1, 1) }, uFond: { value: new Vector3(...teinte("#cdb8ae")) }, uFuite: { value: 1 }, uCabine: { value: 0 }, uEcart: { value: [new Vector4(), new Vector4()] }, uEnseigne: { value: 1 },
  };
  const matiere = (fragmentShader, o) => new ShaderMaterial({ glslVersion: GLSL3, uniforms: u, vertexShader: MAQUETTE_V, fragmentShader, ...o });
  const scene = new Scene();
  const maquette = new Mesh(forme, [
    matiere(MAQUETTE_F, { blending: NoBlending }),
    matiere(PLEXI_F, { transparent: true, depthWrite: false, side: 2, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }),
  ]);
  maquette.frustumCulled = false; maquette.matrixAutoUpdate = false;
  scene.add(maquette);

  /* ---------- Prise de vue ---------- */

  const camera = new PerspectiveCamera(20, 1, 8, 160);
  const image = new WebGLRenderTarget(4, 4, { type: HalfFloatType, samples: 4, depthBuffer: true, depthTexture: new DepthTexture(4, 4, UnsignedIntType) });
  const demi = () => new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false });
  const net = demi(), flou = new WebGLRenderTarget(4, 4, { type: HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
  const v = {
    uProf: { value: image.depthTexture }, uPlans: { value: new Vector2(8, 160) }, uNet: { value: new Vector4(50, 2, 0, petit ? 0 : 9) },
    uTemps: { value: 0 }, uExpo: { value: 1 }, uGrainF: { value: 0.016 }, uHalo: { value: 0.045 }, uAvecFlou: { value: petit ? 0 : 1 }, uTaille: { value: new Vector2() }, uTeinte: { value: new Vector3(1, 1, 1) },
  };
  const passe = (fragmentShader, uniforms) => new ShaderMaterial({ glslVersion: GLSL3, vertexShader: PLEIN_V, fragmentShader, uniforms: { ...v, ...uniforms }, depthTest: false, depthWrite: false, blending: NoBlending });
  const preparer = passe(PREPARER_F, { uImage: { value: image.texture } });
  const flouter = passe(FLOUTER_F, { uImage: { value: net.texture }, uPixel: { value: new Vector2() }, uMax: { value: petit ? 1.5 : 9 } });
  const finir = passe(FINIR_F, { uImage: { value: image.texture }, uFlou: { value: flou.texture } });
  const ecran = new Mesh(new PlaneGeometry(2, 2), finir), oeil = new OrthographicCamera(-1, 1, 1, -1, 0, 1), salleNoire = new Scene();
  ecran.frustumCulled = false; salleNoire.add(ecran);
  const tirer = (mat, vers) => { ecran.material = mat; rendu.setRenderTarget(vers); rendu.render(salleNoire, oeil); };

  let largeur = 1, hauteur = 1;
  function dimensionner(l, h) {
    largeur = l; hauteur = h;
    rendu.setSize(l, h, false);
    const [w, k] = [Math.round(l * ratio), Math.round(h * ratio)];
    image.setSize(w, k); net.setSize(w >> 1, k >> 1); flou.setSize(w >> 1, k >> 1);
    flouter.uniforms.uPixel.value.set(2 / w, 2 / k); v.uTaille.value.set(w, k);
    camera.aspect = l / h;
  }

  const fond = new Color();
  // vue : { cible, h (mètres visibles en hauteur), fov, lacet, tangage, dx, dy (décalage de l'image, en fraction d'écran), pres (coupe devant) }
  const dir = new Vector3(), cible = new Vector3();
  function cadrer(vue) {
    camera.fov = vue.fov ?? 20;
    const t = Math.tan((camera.fov * Math.PI) / 360);
    const dist = vue.h / 2 / t;
    cible.set(...vue.cible);
    dir.set(Math.sin(vue.lacet) * Math.cos(vue.tangage), Math.sin(vue.tangage), Math.cos(vue.lacet) * Math.cos(vue.tangage));
    camera.position.copy(cible).addScaledVector(dir, dist);
    camera.lookAt(cible);
    camera.near = Math.max(0.12, dist * (vue.pres ?? 0.45)); camera.far = dist + 60;
    camera.updateProjectionMatrix();
    // Objectif à décentrement : on glisse l'image sans pencher l'appareil.
    camera.projectionMatrix.elements[8] -= vue.dx * 2; camera.projectionMatrix.elements[9] -= vue.dy * 2;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    camera.updateMatrixWorld();
    v.uPlans.value.set(camera.near, camera.far);
    v.uNet.value.set(dist + (vue.net ?? 2), vue.marge ?? 2.5, (vue.flou ?? 1) * (hauteur * ratio) * 0.055, petit ? 0 : 9);
  }

  function dessiner(temps) {
    v.uTemps.value = Math.floor(temps * 12);
    rendu.setRenderTarget(image); rendu.setClearColor(fond.setRGB(...u.uFond.value), 1); rendu.clear(); rendu.render(scene, camera);
    tirer(preparer, net); tirer(flouter, flou); tirer(finir, null);
  }

  // Où tombe un point de la maquette sur l'écran, en pixels.
  const pt = new Vector3();
  const projeter = (p) => { pt.set(...p).project(camera); return [(pt.x * 0.5 + 0.5) * largeur, (0.5 - pt.y * 0.5) * hauteur]; };

  // Le point de la coupe (z = 0) sous le pointeur, en mètres.
  const viser = (x, y) => {
    pt.set((x / largeur) * 2 - 1, 1 - (y / hauteur) * 2, 0.5).unproject(camera).sub(camera.position);
    const k = -camera.position.z / pt.z;
    return [camera.position.x + pt.x * k, camera.position.y + pt.y * k];
  };
  // Ramène la mise au point sur un objet proche, k de 0 à 1.
  const nettete = (d, marge, k) => { v.uNet.value.x += (d - v.uNet.value.x) * k; v.uNet.value.y += (marge - v.uNet.value.y) * k; };
  const alleger = () => { if (ratio > 0.9) { ratio = Math.max(0.85, ratio * 0.8); rendu.setPixelRatio(ratio); dimensionner(largeur, hauteur); } else v.uAvecFlou.value = 0; };

  // Les programmes de la carte graphique, préparés à côté : la page reste vivante pendant ce temps.
  async function compiler() {
    rendu.setRenderTarget(image);
    const tous = [rendu.compileAsync(scene, camera)];
    for (const mat of [preparer, flouter]) { ecran.material = mat; tous.push(rendu.compileAsync(salleNoire, oeil)); }
    rendu.setRenderTarget(null);
    ecran.material = finir; tous.push(rendu.compileAsync(salleNoire, oeil));
    await Promise.all(tous);
  }

  return { rendu, image, compiler, u, scene, camera, murs: m.murs, viser, alleger, nettete, dimensionner, cadrer, dessiner, projeter, puissance: u.uPuissance.value };
}

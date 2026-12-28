// L'atelier : tout ce qui sert à construire un lieu. Arbres, fleurs, sol, bois bâti, toiles, papiers éclairés, encres, lampes.
import * as THREE from "three";
import { limiter, signe } from "../src/attente.js";
import * as G from "./shaders.js";
import * as M from "./matieres.js";

const D = "/japon/";
// Matières remplaçables : garder le même nom de fichier dans public/japon/, ou changer le chemin ici.
export const FICHIERS = { ecorce: "ecorce.webp", relief: "ecorce-relief.webp", petales: "petales", matieres: "matieres.webp", ciel: "nuages", fleursA: "fleurs-a", fleursB: "fleurs-b", feuillesA: "feuilles-a.webp", feuillesB: "feuilles-b.webp" };
const SR = { colorSpace: THREE.SRGBColorSpace };
export const charger = (nom, reglage = {}) => limiter(new Promise((ok, non) => new THREE.TextureLoader().load(nom[0] === "/" ? nom : D + nom, (t) => { Object.assign(t, { flipY: false, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }, reglage); ok(t); }, undefined, non)));
const souffler = () => new Promise((ok) => setTimeout(ok, 0)); // laisse passer une image entre deux gros calculs
export const FONDU = { side: THREE.DoubleSide, forceSinglePass: true, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };
// Passage doux de 0 à 1 entre deux bornes, qui marche aussi à l'envers.
export const doux = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const hasard = (g = 7) => () => (g = (g * 16807) % 2147483647) / 2147483647;

/* ---------- Bruit qui se répète, avec les pentes pour l'eau ---------- */
function bruit(T = 256) {
  const r = hasard(), champ = (f0, n) => {
    const o = new Float32Array(T * T); let k = 1, tot = 0;
    for (let e = 0, f = f0; e < n; e++, f *= 2, k *= 0.5) {
      const m = Float32Array.from({ length: f * f }, r); tot += k;
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
        const X = (x / T) * f, Y = (y / T) * f, i = X | 0, j = Y | 0; let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const a = m[j * f + i], b = m[j * f + ((i + 1) % f)], c = m[((j + 1) % f) * f + i], d = m[((j + 1) % f) * f + ((i + 1) % f)];
        o[y * T + x] += k * (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v);
      }
    }
    let mi = 9, ma = -9; for (let i = 0; i < o.length; i++) { o[i] /= tot; mi = Math.min(mi, o[i]); ma = Math.max(ma, o[i]); }
    return o.map((x) => (x - mi) / (ma - mi));
  };
  const a = champ(4, 5), b = champ(12, 5), d = new Uint8Array(T * T * 4);
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const i = y * T + x, h = (X, Y) => a[((Y + T) % T) * T + ((X + T) % T)];
    d.set([a[i] * 255, b[i] * 255, 128 + (h(x + 1, y) - h(x - 1, y)) * 900, 128 + (h(x, y + 1) - h(x, y - 1)) * 900].map((q) => Math.max(0, Math.min(255, q))), i * 4);
  }
  const t = new THREE.DataTexture(d, T, T); Object.assign(t, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true });
  return t;
}

/* ---------- Modèles fabriqués hors ligne ---------- */
const modeles = {}, demandes = {};
function lire(b, bati) {
  const n = new DataView(b).getUint32(0, true), tete = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n;
  for (const [nom, a] of Object.entries(tete)) {
    const g = new THREE.BufferGeometry(), nb = (T, d, k, m) => Float32Array.from(new T(b, o + d, a.n * k), (x) => x * m), at = (c, t, k) => g.setAttribute(c, new THREE.BufferAttribute(t, k));
    at("position", nb(Int16Array, a.pos, 3, a.ech), 3); at("uv", nb(Int16Array, a.uv, 2, bati ? 1 / 2000 : 1 / 512), 2); at("normal", nb(Int8Array, a.nor, 3, 1 / 127), 3);
    if (bati) at("aMat", nb(Uint8Array, a.mat, 4, 1), 4); else g.setAttribute("lum", new THREE.BufferAttribute(new Uint8Array(b, o + a.lum, a.n * 4), 4, true));
    g.setIndex(new THREE.BufferAttribute(new (a.grand ? Uint32Array : Uint16Array)(b, o + a.idx, a.nx), 1));
    modeles[nom] = bati ? { g } : { g, ni: a.ni, ech: a.ech, P: new Int16Array(b, o + a.ip, a.ni * 4), I: new Uint8Array(b, o + a.ia, a.ni * 8) };
  }
}
// Les modèles sont compressés (gzip) : deux fois plus légers. Un navigateur trop ancien pour les ouvrir passe aux images fixes.
const vivant = () => new TransformStream({ transform(morceau, sortie) { signe(); sortie.enqueue(morceau); } }); // un gros fichier qui avance n'est pas un fichier perdu
const ouvrir = (r) => new Response(r.body.pipeThrough(vivant()).pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
export const modele = (fichier) => (demandes[fichier] ??= limiter(fetch(`${D}${fichier}.bin`).then(ouvrir)).then((b) => lire(b, fichier.startsWith("decor"))));

/* ---------- L'atelier ---------- */
export async function creerAtelier(rendu, U, petit) {
  const suf = petit ? "-petit" : "", F = FICHIERS;
  const [fa, fb, ecorce, relief, petales, matieres, nuages] = await Promise.all([charger(`${F.fleursA}${suf}.webp`, SR), charger(`${F.fleursB}${suf}.webp`, SR), charger(F.ecorce, { ...SR, anisotropy: 4 }), charger(F.relief, { anisotropy: 4 }), charger(`${F.petales}${suf}.webp`, { anisotropy: petit ? 4 : 12 }), charger(F.matieres, { anisotropy: petit ? 4 : 10 }), charger(`${F.ciel}${suf}.webp`, { wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, generateMipmaps: true }), modele("arbres"), modele("decor-debut")]);
  Object.assign(U, { uBruit: { value: bruit() }, uMatieres: { value: matieres }, uPetales: { value: petales }, uEcorce: { value: ecorce }, uRelief: { value: relief }, uNuages: { value: nuages } });
  const mat = (v, f, u = {}, o = {}) => new THREE.ShaderMaterial({ vertexShader: v, fragmentShader: f, uniforms: { ...U, ...u }, ...o });
  const DEUX = { side: THREE.DoubleSide }, carre = new THREE.PlaneGeometry(1, 1), T = new THREE.Vector3(), dir = new THREE.Vector3();
  const encres = [], V2 = (x, y) => ({ value: new THREE.Vector2(x, y) });

  // Matériaux communs à tous les lieux
  const mBois = mat(G.BOIS_V, G.BOIS_F, { uRive: { value: 0 }, uFinesse: { value: 9 }, uTroncs: { value: Array.from({ length: 6 }, () => new THREE.Vector3(1e4, 1e4, 0)) } }, DEUX);
  const mDecor = mat(M.DECOR_V, M.DECOR_F, { uSolBrillant: { value: 0 } }, DEUX), mPoli = mat(M.DECOR_V, M.DECOR_F, { uSolBrillant: { value: 1 } }, DEUX);
  const oBois = mat(G.BOIS_V, M.OMBRE_F, { uRive: { value: 0 } }, DEUX), oDecor = mat(M.DECOR_V, M.OMBRE_F, {}, DEUX);
  const fleur = (u = {}, f = G.FLEUR_F, o = FONDU, a = fa, b = fb) => mat(G.FLEUR_V, f, { uA: { value: a }, uB: { value: b }, uFlou: { value: 0.35 }, uCoupe: V2(0.55, 1.5), ...u }, o);
  const oFleur = fleur({}, M.OMBRE_FLEUR_F, DEUX);
  const pretTexture = (t) => (rendu.initTexture(t), t);

  const A = {
    U, mat, petit, mBois, mBoisNu: mat(G.BOIS_V, G.BOIS_F, { ...mBois.uniforms, uFinesse: { value: 0.2 } }, DEUX), // mBoisNu : sans les brindilles
    charger, modele, souffler, pretTexture, V2,
    poser(lieu, m, ordre = 1, ou = lieu.g) { m.frustumCulled = false; m.renderOrder = ordre; ou.add(m); return m; },

    /* Un arbre : le bois tout de suite, ses touffes mises de côté pour fleurir(). */
    async arbre(lieu, nom, x, y, z, s = 1, { mir = 1, rot = 0, part = 1, matiere = mBois, avant = false, ombre = true, sy = 1 } = {}) {
      const a = modeles[nom], m = new THREE.Mesh(a.g, matiere); m.position.set(x, y, z + lieu.z0); m.rotation.y = rot; m.scale.set(s * mir, s * sy, s); m.updateMatrixWorld();
      A.poser(lieu, m, 1, avant ? lieu.avant : lieu.g);
      if (ombre && !avant) { const o = new THREE.Mesh(a.g, oBois); o.position.copy(m.position); o.rotation.copy(m.rotation); o.scale.copy(m.scale); A.poser(lieu, o, 1, lieu.ombre); }
      if (nom !== "rive") lieu.troncs.push([x, z + lieu.z0, 0.28 * s]);
      const n = Math.floor(a.ni * part * (petit && nom !== "rive" ? 0.55 : 1)), gros = Math.min(1.7, Math.sqrt(a.ni / n)) * s;
      for (let i = 0; i < n; i++) {
        T.fromArray(a.P, i * 4).multiplyScalar(a.ech).applyMatrix4(m.matrixWorld); const I = i * 8, q = a.I;
        dir.set(q[I] / 127.5 - 1, q[I + 1] / 127.5 - 1, q[I + 2] / 127.5 - 1).transformDirection(m.matrixWorld);
        lieu.touffes.push([T.x, T.y, T.z, a.P[i * 4 + 3] / 20000, dir.x, dir.y, dir.z, q[I + 3], (q[I + 4] / 255) * 1.4 * gros, q[I + 5] / 255, q[I + 6] / 255, q[I + 7] / 255]);
      }
      await souffler(); return m;
    },
    /* Enlève les fleurs qui cacheraient ce qu'on vient voir. */
    degager(lieu, gene) { lieu.touffes = lieu.touffes.filter((t) => !gene(t[0], t[1], t[2] - lieu.z0)); },
    /* Les touffes sont rangées du fond vers l'avant, puis coupées en tranches qu'on cache derrière soi. */
    async fleurir(lieu, { pas = 6, avantDe = Infinity, liste = lieu.touffes, matiere = fleur, ombre = true } = {}) {
      liste.sort((a, b) => a[2] - b[2]); await souffler();
      for (let i = 0; i < liste.length;) {
        const z = liste[i][2], devant = z >= avantDe; let j = i; while (j < liste.length && liste[j][2] < z + pas && liste[j][2] >= avantDe === devant) j++;
        const q = liste.slice(i, j), g = new THREE.InstancedBufferGeometry(), b = new THREE.InstancedInterleavedBuffer(Float32Array.from(q.flat()), 12); i = j;
        g.index = carre.index; g.setAttribute("position", carre.attributes.position); ["iPos", "iDir", "iLum"].forEach((k, e) => g.setAttribute(k, new THREE.InterleavedBufferAttribute(b, 4, e * 4))); g.instanceCount = q.length;
        const zm = q[q.length - 1][2], m = A.poser(lieu, new THREE.Mesh(g, matiere(devant ? { uFlou: { value: 1.2 }, uCoupe: V2(0.12, 0.3) } : {})), 1000 + q[q.length >> 1][2], devant ? lieu.avant : lieu.g); lieu.tranches.push({ m, z: zm }); lieu.compte += q.length;
        if (ombre && !devant) { const o = A.poser(lieu, new THREE.Mesh(g, oFleur), 1, lieu.ombre); lieu.tranches.push({ m: o, z: zm + 14 }); }
        await souffler();
      }
      liste.length = 0;
    },
    /* Feuillage vert : bambous et buissons, avec le même dessin que les fleurs. */
    async feuillage(lieu, liste) {
      const [a, b] = await (A._feuilles ??= Promise.all([charger(F.feuillesA, SR), charger(F.feuillesB, SR)])); await A.fleurir(lieu, { liste, ombre: false, matiere: () => fleur({}, G.FLEUR_F, { ...FONDU, defines: { FEUILLES: 1 } }, a, b) });
    },
    async bambous(lieu, places) {
      const r = hasard(11), feuilles = [], parGenre = [[], [], []];
      for (const [x, y, z] of places) {
        const k = Math.floor(r() * 3), s = 0.82 + r() * 0.35, haut = [8.5, 9.3, 10][k] * s; parGenre[k].push({ x, y, z, ry: r() * 6.28, s, graine: r(), bal: -0.5 });
        for (let i = 0, n = petit ? 9 : 17; i < n; i++) { const h = haut * (0.34 + 0.66 * Math.sqrt((i + r()) / n)), an = r() * 6.28, e = 0.15 + 0.55 * r(); feuilles.push([x + Math.cos(an) * e, y + h - 0.15 * e, z + lieu.z0 + Math.sin(an) * e, 0.15 + 0.6 * (h / haut), Math.cos(an) * 0.8, -0.45, Math.sin(an) * 0.8, 20, 1.0 + 0.5 * r(), 0.35 + 0.6 * r(), 0.5 + 0.5 * r(), 0.45 + 0.55 * (h / haut)]); }
      }
      parGenre.forEach((l, k) => l.length && A.decor(lieu, `bambou${k}`, l)); await A.feuillage(lieu, feuilles);
    },

    /* Bois bâti, pierre, papier : une seule géométrie répétée. feu : lumière du papier, bal : balancement. */
    decor(lieu, nom, places, { poli = false, ombre = true, geo = modeles[nom].g } = {}) {
      const g = new THREE.BufferGeometry(), n = places.length, fin = new Float32Array(n * 3), m = new THREE.InstancedMesh(g, poli ? mPoli : mDecor, n), o = new THREE.Object3D(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]);
      const placer = (i, p) => { o.position.set(p.x ?? 0, p.y ?? 0, (p.z ?? 0) + lieu.z0); o.rotation.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0); o.scale.setScalar(p.s ?? 1); if (p.sy) o.scale.y = p.sy; if (p.sx) o.scale.x = p.sx; o.updateMatrix(); m.setMatrixAt(i, o.matrix); m.instanceMatrix.needsUpdate = true; };
      places.forEach((p, i) => { placer(i, p); fin.set([p.feu ?? 0, p.graine ?? (i * 0.37) % 1, p.bal ?? 0], i * 3); });
      const feu = new THREE.InstancedBufferAttribute(fin, 3).setUsage(THREE.DynamicDrawUsage); g.setAttribute("iFeu", feu); A.poser(lieu, m);
      if (ombre) { const e = new THREE.InstancedMesh(g, oDecor, n); e.instanceMatrix = m.instanceMatrix; A.poser(lieu, e, 1, lieu.ombre); }
      return { m, places, placer: (i, p) => placer(i, { ...places[i], ...p }), feu: (i, v) => { if (Math.abs(fin[i * 3] - v) > 0.002) { fin[i * 3] = v; feu.needsUpdate = true; } } };
    },
    lampe(lieu, x, y, z, force) { const l = { x, y, z: z + lieu.z0, force, vie: 0 }; lieu.lampes.push(l); return l; },

    /* Sol : une grille dont chaque point sait s'il est chemin, mousse, pétales, et s'il est au pied d'un arbre. */
    sol(lieu, { x = [-24, 24], z = [4, -60], hauteur, chemin = () => 0, petales = () => 0.6, mousse = () => 0.5, dalles = false, fin = petit ? 0.8 : 0.5 }) {
      const xs = []; for (let u = x[0]; u <= x[1] + 1e-3;) { xs.push(u); u += fin * (1 + Math.max(0, Math.abs(u) - 4) * 0.12); } const nz = Math.ceil((z[0] - z[1]) / (fin * 1.5)), nx = xs.length;
      const pos = new Float32Array(nx * (nz + 1) * 3), nor = new Float32Array(pos.length), sol = new Float32Array(nx * (nz + 1) * 4), idx = [];
      for (let j = 0; j <= nz; j++) for (let i = 0; i < nx; i++) {
        const X = xs[i], Z = z[0] + ((z[1] - z[0]) * j) / nz, k = j * nx + i, h = hauteur(X, Z), e = 0.25; pos.set([X, h, Z + lieu.z0], k * 3);
        T.set(hauteur(X - e, Z) - hauteur(X + e, Z), 2 * e, hauteur(X, Z - e) - hauteur(X, Z + e)).normalize(); nor.set([T.x, T.y, T.z], k * 3);
        let ao = 1, pied = 0; for (const [a, b, r] of lieu.troncs) { const d = Math.max(0, Math.hypot(X - a, Z + lieu.z0 - b) - r); if (d < 6) { ao *= 1 - 0.75 * Math.exp(-d * 1.7); pied += Math.exp(-d * 0.45); } } for (const [a, b, l, p, f] of lieu.contacts) { const d = Math.hypot(Math.max(0, Math.abs(X - a) - l), Math.max(0, Math.abs(Z - b) - p)); ao *= 1 - f * Math.exp(-d * 2.4); }
        sol.set([chemin(X, Z), Math.min(1, petales(X, Z) * (0.75 + 0.6 * Math.min(1, pied))), mousse(X, Z), ao], k * 4); if (i < nx - 1 && j < nz) idx.push(k, k + 1, k + nx, k + 1, k + nx + 1, k + nx);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.BufferAttribute(nor, 3)); g.setAttribute("aSol", new THREE.BufferAttribute(sol, 4)); g.setIndex(idx);
      return A.poser(lieu, new THREE.Mesh(g, mat(M.SOL_V, M.SOL_F, { uDalles: { value: dalles ? 1 : 0 } }, DEUX)));
    },
    nappe(lieu, z, force, graine, y = 4.45) { const m = new THREE.Mesh(new THREE.PlaneGeometry(130, 9), mat(G.EAU_V, G.NAPPE_F, { uForce: { value: force }, uGraine: { value: graine } }, FONDU)); m.position.set(0, y, z + lieu.z0); return A.poser(lieu, m, 1000 + z + lieu.z0); },

    /* Une image coupée pour remplir un cadre, sans jamais la déformer. */
    cadre(t, format, fx = 0.5, fy = 0.5) { const i = t.image, a = (i.videoWidth || i.width) / (i.videoHeight || i.height), sx = Math.min(1, format / a), sy = Math.min(1, a / format); return new THREE.Vector4(sx, sy, (1 - sx) * fx, (1 - sy) * fy); },
    photo: (chemin) => charger(chemin, { ...SR, wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, anisotropy: petit ? 4 : 10 }).then(pretTexture),
    toile(lieu, x, y, z, l, h, u) {
      const g = new THREE.PlaneGeometry(1, 1, petit ? 22 : 40, petit ? 30 : 56), s = { uDim: V2(l, h), uLeve: { value: 0 }, uGraine: { value: z }, uFilm: { value: 0 }, ...u }, m = new THREE.Mesh(g, mat(M.TOILE_V, M.TOILE_F, s, DEUX)); m.position.set(x, y, z + lieu.z0); A.poser(lieu, m);
      const o = new THREE.Mesh(g, mat(M.TOILE_V, M.OMBRE_F, s, DEUX)); o.position.copy(m.position); A.poser(lieu, o, 1, lieu.ombre); m.reglages = s; return m;
    },
    ecran(lieu, t, x, y, z, l, h, { fx, fy, ry = 0, teinte = [1.0, 0.94, 0.86], feu = 1 } = {}) {
      const s = { uPhoto: { value: t }, uCadre: { value: A.cadre(t, l / h, fx, fy) }, uFeu: { value: feu }, uTeinte: { value: new THREE.Vector3(...teinte) } }, m = new THREE.Mesh(carre, mat(M.PLAN_V, M.ECRAN_F, s, DEUX)); m.scale.set(l, h, 1); m.position.set(x, y + h / 2, z + lieu.z0); m.rotation.y = ry; m.reglages = s; return A.poser(lieu, m);
    },
    /* Une encre : un canevas dessiné par la fonction donnée, refait quand la langue change. */
    encre(dessin, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); Object.assign(t, { anisotropy: petit ? 4 : 10, flipY: false }); const f = () => { const x = c.getContext("2d"); x.clearRect(0, 0, w, h); x.fillStyle = "#000"; x.textBaseline = "alphabetic"; dessin(x, w, h); t.needsUpdate = true; }; f(); encres.push(f); return t; },
    texte(lieu, t, x, y, z, l, h, { encre = [0.02, 0.024, 0.035], air = 1, voir = 1, ordre } = {}) {
      const s = { uTexte: { value: t }, uVoir: { value: voir }, uAir: { value: air }, uEncre: { value: new THREE.Vector3(...encre) } }, g = carre.clone(), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setY(i, 1 - uv.getY(i));
      const m = new THREE.Mesh(g, mat(M.PLAN_V, M.ENCRE_F, s, FONDU)); m.scale.set(l, h, 1); m.position.set(x, y, z + lieu.z0); m.reglages = s; return A.poser(lieu, m, ordre ?? 1000 + z + lieu.z0);
    },
    redessiner: () => encres.forEach((f) => f()),
  };
  return A;
}

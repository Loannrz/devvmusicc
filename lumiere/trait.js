// Fabrique le trait, les étincelles et la traînée de la main à partir d'un tableau de mesures.
import * as THREE from "three";
import { etincelleV, pluieV, traitF, traitV } from "./nuanceurs.js";

export const tableau = (donnees, n) => {
  const t = new THREE.DataTexture(donnees, n, 2, THREE.RGBAFormat, THREE.FloatType);
  t.needsUpdate = true;
  return t;
};
const alea = (g) => () => ((g = (g * 16807) % 2147483647) - 1) / 2147483646;
const ADDITION = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide };

const uniformes = (texture, n, communs) => ({
  uCourbe: { value: texture }, uNombre: { value: n }, uFenetre: { value: new THREE.Vector2(0, n - 1) }, uTete: { value: 0 },
  uGain: { value: 1 }, uEcriture: { value: 1 }, uPouls: { value: -999 }, uBraise: { value: 0 }, uLampe: { value: 1 }, uFin: { value: 1 },
  uCoeur: { value: new THREE.Vector3(1, 0.36, 0.13) }, uBord: { value: new THREE.Vector3(1, 0.15, 0.018) }, ...communs,
});

export function creerTrait(texture, n, brins, segments, communs, graine = 7) {
  const r = alea(graine), g = new THREE.InstancedBufferGeometry();
  const p = [], idx = [];
  for (let i = 0; i <= segments; i++) {
    p.push(i / segments, -1, 0, i / segments, 1, 0);
    if (i < segments) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  const b = new Float32Array(brins * 4);
  for (let i = 0; i < brins; i++) {
    // Corps dense, puis quelques filaments écartés, très fins.
    const ecarte = i > brins * 0.84;
    const x = ecarte ? (r() < 0.5 ? -1 : 1) * (1.05 + r() * r() * 1.5) : ((i + r()) / (brins * 0.84)) * 2 - 1;
    const corps = !ecarte && i % 4 === 2;
    const force = ecarte ? 0.12 + r() * 0.45 : corps ? 2.9 * (1 - 0.55 * x * x) : 0.35 + Math.pow(r(), 2.2) * 2.6;
    b.set([x, r(), force, ecarte ? 0.003 : corps ? 0.062 : 0.004 + r() * r() * 0.014], i * 4);
  }
  g.setAttribute("aBrin", new THREE.InstancedBufferAttribute(b, 4));
  g.instanceCount = brins;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: traitV, fragmentShader: traitF, uniforms: uniformes(texture, n, communs), ...ADDITION }));
  m.frustumCulled = false;
  return m;
}

export function creerEtincelles(texture, n, tab, nombre, communs) {
  const r = alea(41), g = new THREE.InstancedBufferGeometry();
  const p = [], br = [], idx = [];
  const bande = (seg, branche) => {
    const d = p.length / 3;
    for (let i = 0; i <= seg; i++) {
      p.push(i / seg, -1, 0, i / seg, 1, 0); br.push(branche, branche);
      if (i < seg) { const a = d + i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
  };
  bande(7, 0);
  for (let i = 1; i <= 4; i++) bande(1, i);
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setAttribute("aBranche", new THREE.Float32BufferAttribute(br, 1));
  g.setIndex(idx);
  // Les étincelles naissent par bouffées, là où la lampe brûle le plus.
  const a = new Float32Array(nombre * 4);
  for (let i = 0, essais = 0; i < nombre && essais < nombre * 200; essais++) {
    const s = r() * (n - 1), lum = tab[Math.floor(s) * 4 + 3];
    const bouffee = 0.5 + 0.5 * Math.sin(s * 0.031 + 1.3 * Math.sin(s * 0.011));
    if (r() > Math.min(1, lum * 1.3) * bouffee ** 5) continue;
    a.set([s, r(), r(), r()], i++ * 4);
  }
  g.setAttribute("aGrain", new THREE.InstancedBufferAttribute(a, 4));
  g.instanceCount = nombre;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: etincelleV, fragmentShader: traitF, uniforms: uniformes(texture, n, communs), ...ADDITION }));
  m.frustumCulled = false;
  return m;
}

// Des étincelles vivantes, qui naissent près de la tête du trait.
export function creerPluie(texture, n, nombre, communs) {
  const r = alea(77), g = new THREE.InstancedBufferGeometry(), p = [], idx = [], S = 4;
  for (let i = 0; i <= S; i++) { p.push(i / S, -1, 0, i / S, 1, 0); if (i < S) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  g.setIndex(idx);
  g.setAttribute("aGrain", new THREE.InstancedBufferAttribute(Float32Array.from({ length: nombre * 4 }, r), 4));
  g.instanceCount = nombre;
  const u = { uCourbe: { value: texture }, uNombre: { value: n }, uTete: { value: 0 }, uDebut: { value: 0 }, uPortee: { value: 300 }, uGain: { value: 1 }, uSol: { value: -3 }, uVitesse: { value: 3 }, uPoids: { value: 5 }, uDebit: { value: 1 }, uCoeur: { value: new THREE.Vector3(1, 0.5, 0.2) }, ...communs };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: pluieV, fragmentShader: traitF, uniforms: u, ...ADDITION }));
  m.frustumCulled = false;
  return m;
}

// Les objets : pochette en carton, disque, papier de fond. Unité : 10 cm.
import { BufferAttribute, BufferGeometry, Color, LatheGeometry, Matrix3, Mesh, ShaderMaterial, Vector2, Vector4 } from "three";
import { communs, FIN, GLSL, SOMMET } from "./lumiere.js";

export const COTE = 3.15, RAYON = 1.5;
// Un 33 tours, et un 45 tours à grand trou (agrandi une fois et demie : il est vu seul).
const MODELES = {
  33: { bord: RAYON, eti: 0.5, trou: 0.037, plages: [0.815, 1.035, 1.262] },
  45: { bord: 1.3, eti: 0.66, trou: 0.285, plages: [0.98] },
};
const CARTON = 0.018, JEU = 0.026;

/* ---------- Pochette ---------- */

// Contour carré à coins à peine ronds, puis des anneaux vers le centre pour pouvoir bomber le carton.
function contour(r = 0.022) {
  const pts = [], h = COTE / 2 - r;
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sy, q], n, tous) => {
    for (let i = 0; i <= 5; i++) {
      const a = (q + i / 5) * Math.PI / 2;
      pts.push([sx * h + Math.cos(a) * r, sy * h + Math.sin(a) * r]);
    }
    const s = tous[(n + 1) % 4], a = ((q + 1) * Math.PI) / 2;
    const de = pts.at(-1), vers = [s[0] * h + Math.cos(a) * r, s[1] * h + Math.sin(a) * r];
    for (let i = 1; i < 22; i++) pts.push([de[0] + ((vers[0] - de[0]) * i) / 22, de[1] + ((vers[1] - de[1]) * i) / 22]);
  });
  return pts;
}

// Écart entre les deux cartons : fermé sur trois côtés, ouvert à droite.
const ecart = (x, y) => {
  const u = x / (COTE / 2), v = Math.abs(y / (COTE / 2));
  return JEU * (1 - v ** 9) * (u < 0 ? 1 - (-u) ** 9 : 1) * (1 + 0.22 * Math.max(u, 0) ** 6 * (1 - v * v));
};

let geoPochette;
function geometriePochette() {
  if (geoPochette) return geoPochette;
  const bord = contour(), n = bord.length, anneaux = [1, 0.985, 0.96, 0.9, 0.8, 0.66, 0.5, 0.32, 0.16, 0];
  const pos = [], genre = [], idx = [];
  const face = (z, sens, g) => {
    const debut = pos.length / 3;
    for (const a of anneaux) for (const [x, y] of bord) { pos.push(x * a, y * a, z(x * a, y * a)); genre.push(g); }
    for (let k = 0; k < anneaux.length - 1; k++) for (let i = 0; i < n; i++) {
      const a = debut + k * n + i, b = debut + k * n + ((i + 1) % n), c = a + n, d = b + n;
      sens > 0 ? idx.push(a, b, c, b, d, c) : idx.push(a, c, b, b, c, d);
    }
  };
  const tranche = (z0, z1) => {
    const debut = pos.length / 3;
    for (let i = 0; i <= n; i++) { const [x, y] = bord[i % n]; pos.push(x, y, z0(x, y), x, y, z1(x, y)); genre.push(2, 2); }
    for (let i = 0; i < n; i++) { const a = debut + i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  };
  face((x, y) => ecart(x, y) + CARTON, 1, 0);
  face((x, y) => ecart(x, y), -1, 3);
  tranche((x, y) => ecart(x, y), (x, y) => ecart(x, y) + CARTON);
  face((x, y) => -ecart(x, y), 1, 3);
  face((x, y) => -ecart(x, y) - CARTON, -1, 1);
  tranche((x, y) => -ecart(x, y) - CARTON, (x, y) => -ecart(x, y));
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("genre", new BufferAttribute(new Float32Array(genre), 1));
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3] / COTE + 0.5; uv[i * 2 + 1] = pos[i * 3 + 1] / COTE + 0.5; }
  g.setAttribute("uv", new BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return (geoPochette = g);
}

const FRAG_CARTON = /* glsl */ `
${GLSL}
varying vec3 vP; varying vec3 vN; varying vec3 vO; varying vec2 vUv; varying float vGenre; varying vec3 vNo;
uniform sampler2D uImage; uniform sampler2D uImageDos; uniform vec4 uCadreDos; uniform vec3 uTranche; uniform vec3 uDos; uniform int uMoi; uniform float uGraine; uniform vec2 uSens;
uniform mat3 uRot;
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
  if (!gl_FrontFacing) N = -N;
  vec2 q = vO.xy;
  float demi = ${(COTE / 2).toFixed(4)};
  float bord = -ecartRect(q, vec3(demi, demi, .022));
  vec2 o = ombres(vP, uMoi);
  vec3 base; float brillance = 1.5, creux = 1.;
  float fibre = nuage(q * 46. + uGraine), grain = bruit(q * 210. + uGraine);
  vec3 kraft = vec3(.60, .565, .49);
  // sens de l'ouverture : la droite sur ordinateur, le haut sur téléphone
  if (vGenre < .5) {
    vec2 uv = vec2(dot(vUv - .5, vec2(uSens.x, -uSens.y)), dot(vUv - .5, vec2(uSens.y, uSens.x))) + .5;
    base = texture2D(uImage, uv).rgb;
    // le disque a marqué le carton : un anneau presque invisible, qui n'apparaît que dans la lumière
    float r = length(q), pli = smoothstep(.022, .0, abs(r - 1.47)) ;
    vec3 rad = vec3(q / max(r, .001), 0.);
    float pente = sign(r - 1.47) * smoothstep(.05, .012, abs(r - 1.47)) * .045;
    vec3 bosse = rad * pente + vec3(grain - .5, bruit(q.yx * 210. + 3.) - .5, 0.) * .055 + vec3(fibre - .5, .0, 0.) * .03;
    N = normalize(N + uRot * bosse);
    base = mix(base, base * 1.05 + .012, pli * .45 * nuage(q * 7. + uGraine));
    // bords frottés
    float coin = smoothstep(.26, .0, length(abs(q) - demi));
    float use = smoothstep(.92 - coin * .30, 1.10, nuage(q * 19. + uGraine * 3.) * .8 + nuage(q * 90.) * .3 + smoothstep(.012, .0, bord) * .25) * smoothstep(.012 + coin * .035, .0, bord);
    base = mix(base, kraft * 1.15, use * .7);
    base *= 1. + .16 * smoothstep(.009, .003, bord); // l'arête pliée accroche la lumière
    base *= .985 + .03 * fibre;
    creux = 1.;
  } else if (vGenre < 1.5) {
    #ifdef DOS_IMAGE
      vec2 d = vec2(.5 - vUv.x, vUv.y - .5);
      vec2 uv = vec2(dot(d, vec2(uSens.x, -uSens.y)), dot(d, vec2(uSens.y, uSens.x)));
      base = texture2D(uImageDos, uv * uCadreDos.xy + .5 + uCadreDos.zw).rgb * (.985 + .03 * fibre);
      N = normalize(N + uRot * vec3(grain - .5, bruit(q.yx * 210. + 3.) - .5, 0.) * .05);
      base = mix(base, kraft * 1.1, .5 * smoothstep(.012, .0, bord) * smoothstep(.5, .9, nuage(q * 19. + uGraine)));
      base *= 1. + .16 * smoothstep(.009, .003, bord);
    #else
      base = uDos;
    #endif
  }
  else if (vGenre < 2.5) {
    // tranche : imprimée sur les côtés pliés, carton nu à l'ouverture
    float nu = smoothstep(demi - .03, demi - .015, q.x);
    float couche = .82 + .18 * sin(vO.z * 1900.);
    base = mix(uTranche * (.94 + .14 * fibre), kraft * couche * (.85 + .3 * fibre), nu);
    base = mix(base, kraft, (1. - nu) * smoothstep(.5, .9, nuage(q * 27. + uGraine)) * .3 * smoothstep(.35, .0, length(abs(q) - demi)));
    brillance = .25;
  } else { base = vec3(.30, .28, .24); creux = .10 + .5 * smoothstep(.10, .0, demi - q.x); brillance = 0.; }

  vec3 lum = eclairer(vP, N, o) * creux;
  vec3 c = base * lum;
  float F = .034 + .5 * pow(1. - max(dot(N, V), 0.), 5.);
  c += studio(reflect(-V, N), .42) * F * brillance * mix(.35, 1., o.x) * creux;
  gl_FragColor = vec4(c, 1.);
  ${FIN}
}`;

export function creerPochette({ image, imageDos = null, tranche = "#1b3bd1", dos = "#0c5a40", graine = 1 }) {
  const mat = new ShaderMaterial({
    defines: imageDos ? { DOS_IMAGE: 1 } : {},
    vertexShader: SOMMET, fragmentShader: FRAG_CARTON,
    uniforms: {
      ...communs, uImage: { value: image }, uImageDos: { value: imageDos }, uCadreDos: { value: new Vector4(1, 1, 0, 0) }, uTranche: { value: new Color(tranche) }, uDos: { value: new Color(dos) },
      uMoi: { value: -1 }, uGraine: { value: graine }, uSens: { value: new Vector2(1, 0) }, uRot: { value: new Matrix3() },
    },
  });
  return new Mesh(geometriePochette(), mat);
}

/* ---------- Disque ---------- */

const geoDisques = {};
function geometrieDisque(modele) {
  if (geoDisques[modele]) return geoDisques[modele];
  const { bord: RAYON, eti: ETIQUETTE, trou: TROU } = MODELES[modele], e = 0.0125;
  const profil = [
    [TROU, -e], [TROU, e], [ETIQUETTE + 0.012, e], [ETIQUETTE + 0.03, e + 0.004], [ETIQUETTE + 0.06, e],
    [(RAYON + ETIQUETTE) / 2, e], [RAYON - 0.055, e], [RAYON - 0.038, e + 0.0035], [RAYON - 0.018, e + 0.005], [RAYON - 0.006, e + 0.001], [RAYON, 0],
    [RAYON - 0.006, -e], [RAYON - 0.03, -e], [TROU, -e],
  ].map(([r, y]) => new Vector2(r, y));
  const g = new LatheGeometry(profil, 220);
  g.rotateX(Math.PI / 2); // l'axe du disque devient z
  // les disques ne sont jamais tout à fait plats
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, y), a = Math.atan2(y, x);
    p.setZ(i, p.getZ(i) + 0.007 * (r / RAYON) ** 2 * Math.cos(2 * a + 0.6));
  }
  g.computeVertexNormals();
  g.setAttribute("genre", new BufferAttribute(new Float32Array(p.count), 1));
  return (geoDisques[modele] = g);
}

const f3 = (n) => n.toFixed(4);
const fragDisque = ({ bord: RAYON, eti: ETIQUETTE, plages }) => /* glsl */ `
${GLSL}
varying vec3 vP; varying vec3 vN; varying vec3 vO; varying vec2 vUv; varying float vGenre; varying vec3 vNo;
uniform sampler2D uImage; uniform int uMoi; uniform mat3 uRot; uniform vec3 uTeinte; uniform float uVitesse; uniform float uAnneau;
// Ligne très fine le long du rayon, qui s'efface avant de scintiller.
float ligne(float r, float f, float pas){ return (bruit(vec2(r * f, f)) - .5) * smoothstep(.9, .25, pas * f); }
void main(){
  vec3 V = normalize(cameraPosition - vP);
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  float r = length(vO.xy), pas = fwidth(r);
  vec2 dir = vO.xy / max(r, 1e-4);
  float angle = atan(vO.y, vO.x);
  vec3 R = normalize(uRot * vec3(dir, 0.));
  vec2 o = ombres(vP, uMoi);
  vec3 c;
  float papier = smoothstep(${ETIQUETTE.toFixed(3)} + pas * .7, ${ETIQUETTE.toFixed(3)} - pas * .7, r);
  if (papier > 0. && abs(vNo.z) > .5) {
    // étiquette : papier mat, pressé dans la matière
    vec2 uv = vO.xy / ${(ETIQUETTE * 2).toFixed(3)} + .5;
    vec3 base = texture2D(uImage, uv).rgb;
    if (abs(uVitesse) > .004) { // le flou du disque qui tourne
      base *= .1;
      for (int i = 1; i < 10; i++) { float a = uVitesse * (float(i) / 9. - .5); base += .1 * texture2D(uImage, mat2(cos(a), -sin(a), sin(a), cos(a)) * (uv - .5) + .5).rgb; }
    }
    float f = nuage(vO.xy * 70.);
    float creux = smoothstep(.016, .0, abs(r - uAnneau));
    vec3 n = normalize(N + R * creux * .22 * sign(r - uAnneau) + uRot * vec3(f - .5, bruit(vO.yx * 160.) - .5, 0.) * .10);
    base *= .95 + .1 * f;
    c = base * eclairer(vP, n, o) * mix(.55, 1., smoothstep(-.004, .012, ${ETIQUETTE.toFixed(3)} - r));
    c += studio(reflect(-V, n), .5) * (.03 + .4 * pow(1. - max(dot(n, V), 0.), 5.)) * .4 * o.x;
    gl_FragColor = vec4(mix(vec3(.004), c, papier), 1.);
  } else {
    // plages lisses : entrée, sortie, et silences entre les morceaux
    float lisse = max(smoothstep(${f3(ETIQUETTE + 0.105)}, ${f3(ETIQUETTE + 0.09)}, r), smoothstep(${f3(RAYON - 0.06)}, ${f3(RAYON - 0.052)}, r));
    ${plages.map((x) => `lisse = max(lisse, smoothstep(.0085, .0060, abs(r - ${f3(x)})));`).join(" ")}
    float tour = smoothstep(.95, .6, abs(vNo.z)); lisse = max(lisse, tour);
    // la musique : certains passages sont gravés plus fort
    float force = bruit(vec2(r * 16., 2.)) * .5 + bruit(vec2(r * 47., 5.)) * .3 + bruit(vec2(r * 130., 9.)) * .2;
    float fil = 1. + ligne(r, 90., pas) * .55 + ligne(r, 260., pas) * .75 + ligne(r, 700., pas) * .7;
    // la gravure bouge un peu le long du sillon : l'éventail se peigne en filaments
    float tremble = (bruit(vec2(r * 300., angle * 3.)) - .5) * .09 * smoothstep(.9, .3, pas * 300.) + (force - .5) * .20;
    vec3 reflet = vec3(0.); float total = 0.;
    vec3 Vt = tourner(V), Nt = tourner(N), Rt = tourner(R);
    for (int i = 0; i < PASSES; i++) {
      float a = (float(i) + .5) / float(PASSES) * 2. - 1.;
      float th = a * .92;
      float poids = exp(-a * a * mix(1.5, 3.6, force)) + .10;
      th += tremble;
      vec3 n = Nt * cos(th) + Rt * sin(th);
      float nv = max(dot(n, Vt), 0.), k = 1. - nv;
      float F = .045 + .955 * k * k * k * k * k;
      reflet += lampes(2. * nv * n - Vt, .17) * F * poids * step(.02, nv);
      total += poids;
    }
    reflet = reflet / total * fil * mix(.7, 1.7, force) * 9.5;
    // l'éventail tranche net : très clair dedans, noir dehors
    reflet *= mix(.16, 1.5, smoothstep(.0, .62, dot(reflet, vec3(.333))));
    // plage lisse : un vrai miroir noir
    float nv = max(dot(N, V), 0.);
    vec3 miroir = studio(reflect(-V, N), .035) * (.045 + .955 * pow(1. - nv, 5.)) * mix(1., .06, tour);
    c = mix(reflet, miroir, lisse);
    vec3 fond = vec3(.0045, .0048, .0052) * eclairer(vP, N, o);
    c = c * mix(.30, 1., o.x) * mix(.4, 1., o.y);
    // poussière : tourne avec le disque
    vec2 g = vO.xy * 46.; vec2 id = floor(g); float h = hasard(id + 3.);
    float grain = smoothstep(.07, .02, length(fract(g) - .5 - (vec2(hasard(id + 1.), hasard(id + 2.)) - .5) * .7)) * step(.985, h);
    c += grain * .10 * o.x;
    #ifdef TRANSLUCIDE
      // vinyle coloré : la lumière traverse, plus dense vu de biais, les sillons ombrent la couleur
      float epais = clamp(1. / max(nv, .25), 1., 3.);
      vec3 passe = exp(-uTeinte * epais * mix(.86, 1.25, force) * (1. - lisse * .3));
      float arete = smoothstep(${(RAYON - 0.03).toFixed(3)}, ${RAYON.toFixed(3)}, r);
      vec3 corps = passe * (eclairer(vP, N, o) * .34 + eclairer(vP, -N, vec2(1.)) * .55) * (1. + arete * 1.6);
      gl_FragColor = vec4(corps + c * .9, mix(.66, .95, arete));
    #else
      gl_FragColor = vec4(fond + c, 1.);
    #endif
  }
  ${FIN}
}`;

export function creerDisque({ image, absorbe = null, passes = 16, modele = 33 }) {
  const mat = new ShaderMaterial({
    vertexShader: SOMMET, fragmentShader: fragDisque(MODELES[modele]),
    defines: { PASSES: passes, ...(absorbe ? { TRANSLUCIDE: 1 } : {}) },
    transparent: !!absorbe,
    uniforms: { ...communs, uImage: { value: image }, uMoi: { value: -1 }, uRot: { value: new Matrix3() }, uVitesse: { value: 0 }, uAnneau: { value: modele === 45 ? 0.5 : 0.175 }, uTeinte: { value: new Color(...(absorbe ?? [1, 1, 1])) } },
  });
  return new Mesh(geometrieDisque(modele), mat);
}

/* ---------- Papier de fond ---------- */

export function creerPapier() {
  // sol, grande courbe, mur : un seul rouleau de papier
  const profil = [[34, 0, 0]], z0 = -3.2, rayon = 3.4;
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; profil.push([z0 - Math.sin(a) * rayon, rayon - Math.cos(a) * rayon, a]); }
  profil.push([z0 - rayon, 16, Math.PI / 2]);
  const pos = [], nor = [], idx = [];
  for (const [z, y, a] of profil) for (const x of [-22, 22]) { pos.push(x, y, z); nor.push(0, Math.cos(a), Math.sin(a)); }
  for (let i = 0; i < profil.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("normal", new BufferAttribute(new Float32Array(nor), 3));
  g.setAttribute("uv", new BufferAttribute(new Float32Array((pos.length / 3) * 2), 2));
  g.setAttribute("genre", new BufferAttribute(new Float32Array(pos.length / 3), 1));
  g.setIndex(idx);
  const mat = new ShaderMaterial({
    vertexShader: SOMMET, uniforms: { ...communs, uVert: { value: new Color("#0a6a49") } },
    fragmentShader: /* glsl */ `
    ${GLSL}
    uniform vec3 uVert; varying vec3 vP; varying vec3 vN;
    void main(){
      vec3 N = normalize(vN);
      vec2 o = ombres(vP, -1);
      vec3 L = uCle - vP; float d2 = dot(L, L);
      // la boîte éclaire surtout le centre, les bords du papier tombent dans le noir
      vec2 tache = (vec2(vP.x, mix(vP.y, vP.z, uProf)) - uTache.xy) * uTache.zw;
      float cercle = exp(-dot(tache, tache));
      float cle = (clamp(dot(N, normalize(L)) * .8 + .2, 0., 1.)) * 104. / d2 * mix(.14, 1.35, cercle);
      vec3 lum = vec3(1., .98, .94) * cle * (o.x + passeOmbre) + vec3(.14, .17, .165) * mix(.45, 1., o.y) * mix(.6, 1., cercle);
      float grain = bruit(vP.xz * 60. + vP.y * 60.) * .5 + bruit((vP.xz + vP.y) * 140.) * .5;
      vec3 c = uVert * lum * (.975 + .05 * grain);
      gl_FragColor = vec4(c, 1.);
      ${FIN}
    }`,
  });
  return new Mesh(g, mat);
}


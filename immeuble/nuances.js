// Les matières et la prise de vue, écrites pour la carte graphique.
export const DECODER = /* glsl */ `
vec3 decoder(vec3 c) { vec3 v = c * c; return v / (1.004 - v); }`;

export const MAQUETTE_V = /* glsl */ `
in vec3 info; // matière, pièce, force
in vec2 lum;
in vec3 couleur;
uniform float uCabine;
uniform vec4 uEcart[2]; // pièce, milieu, distance, profondeur : les gens s'écartent quand on entre
#ifdef MOBILE
uniform float uRoule; // une affiche qui se colle : le bas du papier suit après
#endif
out vec3 vN; out vec3 vP; out vec2 vUv; out vec2 vLum; out vec3 vC; flat out vec3 vInfo;
void main() {
  vec3 q = position;
#ifdef MOBILE
  float bas = 1.0 - uv.y; q.z += uRoule * (bas * bas * 1.3 + 0.04 * sin(uv.y * 9.0)); q.y += uRoule * bas * bas * 0.35;
#endif
  if (info.z > 50.0) for (int i = 0; i < 2; i++) if (info.y == uEcart[i].x && q.z > uEcart[i].w) q.x += sign(info.z - 100.0 - uEcart[i].y) * uEcart[i].z;
  vec4 p = modelMatrix * vec4(q, 1.0);
  if (info.y == 14.0) p.y = min(p.y + uCabine, 11.95);
  vP = p.xyz; vN = mat3(modelMatrix) * normal; vUv = uv; vLum = lum; vC = couleur * couleur; vInfo = info;
  gl_Position = projectionMatrix * viewMatrix * p;
}`;

export const MAQUETTE_F = /* glsl */ `
precision highp float;
uniform sampler2D uStudio, uPieces, uPhotos, uGrain;
uniform float uPuissance[16];
uniform vec3 uJour, uFond;
uniform float uFuite, uEnseigne;
#ifdef MOBILE
uniform vec4 uPropre, uRecadre; uniform float uForce; // lumière à soi, recadrage de l'image, éclat
#endif
in vec3 vN; in vec3 vP; in vec2 vUv; in vec2 vLum; in vec3 vC; flat in vec3 vInfo;
layout(location = 0) out vec4 sortie;
${DECODER}
// Le studio vu dans un reflet : une grande boîte à lumière à gauche, un réflecteur à droite.
float studio(vec3 r) {
  float boite = smoothstep(0.62, 0.8, dot(r, normalize(vec3(-0.55, 0.7, 0.6))));
  float bande = smoothstep(0.1, 0.02, abs(r.x - 0.72)) * smoothstep(-0.2, 0.2, r.y);
  return 0.28 + 0.35 * smoothstep(-0.6, 0.9, r.y) + 2.6 * boite + 0.8 * bande;
}
void main() {
  int m = int(vInfo.x + 0.5), piece = int(vInfo.y + 0.5);
  float p = uPuissance[piece];
  vec3 n = normalize(vN), vue = normalize(cameraPosition - vP);
  if (m == 4 && piece == 15) p = vUv.x < uEnseigne ? 1.0 + 0.6 * smoothstep(0.05, 0.0, uEnseigne - vUv.x) * step(uEnseigne, 0.999) : 0.05; // l'enseigne, ampoule par ampoule
#ifdef MOBILE
  p *= uForce * (0.3 + 1.0 * exp(-3.4 * dot((vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.9), (vUv - vec2(0.5, 0.52)) * vec2(1.0, 0.9)))); // plus vive au milieu
#endif
  if (m == 4) { sortie = vec4(min(vC * vInfo.z * p, vec3(2.6)), 1.0); return; }
  vec3 E = decoder(texture(uStudio, vLum).rgb) * uJour, I = decoder(texture(uPieces, vLum).rgb) * p;
#ifdef MOBILE
  E = mix(E, vec3(0.0), uPropre.a); I = mix(I, uPropre.rgb * (0.8 + 0.2 * abs(n.z) + 0.35 * n.y), uPropre.a);
#endif
  vec3 c = vC;
  vec4 g = texture(uGrain, vUv * 0.75), gl = texture(uGrain, vUv * 0.11 + 0.37);
  float px = max(length(dFdx(vUv)), length(dFdy(vUv)));
  vec3 lueur = vec3(0.0);
  if (m == 9) { // la feuille de fond du studio : même teinte que la page, assombrie par l'ombre
    vec3 plein = vec3(1.27, 1.19, 1.12) * 0.94;
    float loin = smoothstep(16.0, 44.0, length((vP.xz - vec2(-2.0, -3.0)) * vec2(0.8, 1.0)));
    vec3 ombre = mix(vec3(dot(decoder(texture(uStudio, vLum).rgb) / plein, vec3(0.333))), vec3(1.0), loin);
    sortie = vec4(uFond * min(ombre, 1.12) + uFond * dot(I, vec3(0.3, 0.5, 0.2)) * vec3(1.2, 0.95, 0.8) * uFuite * (1.0 - loin), 1.0); return;
  }
#ifdef MOBILE
  if (m == 3) c = pow(texture(uPhotos, uRecadre.xy + vUv * uRecadre.zw).rgb, vec3(2.2)) * 0.94;
#else
  if (m == 3) c = pow(texture(uPhotos, vUv).rgb, vec3(2.2)) * 0.94;
#endif
  else if (m == 1 || m == 11) { // bois : fil, puis lames de parquet
    vec4 b = texture(uGrain, vec2(vUv.x * 0.09, vUv.y * 0.9));
    float lame = 0.0;
    if (m == 11) {
      vec2 q = vec2(vUv.x, vUv.y / 0.17); float r = floor(q.y); q.x += fract(sin(r * 91.7) * 437.5) * 1.3;
      float id = fract(sin(r * 17.3 + floor(q.x / 1.3) * 71.1) * 9173.7);
      vec2 bord = vec2(abs(fract(q.x / 1.3) - 0.5) * 1.3, abs(fract(q.y) - 0.5) * 0.17);
      vec2 w = vec2(px) + 0.004;
      lame = max(smoothstep(0.65 - w.x * 2.0, 0.65, bord.x), smoothstep(0.085 - w.y * 1.5, 0.085, bord.y)) * min(1.0, 0.012 / px);
      c *= 0.82 + 0.36 * id;
      b = texture(uGrain, vec2(q.x * 0.1 + id, vUv.y * 0.8 + id * 3.0));
    }
    c *= mix(vec3(0.72, 0.62, 0.5), vec3(1.16, 1.14, 1.1), b.g); c *= 1.0 - 0.55 * lame;
  } else if (m == 10) { // damier
    vec2 q = vUv / 0.55; vec2 f = fract(q); float w = px / 0.55;
    float s = mod(floor(q.x) + floor(q.y), 2.0);
    vec2 t = smoothstep(vec2(0.0), vec2(w * 1.5 + 0.01), f) * smoothstep(vec2(0.0), vec2(w * 1.5 + 0.01), 1.0 - f);
    c = mix(c, vec3(0.07, 0.04, 0.032), s) * (0.9 + 0.2 * gl.r) * mix(0.6, 1.0, t.x * t.y);
  } else if (m == 6) { // carton ondulé vu par la tranche
    float h = 0.321, y = fract(vUv.y / h) - 0.5, a = vUv.x * 13.0, o = sin(a) * 0.36;
    float dy = abs(y - o) / sqrt(1.0 + pow(cos(a) * 1.5, 2.0)), trait = smoothstep(0.075, 0.045, dy), peau = smoothstep(0.42, 0.45, abs(y));
    float net = clamp(0.06 / px - 0.6, 0.0, 1.0) * step(0.5, abs(n.z) + abs(n.x));
    c *= mix(0.9, mix(0.42 + 0.25 * smoothstep(0.3, -0.4, y), 1.14, max(trait, peau)), net) * (0.86 + 0.28 * g.r);
  } else if (m == 5) c *= 0.86 + 0.28 * texture(uGrain, vUv * vec2(3.0, 0.4)).r;
  else if (m == 0) { // papier et plâtre : fibres, petites salissures de colle
    c *= 0.9 + 0.13 * g.r + 0.09 * gl.r;
  }
  vec3 total = c * (E + I);
  // Le relief du papier accroche la lumière rasante.
  if (m == 0 || m == 6) total *= 1.0 + (g.b - 0.5) * 0.34 * clamp(0.02 / px, 0.0, 1.0);
  if (m == 2) {
    vec3 r = reflect(-vue, n); float f = pow(1.0 - max(dot(n, vue), 0.0), 5.0);
    vec3 laiton = mix(vC * 1.25, vec3(1.0), f);
    total = laiton * (studio(r) * E * 0.85 + I * (0.45 + 1.1 * smoothstep(-0.3, 1.0, r.y)));
  } else if (m == 8) {
    vec3 r = reflect(-vue, n); float f = 0.045 + 0.5 * pow(1.0 - max(dot(n, vue), 0.0), 5.0);
    total += f * (studio(r) * E * 0.8 + I * 0.7);
  } else if (m == 10 || m == 11) {
    float f = 0.03 + 0.5 * pow(1.0 - max(dot(n, vue), 0.0), 5.0); total += f * (E * 0.6 + I * 0.8);
  }
  sortie = vec4(total, 1.0);
}`;

export const PLEXI_F = /* glsl */ `
precision highp float;
uniform vec3 uJour;
in vec3 vN; in vec3 vP; in vec2 vUv; in vec2 vLum; in vec3 vC; flat in vec3 vInfo;
layout(location = 0) out vec4 sortie;
void main() {
  vec3 n = normalize(vN), vue = normalize(cameraPosition - vP); if (dot(n, vue) < 0.0) n = -n;
  vec3 r = reflect(-vue, n); float f = 0.05 + 0.9 * pow(1.0 - max(dot(n, vue), 0.0), 4.0);
  float boite = smoothstep(0.55, 0.85, dot(r, normalize(vec3(-0.45, 0.62, 0.64))));
  float bande = smoothstep(0.25, 0.0, abs(r.x + r.y * 0.4 - 0.3));
  vec3 c = uJour * (0.5 + 2.2 * boite + 0.4 * bande);
  float a = clamp(f * (0.6 + 1.6 * boite + 0.5 * bande) + 0.035, 0.0, 0.85);
  sortie = vec4(mix(vC, c, 0.75) * a, a);
}`;

// Une ombre douce ou une flaque de lumière, sur un rectangle.
export const VOILE_F = /* glsl */ `
precision highp float;
uniform vec4 uTon; uniform vec4 uBords; // couleur et densité, fondu des bords gauche, bas, droit, haut
in vec2 vUv; layout(location = 0) out vec4 sortie;
void main() {
  vec2 a = smoothstep(vec2(0.0), uBords.xy, vUv) * smoothstep(vec2(0.0), uBords.zw, 1.0 - vUv);
  float k = a.x * a.y * uTon.a; sortie = vec4(uTon.rgb * k, max(uTon.r, max(uTon.g, uTon.b)) > 0.0 ? 0.0 : k);
}`;

export const PLEIN_V = /* glsl */ `
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// Distance réelle à partir de la profondeur, puis taille du flou.
const FLOU = /* glsl */ `
uniform highp sampler2D uProf; uniform vec2 uPlans; uniform vec4 uNet; // distance nette, marge nette, force, maximum
float distance_(vec2 u) { float z = texture(uProf, u).r * 2.0 - 1.0; if (z > 0.9999) return uNet.x; return 2.0 * uPlans.x * uPlans.y / (uPlans.y + uPlans.x - z * (uPlans.y - uPlans.x)); }
float rond(float d) { float e = d - uNet.x; return clamp(sign(e) * max(abs(e) - uNet.y, 0.0) * uNet.z / d, -uNet.w, uNet.w); }`;

export const PREPARER_F = /* glsl */ `
precision highp float;
uniform sampler2D uImage; in vec2 vUv; layout(location = 0) out vec4 sortie;
${FLOU}
// Au bord d'un objet, on garde la profondeur la plus proche : une ampoule nette ne bave pas dans le flou du mur.
void main() {
  vec2 px = 1.5 / vec2(textureSize(uProf, 0)); float d = distance_(vUv);
  for (int i = 0; i < 4; i++) d = min(d, distance_(vUv + px * vec2(i % 2 * 2 - 1, i / 2 * 2 - 1)));
  sortie = vec4(min(texture(uImage, vUv).rgb, vec3(12.0)), rond(d));
}`;

export const FLOUTER_F = /* glsl */ `
precision highp float;
uniform sampler2D uImage; uniform vec2 uPixel; uniform float uMax; in vec2 vUv; layout(location = 0) out vec4 sortie;
void main() {
  vec4 c = texture(uImage, vUv); vec3 s = c.rgb; float t = 1.0, rc = abs(c.a), plus = rc;
  for (int i = 1; i < 34; i++) {
    float r = sqrt(float(i) / 33.0) * uMax, a = float(i) * 2.39996;
    vec4 e = texture(uImage, vUv + vec2(cos(a), sin(a)) * r * uPixel);
    float re = abs(e.a); if (e.a > c.a + 0.5) re = min(re, rc * 1.5 + 0.3);
    float w = smoothstep(r - 1.0, r + 1.0, re);
    s += mix(s / t, e.rgb, w); t += 1.0; plus = max(plus, re * w);
  }
  sortie = vec4(s / t, plus);
}`;

export const FINIR_F = /* glsl */ `
precision highp float;
uniform sampler2D uImage, uFlou; uniform float uTemps, uExpo, uGrainF, uHalo, uAvecFlou; uniform vec2 uTaille; uniform vec3 uTeinte; in vec2 vUv; layout(location = 0) out vec4 sortie;
${FLOU}
float bruit(vec2 p) { vec3 q = fract(p.xyx * vec3(0.1031, 0.103, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
// Courbe de tirage : blancs doux, couleurs gardées (d'après la courbe neutre de Khronos).
vec3 tirage(vec3 c) {
  float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o * 0.6;
  float p = max(c.r, max(c.g, c.b)); const float d0 = 0.66; if (p < d0) return c;
  float d = 1.0 - d0, q = 1.0 - d * d / (p + d - d0); c *= q / p;
  return mix(c, vec3(q), 1.0 - 1.0 / (0.16 * (p - q) + 1.0));
}
void main() {
  vec3 c = texture(uImage, vUv).rgb;
  if (uAvecFlou > 0.5) { vec4 f = texture(uFlou, vUv); c = mix(c, f.rgb, smoothstep(0.35, 1.4, max(f.a, abs(rond(distance_(vUv)))))); }
  vec3 h = textureLod(uFlou, vUv, 3.0).rgb * 0.45 + textureLod(uFlou, vUv, 4.0).rgb * 0.3 + textureLod(uFlou, vUv, 5.5).rgb * 0.25;
  c = mix(c, h, uHalo);
  vec2 q = vUv - 0.5; c *= uExpo * uTeinte * (1.0 - dot(q, q) * 0.42);
  c = tirage(c);
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  vec2 g = floor(vUv * uTaille); float t = mod(uTemps, 24.0) * 37.0, b = bruit(g + t) + bruit(g + t + 511.0) - 1.0;
  sortie = vec4(c + b * uGrainF, 1.0);
}`;

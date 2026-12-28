// Les matières du décor : bois, pierre, papier, sol, toiles imprimées, encre des noms.
import { AIR, LUMIERES } from "./shaders.js";

/* ---------- Décor bâti (decor.bin) : un seul matériau, le genre est écrit sur chaque sommet ---------- */
export const DECOR_V = AIR + /* glsl */ `
attribute vec4 aMat; attribute vec3 iFeu; varying vec3 vP, vN, vF; varying vec2 vUv; varying vec4 vM;
void main() {
  mat4 m = modelMatrix * instanceMatrix; vec4 p = m * vec4(position, 1.0); vN = normalize(mat3(m) * normal); vUv = uv; vM = vec4(aMat.x, aMat.yzw / 255.0); vF = iFeu;
  // Ce qui est suspendu se balance ; le bambou plie depuis le haut.
  float t = uTemps * 1.1 + iFeu.y * 40.0, l = iFeu.z > 0.0 ? max(-position.y, 0.0) : max(position.y - 1.0, 0.0) * max(position.y - 1.0, 0.0) * 0.02;
  p.xz += abs(iFeu.z) * l * (vec2(sin(t), 0.6 * cos(t * 0.8)) * (0.05 + 0.10 * uVent) + vec2(0.22, 0.05) * uVent);
  vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p;
}`;
export const DECOR_F = AIR + LUMIERES + /* glsl */ `
uniform sampler2D uMatieres, uReflet; uniform mat4 uRefletMat; uniform float uSolBrillant;
varying vec3 vP, vN, vF; varying vec2 vUv; varying vec4 vM;
vec3 pencher(vec3 n, vec3 dx, vec3 dy, vec2 g) { vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); return normalize(abs(det) * n - sign(det) * (g.x * r1 + g.y * r2)); }
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan + 0.004) discard;
  vec3 n = normalize(gl_FrontFacing ? vN : -vN), v = normalize(vP - uVue), alb; int g = int(vM.x + 0.5); float gr = vM.y, ao = vM.z, bout = vM.w, brille = 0.04, feu = 0.0, ht = 0.0, net = 6.0;
  bool bois = g < 3; vec3 tr = vec3(0.0);
  if (bois) {
    vec2 q = vec2(vUv.x / 1.3, vUv.y / 0.55) + vec2(gr * 7.3, gr * 3.7); if (bout > 0.5) q = vec2(length(vUv) * 2.0, 0.3) + gr;
    vec3 t = texture2D(uMatieres, q).rgb; float f = texture2D(uMatieres, q * vec2(2.7, 3.1) + 0.4).r; float b = clamp(t.r * 0.8 + f * 0.25 + (gr - 0.5) * 0.22, 0.0, 1.0); ht = t.g * 0.0022;
    alb = g == 0 ? mix(vec3(0.060, 0.050, 0.042), vec3(0.30, 0.262, 0.225), b * b * 1.1) : g == 1 ? mix(vec3(0.13, 0.062, 0.026), vec3(0.46, 0.285, 0.145), b) : mix(vec3(0.012, 0.008, 0.006), vec3(0.085, 0.056, 0.038), b * b);
    if (g == 0) { float mo = smoothstep(0.55, 0.95, n.y + texture2D(uBruit, vP.xz * 0.8).r * 0.5 - 0.2) * 0.35; alb = mix(alb, vec3(0.055, 0.070, 0.026), mo); }
    brille = g == 1 ? 0.10 : 0.05; if (bout > 0.5) alb *= 0.75;
  } else if (g == 3) {
    vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z; float a = texture2D(uMatieres, vP.zy * 0.9 + gr).b * w.x + texture2D(uMatieres, vP.xz * 0.9 + gr).b * w.y + texture2D(uMatieres, vP.xy * 0.9 + gr).b * w.z, b = texture2D(uMatieres, vP.zy * 3.1).b * w.x + texture2D(uMatieres, vP.xz * 3.1).b * w.y + texture2D(uMatieres, vP.xy * 3.1).b * w.z;
    alb = mix(vec3(0.075, 0.074, 0.072), vec3(0.36, 0.35, 0.325), a * 0.7 + b * 0.45 - 0.08); ht = a * 0.006 + b * 0.002;
    float mo = smoothstep(0.45, 0.85, n.y * 0.7 + a * 0.75 - 0.25 + (1.0 - ao) * 0.3); alb = mix(alb, vec3(0.050, 0.072, 0.022) * (0.5 + b), mo * 0.7); alb *= mix(1.0, 0.6, smoothstep(0.55, 0.15, a) * 0.6);
  } else if (g == 4) { // papier : il laisse passer la lumière
    float f = texture2D(uMatieres, vUv * vec2(1.7, 2.6) + gr).b * 0.5 + texture2D(uMatieres, vUv.yx * vec2(0.6, 4.0)).r * 0.5; alb = vec3(0.80, 0.755, 0.66) * (0.86 + 0.28 * (f - 0.5)); feu = vF.x; tr = alb * (uOmbre * 0.55 + uSoleil * 0.05); net = 0.0; brille = 0.0; feu *= 0.86 + 0.5 * (f - 0.5);
  } else if (g == 5) { float a = texture2D(uMatieres, vP.xy * 3.0).b; alb = mix(vec3(0.05, 0.055, 0.045), vec3(0.10, 0.17, 0.13), a); brille = 0.25; }
  else if (g == 8) { float a = texture2D(uMatieres, vP.xz * vec2(1.1, 2.0)).b, b = texture2D(uMatieres, vP.zx * vec2(4.0, 1.4)).r; alb = mix(vec3(0.030, 0.024, 0.020), vec3(0.15, 0.120, 0.095), a * 0.6 + b * 0.4); alb = mix(alb, vec3(0.05, 0.065, 0.022), smoothstep(0.55, 0.8, a) * max(n.y, 0.0) * 0.8); ht = b * 0.004; }
  else if (g == 9) { float a = texture2D(uMatieres, vec2(vUv.y * 9.0, vUv.x * 0.7)).r, noeud = 0.0; alb = mix(vec3(0.060, 0.088, 0.018), vec3(0.215, 0.235, 0.070), fract(vF.y * 7.7) * 0.6 + a * 0.45); alb = mix(alb, vec3(0.32, 0.27, 0.13), fract(vF.y * 3.1) > 0.82 ? 0.7 : 0.0); brille = 0.12; }
  else { float b = texture2D(uMatieres, vUv * vec2(3.0, 9.0)).r; alb = mix(vec3(0.20, 0.145, 0.075), vec3(0.50, 0.40, 0.24), b); ht = b * 0.003; }
  if (net > 0.0) n = pencher(n, dFdx(vP), dFdy(vP), vec2(dFdx(ht), dFdy(ht)) * (1.0 - smoothstep(6.0, 16.0, length(vP - uVue))));
  float s = portee(vP + n * 0.02), h = 0.5 + 0.5 * n.y; vec3 c = alb * (uOmbre * mix(0.40, 1.12, h) * (0.10 + 0.92 * ao * ao) + uSoleil * max(dot(n, uSoleilDir), 0.0) * s * 0.42 + lampes(vP, n, 0.3) * (0.25 + 0.75 * ao)) + tr * ao;
  float fr = brille + (1.0 - brille) * 0.55 * pow(1.0 - abs(dot(n, v)), 5.0); vec3 r = reflect(v, n);
  if (uSolBrillant > 0.0 && uMiroir > 0.0 && n.y > 0.8 && abs(vP.y - uPlan) < 0.02) { // plancher poli : vrai reflet, adouci
    vec4 pr = uRefletMat * vec4(vP, 1.0); vec2 uv = pr.xy / pr.w * 0.5 + 0.5 + vec2(ht * 6.0, 0.0); vec3 re = vec3(0.0); for (int i = 0; i < 7; i++) re += texture2D(uReflet, uv + vec2(0.0018 * sin(float(i) * 2.4), 0.0060 * (float(i) - 3.0))).rgb; c += re / 7.0 * (0.05 + 0.75 * pow(1.0 - abs(dot(n, v)), 2.6)) * uSolBrillant * (0.6 + 0.4 * ao);
  } else c += ciel(normalize(vec3(r.x, abs(r.y) * 0.8 + 0.05, r.z))) * fr * ao * ao * 0.40 * (net > 0.0 ? 1.0 : 0.0);
  c += alb * uLumChaude * feu; gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

/* ---------- Sol : terre, mousse, dalles, tapis de pétales ---------- */
export const SOL_V = /* glsl */ `attribute vec4 aSol; varying vec3 vP, vN; varying vec4 vS; void main() { vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; vN = normal; vS = aSol; gl_Position = projectionMatrix * viewMatrix * p; }`;
export const SOL_F = AIR + LUMIERES + /* glsl */ `
uniform sampler2D uPetales, uMatieres; uniform float uDalles; varying vec3 vP, vN; varying vec4 vS; // chemin, pétales, mousse, ombre de contact
vec3 pencher(vec3 n, vec3 dx, vec3 dy, vec2 g) { vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); return normalize(abs(det) * n - sign(det) * (g.x * r1 + g.y * r2)); }
vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan) discard;
  vec3 n = normalize(vN), v = normalize(vP - uVue); float l = length(vP - uVue); vec2 p = vP.xz;
  float a = texture2D(uBruit, p * 0.13).r, b = texture2D(uBruit, p * 0.9).g, t = texture2D(uMatieres, p * 0.8).b, t2 = texture2D(uMatieres, p * 2.9 + 0.3).b;
  vec3 terre = mix(vec3(0.060, 0.048, 0.034), vec3(0.20, 0.165, 0.120), t * 0.6 + t2 * 0.5 - 0.05), mousse = mix(vec3(0.030, 0.048, 0.012), vec3(0.095, 0.125, 0.036), b * 0.6 + t2 * 0.5);
  float ch = smoothstep(0.35, 0.65, vS.x + (b - 0.5) * 0.35), ht = t * 0.012 + t2 * 0.005, mo = clamp(vS.z + (a - 0.5) * 0.9, 0.0, 1.0) * (1.0 - ch);
  vec3 alb = mix(terre, mousse, mo); vec3 allee = mix(vec3(0.17, 0.150, 0.125), vec3(0.40, 0.365, 0.315), t * 0.55 + t2 * 0.5); float mouille = 0.0;
  if (uDalles > 0.5 && ch > 0.0) { // pas de pierre irréguliers
    vec2 q = p * vec2(1.25, 1.15), c = floor(q), f = fract(q); float d1 = 9.0, d2 = 9.0; vec2 id = c; for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 g = vec2(i, j), o = 0.5 + 0.38 * (h2(c + g) - 0.5) * 2.0; float d = length(g + o - f); if (d < d1) { d2 = d1; d1 = d; id = c + g; } else d2 = min(d2, d); }
    float bord = smoothstep(0.035, 0.13, d2 - d1 + (t2 - 0.5) * 0.05), k = h2(id + 3.1).x; allee = mix(mix(vec3(0.045, 0.050, 0.026), vec3(0.10, 0.095, 0.055), t2), mix(vec3(0.11, 0.110, 0.108), vec3(0.33, 0.325, 0.31), t * 0.6 + t2 * 0.35 + (k - 0.5) * 0.35), bord); ht = mix(-0.02, t * 0.008 + bord * 0.012, bord); mouille = bord * 0.6;
  }
  alb = mix(alb, allee, ch);
  float rive = smoothstep(0.30, 0.02, vP.y); alb *= mix(1.0, 0.4, rive);
  // Tapis de pétales : par plaques, plus épais au pied des arbres et au bord du chemin.
  vec3 pe = texture2D(uPetales, p * 0.40).rgb, pe2 = texture2D(uPetales, p.yx * 0.31 + 0.37).rgb; float plaque = texture2D(uBruit, p * 0.11 + 0.2).r * 0.7 + texture2D(uBruit, p * 0.47).g * 0.4, dp = clamp(vS.y * (0.25 + 1.5 * smoothstep(0.28, 0.75, plaque)), 0.0, 1.0) * smoothstep(0.5, 0.85, n.y);
  float mp = fwidth(p.x * 410.0) + fwidth(p.y * 410.0), loin = smoothstep(6.0, 24.0, mp), p1 = pe.b * step(pe.r / max(pe.b, 0.05), dp), p2 = pe2.b * step(pe2.r / max(pe2.b, 0.05), dp * 0.8), pet = mix(max(p1, p2), dp * 0.62, loin), gp = mix(p1 > p2 ? pe.g : pe2.g, 0.85, loin);
  n = pencher(n, dFdx(vP), dFdy(vP), vec2(dFdx(ht), dFdy(ht)) * (1.0 - smoothstep(5.0, 15.0, l))); alb = mix(alb, mix(vec3(0.90, 0.60, 0.69), vec3(0.88, 0.47, 0.60), fract(pe.r * 9.0) * (1.0 - loin) + 0.4 * loin) * gp, pet);
  float s = portee(vP), ao = vS.w; vec3 c = alb * (mix(uOmbre, uOmbre * vec3(1.34, 0.98, 0.84), pet) * (0.15 + 0.95 * ao) + uSoleil * (max(dot(n, uSoleilDir), 0.0) * 0.72 + 0.03) * s * ao + lampes(vP, n, 0.15));
  float fr = 0.025 + (0.12 + 0.35 * mouille * uDalles + 0.4 * rive) * pow(1.0 - max(dot(-v, n), 0.0), 5.0); vec3 r = reflect(v, n); c += ciel(normalize(vec3(r.x, abs(r.y) + 0.05, r.z))) * fr * ao * (1.0 - pet) * 0.7;
  gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

/* ---------- Grande toile imprimée : le vent la soulève quand on arrive ---------- */
export const TOILE_V = AIR + /* glsl */ `
uniform vec2 uDim; uniform float uLeve, uGraine; varying vec3 vP, vN; varying vec2 vUv;
vec3 tissu(vec2 u) {
  float s = (1.0 - u.y) * uDim.y, e = s / uDim.y, x = (u.x - 0.5) * uDim.x, t = uTemps, f = 0.25 + uVent + uLeve * 1.2;
  float k = (0.035 + uLeve * 1.05 + 0.10 * uVent) / uDim.y * 1.15, a0 = uLeve * 0.42 + 0.03 * sin(t * 0.8 + uGraine), y = (sin(a0 + k * s) - sin(a0)) / k, z = (cos(a0) - cos(a0 + k * s)) / k, a = a0 + k * s;
  float o = e * (0.050 * sin(x * 2.1 + t * 1.5 + uGraine) + 0.035 * sin(s * 2.4 - t * 2.3 + x) + 0.016 * sin(x * 5.0 - t * 3.0 + s * 3.0)) * (0.55 + 1.5 * f) + 0.020 * sin(x * 9.0 + uGraine) * exp(-s * 1.6) + 0.010 * sin(x * 4.0 + 1.0) * (1.0 - e);
  return vec3(x * (1.0 - 0.012 * sin(e * 3.14)), -y + sin(a) * o, -z + cos(a) * o);
}
void main() { vUv = uv; vec3 p = tissu(uv), a = tissu(uv + vec2(0.01, 0.0)) - p, b = tissu(uv + vec2(0.0, 0.008)) - p; vN = normalize(mat3(modelMatrix) * cross(a, b)); vec4 q = modelMatrix * vec4(p, 1.0); vP = q.xyz; gl_Position = projectionMatrix * viewMatrix * q; }`;
export const TOILE_F = AIR + LUMIERES + /* glsl */ `
uniform sampler2D uPhoto, uTitre, uMatieres; uniform vec4 uCadre; uniform vec2 uDim; uniform float uFilm; varying vec3 vP, vN; varying vec2 vUv;
void main() {
  vec3 n = normalize(vN), v = normalize(vP - uVue); if (dot(n, v) > 0.0) n = -n;
  vec2 m = vec2(vUv.x * uDim.x, (1.0 - vUv.y) * uDim.y); // mètres depuis le coin haut
  float tr = 0.94 + 0.06 * sin(m.x * 900.0) * sin(m.y * 900.0) * (1.0 - smoothstep(2.0, 5.0, length(vP - uVue))), usure = texture2D(uMatieres, m * 0.45).b;
  vec3 lin = vec3(0.86, 0.825, 0.76) * (0.90 + 0.16 * usure) * tr, enc = lin;
  float larg = uDim.x - 0.28, hp = larg / 0.80; vec2 q = vec2((m.x - 0.14) / larg, (m.y - 0.20) / hp);
  float dans = step(0.0, q.x) * step(q.x, 1.0) * step(0.0, q.y) * step(q.y, 1.0);
  vec3 ph = texture2D(uPhoto, q * uCadre.xy + uCadre.zw).rgb; if (uFilm > 0.5) ph = pow(ph, vec3(2.2)); vec3 im = pow(ph, vec3(0.86)) * 0.96 + 0.012; if (dans > 0.5) enc = im * mix(vec3(1.0), lin * 1.12, 0.55);
  float y = (m.y - 0.20 - hp) / (uDim.y - 0.24 - hp); if (y > 0.0 && y < 1.0) enc = mix(enc, vec3(0.035, 0.036, 0.045) * (0.8 + usure * 0.5), texture2D(uTitre, vec2(vUv.x, y)).a * 0.94);
  float ourlet = smoothstep(0.012, 0.0, abs(m.x - 0.06)) + smoothstep(0.012, 0.0, abs(m.x - uDim.x + 0.06)) + smoothstep(0.012, 0.0, abs(m.y - 0.09)) + smoothstep(0.012, 0.0, abs(m.y - uDim.y + 0.07)); enc *= 1.0 - 0.18 * min(ourlet, 1.0);
  float s = portee(vP), ns = dot(n, uSoleilDir), dos = max(-ns, 0.0);
  vec3 c = enc * (uOmbre * vec3(1.12, 1.02, 0.94) * (0.80 + 0.32 * n.y) + uSoleil * (max(ns, 0.0) * 0.40 + (0.10 + 0.55 * dos) * 0.36) * mix(0.35, 1.0, s) + lampes(vP, n, 0.6));
  gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

/* ---------- Photo tirée sur papier, éclairée par derrière ---------- */
export const PLAN_V = /* glsl */ `varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
export const ECRAN_F = AIR + /* glsl */ `
uniform sampler2D uPhoto, uMatieres; uniform vec4 uCadre; uniform float uFeu; uniform vec3 uTeinte; varying vec2 vUv; varying vec3 vP;
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan) discard;
  vec2 q = vec2(vUv.x, 1.0 - vUv.y); vec3 ph = texture2D(uPhoto, q * uCadre.xy + uCadre.zw).rgb; float f = texture2D(uMatieres, vUv * vec2(1.1, 1.7)).b;
  vec2 d = vUv - vec2(0.5, 0.52); float lum = 1.12 - 0.75 * dot(d, d); vec3 papier = vec3(0.93, 0.90, 0.84) * (0.93 + 0.14 * (f - 0.5));
  vec3 c = (ph + 0.010) * papier * (uOmbre * 0.35 + uTeinte * uFeu * lum); gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

/* ---------- Encre : un texte posé dans l'air, sur du bois ou sur l'eau. Le vent le défait. ---------- */
export const ENCRE_F = AIR + /* glsl */ `
uniform sampler2D uTexte; uniform float uVoir, uAir; uniform vec3 uEncre; varying vec2 vUv; varying vec3 vP;
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan) discard;
  float n = texture2D(uBruit, vP.xy * vec2(0.09, 0.21) + vec2(-uTemps * 0.010, 0.0)).r, f = texture2D(uBruit, vP.xy * vec2(0.55, 1.30) - uTemps * 0.02).g, k = 1.0 - uVoir;
  vec2 q = vUv - vec2(k * (0.05 + 0.10 * n), k * 0.05 * (f - 0.4)); float a = texture2D(uTexte, q).a; if (a < 0.01) discard;
  a *= smoothstep(k * 1.25 - 0.22, k * 1.25 + 0.02, n * 0.65 + f * 0.35 + 0.02);
  vec3 c = dansAir(uEncre, vP, uAir * (0.6 + 0.9 * (1.0 - vUv.y) * n)); a *= 1.0 - mur(vP); gl_FragColor = vec4(c * a, a);
}`;

/* ---------- Le logo du soir : des lettres en papier tendu sur un cadre de bois, éclairées dedans ---------- */
export const LETTRES_F = AIR + LUMIERES + /* glsl */ `
uniform sampler2D uMatieres; uniform float uFeu; uniform vec3 uBoite; varying vec3 vN, vP, vO;
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan) discard;
  vec3 n = normalize(vN); float face = step(0.7, abs(n.z)); vec2 q = vO.xy; float f = texture2D(uMatieres, q * 0.42).b, fi = texture2D(uMatieres, q.yx * vec2(0.9, 0.35)).r;
  // Montants réguliers derrière le papier, lampes posées en bas.
  float mt = smoothstep(0.035, 0.0, abs(fract(q.x / 0.62) - 0.5) * 0.62), tv = smoothstep(0.030, 0.0, abs(q.y - uBoite.y * 0.5)); float la = 0.50 + 0.95 * exp(-q.y / uBoite.y * 2.1) + 0.18 * sin(q.x * 1.3 + 2.0) * exp(-q.y * 0.6);
  vec3 pap = vec3(0.90, 0.80, 0.64) * (0.80 + 0.30 * f + 0.10 * fi), c = pap * uLumChaude * uFeu * la * (1.0 - 0.34 * max(mt, tv)) + pap * uOmbre * 0.5;
  vec3 bois = mix(vec3(0.02, 0.014, 0.010), vec3(0.10, 0.065, 0.042), fi); c = mix(bois * (uOmbre + uLumChaude * uFeu * 0.35), c, face);
  gl_FragColor = vec4(dansAir(c, vP, 0.55), 1.0);
}`;
export const LETTRES_V = /* glsl */ `varying vec3 vN, vP, vO; uniform float uEch; void main() { vO = position * uEch; vN = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;

/* ---------- Ombres portées ---------- */
export const OMBRE_FLEUR_F = /* glsl */ `uniform sampler2D uA; varying vec2 vUv; void main() { if (texture2D(uA, vUv).a < 0.45) discard; gl_FragColor = vec4(1.0); }`;
export const OMBRE_F = /* glsl */ `void main() { gl_FragColor = vec4(1.0); }`;

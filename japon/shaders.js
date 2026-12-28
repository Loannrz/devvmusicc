// Tout le dessin de la scène. L'air (ciel et brume) est commun, pour que chaque objet s'y fonde.
export const AIR = /* glsl */ `
uniform vec3 uZenith, uMilieu, uBrume, uHalo, uSoleil, uSoleilDir, uOmbre, uPoids, uVue;
uniform float uDens, uHaut, uTemps, uVent, uMiroir, uPlan; uniform vec2 uMur;
uniform sampler2D uBruit;
vec3 ciel(vec3 d) {
  float h = max(d.y, 0.0);
  vec3 c = mix(uBrume, uMilieu, 1.0 - exp(-h * 5.5));
  c = mix(c, uZenith, smoothstep(0.12, 0.95, h));
  float m = max(dot(d, uSoleilDir), 0.0);
  return c + uHalo * (0.16 * pow(m, 5.0) + 0.34 * pow(m, 36.0) + 0.55 * pow(m, 320.0));
}
// Brume : plus épaisse au ras de l'eau, plus claire vers le soleil.
// Au bout de la vue, un mur de brume cache le lieu suivant tant qu'on en est loin.
float mur(vec3 p) { return smoothstep(uMur.x, uMur.y, length(p.xz - uVue.xz)); }
float voile(vec3 p) {
  if (uMiroir < 0.0) { // dans le reflet, seule la part entre l'eau et l'objet compte
    float y = max(p.y - uPlan, 0.02), l = length(p - uVue) * y / (y + uPlan - uVue.y); return 1.0 - (1.0 - mur(p)) * exp(-uDens * max(l - 5.0, 0.0) * ((1.0 - exp(-y / uHaut)) * uHaut / y * 1.25 + 0.22));
  }
  vec3 v = p - uVue; float l = length(v), dy = v.y / uHaut;
  l = max(l - 6.0, 0.0) * 1.12; float k = abs(dy) < 1e-3 ? 1.0 : (1.0 - exp(-dy)) / dy;
  return 1.0 - (1.0 - mur(p)) * exp(-uDens * max(l - 5.0, 0.0) * (exp(-max(uVue.y, 0.0) / uHaut) * k * 1.25 + 0.22));
}
vec3 dansAir(vec3 c, vec3 p, float part) {
  vec3 d = normalize(p - uVue); d.y = max(d.y, 0.0) * 0.6;
  return mix(c, ciel(normalize(d)), clamp(voile(p) * part, 0.0, 1.0));
}`;
export const VENT = /* glsl */ `
// Balancement : une houle lente, puis le frémissement des rameaux.
vec3 souffle(vec3 p, float flex) {
  float f = flex * flex, t = uTemps;
  float houle = sin(t * 0.7 + p.x * 0.45 + p.z * 0.3) + 0.5 * sin(t * 1.31 + p.x * 0.9 - p.y);
  float fr = sin(t * 3.1 + p.x * 5.0 + p.z * 4.0) * (0.25 + uVent);
  return vec3(houle * (0.018 + 0.07 * uVent) + uVent * 0.10 + fr * 0.008, houle * 0.012 + fr * 0.010 + uVent * 0.03, houle * 0.02) * f;
}`;

// Lumière reçue par le sol, le bois, la pierre et les toiles : ciel, soleil avec ombres portées, lanternes proches.
export const LUMIERES = /* glsl */ `
uniform vec4 uLampes[8]; uniform vec3 uLumChaude; uniform mat4 uOmbreMat; uniform sampler2DShadow uOmbres; uniform float uOmbreForce;
float portee(vec3 p) {
  if (uOmbreForce < 0.01) return 1.0;
  vec3 q = (uOmbreMat * vec4(p, 1.0)).xyz; vec2 b = abs(q.xy - 0.5); float bord = max(b.x, b.y); if (bord > 0.499 || q.z > 0.999) return 1.0;
  float s = 0.0, a = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
  for (int i = 0; i < 7; i++) { float f = float(i), r = sqrt((f + 0.5) / 7.0) * 0.0018; s += texture(uOmbres, vec3(q.xy + vec2(cos(a + f * 2.39996), sin(a + f * 2.39996)) * r, q.z - 0.0012)); }
  return mix(1.0, s / 7.0, uOmbreForce * (1.0 - smoothstep(0.42, 0.499, bord)));
}
vec3 lampes(vec3 p, vec3 n, float rond) {
  float s = 0.0; for (int i = 0; i < 8; i++) { vec3 l = uLampes[i].xyz - p; float d2 = dot(l, l); s += uLampes[i].w * max((dot(n, l) / sqrt(d2 + 1e-4) + rond) / (1.0 + rond), 0.0) / (d2 + 0.18); }
  return uLumChaude * s;
}`;

export const CIEL_V = /* glsl */ `varying vec3 vD; void main() { vD = position; vec4 p = viewMatrix * vec4(position * 300.0 + cameraPosition, 1.0); gl_Position = projectionMatrix * p; gl_Position.z = gl_Position.w * 0.99999; }`;
export const CIEL_F = AIR + /* glsl */ `
varying vec3 vD; uniform sampler2D uNuages; uniform vec4 uNuage;
void main() {
  vec3 d = normalize(vD); vec3 c = ciel(d);
  float a = atan(d.x, -d.z);
  // Nuages calculés en volume : la même image est rééclairée par chaque heure. uNuage : force, teinte basse, soleil haut ou bas.
  float el = asin(clamp(d.y, 0.0, 1.0)), v = (sqrt(0.0625 + 3.0 * el / 1.31) - 0.25) / 1.5;
  vec4 n = texture2D(uNuages, vec2(0.5 + (a + uTemps * 0.0009 + uNuage.w) / 3.6652, 1.0 - v)); vec3 k = n.rgb * n.rgb; float m = max(dot(d, uSoleilDir), 0.0);
  float so = mix(k.r, k.g, uNuage.z); vec3 cn = mix(uMilieu, uBrume, 0.55) * (0.42 + 0.75 * k.b) * uNuage.y + uSoleil * so * (0.10 + 0.22 * pow(m, 4.0)) + uHalo * so * 0.20 * pow(m, 10.0);
  float pr = n.a * uNuage.x * smoothstep(0.0, 0.07, d.y) * smoothstep(1.75, 1.35, abs(a)); cn = mix(cn, uBrume, 0.55 * smoothstep(0.30, 0.02, d.y)); c = mix(c, cn, pr);
  // Deux crêtes boisées, presque effacées.
  for (int i = 0; i < 2; i++) {
    float f = float(i), s = a * (1.6 + f * 1.7) + f * 7.3;
    float y = 0.075 - f * 0.032 + 0.055 * (texture2D(uBruit, vec2(s * 0.10, 0.13 + f * 0.31)).r - 0.5) + 0.010 * (texture2D(uBruit, vec2(s * 1.1, 0.7)).g - 0.5);
    float cr = smoothstep(y + 0.004, y - 0.004, d.y) * smoothstep(-0.02, y, d.y);
    c = mix(c, mix(uZenith, uMilieu, 0.55) * 0.75, cr * (0.16 + 0.14 * f));
  }
  gl_FragColor = vec4(c, 1.0);
}`;

export const FLEUR_V = AIR + VENT + /* glsl */ `
attribute vec4 iPos, iDir, iLum;
uniform vec2 uCoupe; uniform vec4 uLampes[8]; uniform float uAllege;
varying vec2 vUv; varying vec4 vL; varying float vLa, vPr; varying vec4 vA; varying vec2 vA2; varying float vH, vF, vM;
void main() {
  vF = 1.0; vec3 p = iPos.xyz; float genre = iDir.w, s = iLum.x;
  p += souffle(p, iPos.w);
  float h = fract(sin(dot(iPos.xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453); vH = h;
  // De loin, moins de touffes mais un peu plus grandes : l'oeil ne voit pas la différence.
  float dl = length(p.xz - uVue.xz), part = mix(1.0, uAllege, smoothstep(9.0, 32.0, dl)), h2 = fract(h * 57.31); if (genre < 250.0) s *= smoothstep(part + 0.03, part - 0.03, h2) * pow(part, -0.36);
  vec2 q = position.xy; vec2 t = position.xy + 0.5;
  float ang = (h - 0.5) * 0.7 + 0.10 * uVent * iPos.w * sin(uTemps * 4.0 + h * 40.0);
  vec2 taille;
  if (genre >= 250.0) { // herbe
    taille = vec2(0.44) * s; ang = 0.10 * uVent * sin(uTemps * 2.0 + p.x); if (h > 0.5) t.x = 1.0 - t.x; q.y += 0.48; p.y -= 0.02;
    t.y = 1.0 - t.y; vUv = (vec2(1024.0 + 512.0 * step(0.45, fract(h * 7.0)), 1536.0) + 3.0 + t * 506.0) / 2048.0;
  }
#ifdef FEUILLES
  else {
    vec3 dv = mat3(viewMatrix) * iDir.xyz; dv.y *= uMiroir; taille = vec2(0.68) * s; ang = clamp(dv.x, -1.0, 1.0) * 0.9 + (h - 0.5) * 0.5 + 0.14 * uVent * sin(uTemps * 2.6 + h * 40.0); q.y -= 0.42; if (h > 0.5) t.x = 1.0 - t.x; t.y = 1.0 - t.y;
    float k = genre > 60.0 ? 3.0 : floor(fract(h * 13.7) * 3.0); if (k > 2.5) { q.y += 0.84; ang = 0.0; } vUv = (vec2(mod(k, 2.0), floor(k / 2.0)) * 512.0 + 3.0 + t * 506.0) / 1024.0;
  }
#else
  else if (genre >= 128.0) { // rameau
    vec3 dv = mat3(viewMatrix) * iDir.xyz; dv.y *= uMiroir;
    float sens = dv.x < 0.0 ? -1.0 : 1.0; if (sens < 0.0) t.x = 1.0 - t.x;
    ang = sens * clamp(atan(dv.y, abs(dv.x)), -1.05, 0.85) + (h - 0.5) * 0.25 + 0.06 * uVent * iPos.w * sin(uTemps * 3.0 + h * 40.0);
    taille = vec2(0.64 * mix(0.62, 1.0, length(dv.xy)), 0.32) * s;
    vF = t.x; float k = floor(fract(h * 13.7) * 5.0); t.y = 1.0 - t.y;
    vUv = (vec2(mod(k, 2.0) * 1024.0, 512.0 + floor(k * 0.5) * 512.0) + 3.0 + t * vec2(1018.0, 506.0)) / 2048.0;
  } else { // touffe
    taille = vec2(0.116) * s * 1.18; if (h > 0.5) t.x = 1.0 - t.x; t.y = 1.0 - t.y;
    float k = floor(fract(h * 17.3) * 16.0); if (k > 12.5) k = floor(fract(h * 91.0) * 11.0);
    vUv = (vec2(mod(k, 8.0), floor(k / 8.0)) * 256.0 + 2.0 + t * 252.0) / 2048.0;
  }
#endif
  q *= taille; float c = cos(ang), z = sin(ang); q = vec2(q.x * c - q.y * z, q.x * z + q.y * c);
  vec4 v = viewMatrix * vec4(p, 1.0); v.xy += vec2(q.x, q.y * uMiroir);
  // La brume est la même sur tout un rameau : on la calcule ici, une fois par coin.
  vec3 w = p + vec3(0.0, q.y, 0.0), dr = normalize(w - uVue); vL = iLum; vA2 = vec2(smoothstep(0.08, 0.92, iLum.w), smoothstep(0.0, 0.85, iLum.y)); vM = pow(max(dot(dr, uSoleilDir), 0.0), 6.0);
  dr.y = max(dr.y, 0.0) * 0.6; vA = vec4(ciel(normalize(dr)), clamp(voile(w), 0.0, 1.0));
  vPr = smoothstep(uCoupe.x, uCoupe.y, -v.z) * (1.0 - mur(w));
  float la = 0.0; for (int i = 0; i < 8; i++) { vec3 l = uLampes[i].xyz - p; la += uLampes[i].w / (dot(l, l) + 0.30); } vLa = la * (0.35 + 0.65 * iLum.y);
  gl_Position = projectionMatrix * v;
  if (vPr < 0.01 || s < 0.02 || (uMiroir < 0.0 && p.y < uPlan)) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const FLEUR_F = AIR + /* glsl */ `
uniform sampler2D uA, uB; uniform float uFlou; uniform vec3 uLumChaude, uFleur;
varying vec2 vUv; varying vec4 vL; varying float vLa, vPr; varying vec4 vA; varying vec2 vA2; varying float vH, vF, vM;
void main() {
  vec4 a = texture2D(uA, vUv, uFlou); 
#ifdef FEUILLES
  bool herbe = true;
#else
  bool herbe = vUv.x > 0.5 && vUv.y > 0.75; if (herbe) a.rgb = mix(vec3(dot(a.rgb, vec3(0.33))), a.rgb, 0.6) * 0.75;
#endif
  float al = min(a.a * 1.22, 1.0) * smoothstep(0.03, 0.16, vF) * smoothstep(0.985, 0.88, vF < 0.9999 ? vF : 0.0) * vPr; if (al < 0.012) discard;
  vec3 b = texture2D(uB, vUv, uFlou).rgb;
  float l = dot(a.rgb, vec3(0.3, 0.55, 0.15)); if (herbe) b *= 0.35;
  vec3 teinte = mix(vec3(1.0, 0.97, 0.98), a.rgb / max(l, 0.02), 0.62);
  // Chaque bouquet a sa nuance, du blanc rosé au rose soutenu.
  vec3 nuance = herbe ? vec3(1.0) : mix(vec3(1.05, 1.0, 1.0), vec3(1.0, 0.80, 0.88), vH * vH);
  vec3 ciel0 = herbe ? uOmbre : uFleur;
  vec3 c = a.rgb * nuance * ciel0 * mix(vec3(1.0, 0.80, 0.88), vec3(1.0), vA2.x) * (0.07 + 1.16 * vA2.x * vA2.x);
  vec3 trav = pow(teinte, vec3(1.5)) * nuance * b.r * vA2.y * uPoids.x * (0.42 + 0.85 * vM);
  c += uSoleil * (trav * 0.60 + teinte * nuance * (b.g * vL.z * uPoids.y + b.b * vL.w * uPoids.z) * 0.55);
  c += uLumChaude * vLa * (a.rgb * nuance * 0.55 + (herbe ? vec3(0.0) : teinte * nuance * b.r * 0.22));
  gl_FragColor = vec4(mix(c, vA.rgb, vA.a) * al, al);
}`;

export const BOIS_V = AIR + VENT + /* glsl */ `
attribute vec4 lum; varying vec2 vUv; varying vec3 vN, vP, vL; varying float vFin; uniform float uRive;
void main() {
  vUv = uv; vL = lum.xyz; vFin = lum.w; vN = normalize(mat3(modelMatrix) * normal);
  vec4 p = modelMatrix * vec4(position, 1.0);
  if (uRive < 0.5) { float y = p.y - max(modelMatrix[3].y - 0.35, 0.0), b = exp(-max(y - 0.12, 0.0) * 3.6); p.xz += vN.xz * b * (0.10 + 0.10 * sin(atan(vN.z, vN.x) * 5.0 + p.x * 9.0)); vL *= 1.0 - 0.75 * exp(-max(y - 0.15, 0.0) * 4.0); }
  if (uRive < 0.5) p.xyz += souffle(p.xyz, lum.w * 1.2);
  vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p;
}`;
export const BOIS_F = AIR + LUMIERES + /* glsl */ `
uniform sampler2D uEcorce, uRelief, uPetales; uniform float uRive, uFinesse; uniform vec3 uTroncs[6], uFleur;
varying vec2 vUv; varying vec3 vN, vP, vL; varying float vFin; // vFin : 0 au tronc, 1 au bout des rameaux
vec3 pencher(vec3 n, vec3 dx, vec3 dy, vec2 g) { vec3 r1 = cross(dy, n), r2 = cross(n, dx); float det = dot(dx, r1); return normalize(abs(det) * n - sign(det) * (g.x * r1 + g.y * r2)); }
void main() {
  if ((uMiroir < 0.0 && vP.y < uPlan) || vFin > uFinesse) discard;
  vec3 n = normalize(vN), v = normalize(vP - uVue), alb; float mouille = 0.0, petale = 0.0, spec = 1.0;
  if (uRive < 0.5) {
    vec3 e = texture2D(uEcorce, vUv).rgb; vec3 r = texture2D(uRelief, vUv).xyz * 2.0 - 1.0;
    vec3 dx = dFdx(vP), dy = dFdy(vP); vec2 ux = dFdx(vUv), uy = dFdy(vUv);
    vec3 T = dx * uy.y - dy * ux.y; T = normalize(T - n * dot(n, T) + 1e-5); vec3 B = cross(n, T);
    n = normalize(n * max(r.z, 0.3) + (T * r.x + B * r.y) * 1.5);
    float g = dot(e, vec3(0.33)); alb = mix(vec3(g), e, 0.55) * vec3(0.20, 0.165, 0.16) * (0.30 + 1.6 * g);
    // Mousse et lichen sur le dessus.
    float mo = smoothstep(0.35, 0.9, vN.y + texture2D(uBruit, vP.xz * 0.9).r - 0.45) * 0.55; alb = mix(alb, vec3(0.045, 0.055, 0.022) * (0.6 + g * 2.0), mo);
  } else {
    vec3 w = pow(abs(n), vec3(3.0)); w /= w.x + w.y + w.z;
    vec4 q = texture2D(uBruit, vP.yz * 0.55) * w.x + texture2D(uBruit, vP.xz * 0.55) * w.y + texture2D(uBruit, vP.xy * 0.55) * w.z;
    vec4 f = texture2D(uBruit, vP.yz * 3.3) * w.x + texture2D(uBruit, vP.xz * 3.3) * w.y + texture2D(uBruit, vP.xy * 3.3) * w.z;
    float ht = (q.g * 0.030 + f.g * 0.010); n = pencher(n, dFdx(vP), dFdy(vP), vec2(dFdx(ht), dFdy(ht)));
    vec3 roche = mix(vec3(0.055, 0.056, 0.060), vec3(0.17, 0.165, 0.16), q.r * 0.6 + f.r * 0.6 - 0.12);
    vec3 terre = mix(vec3(0.028, 0.022, 0.015), vec3(0.075, 0.068, 0.036), f.r);
    alb = mix(roche, terre, vUv.x); mouille = smoothstep(0.22, 0.02, vP.y - q.r * 0.12); alb *= mix(1.0, 0.38, mouille);
    float mo = smoothstep(0.55, 0.95, n.y + q.g * 0.5 - 0.15) * (1.0 - mouille); alb = mix(alb, vec3(0.040, 0.058, 0.018) * (0.5 + f.r), mo * 0.75);
    vec3 pe = texture2D(uPetales, vP.xz * 0.40).rgb; { float dp = mix(0.12, 0.30 + 0.75 * q.g * q.g, vUv.x) * smoothstep(0.45, 0.85, n.y), mp = fwidth(vP.x * 410.0) + fwidth(vP.z * 410.0); petale = mix(pe.b * step(pe.r / max(pe.b, 0.05), dp), dp * 0.40, smoothstep(6.0, 22.0, mp)); } ; alb = mix(alb, vec3(0.88, 0.50, 0.62) * mix(pe.g, 0.8, 0.3), petale);
    spec = 0.55 + 1.6 * mouille;
  }
  float cote = 0.5 + 0.5 * n.y, ao = vL.z;
  if (uRive > 0.5) for (int i = 0; i < 6; i++) ao *= 1.0 - 0.8 * exp(-max(length(vP.xz - uTroncs[i].xy) - uTroncs[i].z, 0.0) * 2.2);
  vec3 c = alb * (uOmbre * mix(0.35, 1.15, cote) * (0.12 + 0.9 * ao * ao) + uSoleil * max(dot(n, uSoleilDir), 0.0) * vL.x * 0.42 + lampes(vP, n, 0.25) * (0.3 + 0.7 * ao));
  // Au coeur des fleurs, le bois prend leur lumière rose : jamais un trait noir qui flotte.
  if (uRive < 0.5) c = mix(c, uFleur * vec3(0.125, 0.078, 0.080) * (0.20 + 13.0 * alb.g), 0.8 * smoothstep(0.90, 0.35, ao) * mix(0.15, 1.0, smoothstep(0.06, 0.30, vFin)));
  // Bois et pierre mouillés : ils renvoient le ciel au ras du regard.
  float fr = 0.03 + (uRive > 0.5 ? 0.50 : 0.22) * pow(1.0 - abs(dot(n, v)), 5.0); vec3 r = reflect(v, n);
  c += ciel(normalize(vec3(r.x, abs(r.y) * 0.8 + 0.02, r.z))) * fr * ao * (0.45 + 0.4 * vL.x) * spec * (1.0 - petale);
  gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

export const EAU_V = /* glsl */ `varying vec3 vP; void main() { vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;
export const EAU_F = AIR + /* glsl */ `
uniform sampler2D uReflet, uPetales; uniform float uCalme; uniform mat4 uRefletMat; varying vec3 vP;
vec2 onde(vec2 p) { return (texture2D(uBruit, p * vec2(0.10, 0.22) + vec2(0.004, 0.011) * uTemps).ba - 0.5) + 0.6 * (texture2D(uBruit, p * vec2(0.31, 0.72) - vec2(0.012, 0.007) * uTemps).ba - 0.5) + (0.25 + 1.5 * uVent) * (texture2D(uBruit, p * vec2(1.3, 2.1) + vec2(0.05, 0.02) * uTemps).ba - 0.5); }
void main() {
  vec3 v = vP - uVue; float l = length(v); v /= l;
  // Des zones lisses et des zones ridées, comme sous une petite brise.
  float zone = smoothstep(0.35, 0.75, texture2D(uBruit, vP.xz * vec2(0.018, 0.05) + uTemps * 0.002).r);
  vec2 o = onde(vP.xz) * mix(0.35, 1.0, zone) * uCalme;
  vec3 n = normalize(vec3(o.x * 0.05, 1.0, o.y * 0.09));
  vec4 pr = uRefletMat * vec4(vP, 1.0); vec2 uv = pr.xy / pr.w * 0.5 + 0.5; float proche = 1.0 / (1.0 + l * 0.05);
  vec2 dec = vec2(o.x * 0.035, o.y * 0.14) * proche * (0.35 + 0.65 * smoothstep(0.0, 14.0, l));
  vec3 re = texture2D(uReflet, uv + dec).rgb * 0.5 + texture2D(uReflet, uv + dec * 1.9 + vec2(0.0, 0.004)).rgb * 0.28 + texture2D(uReflet, uv + dec * 0.4 - vec2(0.0, 0.006)).rgb * 0.22;
  float f = 0.03 + 0.97 * pow(1.0 - max(dot(-v, n), 0.0), 4.2);
  vec3 fond = mix(vec3(0.008, 0.014, 0.017), uMilieu * vec3(0.05, 0.075, 0.09), 0.6);
  vec3 c = mix(fond, re * 0.94, f);
  // Pétales posés sur l'eau : des radeaux que le courant étire.
  vec2 der = vec2(uTemps * 0.012, uTemps * 0.006), p = vP.xz + 0.25 * (texture2D(uBruit, vP.xz * 0.05 + der * 0.1).rg - 0.5);
  float mip = fwidth(vP.x * 410.0) + fwidth(vP.z * 410.0); float rad = texture2D(uBruit, (vP.xz - der) * vec2(0.045, 0.085) + 0.37).r * 0.75 + texture2D(uBruit, (vP.xz - der) * vec2(0.21, 0.33)).r * 0.35;
  float densite = smoothstep(0.50, 0.76, rad) * 0.85 + 0.016; densite *= smoothstep(46.0, 16.0, l) * mix(0.25, 1.0, uCalme);
  vec2 pu = (p - der) * 0.40; vec3 pe = texture2D(uPetales, pu).rgb;
  float loin = smoothstep(6.0, 22.0, mip), pet = mix(pe.b * smoothstep(densite, densite - 0.05, pe.r / max(pe.b, 0.05)), densite * 0.72, loin);
  vec3 cp = vec3(0.88, 0.64, 0.71) * mix(pe.g, 0.85, loin) * (uOmbre * 0.72 + uSoleil * (0.05 * uPoids.x + 0.35 * uPoids.y));
  c = mix(c * (1.0 - 0.25 * pet), cp, pet * 0.94);
  c = dansAir(c, vP, 1.0); vec3 h = normalize(vec3(v.x, 0.0, v.z)); gl_FragColor = vec4(mix(c, ciel(h), smoothstep(50.0, 100.0, l)), 1.0);
}`;

export const NAPPE_F = AIR + /* glsl */ `
// Une nappe de brume qui glisse au ras de l'eau.
varying vec3 vP; uniform float uForce, uGraine;
void main() {
  if (uMiroir < 0.0) discard;
  vec2 q = vP.xy * vec2(0.035, 0.11) + vec2(uTemps * 0.004 * (1.0 + uGraine) + uGraine, uGraine * 1.7);
  float n = texture2D(uBruit, q).r * 0.65 + texture2D(uBruit, q * 2.7 - uTemps * 0.003).g * 0.45;
  float a = smoothstep(0.28, 0.85, n) * exp(-max(vP.y - 0.15, 0.0) * 1.05) * smoothstep(-0.02, 0.5, vP.y) * uForce * clamp(uDens * 34.0, 0.0, 1.0);
  vec3 d = normalize(vP - uVue); d.y = 0.0; vec3 c = ciel(normalize(d)) * 1.03; gl_FragColor = vec4(c * a, a);
}`;

export const LOGO_F = AIR + /* glsl */ `
varying vec2 vUv; varying vec3 vP; uniform sampler2D uLogo; uniform float uEfface;
void main() {
  if (uMiroir < 0.0 && vP.y < uPlan) discard;
  float a = texture2D(uLogo, vUv).a; if (a < 0.01) discard;
  float n = texture2D(uBruit, vP.xy * vec2(0.05, 0.16) + uTemps * 0.004).r;
  vec3 c = mix(uZenith * 0.10, uMilieu * 0.16, 0.5);
  c = dansAir(c, vP, 0.36 + 0.55 * (n - 0.4) * exp(-vUv.y * 1.5));
  a *= mix(smoothstep(-0.10, 0.42, vUv.y + (n - 0.5) * 0.35), 1.0, 0.30);
  a *= smoothstep(uEfface - 0.12, uEfface + 0.12, n * 0.9 + vUv.y * 0.12 + 0.02);
  gl_FragColor = vec4(c * a, a);
}`;
export const LOGO_V = /* glsl */ `varying vec2 vUv; varying vec3 vP; void main() { vUv = uv; vP = (modelMatrix * vec4(position, 1.0)).xyz; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0); }`;


export const PETALE_V = AIR + /* glsl */ `
attribute vec4 iA, iB; uniform vec3 uBoite, uCentre; uniform float uDerive, uTaillePetale; varying vec3 vP, vN; varying vec2 vQ; varying float vK;
void main() {
  // Trajectoire : chute lente, portance en feuille morte, vrille, et rafales accumulées dans uDerive.
  float k = iB.x, t = uTemps * mix(0.75, 1.3, k) + iB.y * 50.0;
  vec3 p = iA.xyz * uBoite;
  p.x += uDerive * mix(0.7, 1.5, k) + 0.16 * uTemps + sin(t * 1.3) * 0.16 + sin(t * 0.47) * 0.30;
  p.y -= uTemps * mix(0.20, 0.42, k) - uDerive * 0.16 * k + cos(t * 2.6) * 0.045;
  p.z += uDerive * 0.12 + cos(t * 0.9) * 0.20;
  p = mod(p - uCentre + uBoite * 0.5, uBoite) - uBoite * 0.5 + uCentre;
  vec3 ax = normalize(vec3(sin(iB.z * 40.0), 0.6 * cos(iB.z * 71.0), cos(iB.z * 40.0)));
  float a = t * mix(1.1, 3.2, iB.w) + uDerive * 2.0, c = cos(a), s = sin(a);
  vec3 q = position * uTaillePetale * mix(0.8, 1.2, iB.w), n = normal;
  q = q * c + cross(ax, q) * s + ax * dot(ax, q) * (1.0 - c); n = n * c + cross(ax, n) * s + ax * dot(ax, n) * (1.0 - c);
  vP = p + q; vN = n; vQ = uv; vK = k; gl_Position = projectionMatrix * viewMatrix * vec4(vP, 1.0);
  if (vP.y < uPlan + 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
}`;
export const PETALE_F = AIR + /* glsl */ `
varying vec3 vP, vN; varying vec2 vQ; varying float vK; uniform vec4 uLampes[8]; uniform vec3 uLumChaude, uFleur;
void main() {
  vec3 n = normalize(vN), v = normalize(vP - uVue); float ns = dot(n, uSoleilDir), nv = dot(n, v);
  float tr = max(ns * sign(nv), 0.0), rf = max(-ns * sign(nv), 0.0), m = max(dot(v, uSoleilDir), 0.0);
  vec3 t = mix(vec3(0.94, 0.72, 0.78), vec3(0.90, 0.52, 0.63), vK * 0.7 + 0.3 * (1.0 - vQ.y));
  float vein = 0.93 + 0.07 * cos((vQ.x - 0.5) * 60.0);
  float la = 0.0; for (int i = 0; i < 8; i++) { vec3 l = uLampes[i].xyz - vP; la += uLampes[i].w / (dot(l, l) + 0.25); }
  vec3 c = t * uFleur * (0.62 + 0.3 * abs(n.y)) + uSoleil * (t * t * tr * 0.34 * uPoids.x * vein * (0.5 + pow(m, 5.0)) + t * rf * 0.22 * (uPoids.y + uPoids.z));
  c += t * uLumChaude * la * 0.5; gl_FragColor = vec4(dansAir(c, vP, 1.0), 1.0);
}`;

/* ---------- Image finale ---------- */
export const PLEIN_V = /* glsl */ `varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export const FLOU_F = /* glsl */ `
// Flou d'objectif du premier plan : un disque, pas une tache.
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uPas;
void main() { vec4 s = texture2D(uTex, vUv); float w = 1.0; for (int i = 1; i < 26; i++) { float f = float(i), r = sqrt(f / 26.0), a = f * 2.39996; vec4 c = texture2D(uTex, vUv + vec2(cos(a), sin(a)) * r * uPas); float k = 1.0 + 1.2 * dot(c.rgb, vec3(0.33)); s += c * k; w += k; } gl_FragColor = s / w; }`;
export const BAISSE_F = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uPas; uniform float uSeuil;
void main() { vec3 c = texture2D(uTex, vUv).rgb * 0.5; for (int i = 0; i < 4; i++) { vec2 d = vec2(i < 2 ? -1.0 : 1.0, mod(float(i), 2.0) * 2.0 - 1.0); c += texture2D(uTex, vUv + d * uPas).rgb * 0.125; }
 float l = max(c.r, max(c.g, c.b)); if (uSeuil > 0.0) c *= smoothstep(uSeuil, uSeuil * 2.5, l) * min(1.0, 6.0 / max(l, 1e-3)); gl_FragColor = vec4(c, 1.0); }`;
export const MONTE_F = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex, uBase; uniform vec2 uPas;
void main() { vec3 c = vec3(0.0); for (int i = 0; i < 8; i++) { float a = float(i) * 0.7854; c += texture2D(uTex, vUv + vec2(cos(a), sin(a)) * uPas * 1.4).rgb * 0.09; } c += texture2D(uTex, vUv).rgb * 0.28; gl_FragColor = vec4(texture2D(uBase, vUv).rgb + c * 0.85, 1.0); }`;
export const RAYONS_F = /* glsl */ `
// Les rayons du soleil dans la brume, arrêtés par les branches et par les lettres.
varying vec2 vUv; uniform sampler2D uTex; uniform vec2 uAstre; uniform float uVoir;
float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main() { vec2 d = (uAstre - vUv) / 26.0 * 0.85, p = vUv + d * h(gl_FragCoord.xy); vec3 s = vec3(0.0); float k = 1.0; for (int i = 0; i < 26; i++) { s += texture2D(uTex, p).rgb * k; k *= 0.95; p += d; } gl_FragColor = vec4(s / 26.0 * uVoir * smoothstep(-0.42, 0.02, vUv.y - uAstre.y), 1.0); }`;
export const FINAL_F = /* glsl */ `
varying vec2 vUv; uniform sampler2D uScene, uAvant, uEclat, uRayons; uniform sampler2D uBruit; uniform float uExpo, uGrain, uFondu, uTemps; uniform vec4 uVoiles; uniform float uPied; uniform vec3 uTon, uFonduTon; uniform float uOmbrage;
float h(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec3 agx(vec3 v) {
  const mat3 A = mat3(0.842479062253094, 0.0423282422610123, 0.0423756549057051, 0.0784335999999992, 0.878468636469772, 0.0784336, 0.0792237451477643, 0.0791661274605434, 0.879142973793104);
  const mat3 B = mat3(1.19687900512017, -0.0528968517574562, -0.0529716355144438, -0.0980208811401368, 1.15190312990417, -0.0980434501171241, -0.0990297440797205, -0.0989611768448433, 1.15107367264116);
  v = A * v; v = clamp((log2(max(v, 1e-10)) + 12.47393) / (4.026069 + 12.47393), 0.0, 1.0);
  vec3 x2 = v * v, x4 = x2 * x2; v = 15.5 * x4 * x2 - 40.14 * x4 * v + 31.96 * x4 - 6.868 * x2 * v + 0.4298 * x2 + 0.1191 * v - 0.00232;
  // Tirage : un peu plus de contraste et de couleur, ombres bleutées, lumières chaudes.
  float l = dot(v, vec3(0.2126, 0.7152, 0.0722)); v = pow(max(v, 0.0), vec3(1.42)); v = mix(vec3(dot(v, vec3(0.2126, 0.7152, 0.0722))), v, 1.28);
  v += (1.0 - smoothstep(0.0, 0.45, l)) * vec3(-0.004, 0.002, 0.014) + smoothstep(0.55, 1.0, l) * vec3(0.012, 0.003, -0.012);
  return clamp(B * v, 0.0, 1.0);
}
void main() {
  vec4 av = texture2D(uAvant, vUv); vec3 c = texture2D(uScene, vUv).rgb * (1.0 - av.a) + av.rgb;
  vec3 e = texture2D(uEclat, vUv).rgb; c = c + e * 0.055 + texture2D(uRayons, vUv).rgb * 0.26;
  vec2 q = vUv - 0.5; c *= 1.0 - 0.42 * dot(q, q) * 1.6;
  c = agx(c * uExpo * 1.62); c = max(c - 0.045, 0.0) / 0.955;
  // Une brume ou une ombre se dépose sous les textes. uVoiles : gauche, droite, bas, haut. uOmbrage : en plein jour, une ombre qui assombrit le sol sans effacer sa matière.
  float n = texture2D(uBruit, vUv * vec2(0.55, 0.42) + uTemps * 0.0016).r - 0.5; vec2 u = vUv + n * vec2(0.16, 0.12);
  float vo = 1.0 - (1.0 - uVoiles.x * smoothstep(0.60, 0.16, u.x)) * (1.0 - uVoiles.y * smoothstep(0.40, 0.84, u.x)) * (1.0 - uVoiles.z * smoothstep(uPied, uPied * 0.27, u.y)), vh = uVoiles.w * smoothstep(0.80, 0.97, vUv.y + n * 0.04);
  c = mix(mix(c, uTon, vo), c * mix(vec3(1.0), vec3(0.20, 0.21, 0.28), vo), uOmbrage); c = mix(c, uTon, vh); c = mix(c, uFonduTon, uFondu);
  float g = h(gl_FragCoord.xy + uGrain * 613.0) + h(gl_FragCoord.xy * 1.7 + uGrain * 317.0) - 1.0, l = dot(c, vec3(0.33));
  c += g * 0.028 * (1.0 - 0.6 * l); gl_FragColor = vec4(c, 1.0);
}`;

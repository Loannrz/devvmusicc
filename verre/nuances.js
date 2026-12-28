// Tout le calcul de la lumière. Chaque rayon est suivi à travers la masse du verre :
// il entre, rebondit à l'intérieur, perd sa couleur selon l'épaisseur, puis ressort vers la photo, le sol ou le studio.

const DOMAINE = "vec2(2.0, 1.25)"; // la zone couverte par chaque lettre dans la texture des formes

export const plein = /* glsl */ `
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

// 1. Formes : distance au bord (r) et distance adoucie, sans arête au milieu (g).
export const formes = /* glsl */ `
precision highp float;
in vec2 vUv; out vec4 sortie;
uniform highp sampler2D uSeg; uniform int uN; uniform float uRayon;
void main() {
  vec2 p = (vUv - 0.5) * ${DOMAINE};
  float d = 1e9, s = 1.0, q = 0.0;
  for (int i = 0; i < uN; i++) {
    vec4 g = texelFetch(uSeg, ivec2(i, 0), 0);
    vec2 e = g.zw - g.xy, w = p - g.xy;
    vec2 b = w - e * clamp(dot(w, e) / dot(e, e), 0.0, 1.0);
    d = min(d, dot(b, b));
    bvec3 c = bvec3(p.y >= g.y, p.y < g.w, e.x * w.y > e.y * w.x);
    if (all(c) || all(not(c))) s = -s;
    float l = length(e), x = dot(w, e) / l;
    float h2 = max(dot(w, w) - x * x, 1e-6), A = -x, B = l - x;
    q += (B / sqrt(h2 + B * B) - A / sqrt(h2 + A * A)) / h2;
  }
  d = sqrt(d);
  sortie = vec4(s * d - uRayon, s < 0.0 ? sqrt(2.0 / max(q, 1e-6)) + uRayon : max(uRayon - d, 0.0), 0.0, 1.0);
}`;

// 2. Le studio : des boîtes de lumière et des panneaux noirs, comme pour photographier du verre.
export const boite = {
  sommets: /* glsl */ `out vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  pixels: /* glsl */ `
precision highp float; in vec2 vUv; out vec4 sortie; uniform vec3 uCouleur; uniform float uCreux, uForce;
void main() {
  vec2 b = abs(vUv - 0.5) * 2.0;
  float bord = smoothstep(1.0, 0.94, max(b.x, b.y));
  if (uCreux > 0.0) { // boîte de lumière : vive en haut au centre, elle s'éteint en dégradé
    float coeur = exp(-2.4 * uCreux * dot(b, b)) * (0.12 + 0.88 * vUv.y * vUv.y);
    sortie = vec4(uCouleur * coeur, smoothstep(0.0, 0.3, coeur)) * uForce * smoothstep(1.0, 0.72, max(b.x, b.y));
  } else sortie = vec4(uCouleur * bord, bord);
}`,
};

// 3. La matière, commune à l'image et aux caustiques.
const matiere = /* glsl */ `
uniform highp sampler2D uFormes;
uniform mat4 uInv[4]; uniform mat4 uMat[4];
uniform vec3 uDemi[4]; uniform vec4 uBulles[20];
uniform float uBombe, uBiseau, uTemps, uOnde, uIndice;


float maxDoux(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }

float masse(int i, vec3 p) {
  vec2 q = clamp(p.xy / ${DOMAINE} + 0.5, 0.003, 0.997);
  vec2 f = textureLod(uFormes, (q + vec2(i & 1, i >> 1)) * 0.5, 0.0).rg;
  float u = 1.0 - min(f.y / 0.26, 1.0);
  float b = abs(p.z) - (uDemi[i].z - uBombe * u * u);
  // Les graves : la masse entière ondule.
  if (uOnde > 0.001) b += uOnde * 0.016 * sin(p.y * 13.0 + p.x * 5.0 - uTemps * 7.0);
  float d = maxDoux(f.x, b, 0.012);
  return maxDoux(d, (f.x + b + uBiseau) * 0.7071, 0.012);
}

vec3 normale(int i, vec3 p) {
  const vec2 e = vec2(1.0, -1.0) * 0.0035;
  vec3 n = normalize(e.xyy * masse(i, p + e.xyy) + e.yyx * masse(i, p + e.yyx) + e.yxy * masse(i, p + e.yxy) + e.xxx * masse(i, p + e.xxx));
  // Verre coulé : la face arrière garde de très légères ondulations.
  float face = smoothstep(0.75, 0.98, abs(n.z)) * (p.z < 0.0 ? 1.0 : 0.22);
  vec2 v = vec2(sin(p.y * 6.1 + 1.7 * sin(p.x * 3.3 + float(i))), sin(p.x * 5.3 + 1.9 * sin(p.y * 4.1 + float(i) * 2.0)));
  n.xy += v * 0.028 * face;
  // Le son : une onde très fine qui traverse la masse.
  if (uOnde > 0.001) n.xy += uOnde * 0.05 * cos(length(p.xy - vec2(-0.6, -0.4)) * 46.0 - uTemps * 9.0) * normalize(p.xy + vec2(0.6, 0.41));
  return normalize(n);
}

// Première lettre touchée. dedans = le rayon part de l'intérieur du verre.
int chercher(vec3 ro, vec3 rd, int sauf, out vec3 pl, out vec3 dl, out float tt, out bool dedans) {
  int qui = -1; tt = 1e9; dedans = false;
  for (int i = 0; i < 4; i++) {
    if (i == sauf || uDemi[i].z < 0.001) continue; // bloc hors champ
    vec3 o = (uInv[i] * vec4(ro, 1.0)).xyz, d = mat3(uInv[i]) * rd;
    vec3 inv = 1.0 / d, a = -o * inv, k = abs(inv) * (uDemi[i] + 0.004);
    vec3 n1 = a - k, n2 = a + k;
    float t0 = max(max(n1.x, n1.y), max(n1.z, 0.0));
    float t1 = min(min(n2.x, n2.y), n2.z);
    if (t1 < t0 || t0 > tt) continue;
    float t = t0; bool ok = false;
    if (t0 == 0.0 && masse(i, o) < 0.0) { qui = i; tt = 0.0; pl = o; dl = d; dedans = true; continue; }
    for (int j = 0; j < PAS_DEHORS; j++) {
      float m = masse(i, o + d * t);
      if (m < 0.0012) { ok = true; break; }
      t += max(m, 0.0015);
      if (t > t1) break;
    }
    if (ok && t < tt) { qui = i; tt = t; pl = o + d * t; dl = d; dedans = false; }
  }
  return qui;
}

float reflet(float c) { float x = 1.0 - clamp(c, 0.0, 1.0), y = x * x; return 0.04 + 0.96 * y * y * x; }

// Trajet dans la masse. p et d entrent puis ressortent en repère local ; n = normale de sortie ; renvoie la longueur parcourue.
float traverser(int i, inout vec3 p, inout vec3 d, out vec3 n, out bool sorti, out vec3 dedans) {
  float long_ = 0.0; sorti = false; n = vec3(0.0, 0.0, 1.0); dedans = d;
  for (int r = 0; r < REBONDS; r++) {
    float t = 0.004;
    for (int j = 0; j < PAS_DEDANS; j++) {
      float m = -masse(i, p + d * t);
      if (m < 0.0008) break;
      t += max(m, 0.0015);
    }
    if (r == 0) for (int j = 0; j < 5; j++) { // petites bulles d'air
      vec4 b = uBulles[i * 5 + j];
      vec3 oc = p - b.xyz; float k = dot(oc, d), dd = dot(oc, oc) - k * k;
      if (k < 0.0 && dd < b.w * b.w && -k < t) {
        vec3 h = p + d * (-k - sqrt(b.w * b.w - dd)), nb = (h - b.xyz) / b.w, x = refract(d, nb, uIndice);
        d = dot(x, x) < 0.5 ? reflect(d, nb) : normalize(d + 2.0 * (x - d));
        p = b.xyz + (dot(x, x) < 0.5 ? nb : d) * (b.w + 0.002);
        t = 0.004;
        for (int l = 0; l < PAS_DEDANS; l++) { float m = -masse(i, p + d * t); if (m < 0.0008) break; t += max(m, 0.0015); }
        break;
      }
    }
    p += d * t; long_ += t;
    n = normale(i, p); dedans = d;
    vec3 s = refract(d, -n, uIndice);
    if (dot(s, s) > 0.5) { d = s; sorti = true; break; }
    d = reflect(d, n); p -= n * 0.004;
  }
  return long_;
}`;

// 4. Caustiques : des dizaines de milliers de rayons du soleil traversent le verre et retombent au sol.
export const caustiqueSommets = /* glsl */ `
precision highp float; precision highp int;
#define PAS_DEHORS 26
#define PAS_DEDANS 18
#define REBONDS 3
${matiere}
uniform vec3 uSoleil, uVerre; uniform vec4 uSol; uniform int uCote, uGraine; uniform float uTaillePoint;
out vec3 vC;
float hasard(int n) { n = (n << 13) ^ n; n = n * (n * n * 15731 + 789221) + 1376312589; return float(n & 0x7fffffff) / 2147483647.0; }
void main() {
  gl_PointSize = uTaillePoint; gl_Position = vec4(9.0); vC = vec3(0.0);
  int id = gl_VertexID / 2, i = id & 3, g = id >> 2; id += uGraine * 40503;
  vec2 u = (vec2(g % uCote, g / uCote) + vec2(hasard(id), hasard(id + 7919))) / float(uCote) - 0.5;
  vec3 z = normalize(uSoleil + 0.07 * (vec3(hasard(id + 31), hasard(id + 57), hasard(id + 83)) - 0.5));
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), z)), y = cross(z, x);
  vec3 o = (uMat[i] * vec4(0.0, 0.0, 0.0, 1.0)).xyz + (x * u.x * 2.1 + y * u.y * 1.7);
  vec3 ro = o + z * 4.0, rd = -z, pl, dl, n, de; float t; bool ded, ok;
  if (chercher(ro, rd, -1, pl, dl, t, ded) != i) return;
  vec3 but, c = vec3(1.0);
  if ((gl_VertexID & 1) == 0) { but = o - z * o.y / z.y; c = vec3(-1.0); }
  else {
    n = normale(i, pl); c *= 1.0 - reflet(-dot(dl, n));
    dl = refract(dl, n, 1.0 / uIndice); pl -= n * 0.004;
    float l = traverser(i, pl, dl, n, ok, de);
    if (!ok) return;
    c *= exp(-uVerre * l) * (1.0 - reflet(-dot(dl, -n)));
    vec3 p = (uMat[i] * vec4(pl, 1.0)).xyz, d = mat3(uMat[i]) * dl;
    if (d.y > -0.03) return;
    but = p - d * p.y / d.y;
  }
  vC = c;
  gl_Position = vec4((but.xz - uSol.xy) / uSol.zw, 0.0, 1.0);
}`;
export const caustiquePixels = /* glsl */ `
precision highp float; in vec3 vC; out vec4 sortie; uniform float uPoids;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float g = exp(-3.0 * dot(q, q)); sortie = vec4(vC * g * uPoids, 1.0); }`;

export const voile = /* glsl */ `precision highp float; out vec4 sortie; uniform float uPart; void main() { sortie = vec4(0.0, 0.0, 0.0, uPart); }`;

// 5. L'image.
export const image = /* glsl */ `
precision highp float; precision highp int; precision highp samplerCube;
in vec2 vUv; out vec4 sortie;
${matiere}
uniform samplerCube uStudio;
uniform sampler2D uPortrait, uPhoto, uVideo, uMots; uniform highp sampler2D uCaustique;
uniform vec2 uTaille, uJit, uDecal; uniform vec3 uCam; uniform mat3 uVue; uniform float uFocale;
uniform vec4 uRPortrait, uRPhoto, uRVideo, uRMots; // x, y du centre, demi-largeur, demi-hauteur
uniform float uZPortrait, uZPhoto, uZVideo, uZMots, uAPortrait, uAPhoto, uAVideo, uAMots, uNuit, uDense, uPalier, uPapier, uMotsAuSol, uCache;
uniform float uDedans;
uniform vec3 uVerre, uEncre, uSoleil; uniform vec4 uSol;

#define NUIT vec3(0.0055, 0.0105, 0.021)
// La nuit avance de gauche à droite, comme une ombre portée. 0 = éclairé, 1 = éteint.
float ombre(vec3 v) {
  float a = clamp(atan(v.x, max(-v.z, 0.001)) + 0.3 * v.y / length(v), -0.8, 0.8), f = mix(-0.95, 0.95, clamp(uNuit / 0.72, 0.0, 1.0));
  return smoothstep(f + 0.14, f - 0.14, a);
}
vec3 baisse(vec3 jour, vec3 nuit, float o) { return mix(jour * uPalier, nuit, pow(vec3(o), vec3(0.45, 0.62, 0.9))); }

vec3 fond(vec3 d) {
  float h = d.y;
  vec3 jour = mix(vec3(0.775, 0.815, 0.85), vec3(0.52, 0.595, 0.67), smoothstep(0.0, 0.65, h));
  vec3 nuit = mix(NUIT, vec3(0.002, 0.004, 0.010), smoothstep(-0.1, 0.5, h));
  return baisse(mix(jour, vec3(0.87, 0.905, 0.93), uPapier), nuit, ombre(d));
}

vec3 studio(vec3 d) { vec4 e = textureLod(uStudio, d, 0.0); return fond(d) * (1.0 - e.a) + e.rgb * mix(vec3(1.0), vec3(0.36, 0.58, 0.95), smoothstep(0.5, 0.75, uNuit)); }

vec4 lire(sampler2D s, vec2 uv, float lod) { return uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0 ? vec4(0.0) : textureLod(s, uv, lod); }
vec4 brut(vec4 c) { return vec4(pow(c.rgb / max(c.a, 0.004), vec3(2.2)) * c.a, c.a); } // le détourage garde un bord propre

vec3 sol(vec3 p, vec3 d) {
  float o = ombre(p - uCam);
  vec3 base = baisse(mix(vec3(0.775, 0.815, 0.85), vec3(0.87, 0.905, 0.93), uPapier), NUIT, o);
  if (uMotsAuSol > 0.5) { // la date est imprimée sur la feuille
    vec2 uv = (vec2(p.x, -p.z) - uRMots.xy) / uRMots.zw * 0.5 + 0.5; vec2 t = vec2(textureSize(uMots, 0));
    float lod = log2(max(t.y / (2.0 * uRMots.w) * distance(p, uCam) / (uFocale * uTaille.y * 0.5), 1.0));
    base = mix(base, uEncre, lire(uMots, uv, lod).r * uAMots);
  }
  vec2 q = (p.xz - uSol.xy) / uSol.zw;
  vec3 c = abs(q.x) < 1.0 && abs(q.y) < 1.0 ? textureLod(uCaustique, q * 0.5 + 0.5, 0.0).rgb : vec3(0.0);
  c *= smoothstep(1.0, 0.8, max(abs(q.x), abs(q.y)));
  vec3 bleu = vec3(0.40, 0.49, 0.58);
  vec3 lum = bleu + (1.0 - bleu) * max(1.0 + c, 0.0); // ombre bleue, soleil blanc
  if (uAPortrait > 0.0) { // l'ombre douce de la personne et son reflet dans le sol
    float s = (uZPortrait - p.z) / uSoleil.z, haut = log2(float(textureSize(uPortrait, 0).y)) - 9.0; vec3 k = p + uSoleil * max(s, 0.0);
    if (s > -0.1) {
      vec2 uv = (k.xy - uRPortrait.xy) / uRPortrait.zw * 0.5 + 0.5; float a = 0.0;
      for (int j = 0; j < 4; j++) a += lire(uPortrait, uv + (vec2(j & 1, j >> 1) - 0.5) * 0.05 * (0.4 + max(s, 0.0)), haut + 3.0 + 1.2 * max(s, 0.0)).a * 0.25;
      lum *= 1.0 - (1.0 - bleu) * 0.95 * a * uAPortrait;
    }
    float t = (uZPortrait - p.z) / d.z; vec3 m = p + vec3(d.x, -d.y, d.z) * t;
    if (t > 0.0) { vec4 r = brut(lire(uPortrait, (m.xy - uRPortrait.xy) / uRPortrait.zw * 0.5 + 0.5, haut + 2.0 + m.y * 2.0)); base = mix(base, r.rgb, r.a * uAPortrait * 0.2 * exp(-m.y * 1.4)); }
  }
  lum = mix(lum, 1.0 + 26.0 * max(c, 0.0) * vec3(0.55, 0.8, 1.0) * smoothstep(0.55, 1.0, uNuit), o);
  vec3 lueur = vec3(0.0);
  if (uCache > 0.5 && uAPhoto > 0.0) { // la photo du club se reflète dans le sol ciré
    float t = (uZPhoto - p.z) / d.z; vec3 m = p + vec3(d.x, -d.y, d.z) * t;
    if (t > 0.0) lueur = lire(uPhoto, (m.xy - uRPhoto.xy) / uRPhoto.zw * 0.5 + 0.5, 2.5 + 2.5 * m.y).rgb * uAPhoto * 0.42 * exp(-m.y * 1.5);
  }
  return base * lum + lueur;
}

vec4 cadre(sampler2D s, vec4 r, float z, vec3 o, vec3 d, float px, vec2 taille, out vec2 uv) {
  float t = (z - o.z) / d.z; uv = vec2(-1.0);
  if (t < 0.0 || o.y + d.y * t < 0.0) return vec4(0.0);
  uv = (o.xy + d.xy * t - r.xy) / r.zw * 0.5 + 0.5;
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
  float lod = log2(max(taille.y / (2.0 * r.w) * px * (t + distance(o, uCam)), 1.0));
  return textureLod(s, uv, lod);
}

// Tout ce qui n'est pas du verre, vu depuis o dans la direction d.
vec3 monde(vec3 o, vec3 d, bool direct) {
  vec3 col = direct ? fond(d) : studio(d);
  if (d.y < -0.0005) {
    float t = -o.y / d.y; vec3 p = o + d * t;
    float loin = smoothstep(3.5, 15.0, length(p.xz - vec2(0.0, 1.0)));
    col = mix(sol(p, d), fond(vec3(d.x, 0.0, d.z)), loin);
  }
  if (d.z < -0.0005) {
    float px = 1.0 / (uFocale * uTaille.y * 0.5); vec2 uv; vec4 c;
    if (uAVideo > 0.0) { c = cadre(uVideo, uRVideo, uZVideo, o, d, direct ? px : px * 3.0, vec2(textureSize(uVideo, 0)), uv); if (uv.x >= 0.0) { c.rgb = pow(c.rgb, vec3(2.2)); col = mix(col, max(c.rgb * 1.35, col * 0.8), c.a * uAVideo * smoothstep(0.0, 0.22, min(uv.x, 1.0 - uv.x)) * smoothstep(1.0, 0.85, uv.y)); } }
    if (uAMots > 0.0 && uMotsAuSol < 0.5) { c = cadre(uMots, uRMots, uZMots, o, d, px, vec2(textureSize(uMots, 0)), uv); col = mix(col, uEncre, c.r * uAMots); }
    if (uAPhoto > 0.0) { c = cadre(uPhoto, uRPhoto, uZPhoto, o, d, px, vec2(textureSize(uPhoto, 0)), uv); c.rgb *= uCache > 0.5 ? 1.45 : 1.0 - 0.96 * ombre(o + d * (uZPhoto - o.z) / d.z - uCam); // la nuit, la photo du club éclaire la salle
      col = mix(col, c.rgb, c.a * uAPhoto); }
    if (uAPortrait > 0.0) {
      c = cadre(uPortrait, uRPortrait, uZPortrait, o, d, px, vec2(textureSize(uPortrait, 0)), uv);
      c = brut(c) * uAPortrait;
      col = col * (1.0 - c.a) + c.rgb;
    }
  }
  return col;
}

vec3 rendu(vec3 ro, vec3 rd) {
  vec3 T = vec3(1.0), plus = vec3(0.0); int sauf = -1; bool touche = false;
  for (int k = 0; k < TRAVERSEES; k++) {
    vec3 p, d, n, de; float t; bool dedans, ok;
    int i = chercher(ro, rd, sauf, p, d, t, dedans);
    if (i < 0) break;
    touche = true;
    mat3 M = mat3(uMat[i]);
    if (!dedans) {
      n = normale(i, p);
      float F = reflet(-dot(d, n));
      vec3 w = (uMat[i] * vec4(p + n * 0.004, 1.0)).xyz;
      if (k == 0) plus += T * F * vec3(0.62, 0.86, 1.08) * monde(w, M * reflect(d, n), false);
      T *= 1.0 - F;
      d = refract(d, n, 1.0 / uIndice); p -= n * 0.004;
    }
    float l = traverser(i, p, d, n, ok, de);
    T *= exp(-uVerre * uDense * l);
    ro = (uMat[i] * vec4(p + n * 0.003, 1.0)).xyz; rd = M * d; sauf = i;
    if (!ok) { T *= 0.55; break; }
    T *= 1.0 - reflet(dot(d, n));
#ifdef DISPERSION
    // Les couleurs ne se séparent qu'au ras des biseaux.
    float bord = smoothstep(0.985, 0.9, abs(n.z)) * 0.0105 * (1.0 - uDedans) + 0.002;
    vec3 dr = refract(de, -n, uIndice - bord), db = refract(de, -n, uIndice + bord);
    vec3 a, b; float tt; bool x;
    if (k == TRAVERSEES - 1 || chercher(ro, rd, i, a, b, tt, x) < 0) {
      vec3 v = monde(ro, rd, false);
      if (dot(dr, dr) > 0.5) v.r = mix(v.r, monde(ro, M * dr, false).r, 0.5);
      if (dot(db, db) > 0.5) v.b = mix(v.b, monde(ro, M * db, false).b, 0.5);
      return plus + T * v;
    }
#endif
  }
  return plus + T * monde(ro, rd, !touche);
}

void main() {
  vec2 q = (gl_FragCoord.xy + uJit - 0.5 * uTaille) / (0.5 * uTaille.y) - uDecal;
  vec3 rd = normalize(uVue * vec3(q, -uFocale));
  vec3 c = rendu(uCam, rd);
  c = min(c, vec3(6.0));
  sortie = vec4(c / (1.0 + max(max(c.r, c.g), c.b) * 0.25), 1.0); // compressé pour une moyenne stable
}`;

// 6. Moyenne des images successives : arêtes nettes et lisses, sans scintillement.
export const lissage = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 sortie;
uniform sampler2D uNeuf, uAvant; uniform float uPart;
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); vec3 c = texelFetch(uNeuf, p, 0).rgb, a = c, b = c, m = c, m2 = c * c;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    if (x == 0 && y == 0) continue;
    vec3 v = texelFetch(uNeuf, clamp(p + ivec2(x, y), ivec2(0), textureSize(uNeuf, 0) - 1), 0).rgb;
    m += v; m2 += v * v;
  }
  m /= 9.0; vec3 e = sqrt(max(m2 / 9.0 - m * m, 0.0)) * 1.25;
  vec3 h = clamp(texelFetch(uAvant, p, 0).rgb, m - e, m + e);
  sortie = vec4(mix(h, c, uPart), 1.0);
}`;

export const tirage = /* glsl */ `
precision highp float; in vec2 vUv; out vec4 sortie; uniform sampler2D uImage; uniform float uGrain;
void main() {
  vec3 c = texture(uImage, vUv).rgb; c /= max(1.0 - max(max(c.r, c.g), c.b) * 0.25, 0.05);
  c = mix(c, 1.0 - exp(-(c - 0.78) / 0.22) * 0.22, step(0.78, c)); // les blancs s'arrondissent sans brûler
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uGrain * 5.588, vec2(0.06711056, 0.00583715))));
  sortie = vec4(c + (g - 0.5) / 160.0, 1.0);
}`;

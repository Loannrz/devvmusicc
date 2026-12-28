import{d as i,s as ut,t as b}from"./attente-Ch10UVHc.js";import{n as dt,r as e,t as a}from"./three.module-CUl_KRVv.js";import{a as o,i as s,n as c,r as l,t as u}from"./sections--bTZgKmu.js";import{c as d,o as f,t as p}from"./commun-DMQgZZs3.js";import{$ as ee,$r as te,A as ne,F as re,Fi as m,Fr as ie,Gt as ae,Hn as oe,L,Ma as se,Qi as ce,Rn as le,Rt as ue,U as de,Wn as g,Wr as et,Yt as tt,ar as nt,do as rt,ea as it,ft as at,j as ot,jr as st,jt as ct,rr as lt,so as _,zi as v}from"./three.core-BkSFlTer.js";var y=342,t=(e,t,n,r,i=40)=>Array.from({length:i},(a,o)=>{let s=(o+1)/i,c=1-s;return[0,1].map(i=>c*c*c*e[i]+3*c*c*s*t[i]+3*c*s*s*n[i]+s*s*s*r[i])}),n=[[[0,342],[175.9,342],[364.6,341],...t([364.6,341],[430,335.7],[485.8,295],[510.6,234.6]),[513.9,226.5],[513.9,115.5],[510.2,106.4],...t([510.2,106.4],[485.1,46.2],[429.4,6.1],[363.7,1]),[175.8,0],[0,0]],[[161,100],[225.3,100],...t([225.3,100],[298.3,100],[298.5,100],[314.4,108.2],14),...t([314.4,108.2],[325.1,113.8],[337.9,126.4],[343.2,136.5],14),...t([343.2,136.5],[364.3,177.2],[346,224.3],[303.5,238.8],34),[295.5,241.6],[161,242]]],r=[[[514,342],[956,342],[956,242],[675,242],[675,201],[816,201],[816,141],[675,141],[675,100],[939.7,100],[892.6,0],[514,0]]],x=[[[1053.5,342],[1214.2,342],[1342.9,68.7],[1342.9,0],[1194.3,0],[1133.6,146.4],[1073,0],[892.6,0]]],S=[[[1472.5,342],[1633.2,342],[1794,0],[1613.3,0],[1552.6,146.4],[1492,0],[1342.9,0],[1342.9,68.7]]],en=.012,C=[n,r,x,S].map(e=>{let t=e[0].map(e=>e[0]),n=Math.min(...t),r=Math.max(...t),i=(n+r)/2;return{segments:e.flatMap((e,t)=>{let n=e.map(([e,t])=>[(e-i)/y,(y/2-t)/y]);return(e=>e.reduce((t,[n,r],i)=>{let[a,o]=e[(i+1)%e.length];return t+n*o-a*r},0)/2)(n)>0!=(t===0)&&(n=n.reverse()),(n=function(e,t){let n=e.length;return e.map((r,i)=>{let a=e[(i+n-1)%n],o=e[(i+1)%n],s=[r[0]-a[0],r[1]-a[1]],c=[o[0]-r[0],o[1]-r[1]],l=Math.hypot(...s),u=Math.hypot(...c),d=[-s[1]/l,s[0]/l],f=[-c[1]/u,c[0]/u],p=t/(1+d[0]*f[0]+d[1]*f[1]);return[r[0]+(d[0]+f[0])*p,r[1]+(d[1]+f[1])*p]})}(n,en)).map((e,t)=>[...e,...n[(t+1)%n.length]])}),x:(i-897)/y,demi:(r-n)/2/y}}),w=`vec2(2.0, 1.25)`,tn=`
out vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,nn=`
precision highp float;
in vec2 vUv; out vec4 sortie;
uniform highp sampler2D uSeg; uniform int uN; uniform float uRayon;
void main() {
  vec2 p = (vUv - 0.5) * ${w};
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
}`,rn={sommets:`out vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,pixels:`
precision highp float; in vec2 vUv; out vec4 sortie; uniform vec3 uCouleur; uniform float uCreux, uForce;
void main() {
  vec2 b = abs(vUv - 0.5) * 2.0;
  float bord = smoothstep(1.0, 0.94, max(b.x, b.y));
  if (uCreux > 0.0) { // boîte de lumière : vive en haut au centre, elle s'éteint en dégradé
    float coeur = exp(-2.4 * uCreux * dot(b, b)) * (0.12 + 0.88 * vUv.y * vUv.y);
    sortie = vec4(uCouleur * coeur, smoothstep(0.0, 0.3, coeur)) * uForce * smoothstep(1.0, 0.72, max(b.x, b.y));
  } else sortie = vec4(uCouleur * bord, bord);
}`},T=`
uniform highp sampler2D uFormes;
uniform mat4 uInv[4]; uniform mat4 uMat[4];
uniform vec3 uDemi[4]; uniform vec4 uBulles[20];
uniform float uBombe, uBiseau, uTemps, uOnde, uIndice;


float maxDoux(float a, float b, float k) { float h = max(k - abs(a - b), 0.0) / k; return max(a, b) + h * h * k * 0.25; }

float masse(int i, vec3 p) {
  vec2 q = clamp(p.xy / ${w} + 0.5, 0.003, 0.997);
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
}`,an=`
precision highp float; precision highp int;
#define PAS_DEHORS 26
#define PAS_DEDANS 18
#define REBONDS 3
${T}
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
}`,on=`
precision highp float; in vec3 vC; out vec4 sortie; uniform float uPoids;
void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float g = exp(-3.0 * dot(q, q)); sortie = vec4(vC * g * uPoids, 1.0); }`,sn=`precision highp float; out vec4 sortie; uniform float uPart; void main() { sortie = vec4(0.0, 0.0, 0.0, uPart); }`,cn=`
precision highp float; precision highp int; precision highp samplerCube;
in vec2 vUv; out vec4 sortie;
${T}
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
}`,ln=`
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
}`,un=`
precision highp float; in vec2 vUv; out vec4 sortie; uniform sampler2D uImage; uniform float uGrain;
void main() {
  vec3 c = texture(uImage, vUv).rgb; c /= max(1.0 - max(max(c.r, c.g), c.b) * 0.25, 0.05);
  c = mix(c, 1.0 - exp(-(c - 0.78) / 0.22) * 0.22, step(0.78, c)); // les blancs s'arrondissent sans brûler
  c = mix(c * 12.92, 1.055 * pow(max(c, 0.0), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  float g = fract(52.9829189 * fract(dot(gl_FragCoord.xy + uGrain * 5.588, vec2(0.06711056, 0.00583715))));
  sortie = vec4(c + (g - 0.5) / 160.0, 1.0);
}`,{MathUtils:dn,Matrix4:er,Vector2:tr,Vector3:E,Vector4:D}=e,O=new at(new Uint8Array(4),1,1);O.needsUpdate=!0;var nr=e=>e?[[-.66,1.52],[.73,1.52],[-.665,.5],[.655,.5]]:C.map((e,t)=>[e.x+(t-1.5)*.014,.5]),rr=e=>e?[.4,.33]:[.4,.36],k=8192,A=document.createElement(`canvas`).getContext(`2d`),j=(e,t)=>`${e} ${t}px Archivo, "Arial Narrow", Arial`,ir=(e,t)=>(A.font=j(t,100),A.measureText(e).width/100),M=`800 ultra-expanded`,N=`800 ultra-condensed`,P=`300 normal`,ar=()=>i(Promise.all([M,N,P].map(e=>document.fonts.load(`${e} 100px Archivo`,`DEVV 0123`)))).catch(()=>{});function F(e,{vide:t=.45,large:n,enColonne:r=!1,interligne:i=.76,jambage:a=0}={}){let o=Math.max(...e.map(e=>e.textes.length))*i+.06+a,s=0,c=e.map(e=>{let r=Math.max(...e.textes.map(t=>ir(t,e.p))),i=n??r+t,a={x:s+i/2,l:r};return s+=i,a}),l=r?Math.max(...c.map(e=>e.l))+.1:s,u=r?e.length*(n??1):o;return{L:l,H:u,places:c,dessiner:t=>{let a=Math.min(t,k/l,k/u),o=document.createElement(`canvas`),s=o.getContext(`2d`);o.width=Math.round(l*a),o.height=Math.round(u*a),s.fillStyle=`#000`,s.fillRect(0,0,o.width,o.height),s.fillStyle=`#fff`,s.textAlign=`center`,e.forEach((e,t)=>{s.font=j(e.p,a);let l=r?o.width/2:c[t].x*a,u=r?(t+.5)*(n??1)*a+.345*a:.75*a;e.textes.forEach((e,t)=>s.fillText(e,l,u+t*i*a))});let d=new L(o);return d.format=v,d.generateMipmaps=!0,d}}}var I=async e=>createImageBitmap(await i(fetch(e).then(e=>e.blob())));async function or(e,{l:t,h:n,pasX:r=t,pasY:i=n,parRang:a=e.length}){let o=document.createElement(`canvas`),s=o.getContext(`2d`),c=Math.min(1,k/(r*a),k/(i*Math.ceil(e.length/a)));t*=c,n*=c,r*=c,i*=c,o.width=r*a,o.height=i*Math.ceil(e.length/a);for(let[o,c]of e.entries()){let e=await I(c),l=t/n,u=Math.min(e.height,e.width/l),d=u*l;s.drawImage(e,(e.width-d)/2,(e.height-u)/2,d,u,o%a*r+(r-t)/2,Math.floor(o/a)*i+(i-n)/2,t,n),e.close()}let l=new L(o);return l.colorSpace=ce,l.premultiplyAlpha=!0,l.generateMipmaps=!0,l}var sr={droit:e=>e,doux:e=>(1-Math.cos(e*Math.PI))/2,part:e=>e*e*(2-e),arrive:e=>1-(1-e)**3},h=[`haut`,`annees`,`clubs`,`artistes`,`dates`,`sons`,`equipe`,`booking`],R={haut:{fin:.8},annees:{debut:.08,fin:.9},clubs:{debut:.03,fin:.86},artistes:{debut:.05,fin:.88},sons:{debut:0,fin:.78},equipe:{debut:0,fin:.74},booking:{fin:2}},z=9,cr=e=>e?{x:1.48,y:1.267}:{x:1.43,y:1},B=e=>e?2.35:3.15,lr=e=>{let t=e.lastIndexOf(` `);return t<0?[``,e]:[e.slice(0,t),e.slice(t+1)]};function ur({styles:e,annees:t,noms:n,jours:r,email:i,roles:a},o){return{styles:F(e.map((e,t)=>({textes:[e],p:[M,N,P,N][t%4]})),{vide:.42}),annees:F(t.map(e=>({textes:o?[e.slice(0,2),e.slice(2)]:[e],p:N})),{large:o?2.35:3.3}),noms:F(n.map((e,t)=>({textes:[e],p:e.length<6?M:t%2?N:`300 condensed`})),{vide:o?1.4:1.1,jambage:.2}),jours:F(r.map(e=>({textes:[e],p:N})),{enColonne:!0,large:.92}),roles:F(a.map(e=>({textes:o?lr(e):[e],p:N})),{vide:1.2,jambage:.2}),email:F([{textes:[i],p:N}],{vide:.1,jambage:.2})}}function dr({etat:e,vers:t,leger:n,m:r,nClubs:i,libre:a}){let o=nr(n),s=o[0],c=o[1],l=(e,n,r)=>t(e,n,n,r),u=(e,t={})=>({l:Object.fromEntries([0,1,2,3].map(n=>[n,n===e?{r:0,t:0,z:0,...t}:{x:n<e?-9:z,r:0,t:0,z:0}]))}),d=e=>e/9.8*.7;e.mots.h=(n?2.6:1.35)*(r.styles.H/.98),n?(t(`haut`,d(0),d(5),{lacet:-.42}),t(`haut`,d(.3),d(3.3),{portrait:{x:-4.8}},`part`),l(`haut`,d(3.4),{portrait:{a:0}}),l(`haut`,d(.4),{photo:{a:1}}),t(`haut`,d(.8),d(3.8),{photo:{x:0}},`arrive`),l(`haut`,d(6.6),{photo:{a:0}}),t(`haut`,d(5),d(9.6),{cam:{x:1.1,y:1.5,z:9.6},vise:{x:0,y:1.25},decalY:.36,lacet:.3})):(t(`haut`,d(0),d(5),{lacet:-.5,cam:{x:1.7,y:.5,z:5.4}}),t(`haut`,d(.2),d(3.6),{portrait:{x:-6}},`part`),l(`haut`,d(3.7),{portrait:{a:0}}),l(`haut`,d(.3),{photo:{a:1}}),t(`haut`,d(.6),d(3.8),{photo:{x:.5}},`arrive`),l(`haut`,d(6.6),{photo:{a:0}}),t(`haut`,d(5.4),d(9.8),{cam:{x:.8,y:.62,z:5.1},vise:{x:.02,y:.5},decalY:.32,lacet:.26})),t(`haut`,d(6.2),d(6.6),{mots:{a:0}}),t(`haut`,d(4.4),d(8.4),{nuit:1},`droit`),t(`haut`,d(6.9),d(8.6),{video:{a:1}}),t(`haut`,d(7),d(9.8),{ecart:n?.1:.16,main:.6}),t(`haut`,.8,.88,{video:{a:0}}),l(`haut`,.885,{acte:1,mots:{h:r.annees.H*(n?.8:1.05),y:s[1],z:-3.2}}),t(`haut`,.81,.97,{nuit:0},`droit`);let f=r.annees.places.length,p=n?.8:1.05,ee=r.annees.places[0].x*2*p,te=r.annees.L*p,ne=(e,t)=>t-(r.annees.places[e].x/r.annees.L-.5)*te,re=n?.94:1.72,m=(e,t,n)=>({mots:{x:ne(e,s[0]+t),...n},photo:{x:ne(e,s[0]+t+re),...n}}),ie=(e,t)=>({cam:{x:e,y:s[1],z:t},vise:{x:e,y:s[1],z:-9}}),ae=n?s[0]:s[0]-.72,oe=n?4.9:3.35,L=n?.8:.42;t(`haut`,.82,.99,{...ie(ae,oe),decalY:n?.1:0,lacet:0,ecart:0,main:.35}),l(`haut`,.886,{mots:{x:ne(0,s[0]+5)},photo:{x:ne(0,s[0]+5+re),y:s[1],h:ee/B(n),z:-3.21,a:0}}),t(`haut`,.89,.99,{mots:{a:1},photo:{a:1}},`droit`),t(`haut`,.89,.99,m(0,0),`arrive`),l(`annees`,0,{dedans:1}),t(`annees`,0,.03,{main:0,epaisseur:.5}),t(`annees`,0,R.annees.debut,{...ie(s[0],L),decalY:n?.08:0});let se=(R.annees.fin-R.annees.debut)/f;for(let e=0;e<f;e++){let r=t=>R.annees.debut+(e+t)*se;t(`annees`,r(.28),r(.5),m(e,-re)),e<f-1?(t(`annees`,r(.78),r(.96),ie(s[0]-(n?.14:.5),L)),t(`annees`,r(.96),r(1.14),ie(s[0],L)),t(`annees`,r(.8),r(1.12),m(e+1,0))):t(`annees`,r(.52),r(.85),{...ie(s[0],-1),...m(e,-re/2,{z:n?-8:-5.2})})}t(`annees`,.9,.935,{nuit:.73},`droit`),t(`annees`,.918,.935,{aretes:0},`droit`);let ce=n?2.6*Math.max(1,innerWidth/innerHeight/.48):2.35,le=n?.64*(ce-2.6):0,ue=ce*(n?740/720:1.0225),de=e=>ce/2-le-i*ue/2+(e+.5)*ue,g=c[0]-(n?0:1.3),et=n?{cam:{x:g,y:.75,z:5.5},vise:{x:g,y:.75,z:0},decalX:0,decalY:.126}:{cam:{x:g,y:.5,z:4.2},vise:{x:g,y:.5,z:0},decalX:.17,decalY:-.216};l(`annees`,.936,{acte:2,dedans:0,cache:1,epaisseur:.33,mots:{a:0},...u(1,{y:.5}),pivot:c[0],main:.7,...et,lacet:.5,photo:{x:g+(n?0:.905),y:de(0),h:i*ue,z:-1.2,a:0}}),t(`annees`,.937,.952,{photo:{a:1},aretes:1},`droit`),t(`annees`,.937,.975,{nuit:1},`droit`),t(`annees`,.937,1,{lacet:.3},`arrive`);let tt=(R.clubs.fin-R.clubs.debut)/i;for(let e=1;e<i;e++)t(`clubs`,R.clubs.debut+(e-.2)*tt,R.clubs.debut+(e+.2)*tt,{photo:{y:de(e)}});t(`clubs`,0,.86,{lacet:-.3},`droit`),t(`clubs`,.86,.91,{photo:{a:0}}),l(`clubs`,.915,{cache:0}),t(`clubs`,.87,.97,{nuit:0},`droit`),t(`clubs`,.87,.99,{l:{1:{y:c[1]}}});let nt=Math.min(n?1.5:1.26,(n?1.95:4.1)/Math.max(...r.noms.places.map(e=>e.l))),rt=r.noms.L*nt,it=r.noms.H*nt,at=n?-1.4:-1.5,ot=n?.52:innerHeight<520?.42:.66,st=(e,t)=>t-(r.noms.places[e].x/r.noms.L-.5)*rt,ct=r.noms.places.length,lt=e=>n?c[0]-.16:c[0]-.95-r.noms.places[e].l*nt/2;t(`clubs`,.88,1,n?{cam:{x:c[0]+.8,y:c[1]-.1,z:6.6},vise:{x:c[0],y:c[1]-.05},decalY:.3,lacet:.3}:{cam:{x:c[0]+.5,y:.7,z:5.5},vise:{x:c[0]+.1,y:.66},decalX:.62,decalY:.12,lacet:.5}),l(`clubs`,.9,{mots:{h:it,z:at,y:n?c[1]:ot,x:st(0,c[0]+5)}}),t(`clubs`,.91,1,{mots:{a:1,x:st(0,lt(0)),y:ot}},`arrive`);let _=(R.artistes.fin-R.artistes.debut)/ct;for(let e=1;e<ct;e++)t(`artistes`,R.artistes.debut+e*_-_*.28,R.artistes.debut+e*_+_*.2,{mots:{x:st(e,lt(e))}});if(n)for(let e=1;e<ct;e++){let n=R.artistes.debut+e*_;t(`artistes`,n-_*.34,n-_*.08,{mots:{y:c[1]}}),t(`artistes`,n,n+_*.26,{mots:{y:ot}})}t(`artistes`,0,.88,{lacet:-.45,cam:{x:c[0]-.2}},`droit`),t(`artistes`,.88,.95,{mots:{a:0,x:st(ct-1,lt(ct-1)-5)},l:{1:{x:-9}}},`part`),l(`artistes`,.951,{acte:3,sol:1,pivot:0,lacet:0,tangage:-Math.PI/2,epaisseur:.2,l:{2:{x:3.4,y:.5,r:0,t:0}},mots:{h:r.jours.H*(n?.6:.62),x:0,y:.5,a:0}}),t(`artistes`,.88,.99,n?{cam:{x:0,y:5.9,z:.3},vise:{x:0,y:0,z:-.5},decalX:0,decalY:.34,papier:1}:{cam:{x:0,y:3.85,z:.12},vise:{x:0,y:0,z:-.5},decalX:1,decalY:-.04,papier:1}),t(`artistes`,.952,1,{main:.12,mots:{a:1},l:{2:{x:0}}},`arrive`),t(`dates`,0,.8,{lacet:0}),t(`dates`,.74,.8,{mots:{a:0}},`droit`),l(`dates`,.801,{sol:0}),t(`dates`,.78,.96,{nuit:1},`droit`),t(`dates`,.84,.94,{papier:0}),t(`dates`,.78,.98,{tangage:0,epaisseur:.36,lacet:.72,main:1,...n?{cam:{x:-.9,y:.7,z:5},vise:{x:0,y:.5,z:0},decalY:.42}:{cam:{x:-.7,y:.42,z:2.95},vise:{x:.1,y:.5,z:0},decalX:-.82,decalY:.02}}),l(`dates`,.802,{video:n?{x:.2,y:.8,h:2.7,z:-2}:{x:-.05,y:.9,h:3.2,z:-1.9}}),t(`dates`,.88,.98,{video:{a:1}}),t(`sons`,.81,.869,{video:{a:0}}),t(`sons`,0,.8,{lacet:.22,cam:{x:n?.4:.35}},`droit`),t(`sons`,.8,.87,{nuit:.73,aretes:0},`droit`);let v=n?7.4:4.7,y=rr(n)[1]+.02,ut=n?.55:.8,b=e=>n?[e%2?.49:-.49,e<2?y*3+.07:y]:[(e-1.5)*1.053,y],dt=(e,t)=>{let[r,i]=b(e);return t?{x:r*(1-ut/v),y:n?1+(i-1)*(1-ut/v):i,z:ut,r:0}:{x:r,y:i,z:0,r:r<0?.5:-.5}},x=Math.min(n?.54:1.2,(n?2.1:5.6)/Math.max(...r.roles.places.map(e=>e.l))),S=e=>Math.max((n?1.18:2.86)-r.roles.places[e].l*x/2,0)*(n?[-1,1,-1,1]:[-1,-.36,.36,1])[e%4],en=e=>S(e)-(r.roles.places[e].x/r.roles.L-.5)*r.roles.L*x,C=r.roles.places.length;l(`sons`,.871,{acte:4,plaques:1,dense:1.5,pivot:0,lacet:-.1,main:.5,epaisseur:.3,decalX:0,mots:{h:r.roles.H*x,x:en(0)+6,y:n?1.87:.86,z:-1.5,a:1},l:Object.fromEntries([0,1,2,3].map(e=>[e,{...dt(e,e===0),t:0,e:1,y:b(e)[1]+4}]))}),l(`sons`,.871,n?{cam:{x:0,y:1,z:v},vise:{x:0,y:.8,z:0},decalY:.12}:{cam:{x:0,y:.78,z:v},vise:{x:0,y:.62,z:0},decalY:.17}),t(`sons`,.871,.885,{aretes:1},`droit`),t(`sons`,.875,.97,{nuit:0},`droit`);for(let e=0;e<4;e++)t(`sons`,.875+e*.02,.935+e*.02,{l:{[e]:{y:b(e)[1]}}},`arrive`);t(`sons`,.92,1,{mots:{x:en(0)}},`arrive`);let w=(v- -.5)/v,tn=(n?.66:.74)*w*.9*cr(n).y*(n?2:1),nn=n?tn/2-.05:.35;l(`sons`,.871,{photo:{x:0,y:nn-tn,h:tn,z:-.5,a:1}}),t(`sons`,.93,1,{photo:{y:nn}},`arrive`),t(`equipe`,.76,.86,{photo:{y:nn-tn-.1}},`part`),l(`equipe`,.87,{photo:{a:0}});let rn=R.equipe.fin/C;for(let e=1;e<Math.min(C,4);e++)t(`equipe`,(e-.22)*rn,(e+.2)*rn,{l:{[e-1]:dt(e-1),[e]:dt(e,!0)},mots:{x:en(e)}});t(`equipe`,0,.76,{lacet:.1},`droit`),[0,1,2,3].forEach(e=>t(`equipe`,.76+e*.02,.86+e*.01,{l:{[e]:{y:4+e*.4}}},`part`)),t(`equipe`,.76,.84,{mots:{a:0}});let T=innerHeight*(n?.405:.395),an=Math.min(1,Math.max(.3,(a-102)/T)),on=e=>(e+1.45)/an-1.45,sn=1-2*(innerHeight*.088+(n?.693:.72)*T*an)/innerHeight;l(`equipe`,.9,{acte:5,plaques:0,l:Object.fromEntries(o.map(([e,t],n)=>[n,{x:(n<2?-1:1)*6.9/an+e*.1,y:t,z:0,r:[1.2,-.9,.9,-1.2][n],t:0,e:1}]))}),t(`equipe`,.78,.98,n?{cam:{x:-1.4,y:1.2,z:on(13.5)},vise:{x:0,y:1.05},decalY:sn}:{cam:{x:-1.2,y:.7,z:on(10)},vise:{x:0,y:.5},decalY:sn}),o.forEach(([e],n)=>t(`equipe`,.9,.985+n*.004,{l:{[n]:{x:e,r:0}}},`arrive`)),l(`equipe`,.9,{pivot:0,decalX:0,lacet:.3,main:1,dense:1.2,mots:{h:r.email.H*(n?1.8:2.1),y:n?1:.5,z:-1.9,a:0,x:9}});let cn=n?4.35:4.1;l(`equipe`,.9,{portrait:{h:cn,y:cn/2-(n?.73:1.79),z:-1.45,a:1,x:8.5/an}}),t(`equipe`,.9,1,{portrait:{x:.06}},`arrive`),t(`equipe`,.93,1,{mots:{a:1,x:n?3.4:3.2}},`arrive`),t(`booking`,0,1,{mots:{x:n?-8.8:-11},lacet:-.34,cam:{x:n?1.2:1.1}},`droit`)}var V=(e,t=document)=>t.querySelector(e),ei=(e,t=document)=>[...t.querySelectorAll(e)],H=(e,t,n)=>Math.min(Math.max(e,t),n);async function U({Lenis:e,boucle:t,finesse:n,spectre:r,surLangue:L,mouvementReduit:v,petitEcran:y,contenu:x,etape:S,garderFilm:w,ouvrir:T,patienter:k,souffler:A}){let j=V(`#scene`),M=document.documentElement,P=y.matches,F=v.matches,I=function(e,t){let n=new dt({canvas:e,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`high-performance`});n.setPixelRatio(1),n.autoClear=!1,n.outputColorSpace=g;let r={cam:{x:-1.5,y:.62,z:6.25},vise:{x:.06,y:1.06,z:0},champ:31,decalX:0,decalY:0,lacet:.42,tangage:0,ecart:0,epaisseur:.33,pivot:0,l:nr(t).map(([e,t])=>({x:e,y:t,z:0,r:0,t:0,e:1})),portrait:{x:.42,y:1.3,h:3,z:-1.75,a:1},photo:{x:0,y:1.4,h:3,z:-2.6,a:0},video:{x:0,y:1.2,h:3.4,z:-2.4,a:0},mots:{x:0,y:.52,h:1.35,z:-2.7,a:1},nuit:0,dense:1.2,aretes:1,papier:0,sol:0,cache:0,dedans:0,plaques:0,main:1},o={lacet:0,tangage:0},s=new nt(new st(2,2));s.frustumCulled=!1;let c=new it().add(s),l=new re,u=(e,t,n={})=>new m({glslVersion:ae,vertexShader:`precision highp float; in vec3 position; in vec2 uv;${tn}`,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1,...n}),d=(e,t)=>{s.material=e,n.setRenderTarget(t),n.render(c,l)},f=(e,t,n={})=>new rt(e,t,{type:tt,depthBuffer:!1,minFilter:le,magFilter:le,...n}),[p,L]=t?[512,320]:[1024,640],_=e=>{let t=f(p*2,L*2),n={uSeg:{value:null},uN:{value:0},uRayon:{value:en}},r=u(nn,n);return e.forEach((e,i)=>{let a=new at(new Float32Array(e.flat()),e.length,1,te,ue);a.needsUpdate=!0,n.uSeg.value=a,n.uN.value=e.length,t.viewport.set((i&1)*p,(i>>1)*L,p,L),d(r,t),a.dispose()}),r.dispose(),t.texture},v=_(C.map(e=>e.segments)),[y,b]=rr(t),x=_(C.map(()=>[[-y,-b,y,-b],[y,-b,y,b],[y,b,-y,b],[-y,b,-y,-b]])),S=new a(t?256:512,{type:tt,generateMipmaps:!0,minFilter:oe}),w=[],T=new it,k=new ee(.1,50,S);{let e=new st(1,1),n=(t,n,r,i,a,o,s,c=0)=>{let l=new m({glslVersion:ae,side:2,transparent:!0,premultipliedAlpha:!0,vertexShader:`precision highp float; in vec3 position; in vec2 uv; uniform mat4 projectionMatrix, modelViewMatrix;${rn.sommets}`,fragmentShader:rn.pixels,uniforms:{uCouleur:{value:new de(o).multiplyScalar(s)},uCreux:{value:c},uForce:{value:1}}}),u=new nt(e,l);u.position.set(t,n,r),u.scale.set(i,a,1),u.lookAt(0,0,0),T.add(u),c&&w.push(l.uniforms.uForce)},r=`#0a121c`;n(-5,1,-1.6,1.5,7,r,1),n(5,1,-1.9,1.3,7,r,1),n(-4.4,.6,3.4,1.3,6,r,1),n(2.4,.2,5,1,6,r,1),n(0,5,-3.4,9,1.1,r,1),n(-5,1.6,1.2,1.7,6.5,`#f2f8ff`,7,.8),n(5,2,.4,2,5,`#eaf3ff`,11,.8),n(.6,5.2,.6,6.5,2.4,`#ffffff`,11,.7),n(3.9,2.1,3.3,1.7,3.6,`#ffffff`,20,.9),n(-.4,2.3,5.4,1.1,3.2,`#ffffff`,18,.8),n(-2.4,1.8,4.8,.35,4.4,`#ffffff`,14,.4),n(3.6,1.1,-4.2,.35,5,`#ffffff`,12,.3),n(-3.4,1.1,-4.4,.25,5,`#ffffff`,12,.3),t&&(n(4.4,.6,2.2,.7,6,`#e6f1ff`,48,.2),n(0,4.6,2,10,.8,`#ffffff`,48,.2),n(-4.9,.8,1.4,.4,5,`#dcecff`,24,.3))}let A=dn.smoothstep,j=[.3,.2,.08,.42,.54],ir=``,M=[[-.6,.31,.08,.014],[-.5,-.3,.02,.016],[.58,.05,.1,.012],[.1,.36,-.04,.009],[-.62,.02,-.02,.008],[-.42,.1,.09,.017],[-.38,-.31,-.06,.011],[.12,-.36,.1,.02],[.2,.37,-.1,.01],[-.46,.33,0,.007],[-.35,.3,.06,.016],[.1,-.34,-.08,.02],[.4,.26,.08,.011],[-.02,-.18,.1,.008],[.22,-.05,-.04,.013],[-.4,.28,-.07,.013],[0,-.3,.1,.018],[.42,.33,.02,.012],[.2,.02,.09,.009],[-.12,-.12,-.08,.015]].map(e=>new D(...e)),N={uFormes:{value:v},uInv:{value:C.map(()=>new er)},uMat:{value:C.map(()=>new er)},uDemi:{value:C.map(e=>new E(e.demi,.5,.27))},uBulles:{value:M},uBombe:{value:.085},uBiseau:{value:.05},uTemps:{value:0},uOnde:{value:0},uIndice:{value:1.5},uVerre:{value:new E(.82,.44,.23)},uSol:{value:new D(.6,1.2,4.6,3.4)}},P=t?36:64,ar=P*P*4*2,F=t?4:5,I=f(t?512:1024,t?384:768),or=new E(-.62,.86,-.72).normalize(),sr=9.2/I.width*(6.8/I.height),h=new ie(new ot().setAttribute(`position`,new ne(new Uint8Array(ar*4),4)),new m({glslVersion:ae,vertexShader:`in vec4 position;${an}`.replace(/^in vec4 position;\s*precision highp float;/,`precision highp float; in vec4 position;`),fragmentShader:on,uniforms:{...N,uSoleil:{value:or},uCote:{value:P},uGraine:{value:0},uTaillePoint:{value:F},uPoids:{value:3.57/(P*P)/or.y/(sr*.995*(F/2)**2)}},depthTest:!1,depthWrite:!1,transparent:!0,blending:5,blendSrc:201,blendDst:201}));h.frustumCulled=!1;let R=new it().add(h),z=h.material.uniforms.uPoids.value,cr=u(sn,{uPart:{value:1}},{transparent:!0,blending:5,blendSrc:200,blendDst:205}),B={...N,uStudio:{value:S.texture},uCaustique:{value:I.texture},uPortrait:{value:O},uPhoto:{value:O},uVideo:{value:O},uMots:{value:O},uRPortrait:{value:new D},uRPhoto:{value:new D},uRVideo:{value:new D},uRMots:{value:new D},uZPortrait:{value:0},uZPhoto:{value:0},uZVideo:{value:0},uZMots:{value:0},uAPortrait:{value:0},uAPhoto:{value:0},uAVideo:{value:0},uAMots:{value:0},uTaille:{value:new tr(1,1)},uJit:{value:new tr},uDecal:{value:new tr},uCam:{value:new E},uVue:{value:new lt},uFocale:{value:1},uNuit:{value:0},uDense:{value:1},uPalier:{value:1},uPapier:{value:0},uMotsAuSol:{value:0},uCache:{value:0},uDedans:{value:0},uSoleil:{value:or},uEncre:{value:new de(`#0c1622`)}},lr=u(cn,B,{defines:t?{PAS_DEHORS:26,PAS_DEDANS:16,REBONDS:3,TRAVERSEES:1}:{PAS_DEHORS:34,PAS_DEDANS:22,REBONDS:5,TRAVERSEES:3,DISPERSION:1}}),ur={uNeuf:{value:null},uAvant:{value:null},uPart:{value:1}},dr=u(ln,ur),V={uImage:{value:null},uGrain:{value:0}},ei=u(un,V),H,U,W,ti=2,G=0,ni=new er,K=new er,q=new ct,ri=new et,J=new E(1,1,1),Y=new E,ii=new E,ai=new E,oi=[[-.9,.5,.5],[-.25,-.2,-.35],[.35,.3,.3],[1,-.4,-.5]],si=(e,t)=>{let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r},X=async()=>{let e=[n.compileAsync(R,l)];for(let t of[lr,dr,ei,cr])s.material=t,e.push(n.compileAsync(c,l));await Promise.all(e)},ci=(e,t)=>B[`u${e}`].value=t??O,li=()=>ti=2,ui=e=>(e.minFilter=oe,e.userData.ratio=e.image.width/e.image.height,n.initTexture(e),e);return{etat:r,main:o,verre:N,u:B,rendu:n,taille:function(e,t){H&&H.width===e&&H.height===t||([H,U,W].forEach(e=>e?.dispose()),H=f(e,t),U=f(e,t),W=f(e,t),n.setSize(e,t,!1),B.uTaille.value.set(e,t),ti=2)},dessiner:function(e,i=0){N.uTemps.value=e,function(){let e=r.lacet+o.lacet*r.main,n=r.tangage+o.tangage*r.main;q.set(n,e,0),ni.compose(new E(r.pivot,Math.abs(Math.sin(n))*r.epaisseur,0),ri.setFromEuler(q),J).multiply(K.makeTranslation(-r.pivot,0,0)),N.uFormes.value=r.plaques?x:v,r.l.forEach((e,t)=>{let n=r.ecart,i=oi[t];K.compose(new E(e.x+i[0]*n,e.y,e.z+i[2]*n),ri.setFromEuler(q.set(e.t,e.r+i[1]*n,0)),J),N.uMat.value[t].multiplyMatrices(ni,K),N.uInv.value[t].copy(N.uMat.value[t]).invert(),N.uDemi.value[t].set(r.plaques?y+.03:C[t].demi,r.plaques?b+.03:.5,Math.abs(e.x)>7?0:r.epaisseur*e.e)});let i=r.cam,a=r.vise;B.uCam.value.set(i.x,i.y,i.z),Y.set(i.x-a.x,i.y-a.y,i.z-a.z).normalize(),ii.set(0,1,0).cross(Y).normalize(),ai.copy(Y).cross(ii),B.uVue.value.set(ii.x,ai.x,Y.x,ii.y,ai.y,Y.y,ii.z,ai.z,Y.z);let s=B.uTaille.value.x/B.uTaille.value.y/(t?.455:1.68);B.uFocale.value=Math.min(s,1)/Math.tan(dn.degToRad(r.champ)/2),B.uDecal.value.set(r.decalX,r.decalY);for(let e of[`Portrait`,`Photo`,`Video`,`Mots`]){let t=r[e.toLowerCase()],n=B[`u${e}`].value,i=n.userData.ratio??1;B[`uR${e}`].value.set(t.x,t.y,t.h*i/2,t.h/2),B[`uZ${e}`].value=t.z,B[`uA${e}`].value=n===O?0:t.a*(n.userData.la??1)}B.uNuit.value=r.nuit,B.uDense.value=r.dense,B.uPapier.value=r.papier,B.uMotsAuSol.value=r.sol,B.uCache.value=r.cache,B.uDedans.value=r.dedans}(),function(){let e=r.nuit,t=1+3.5*A(e,.4,.58)*(1-A(e,.78,.92)),i=w.map((n,i)=>i<5?Math.max(1-A(e,j[i],j[i]+.045)*.97,A(e,.76+i*.03,.84+i*.03)):r.aretes*(i<8?t:t-1)),a=i.map(e=>e.toFixed(2)).join();a!==ir&&(ir=a,i.forEach((e,t)=>w[t].value=e),n.setClearColor(0,0),n.autoClear=!0,k.update(n,T),n.autoClear=!1,B.uPalier.value=.52+.096*i.slice(0,5).reduce((e,t)=>e+t,0))}(),G++;let a=Math.max(1/Math.min(G,60),i>.5?.03:.09);cr.uniforms.uPart.value=a,h.material.uniforms.uPoids.value=z*a,h.material.uniforms.uGraine.value=G%997,d(cr,I),n.render(R,l),B.uJit.value.set(si(G%16+1,2)-.5,si(G%16+1,3)-.5),d(lr,H),ur.uNeuf.value=H.texture,ur.uAvant.value=U.texture,ur.uPart.value=ti?1:dn.lerp(.32,.09,i),d(dr,W),[U,W]=[W,U],V.uImage.value=U.texture,V.uGrain.value=G%64,d(ei,null),ti&&ti--},image:async(e,t)=>{let n=await i(new se().loadAsync(e));return n.colorSpace=t?``:ce,n.premultiplyAlpha=!0,ui(n)},poser:ci,pret:ui,couper:li,fini:()=>ut(n),compiler:X}}(j,P),{etat:z,main:lr}=I,U=1,W=()=>{let e=Math.min(n(),P?1.25:1.5)*U;I.taille(Math.round(j.clientWidth*e),Math.round(j.clientHeight*e))};W(),z.acte=0,Object.assign(z.photo,{x:6.2,y:1.42,h:2.84,z:-2.2}),Object.assign(z.video,{x:.6,y:1.05,h:6.6,z:-2.6}),z.mots.y=.616,P&&(Object.assign(z,{champ:34,lacet:.34}),Object.assign(z.cam,{x:-2.2,y:1.1,z:10.6}),Object.assign(z.vise,{x:0,y:2.22,z:0}),Object.assign(z.portrait,{x:.12,y:1.29,h:6,z:-1.7}),Object.assign(z.photo,{x:5,y:2.5,h:5,z:-2.6}),Object.assign(z.video,{x:0,y:2.7,h:8,z:-2.2}),z.mots.y=1.236);let ti=JSON.stringify(z),G=(e,t)=>{for(let[n,r]of Object.entries(t))typeof r==`object`?G(e[n],r):e[n]=r};await ar();let ni,K,q=new Map,ri=[],J=Object.assign(document.createElement(`video`),{muted:!0,loop:!0,playsInline:!0,preload:`auto`}),Y=new Promise(e=>J.addEventListener(`loadeddata`,()=>{let t=new _(J);t.generateMipmaps=!0,t.minFilter=oe,t.userData.ratio=J.videoWidth/J.videoHeight,e(t)},{once:!0})),ii=F?null:S(3),ai=Array.from({length:F?1:6},()=>S(1.5)),oi=F?null:w(`/devvmusicc/commun/videos/club-bleu.mp4`,ii).then(e=>{J.src=e,J.load()}),si=P?innerWidth>700?.75:.5:1,X=(e,t)=>()=>I.pret(ni[e].dessiner(t*si)),ci=[{Mots:X(`styles`,560),Portrait:()=>I.image(`/devvmusicc/verre/devv${P?`-petit`:``}.webp`,!0),Photo:()=>I.image(`/devvmusicc/commun/photos/studio-8026.webp`),Video:()=>Y},{Mots:X(`annees`,900),Photo:async()=>I.pret(await or(l(),P?{l:420,h:560,pasX:560*B(!0)}:{l:465,h:620,pasX:620*B(!1)}))},{Mots:X(`noms`,380),Photo:async()=>I.pret(await or(s().map(e=>P?e.replace(`.webp`,`-petit.webp`):e),P?{l:540,h:720,pasY:740,parRang:1}:{l:1080,h:800,pasY:818,parRang:1}))},{Mots:X(`jours`,420),Video:()=>Y},{Mots:X(`roles`,520),Photo:async()=>I.pret(await or(o(),{l:480,h:432,pasX:cr(P).x*480,pasY:cr(P).y*432,parRang:P?2:4}))},{Mots:X(`email`,700),Portrait:()=>I.image(`/devvmusicc/verre/devv-bras${P?`-petit`:``}.webp`,!0)}],li=e=>{if(ci[e])return q.has(e)||q.set(e,Object.fromEntries(Object.entries(ci[e]).map(([t,n])=>{let r={texture:null};return r.attente=Promise.resolve().then(n).then(n=>{r.texture=n,z.acte===e&&I.poser(t,n)}).catch(()=>{}),[t,r]}))),Promise.all(Object.entries(q.get(e)).filter(([e])=>e!==`Video`).map(([,e])=>e.attente))},ui=0;async function di(){let e=++ui,t=[...q.keys()].sort((e,t)=>Math.abs(e-Z)-Math.abs(t-Z));for(let n of t){let t=q.get(n).Mots,r=t.texture;if(t.texture=ci[n].Mots(),(z.acte===n||Z===n)&&I.poser(`Mots`,t.texture),r?.dispose(),await A(),e!==ui)return}}let Z=-1;function ea(){let e=d();ri=[...e.aVenir,...e.passees].map(u),ni=ur({styles:x.styles,annees:p().map(e=>String(e.annee)),noms:c(),jours:ri.length?ri:[` `],email:x.email,roles:x.equipe.map(e=>String(f(e.role)))},P),G(z,JSON.parse(ti)),K=function(e){let t=new Map,n=(e,r,i,a)=>{for(let[o,s]of Object.entries(r)){let r=`${i}.${o}`;typeof s==`object`?n(e[o],s,r,a):(t.has(r)||t.set(r,{objet:e,cle:o,base:e[o],suite:[]}),t.get(r).suite.push({...a,v:s}))}},r=(t,r,i,a,o=`doux`)=>n(e,a,``,{id:t,t0:r,t1:i,f:sr[o]}),i={};return{vers:r,caler:function(e){let n=innerHeight;i=Object.fromEntries(e.map(e=>{let t=document.getElementById(e),r=t.getBoundingClientRect().top+scrollY;return[e,{haut:r,course:Math.max(t.offsetHeight-n,1),fin:r+t.offsetHeight}]}));for(let{suite:e}of t.values()){for(let t of e){let e=i[t.id];t.y0=e.haut+t.t0*e.course,t.y1=e.haut+t.t1*e.course}e.sort((e,t)=>e.y0-t.y0)}},suivre:function(e){for(let{objet:n,cle:r,base:i,suite:a}of t.values()){let t=i;for(let n of a)if(e>=n.y1)t=n.v;else{e>n.y0&&(t+=(n.v-t)*n.f((e-n.y0)/(n.y1-n.y0)));break}n[r]=t}},avance:(e,t)=>(t-i[e].haut)/i[e].course,bornes:()=>i}}(z),V(`#booking .adresse`).style.setProperty(`--long`,ir(x.email,N)*.96),dr({etat:z,vers:K.vers,leger:P,m:ni,nClubs:s().length,libre:V(`#booking h2`).offsetTop}),K.caler(h)}if(ea(),L(()=>{ea(),di(),ia=ra(),Z=-1,$=1e9,F&&li(0).then(()=>ts())}),!F&&!P){let n=new e({lerp:.085,anchors:!0});window.__lenis=n,M.classList.contains(`charge`)&&n.stop(),t(document.body,()=>n.raf(performance.now()))}let ta=innerWidth,na;addEventListener(`resize`,()=>{if(W(),K.caler(h),F)return li(0).then(()=>ts());P&&innerWidth===ta||(ta=innerWidth,clearTimeout(na),na=setTimeout(()=>{ea(),$=1e9},180))}),new ResizeObserver(()=>K.caler(h)).observe(V(`#page`));let ra=()=>Object.fromEntries(h.map(e=>[e,ei(`#${e} :is(.etapes, .roles) > li`)])),ia=ra(),aa=[[`annees`],[`clubs`,`artistes`],[`dates`,`sons`],[`equipe`,`booking`]],oa=null,sa=null,ca=e=>{let t=e.target.closest?.(`[data-rang]`);t&&(oa=+t.dataset.rang)};V(`#dates`).addEventListener(`pointerover`,e=>{e.pointerType===`mouse`&&ca(e)}),V(`#dates`).addEventListener(`focusin`,ca),addEventListener(`scroll`,()=>oa=null,{passive:!0});function la(e){let t=oa;if(t===null){let e=ei(`#dates [data-rang]`),n=innerHeight*(P?.62:.5);t=scrollY<K.bornes().dates.haut+40?0:+(e.find(e=>e.getBoundingClientRect().bottom>n)??e.at(-1))?.dataset.rang||0}let n=ri.length,r=.5-z.mots.h*(.5-(t+.5)/n);sa=sa===null?r:sa+(r-sa)*(1-Math.exp(-e*7)),z.mots.y=sa,ei(`#dates [data-rang]`).forEach(e=>e.classList.toggle(`vue-ici`,+e.dataset.rang===t))}let ua={lacet:0,tangage:0},da={lacet:0,tangage:0},eo=0,Q=null,to=0,no=0;addEventListener(`pointermove`,e=>{Q?(to=(e.clientX-Q.x)*.0042,Q.x=e.clientX,no=H(no+to,-.8,.8)):e.pointerType===`mouse`&&(eo=(e.clientX/innerWidth-.5)*.3,ua.tangage=(e.clientY/innerHeight-.5)*.1)},{passive:!0}),addEventListener(`pointerdown`,e=>{e.target.closest(`a, button, dialog, nav, h2, h3, p, li, #dates`)||(Q={x:e.clientX},M.classList.add(`tire`))},{passive:!0});for(let e of[`pointerup`,`pointercancel`])addEventListener(e,()=>{Q&&(no=H(no+to*6,-.8,.8)),Q=null,to=0,M.classList.remove(`tire`)},{passive:!0});let ro=0,io=0,ao=0,oo=0,so=0,co=!1,lo=0,$=1e9,uo=(e,t)=>{let n=scrollY;Math.abs(n-$)>innerHeight*2.4?($=n,I.couper()):$+=(n-$)*(1-Math.exp(-t*(P?9:6))),K.suivre($),z.acte!==Z&&function(e){Z=e,li(e);for(let t of[`Mots`,`Photo`,`Portrait`,`Video`])I.poser(t,q.get(e)[t]?.texture);I.couper(),co=!1,io=ao=oo=so=0}(z.acte),Z===0&&(z.mots.x-=3*Math.sin(e*.055)),Z===3&&z.sol&&la(t),function(e){for(let t of h){let n=K.avance(t,e),r=R[t],i=ia[t];if(!r||n<-.6||n>1.6)continue;let a=document.getElementById(t).classList;if(a.toggle(`parti`,n>r.fin),a.toggle(`attend`,e<K.bornes()[t].haut-innerHeight*.06),!i.length)continue;let o=H(Math.floor((n-r.debut)/(r.fin-r.debut)*i.length),0,i.length-1);i.forEach((e,t)=>{e.classList.toggle(`ici`,t===o),e.classList.toggle(`fait`,t<o)})}let t=K.bornes();ei(`.chapitre`).forEach((n,r)=>{let i=aa[r],a=t[i[0]].haut,o=t[i.at(-1)].fin;n.style.setProperty(`--part`,H((e+innerHeight*.5-a)/(o-a),0,1).toFixed(3))})}($);let r=!!z.dedans||z.nuit>.02&&z.nuit<.5||Z===3&&z.nuit<.5&&n>K.bornes().dates.haut+20,i=z.video.a>0||Z===0&&z.nuit>.02||Z===3&&z.nuit>.2;i===J.paused&&(i?J.play().catch(()=>{}):J.pause()),M.classList.toggle(`est-nuit`,z.nuit>=.5),M.classList.toggle(`sur-papier`,r)},es=(e,t)=>{Q||(no*=Math.exp(-t*.12)),ua.lacet=eo+no;for(let e of[`lacet`,`tangage`])da[e]+=((ua[e]-lr[e])*9-da[e]*5.2)*t,lr[e]+=da[e]*t;let n=r();ro+=((n?.15+n.graves*.9:0)-ro)*Math.min(t*5,1),I.verre.uOnde.value=ro,uo(e,t);let i=$+(sa??0)*100,a=Math.abs(i-lo)<.3?1-Math.min((Math.abs(da.lacet)+Math.abs(da.tangage))*30+ro*3,1):0;if(lo=i,I.dessiner(e,a),t<=0||co||(ao+=t,++io<50))return;let o=ao/io;io=ao=0,oo&&o>oo*.93?(U=Math.min(1,U/.84),co=!0,W()):o>.0205&&U>.6?(oo=o,U*=.84,W()):co=++so>12};function ts(e=0){$=1e9,uo(0,0),$=e,K.suivre(e),z.acte===3&&la(9);for(let e=0;e<24;e++)I.dessiner(0,1)}let ns=k(I.compiler(),S(4),4e3).catch(()=>{});for(let[e,t]of ai.entries())await b(li(e)),t(),await A();oi&&await Promise.race([oi.then(()=>Y),new Promise(e=>setTimeout(e,6e3))]),await b(ns),ts(F?0:scrollY),I.fini(),M.classList.add(`pret`),await T(),$=1e9,F||t(j,es)}export{U as demarrer};
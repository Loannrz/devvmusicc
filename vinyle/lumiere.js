// Le studio photo, écrit en GLSL : boîtes de lumière, ombres douces calculées, papier de fond.
// Tout le monde lit les mêmes lampes, donc reflets, ombres et couleurs restent d'accord.
import { Matrix4, Vector3, Vector4 } from "three";

export const MAX_CACHES = 8;

// Repère d'une lampe, écrit en dur dans le shader.
function lampe(vers, roulis = 0) {
  const f = new Vector3(...vers).normalize(), r = new Vector3(0, 1, 0).cross(f).normalize(), u = new Vector3().crossVectors(f, r);
  const c = Math.cos(roulis), s = Math.sin(roulis);
  const r2 = r.clone().multiplyScalar(c).addScaledVector(u, s), u2 = u.clone().multiplyScalar(c).addScaledVector(r, -s);
  return [f, r2, u2].map((v) => `vec3(${v.toArray().map((n) => n.toFixed(5)).join(",")})`).join(",");
}

// Partagé par toutes les matières : une seule mise à jour par image.
export const communs = {
  uCle: { value: new Vector3(-3.7, 6.2, 5.6) }, // position de la grande boîte
  uCacheInv: { value: Array.from({ length: MAX_CACHES }, () => new Matrix4()) },
  uCache: { value: Array.from({ length: MAX_CACHES }, () => new Vector4()) }, // demi-largeur, demi-hauteur, rayon, force
  uCacheTeinte: { value: Array.from({ length: MAX_CACHES }, () => new Vector3()) }, // un disque coloré laisse passer sa couleur
  uNbCaches: { value: 0 },
  uTache: { value: new Vector4(2.4, 3.2, 0.2, 0.27) }, // où le papier est éclairé : centre, puis resserrement
  uProf: { value: 0 }, // 0 = tache sur le mur, 1 = tache sur le sol
  uTour: { value: 0 }, // les lampes tournent un peu avec le pointeur
};

export const GLSL = /* glsl */ `
#define NB ${MAX_CACHES}
uniform vec3 uCle;
uniform mat4 uCacheInv[NB];
uniform vec4 uCache[NB];
uniform int uNbCaches;
uniform vec3 uCacheTeinte[NB];
uniform vec4 uTache;
uniform float uProf;
vec3 passeOmbre = vec3(0.); // lumière colorée qui traverse les disques
uniform float uTour;

float hasard(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float bruit(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hasard(i), hasard(i+vec2(1,0)), f.x), mix(hasard(i+vec2(0,1)), hasard(i+vec2(1,1)), f.x), f.y); }
float nuage(vec2 p){ return bruit(p)*.5 + bruit(p*2.13+7.)*.3 + bruit(p*4.31+3.)*.2; }

// Une boîte de lumière vue dans la direction d (repère f, r, u calculé d'avance) : bords plus ou moins doux.
float boite(vec3 d, vec3 f, vec3 r, vec3 u, vec2 taille, float flou){
  float k = dot(d, f); if (k <= .02) return 0.;
  vec2 p = abs(vec2(dot(d, r), dot(d, u)) / k), bord = taille + flou;
  if (p.x > bord.x || p.y > bord.y) return 0.;
  vec2 q = smoothstep(bord, taille - flou, p); p /= bord;
  return q.x * q.y * max(1. - .35 * dot(p, p), 0.) * mix(1., .62, min(flou * 1.6, 1.));
}

// Ce qu'on verrait dans un miroir tourné vers d. (d est déjà tourné par uTour.)
vec3 lampes(vec3 d, float flou){
  vec3 l = vec3(1., .975, .93) * 5.2 * boite(d, ${lampe([-0.62, 0.72, 0.62], 0.25)}, vec2(.20, .46), flou);
  l += vec3(.86, .95, 1.) * 6.0 * boite(d, ${lampe([0.80, 0.56, 0.34], -0.5)}, vec2(.10, .55), flou * .7);
  l += vec3(2.2) * boite(d, ${lampe([0.1, 1, -0.12], 0.1)}, vec2(.30, .10), flou * .7);
  l += vec3(.20, .22, .21) * boite(d, ${lampe([0.55, 0.05, 0.9])}, vec2(.35, .7), max(flou, .25));
  // le papier vert renvoie sa couleur, le plafond reste noir
  return l + mix(vec3(.010, .060, .042), vec3(.004, .012, .011), smoothstep(-.35, .5, d.y));
}
vec3 tourner(vec3 d){ float c = cos(uTour), s = sin(uTour); return vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z); }
vec3 studio(vec3 d, float flou){ return lampes(tourner(d), flou); }

float ecartRect(vec2 p, vec3 b){ vec2 q = abs(p) - b.xy + b.z * step(.001, b.x); return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - b.z; }

// Ombres sans grain : pour chaque objet, on regarde où passe le rayon vers la lampe.
// x = grande boîte (nette au contact, floue au loin), y = lumière ambiante (coins sombres).
vec2 ombres(vec3 P, int moi){
  vec2 o = vec2(1.);
  vec3 ciel = P + vec3(-.8, 5., 5.5);
  for (int i = 0; i < NB; i++){
    if (i >= uNbCaches) break;
    if (i == moi || uCache[i].w <= 0.) continue;
    vec3 p = (uCacheInv[i] * vec4(P, 1.)).xyz;
    vec3 l = (uCacheInv[i] * vec4(uCle, 1.)).xyz - p;
    float t = -p.z / l.z;
    if (t > .0005 && t < 1.){
      float loin = t * length(l), flou = .010 + loin * .17;
      float e = ecartRect(p.xy + l.xy * t, uCache[i].xyz);
      float s = smoothstep(-flou, flou, e);
      o.x *= mix(1., s, uCache[i].w);
      passeOmbre += (1. - s) * uCacheTeinte[i];
    }
    l = (uCacheInv[i] * vec4(ciel, 1.)).xyz - p;
    t = -p.z / l.z;
    if (t > .0005){
      float loin = t * length(l), flou = .03 + loin * .85;
      float e = ecartRect(p.xy + l.xy * t, uCache[i].xyz);
      o.y *= mix(1., smoothstep(-flou, flou, e), .85 * uCache[i].w * smoothstep(3.6, .0, loin));
    }
    // tout près d'un objet, il fait plus sombre
    float pres = length(vec2(max(ecartRect(p.xy, uCache[i].xyz), 0.), p.z));
    o.y *= 1. - .45 * uCache[i].w * exp(-pres * 7.);
  }
  return o;
}

// Lumière reçue par une surface mate.
vec3 eclairer(vec3 P, vec3 N, vec2 o){
  vec3 L = uCle - P; float d2 = dot(L, L); L = normalize(L);
  float cle = pow(clamp(dot(N, L) * .88 + .12, 0., 1.), 1.3) * 78. / d2;
  float contre = clamp(dot(N, normalize(vec3(.92, .5, .1))), 0., 1.) * .42;
  vec3 ambiante = mix(vec3(.035, .115, .085), vec3(.20, .215, .215), N.y * .5 + .5) + vec3(.12) * max(N.z, 0.);
  return vec3(1., .975, .94) * cle * (o.x + passeOmbre) + (ambiante + vec3(.86, .95, 1.) * contre) * o.y;
}
`;

export const FIN = /* glsl */ `
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb += (hasard(gl_FragCoord.xy * .7131) - .5) / 255.;
`;

export const SOMMET = /* glsl */ `
varying vec3 vP; varying vec3 vN; varying vec3 vO; varying vec2 vUv; varying float vGenre; varying vec3 vNo;
attribute float genre;
void main(){
  vO = position; vUv = uv; vGenre = genre; vNo = normal;
  vec4 m = modelMatrix * vec4(position, 1.);
  vP = m.xyz; vN = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * m;
}`;

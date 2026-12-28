// Métal, plastique, feutrine, bois : une seule matière réglable, sous la même lumière que le reste.
import { Color, Matrix3, ShaderMaterial } from "three";
import { communs, FIN, GLSL, SOMMET } from "./lumiere.js";

const FRAG = /* glsl */ `
#ifndef FACE_OK
#define FACE_OK vNo.y > .9
#endif
${GLSL}
varying vec3 vP; varying vec3 vN; varying vec3 vO; varying vec2 vUv; varying vec3 vNo;
uniform vec3 uCouleur; uniform float uMetal; uniform float uFlou; uniform float uGrain; uniform float uEmet; uniform float uFin;
uniform int uMoi; uniform mat3 uRot; uniform sampler2D uImage;
// Le métal a besoin de choses à refléter : un grand panneau clair au fond, une bande noire, un plafond doux.
vec3 miroir(vec3 d, float flou){
  float b = .05 + flou * .5;
  float panneau = smoothstep(.16 - b, .16 + b, d.y) * smoothstep(-.12 + b, -.12 - b, d.z) * (1. - .55 * smoothstep(.55, 1., d.y)) * (.75 + .25 * smoothstep(.8, -.8, d.x));
  float joint = smoothstep(.02, .02 + b, abs(d.x - d.y * .35 - .1));
  return studio(d, flou) + vec3(.93, 1., .97) * panneau * mix(.35, 1., joint) * .95;
}
void main(){
  vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if (!gl_FrontFacing) N = -N;
  vec3 base = uCouleur; float metal = uMetal, flou = uFlou, creux = 1., eclat = 1.;
  vec2 o = ombres(vP, uMoi);
  #ifdef IMPRIME
    if (FACE_OK) { vec4 im = texture2D(uImage, vUv); base = mix(base, im.rgb / max(im.a, .01), im.a); metal *= 1. - im.a; }
  #endif
  #ifdef BOIS
    // contreplaqué : fil du bois sur les faces, couches sur les chants
    vec3 q = vO;
    float fil = nuage(vec2(q.y * 1.4 + q.z * 1.2, q.x * 26. + q.z * 3.)) * .6 + bruit(vec2(q.y * 6., q.x * 120. + q.z * 90.)) * .4;
    base *= .74 + .5 * fil;
    #ifdef COUCHES
      float couche = fract(COUCHES * 11.); base *= mix(1., mix(.52, 1.12, smoothstep(.25, .5, couche) * smoothstep(1., .75, couche)), abs(vNo.z));
    #endif
  #endif
  #ifdef FEUTRE
    vec4 im = texture2D(uImage, vUv); base = mix(base, im.rgb / max(im.a, .01), im.a);
    float poil = nuage(vO.xy * 34.) * .6 + bruit(vO.xy * 190.) * .55; base *= .55 + .75 * poil;
    N = normalize(N + uRot * vec3(bruit(vO.xy * 150.) - .5, bruit(vO.yx * 150. + 9.) - .5, 0.) * .5);
    float bordF = pow(1. - max(dot(N, V), 0.), 3.); base += bordF * .05;
  #endif
  if (uGrain > 0.) N = normalize(N + (vec3(bruit(vO.xz * uFin + vO.y * 50.), bruit(vO.zx * uFin + 7.), bruit(vO.xy * uFin + 3.)) - .5) * uGrain);
  vec3 F0 = mix(vec3(.04), base, metal), spec = vec3(0.);
  float nv = max(dot(N, V), 0.);
  vec3 F = F0 + (1. - F0) * pow(1. - nv, 5.) * (1. - flou * .8);
  #ifdef TOURNE
    // aluminium tourné : des cercles très fins étirent le reflet le long du rayon
    vec3 R = normalize(uRot * vec3(normalize(vO.xy + 1e-5), 0.)); float r = length(vO.xy);
    float fil = .8 + .4 * bruit(vec2(r * 320., 1.));
    for (int i = 0; i < 7; i++) spec += miroir(reflect(-V, normalize(N + R * (float(i) - 3.) * .16)), flou) / 7.;
    spec *= fil;
    #ifdef PLATEAU
      // les points du bord, qui semblent s'arrêter quand la vitesse est juste
      float a = atan(vO.y, vO.x) / 6.28318, rang = floor((vO.z - .035) / .036);
      if (r > 1.6 && rang >= 0. && rang < 4.) {
        float nb = 150. + rang * 14.; vec2 g = vec2(fract(a * nb) - .5, fract((vO.z - .035) / .036) - .5);
        float lx = 6.28318 * r / nb; float d = length(g * vec2(lx, .036)) / .0135;
        float point = smoothstep(1.1, .8, d);
        base = mix(vec3(.05, .055, .055), vec3(.86), point); spec *= mix(.25, 1.1, point); metal = mix(.2, .9, point);
      }
    #endif
  #else
    spec = mix(studio(reflect(-V, N), flou), miroir(reflect(-V, N), flou), metal);
  #endif
  vec3 lum = eclairer(vP, N, o);
  vec3 c = base * lum * mix(1., .16, metal) + spec * F * mix(.35, 1., o.x) * mix(.45, 1., o.y);
  gl_FragColor = vec4(c * creux + uCouleur * uEmet, 1.);
  ${FIN}
}`;

export function matiere({ couleur = "#888", metal = 0, flou = 0.3, grain = 0, fin = 90, emet = 0, image = null, defines = {} }) {
  return new ShaderMaterial({
    vertexShader: SOMMET, fragmentShader: FRAG, defines,
    uniforms: {
      ...communs, uCouleur: { value: new Color(couleur) }, uMetal: { value: metal }, uFlou: { value: flou }, uGrain: { value: grain }, uFin: { value: fin },
      uEmet: { value: emet }, uImage: { value: image }, uMoi: { value: -1 }, uRot: { value: new Matrix3() },
    },
  });
}

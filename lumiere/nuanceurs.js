// Tous les calculs d'image. L'idée centrale : on additionne de la lumière orange en HDR,
// puis une seule courbe de pellicule, par couleur, la fait virer au jaune puis au blanc.

const LIRE = /* glsl */ `
uniform sampler2D uCourbe;
uniform float uNombre;
vec4 lire(float s, int r) {
  s = clamp(s, 0., uNombre - 1.01);
  int i = int(s);
  return mix(texelFetch(uCourbe, ivec2(i, r), 0), texelFetch(uCourbe, ivec2(i + 1, r), 0), fract(s));
}
float h1(float n) { return fract(sin(n * 91.345) * 47453.5453); }
float bruit(float x) { float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
`;

const LARGEUR = /* glsl */ `
uniform float uPixel;   // taille d'un pixel à une unité de distance
uniform float uFoyer;   // distance de mise au point
uniform float uOuverture;
// Élargit un trait selon le flou de l'objectif, en gardant la même quantité de lumière.
float elargir(float l, float dist, out float perte) {
  float mini = uPixel * dist * .62;
  float flou = abs(dist - uFoyer) / max(uFoyer, .1) * uOuverture;
  float w = sqrt(l * l + mini * mini + flou * flou);
  perte = l / w;
  return w;
}
`;

// Le trait : des dizaines de filaments, chacun est une copie décalée du même geste,
// comme une lampe large déplacée devant l'appareil ouvert.
export const traitV = /* glsl */ `
precision highp float;
${LIRE}
${LARGEUR}
uniform vec2 uFenetre;
uniform float uTete, uTemps, uGain, uEcriture, uPouls, uBraise, uLampe, uFin;
uniform vec3 uCoeur, uBord;
in vec4 aBrin;   // place dans la lampe (-1 à 1), graine, force, largeur
out float vCote;
out vec3 vLum;

vec3 place(float s) {
  vec4 a = lire(s, 0), b = lire(s, 1);
  float g = aBrin.y;
  float o = aBrin.x + (bruit(s * .021 + g * 60.) - .5) * .16 + (bruit(s * .11 + g * 90.) - .5) * .035;
  vec3 p = a.xyz + b.xyz * o * uLampe;
  p.z += (g - .5) * .16 * uLampe;
  return p;
}
void main() {
  float s = mix(uFenetre.x, uFenetre.y, position.x);
  vec3 p = place(s), t = place(s + 1.) - place(s - 1.);
  vec4 a = lire(s, 0), b = lire(s, 1);
  vec4 vue = modelViewMatrix * vec4(p, 1.);
  vec3 dv = mat3(modelViewMatrix) * t;
  vec3 cote = cross(dv, vue.xyz);
  cote /= max(length(cote), 1e-5);
  float dist = max(-vue.z, .05), perte;
  float w = elargir(aBrin.w * uFin * clamp(b.w / .5, .3, 1.4), dist, perte);
  vue.xyz += cote * position.y * w * 2.;
  gl_Position = projectionMatrix * vue;
  vCote = position.y * 2.;

  float g = aBrin.y;
  // Force irrégulière : la lampe tremble, chaque filament vit à sa façon.
  bool corps = aBrin.w > .05;
  float n = bruit(s * .05 + g * 200.) * .6 + bruit(s * .3 + g * 330.) * .4;
  float f = aBrin.z * (corps ? .55 + .7 * n : mix(.2, 2.1, n * n));
  float vivant = smoothstep(uTete, uTete - 3., s);
  float frais = exp(-max(uTete - s, 0.) * .022) * uEcriture;
  float passe = exp(-pow((s - uPouls) * .012, 2.));
  // Les bouts s'effilochent : chaque filament ne s'allume pas au même instant.
  f *= lire(s + (corps ? 0. : (g - .5) * 9.), 0).w * vivant * (1. + frais * 2.4 + passe * .55) * uGain;
  f *= smoothstep(.35, 1.6, dist);
  // Dans un demi-tour serré, les filaments larges s'éteignent : sinon leurs pointes dessinent des dents.
  if (corps) {
    vec3 ici = a.xyz, avant = ici - lire(s - 9., 0).xyz, apres = lire(s + 9., 0).xyz - ici;
    f *= mix(.12, 1., smoothstep(-.5, .8, dot(avant, apres) / max(length(avant) * length(apres), 1e-6)));
  }
  vec3 teinte = mix(uCoeur, uBord, smoothstep(.5, 1.05, abs(aBrin.x)) * .85);
  // La trace de la main refroidit : blanc, orange, puis rouge sombre.
  float froid = uBraise * (1. - smoothstep(.0, .75, a.w));
  teinte *= mix(vec3(1.), vec3(1., .3, .08), froid);
  vLum = teinte * f * perte;
}`;
export const traitF = /* glsl */ `
precision highp float;
in float vCote;
in vec3 vLum;
out vec4 sortie;
void main() { sortie = vec4(vLum * exp(-vCote * vCote * 1.15), 0.); }`;

// Étincelles : une tige courbe qui part du bord de la lampe, puis un bout fourchu.
export const etincelleV = /* glsl */ `
precision highp float;
${LIRE}
${LARGEUR}
uniform float uTete, uTemps, uGain, uEcriture;
uniform vec2 uFenetre;
in vec4 aGrain;  // place sur le tracé, trois graines
in float aBranche;
out float vCote;
out vec3 vLum;
void main() {
  float s = aGrain.x;
  vec4 a = lire(s, 0), b = lire(s, 1), c = lire(s + 2., 0);
  vec3 dir = normalize(c.xyz - a.xyz + 1e-5), haut = normalize(b.xyz + 1e-5);
  // Une gerbe part toujours d'un seul bloc : même sens, presque le même angle.
  float sens = bruit(s * .009 + 3.) < .5 ? -1. : 1.;
  float force = length(b.xyz);
  // Couchées dans le sens du geste, relevées au bout.
  float ang = .06 + .75 * bruit(s * .021 + 11.) + (aGrain.z - .5) * .34;
  vec3 v = dir * sens * cos(ang) + haut * sin(ang);
  vec3 n = haut * cos(ang) - dir * sens * sin(ang);
  float L = mix(.12, 1., pow(fract(aGrain.w * 7.31), 2.)) * min(force, .5) * mix(.5, 1.7, bruit(s * .017 + 29.));
  float bord = mix(.55, 1.12, sqrt(fract(aGrain.w * 3.7)));
  vec3 d0 = a.xyz + b.xyz * bord * (aGrain.w > .9 ? -1. : 1.);
  d0.z += (aGrain.z - .5) * .3;
  float courbe = (bruit(s * .03 + 51.) - .6) * .55 + (fract(aGrain.w * 13.1) - .5) * .16;
  float t = position.x;
  vec3 p, dp;
  if (aBranche < .5) {
    p = d0 + v * t * L + n * t * t * L * courbe;
    dp = v + n * 2. * t * courbe;
  } else {
    vec3 bout = d0 + v * L + n * L * courbe;
    vec3 av = normalize(v + n * 2. * courbe), cv = normalize(n - av * dot(n, av));
    float r = (aBranche - 2.5) * .55 + (h1(aGrain.w * 50. + aBranche) - .5) * 1.6;
    dp = av * cos(r) + cv * sin(r);
    p = bout + dp * t * min(L, .32) * .13 * pow(h1(aGrain.y * 40. + aBranche * 3.7), 1.5) * step(.35, fract(aGrain.w * 23.7));
  }
  vec4 vue = modelViewMatrix * vec4(p, 1.);
  vec3 cote = cross(mat3(modelViewMatrix) * dp, vue.xyz);
  cote /= max(length(cote), 1e-5);
  float dist = max(-vue.z, .05), perte;
  float w = elargir(mix(.0014, .0034, aGrain.y * aGrain.y), dist, perte);
  vue.xyz += cote * position.y * w * 2.;
  gl_Position = projectionMatrix * vue;
  vCote = position.y * 2.;
  float eclat = aBranche < .5 ? mix(1.3, .75, t) * smoothstep(0., .1, t) : 1.1 * (1. - t * .8);
  float vivant = step(s, uTete) * (1. + 3. * exp(-(uTete - s) * .03) * uEcriture);
  // Un léger scintillement : la photo n'est jamais tout à fait figée.
  float vie = .55 + .45 * sin(uTemps * (.6 + aGrain.y * 1.7) + aGrain.w * 80.);
  float dans = step(uFenetre.x, s) * step(s, uFenetre.y);
  vLum = vec3(1., .46, .16) * eclat * vivant * vie * dans * a.w * uGain * perte * 9. * (.3 + aGrain.z) * smoothstep(.5, 2., dist);
  if (dans * vivant <= 0.) gl_Position = vec4(2., 2., 2., 1.);
}`;

// Une photo posée dans l'espace. Elle ne se voit que là où le trait l'éclaire.
export const photoV = /* glsl */ `
out vec2 vUv;
out vec3 vMonde;
void main() {
  vUv = uv;
  vec4 m = modelMatrix * vec4(position, 1.);
  vMonde = m.xyz;
  gl_Position = projectionMatrix * viewMatrix * m;
}`;
export const photoF = /* glsl */ `
precision highp float;
uniform sampler2D uPhoto, uRelief;
uniform vec4 uLampes[LAMPES];   // position, force
uniform vec4 uBords;            // fondu gauche, droite, bas, haut
uniform vec3 uNoir;             // noir de la photo, retiré pour qu'aucun bord ne se voie
uniform float uBase, uAllume, uSilhouette, uBalayage, uForce, uTemps, uBleu, uCoin, uVirage;
uniform vec3 uLumiere;
in vec2 vUv;
in vec3 vMonde;
out vec4 sortie;
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float b2(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y); }
void main() {
  // Le bord s'efface en filés, dans le sens du mouvement, jamais en dégradé lisse.
  float bn = (b2(vUv * 5.) - .5) * .1, file = bn + (b2(vUv * vec2(5., 90.)) * .6 + b2(vUv * vec2(9., 260.)) * .4 - .5) * .26 * (1. - uSilhouette);
  float f = smoothstep(0., uBords.x, vUv.x + file) * smoothstep(0., uBords.y, 1. - vUv.x + file)
          * smoothstep(0., uBords.z, vUv.y + bn * step(.001, uBords.z)) * smoothstep(0., uBords.w, 1. - vUv.y + bn * step(.001, uBords.w));
  // Le tube au néon de la salle, en haut à gauche, reste dans le noir : une seule lumière dessine ici.
  f *= 1. - uCoin * smoothstep(.47, .58, vUv.y) * (1. - smoothstep(.33, .46, vUv.x));
  vec4 r = texture(uRelief, vUv);
  float a = uSilhouette > .5 ? smoothstep(.2, .8, r.g) : 0.;
  if (f < .002 || (uSilhouette > .5 && a < .01)) discard;
  vec3 c = pow(texture(uPhoto, vUv).rgb, vec3(2.2));
  c = max(c - uNoir, 0.);
  c = vec3(c.r * 1.02 + c.g * .02, c.g * .96, c.b * uBleu);
  // Les néons bleus et verts de la salle rentrent dans la palette du trait. La silhouette n'est pas touchée.
  if (uSilhouette < .5) { c.g = min(c.g, c.r * 1.02 + .002); c.b = min(c.b, c.r * .92 + .002); }
  float chaud = smoothstep(.3, .85, min(c.r, c.g)) * uVirage;
  c = mix(c, vec3(max(c.r, c.g)), chaud);
  vec2 e = vec2(1. / 130., 0.);
  float dx = texture(uRelief, vUv + e.xy).r - texture(uRelief, vUv - e.xy).r;
  float dy = texture(uRelief, vUv + e.yx).r - texture(uRelief, vUv - e.yx).r;
  vec3 n = normalize(vec3(-dx * 3.2, -dy * 3.2, 1.));
  vec3 m = vMonde + vec3(0., 0., r.r * .9);
  vec3 E = vec3(uBase);
  for (int i = 0; i < LAMPES; i++) {
    vec3 l = uLampes[i].xyz - m;
    float d2 = dot(l, l);
    float inc = max(dot(n, l * inversesqrt(d2 + .02)) * .62 + .38, 0.);
    E += uLumiere * uLampes[i].w * inc / (.55 + d2);
  }
  // Les lampes déjà dans la photo s'allument toutes seules, d'un côté à l'autre.
  float lum = dot(c, vec3(.5, .35, .15));
  float front = smoothstep(0., .22, uBalayage * 1.25 - (1. - vUv.x) + (b2(vUv * 7.) - .5) * .16);
  E = E * mix(.35, 1., front) + smoothstep(.3, .85, lum) * uAllume * front * 1.6;
  // Une lumière qui s'allume ou s'éteint rougeoie avant de blanchir, filé par filé, jamais en aplat.
  float fil = b2(vUv * vec2(14., 210.) + 3.) * .55 + b2(vUv * vec2(40., 34.)) * .45;
  E *= mix(1., smoothstep(fil - .12, fil + .3, E.r * .8), chaud);
  float tiede = f * smoothstep(0., 1.3, E.r);
  // Développement inverse : à exposition 1, la courbe finale redonne la photo d'origine.
  vec3 x = -log(1. - min(c, .982)) * E * mix(vec3(1.), vec3(1.15, .62 * mix(.4, 1., tiede), .27 * mix(.1, 1., tiede)), chaud);
  if (uSilhouette > .5) x *= a;
  sortie = vec4(x * f * uForce * mix(1., f * f * f, smoothstep(.2, .7, lum) * (1. - step(.5, uSilhouette))), a * f * smoothstep(0., .4, uForce));
}`;

export const pleinV = /* glsl */ `
out vec2 vUv;
void main() { vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;

export const reduireF = /* glsl */ `
precision highp float;
uniform sampler2D uSource;
uniform vec2 uPas;
in vec2 vUv;
out vec4 sortie;
void main() {
  vec3 c = texture(uSource, vUv).rgb * 4.;
  c += texture(uSource, vUv + uPas * vec2(-1., -1.)).rgb;
  c += texture(uSource, vUv + uPas * vec2(1., -1.)).rgb;
  c += texture(uSource, vUv + uPas * vec2(-1., 1.)).rgb;
  c += texture(uSource, vUv + uPas * vec2(1., 1.)).rgb;
  sortie = vec4(min(c / 8., vec3(60.)), 1.);
}`;
export const agrandirF = /* glsl */ `
precision highp float;
uniform sampler2D uSource, uAjout;
uniform vec2 uPas;
uniform float uMelange;
in vec2 vUv;
out vec4 sortie;
void main() {
  vec3 c = vec3(0.);
  c += texture(uSource, vUv + uPas * vec2(-2., 0.)).rgb + texture(uSource, vUv + uPas * vec2(2., 0.)).rgb;
  c += texture(uSource, vUv + uPas * vec2(0., -2.)).rgb + texture(uSource, vUv + uPas * vec2(0., 2.)).rgb;
  c += 2. * (texture(uSource, vUv + uPas * vec2(-1., 1.)).rgb + texture(uSource, vUv + uPas * vec2(1., 1.)).rgb);
  c += 2. * (texture(uSource, vUv + uPas * vec2(1., -1.)).rgb + texture(uSource, vUv + uPas * vec2(-1., -1.)).rgb);
  c /= 12.;
  sortie = vec4(uMelange > 0. ? mix(texture(uAjout, vUv).rgb, c, uMelange) : c, 1.);
}`;

// Le tirage final : halo, fumée, fuites de lumière, brûlure, courbe de pellicule, grain.
export const tirageF = /* glsl */ `
precision highp float;
uniform sampler2D uScene, uFin, uLarge, uNuage;
uniform vec3 uCam, uDroite, uHaut, uAvant, uHalo, uFumee, uFond;
uniform vec4 uOmbre;
uniform vec2 uRes, uDemi, uFile, uBas, uFoyerFeu;
uniform float uTemps, uGrain, uFuite, uLisible, uGris, uExpo, uBrulure, uOmbreForce, uRideau;
in vec2 vUv;
out vec4 sortie;
void main() {
  vec2 q = vUv - .5;
  vec3 c;
  // Flou de mouvement : la vitesse de la caméra étire la lumière.
  if (abs(uFile.x) + abs(uFile.y) > .0008) {
    c = vec3(0.);
    float j = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00583))));
    for (int i = 0; i < 8; i++) {
      float k = (float(i) + j) / 8. - .5;
      c += texture(uScene, vUv + (q * uFile.x + vec2(uFile.y, 0.)) * k).rgb;
    }
    c /= 8.;
  } else c = texture(uScene, vUv).rgb;

  vec3 fin = texture(uFin, vUv).rgb, large = texture(uLarge, vUv).rgb;
  c += fin * .075 * uHalo;
  c += large * .05 * uHalo * uHalo;

  // Fumée fine, éclairée seulement par la lumière qui passe dedans.
  vec3 ray = uAvant + uDroite * q.x * 2. * uDemi.x + uHaut * q.y * 2. * uDemi.y;
  float fumee = 0.;
  for (int i = 0; i < 3; i++) {
    float d = 4.5 + float(i) * 3.6;
    vec3 p = uCam + ray * d;
    vec2 w = p.xy * .085 + p.z * vec2(.031, .017) + float(i) * .37;
    vec2 t = texture(uNuage, w * .6 + vec2(uTemps * .004, -uTemps * .003)).rg - .5;
    float n = texture(uNuage, w * vec2(1., 1.7) + t * .42 + vec2(-uTemps * .006, uTemps * .0035)).b;
    fumee += pow(smoothstep(.36, .86, n), 1.6);
  }
  c += large * uFumee * fumee * .085 + uFond * (.55 + fumee * .5);

  // Fuites de lumière sur le bord de la pellicule.
  float bord = smoothstep(.62, 1.02, vUv.x + .10 * sin(vUv.y * 2.3 + uTemps * .11) - .12 * vUv.y);
  c += vec3(.5, .09, .012) * bord * bord * uFuite;
  c += vec3(.2, .02, .006) * pow(max(0., 1. - length((vUv - vec2(-.05, .02)) * vec2(1.1, 1.7))), 2.6) * uFuite;

  c *= 1. - dot(q, q) * .55;
  // Là où le texte se pose, le tirage est retenu : ombre douce, sans bord.
  c *= 1. - uLisible * smoothstep(.0, 1., (1. - vUv.y) * 1.7 - .62) * .85;
  vec2 om = (vUv - uOmbre.xy) / uOmbre.zw;
  c *= 1. - uOmbreForce * exp(-dot(om, om) * 1.2);
  // Pendant la brûlure, le bord de l'ombre ondule : on ne doit jamais voir de bande derrière l'en-tête.
  float onde = (texture(uNuage, vec2(vUv.x * .8 * uRes.x / uRes.y + .3, vUv.y * .5)).b - .5) * smoothstep(0., .12, uBrulure);
  // Sur un écran très large et très bas, l'en-tête et les textes prennent plus de place.
  float plat = step(1.95, uRes.x / uRes.y);
  vec2 zb = mix(uBas, max(uBas, vec2(.6, .5)), plat);
  float bas = 1. - smoothstep(zb.x * .4, zb.y, vUv.y), haut = smoothstep(.79 - .13 * max(smoothstep(0., .12, uBrulure), plat), .95 - .07 * plat, vUv.y + onde * .34 * smoothstep(1., .9, vUv.y)), zone = max(bas, haut);
  vec3 tenu = c * .24 / (1. + 2. * max(c.r, max(c.g, c.b)));
  c = mix(c, tenu, zone * min(uLisible * 1.4 + uOmbreForce, 1.));
  c *= uExpo;
  c += vec3(.0085, .0036, .0026);

  // La brûlure : la lumière gagne depuis la tête du trait, perce par taches, puis prend tout le cadre.
  float brule = 0.;
  if (uBrulure > 0.) {
    vec2 a = (vUv - uFoyerFeu) * vec2(uRes.x / uRes.y, 1.);
    float d = length(a) / length(vec2(uRes.x / uRes.y, 1.) * .62);
    vec2 w = a * .33;
    vec2 tor = texture(uNuage, w * .7 + .13).rg - .5;
    float n = texture(uNuage, w + tor * .35).b, n2 = texture(uNuage, w * 4.3 + tor * .8 + .4).b;
    float quand = .1 + d * .62 + (n - .5) * .85 + (n2 - .5) * .2 - .22 * smoothstep(.1, 2., dot(large, vec3(.5, .35, .15)));
    // Le menu, le titre posé juste au-dessus et l'en-tête brûlent en dernier, à un moment connu : c'est là que le texte change de couleur.
    quand = .05 + .9 * clamp((quand + .3) / 1.45, 0., 1.);
    float yb = vUv.y + (n - .5) * .5 * smoothstep(.26, .5, vUv.y) * smoothstep(.95, .75, vUv.y);
    quand = mix(quand, .86 + (n - .5) * .05, max(1. - smoothstep(.27, .46, yb), smoothstep(.68, .9, yb)));
    float front = uBrulure * 1.12 - quand;
    c = (c + vec3(.006, .002, .0008)) * exp(6.4 * mix(smoothstep(-.3, .02, front), smoothstep(-.06, .02, front), smoothstep(.25, 1., zone) * .9) * smoothstep(0., .08, uBrulure));
    c += vec3(7., 1.5, .16) * exp(-pow((front + .02) * 38., 2.)) * (.4 + n2);
    brule = smoothstep(-.004, .055, front);
  }

  c = 1. - exp(-c);
  c = pow(c, vec3(1. / 2.2));
  c = mix(c, c * c * (3. - 2. * c), .22);
  // Pellicule noir et blanc.
  float g1 = dot(c, vec3(.34, .52, .14));
  c = mix(c, vec3(g1) * vec3(1.015, 1., .97), uGris);
  if (brule > 0.) {
    float papier = texture(uNuage, vUv * vec2(uRes.x / uRes.y, 1.) * .5 + .2).b - .5;
    // Sur le papier brûlé, la main laisse une trace roussie qui s'efface.
    vec3 roussi = exp(-fin * vec3(.03, .34, .8) * smoothstep(.985, 1., uBrulure));
    c = mix(c, (vec3(.996, .962, .915) + papier * vec3(.012, .03, .05)) * roussi, brule);
  }

  // Grain de pellicule, plus fort dans les ombres chaudes, invisible dans le blanc brûlé.
  vec2 g = gl_FragCoord.xy / uGrain;
  float saut = floor(uTemps * 18.);
  vec3 b = texture(uNuage, g / 256. + vec2(fract(saut * .618), fract(saut * .381))).aaa;
  vec3 b3 = texture(uNuage, g / 197. + vec2(fract(saut * .731), fract(saut * .127))).aaa;
  float l = dot(c, vec3(.3, .55, .15));
  float amp = mix(.05, .115, smoothstep(0., .3, l)) * (1. - smoothstep(.62, 1., l) * .86) * (1. + uGris * .5);
  c += (b - .5) * amp + (b3 - .5) * vec3(.5, .2, .7) * amp * .3 * (1. - uGris);
  sortie = vec4(c * uRideau, 1.);
}`;

// Une photo tirée sur papier, éclairée par une exposition et par un éclair de face.
export const vueF = /* glsl */ `
precision highp float;
uniform sampler2D uPhoto;
uniform vec4 uCadre;    // coin et taille de la vue dans l'image
uniform vec4 uBords;    // fondu gauche, droite, bas, haut
uniform vec3 uTeinte;
uniform vec2 uCentre;
uniform float uPose, uEclair, uForce, uGris, uSature, uPlein;
in vec2 vUv;
in vec3 vMonde;
out vec4 sortie;
void main() {
  vec4 bo = max(uBords, vec4(1e-4));
  float f = smoothstep(0., bo.x, vUv.x) * smoothstep(0., bo.y, 1. - vUv.x) * smoothstep(0., bo.z, vUv.y) * smoothstep(0., bo.w, 1. - vUv.y);
  if (f < .002) discard;
  vec3 c = pow(texture(uPhoto, uCadre.xy + vUv * uCadre.zw).rgb, vec3(2.2));
  float l = dot(c, vec3(.3, .59, .11));
  c = max(mix(vec3(l), c, uSature), 0.);
  c = mix(c, vec3(l), uGris);
  vec2 d = (vUv - uCentre) * vec2(1., uPlein);
  float E = uPose + uEclair * (.25 + 1.6 * exp(-dot(d, d) * 3.2));
  // Développement inverse : à exposition 1, la courbe finale redonne la photo d'origine.
  vec3 x = -log(1. - min(c, .985)) * E * uTeinte + vec3(.012, .009, .007) * uEclair;
  sortie = vec4(x * f * uForce, f);
}`;

// Une pluie d'étincelles : chacune naît sur le trait, vole, retombe et rebondit une fois.
export const pluieV = /* glsl */ `
precision highp float;
${LIRE}
${LARGEUR}
uniform float uTete, uDebut, uPortee, uTemps, uGain, uSol, uVitesse, uPoids, uDebit;
uniform vec3 uCoeur;
in vec4 aGrain;
out float vCote;
out vec3 vLum;
vec3 vole(vec3 o, vec3 v, float t) {
  float th = (v.y + sqrt(max(v.y * v.y + 2. * uPoids * max(o.y - uSol, .001), 0.))) / uPoids;
  if (t < th) return o + v * t - vec3(0., .5 * uPoids * t * t, 0.);
  float r = t - th, vb = .32 * (uPoids * th - v.y);
  return vec3(o.x + v.x * (th + r * .7), max(uSol + vb * r - .5 * uPoids * r * r, uSol), o.z + v.z * (th + r * .7));
}
void main() {
  float vie = .45 + 1.15 * aGrain.y * aGrain.y, ph = uTemps / vie + aGrain.x * 37., n = floor(ph), f = fract(ph);
  float r = h1(n * 1.73 + aGrain.z * 91.), r2 = h1(n * 2.31 + aGrain.w * 57.), r3 = h1(n * 3.17 + aGrain.x * 23.);
  float s = max(uDebut, uTete - pow(r, 1.8) * uPortee);
  vec4 a = lire(s, 0), b = lire(s, 1);
  vec3 dir = normalize(lire(s + 2., 0).xyz - a.xyz + 1e-5);
  float ang = r2 * 6.283;
  vec3 v = (vec3(cos(ang), sin(ang) + .25, (r3 - .5) * 1.4) * (.15 + r3 * r3) + dir * (.35 + .8 * r * r2)) * uVitesse;
  vec3 o = a.xyz + b.xyz * (r3 * 2. - 1.) * .8;
  float t = f * vie, q = max(t - (1. - position.x) * mix(.02, .06, aGrain.z), 0.);
  vec3 p = vole(o, v, q), dp = vole(o, v, q + .004) - p + 1e-6;
  vec4 vue = modelViewMatrix * vec4(p, 1.);
  vec3 cote = cross(mat3(modelViewMatrix) * dp, vue.xyz);
  cote /= max(length(cote), 1e-6);
  float dist = max(-vue.z, .05), perte, w = elargir(mix(.003, .0085, aGrain.w * aGrain.w), dist, perte);
  vue.xyz += cote * position.y * w * 2.;
  gl_Position = projectionMatrix * vue;
  vCote = position.y * 2.;
  float chaud = pow(1. - f, 1.4);
  vec3 teinte = mix(uCoeur * vec3(1., .4, .16), uCoeur, chaud);
  float vit = step(r2 * .999, uDebit) * step(uDebut, uTete - .5);
  vLum = teinte * chaud * position.x * min(a.w * 2., 1.) * perte * uGain * vit * (.4 + 1.6 * aGrain.z) * smoothstep(.3, 1.2, dist);
  if (vit * a.w <= .002) gl_Position = vec4(2., 2., 2., 1.);
}`;

// Additionne deux plateaux : une double exposition sur la même pellicule.
export const melangeF = /* glsl */ `
precision highp float;
uniform sampler2D uAutre;
uniform vec2 uPoids;
in vec2 vUv;
out vec4 sortie;
void main() { sortie = vec4(uPoids.y > 0. ? texture(uAutre, vUv).rgb * uPoids.y : vec3(0.), uPoids.x); }`;

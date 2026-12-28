// Dessine la pièce et les six affiches en WebGL, sans bibliothèque.
// Repère : 1 unité = 1 pixel de l'écran à la profondeur 0, le centre de l'écran en (0, 0),
// y vers le bas et z vers nous. C'est le même repère que la perspective CSS : les liens
// HTML se posent donc exactement sur les affiches.

const PROJETER = `
uniform vec2 ecran, oeil; uniform float recul;
vec4 projeter(vec3 p){
  float d = recul - p.z;
  vec2 s = (oeil * d + (p.xy - oeil) * recul) * 2. / ecran;
  return vec4(s.x, -s.y, d * 1.004 - 40., d);
}`;

const AFFICHE_V = `#version 300 es
precision highp float;
in vec2 a;
uniform vec3 lieu; uniform vec2 taille; uniform vec4 torsion; uniform float bombe, sol, miroir;
out vec2 uv; out vec3 normale, monde;
${PROJETER}
// La feuille pend de sa barre : le bas tourne en retard sur le haut, l'air la bombe.
vec3 feuille(vec2 q){
  float x = (q.x - .5) * taille.x, creux = 1. - pow(2. * q.x - 1., 2.);
  float z = creux * sin(q.y * 3.1416) * bombe * taille.x;
  float t = mix(torsion.x, torsion.y, q.y * q.y * (3. - 2. * q.y));
  vec3 p = vec3(x * cos(t) + z * sin(t), q.y * taille.y, z * cos(t) - x * sin(t));
  p.xz += torsion.zw * p.y;
  p.y *= 1. - .5 * dot(torsion.zw, torsion.zw);
  return lieu + p;
}
void main(){
  uv = a;
  monde = feuille(a);
  normale = normalize(cross(feuille(a + vec2(.02, 0)) - monde, feuille(a + vec2(0, .02)) - monde));
  vec3 p = monde;
  if (miroir > .5) p.y = 2. * sol - p.y;
  gl_Position = projeter(p);
}`;

const AFFICHE_F = `#version 300 es
precision highp float;
in vec2 uv; in vec3 normale, monde;
uniform sampler2D image, film; uniform vec3 papier, ambiance; uniform vec2 cadre, taille, oeil;
uniform float presente, tourne, marge, sol, miroir, recul;
out vec4 c;
void main(){
  vec3 n = normalize(normale), vue = normalize(vec3(oeil, recul) - monde);
  bool dos = dot(n, vue) < 0.;
  if (dos) n = -n;
  vec2 bord = marge / taille, q = (uv - bord) / (1. - 2. * bord);
  vec2 px = fwidth(q) + 1e-5, dedans = smoothstep(-px, px, q) * smoothstep(-px, px, 1. - q);
  vec2 k = (clamp(q, 0., 1.) - .5) * cadre + .5;
  float flou = miroir > .5 ? 2.5 + 3. * (sol - monde.y) / taille.y : 0.;
  vec3 photo = mix(papier, mix(texture(image, k, flou - .35).rgb, texture(film, k, flou).rgb, tourne), presente);
  vec3 col = mix(vec3(.955, .96, .965), photo, dedans.x * dedans.y);
  if (dos) col = mix(vec3(.9), col, .08);
  // Grande lumière douce en haut à gauche, papier satiné, creux sombres entre les affiches.
  vec3 l = normalize(vec3(-.45, -.55, .8));
  float d = dot(n, l), penche = 1. - abs(n.z);
  col *= .66 + .42 * max(d, 0.);
  col *= 1. - .5 * penche * smoothstep(.25, 1., n.x > 0. ? uv.x : 1. - uv.x);
  col *= mix(vec3(1.), ambiance, .35);
  col += .13 * pow(max(dot(n, normalize(l + vue)), 0.), 22.) * ambiance;
  if (miroir > .5) { float f = (sol - monde.y) / taille.y; c = vec4(col, .34 * exp(-f * 5.5)); }
  else c = vec4(col, 1.);
}`;

const PIECE_V = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a * 2. - 1., 0., 1.); }`;

// Un studio photo : un sol qui remonte en courbe dans le mur, les ombres des six affiches.
const PIECE_F = `#version 300 es
precision highp float;
uniform vec2 ecran, oeil, taille; uniform float recul, sol, mur, finesse, devant; uniform vec3 ambiance;
uniform vec4 pose[6]; // x, haut, z, angle
uniform float echelle[6];
out vec4 c;
float bande(float x, float demi, float doux){ return smoothstep(-demi - doux, -demi + doux, x) * smoothstep(demi + doux, demi - doux, x); }
void main(){
  vec2 p = vec2(gl_FragCoord.x, -gl_FragCoord.y) / finesse + vec2(-.5, .5) * ecran;
  vec3 dir = vec3(p - oeil, -recul), e = vec3(oeil, recul);
  vec3 m = e + dir * (recul + mur) / recul;
  float bas = 0.; vec3 h = m;
  if (dir.y > 0.) { vec3 s = e + dir * (sol - oeil.y) / dir.y; if (s.z > -mur) { h = s; bas = smoothstep(-mur, -mur + 520., s.z); } }
  vec2 v = p / ecran;
  float lampe = exp(-pow((h.x - devant) / (.62 * ecran.x), 2.) - pow((m.y + .1 * ecran.y) / (1.1 * ecran.y), 2.));
  float clair = mix(.74 + .18 * lampe - .10 * v.y, .84 + .10 * lampe, bas) - .16 * dot(v, v);
  float om = 0., of = 0.;
  for (int i = 0; i < 6; i++) {
    vec4 q = pose[i]; vec2 t = taille * echelle[i]; float co = abs(cos(q.w)), si = sin(q.w);
    // Ombre large sur le mur, poussée à droite par la lumière.
    om = max(om, bande(m.x - q.x * 1.04 - 150., t.x * co * .5 + 20., 150.) * bande(m.y - q.y - t.y * .5 - 130., t.y * .5, 150.));
    // Ombre au sol, le long du pied de l'affiche.
    vec2 r = h.xz - q.xz - vec2(26., -34.), axe = vec2(cos(q.w), -si);
    float lg = clamp(dot(r, axe), -t.x * .5, t.x * .5), di = length(r - axe * lg);
    of = max(of, .62 * exp(-di / 46.) + .30 * exp(-di * di / 24000.));
  }
  clair *= 1. - .20 * om * (1. - bas) - .55 * of * bas;
  vec3 col = clair * vec3(.972, .99, 1.02) * mix(vec3(1.), ambiance, .3 + .45 * lampe);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  c = vec4(col + (grain - .5) / 110., 1.);
}`;

// Barres d'aluminium et câble : de simples boîtes étirées.
const BARRE_V = `#version 300 es
in vec3 b; uniform vec3 lieu, boite; uniform vec2 decale; uniform float angle; out vec3 q; out float haut;
${PROJETER}
void main(){
  vec3 p = b * boite; float s = sin(angle), k = cos(angle);
  p = lieu + vec3(p.x * k + p.z * s + decale.x, p.y, p.z * k - p.x * s + decale.y);
  q = b; haut = p.y; gl_Position = projeter(p);
}`;
const BARRE_F = `#version 300 es
precision highp float;
in vec3 q; in float haut; uniform vec3 ambiance; uniform vec2 fondu; out vec4 c;
void main(){ float l = .20 + .55 * exp(-pow((q.y + .22) * 5.5, 2.)); c = vec4(l * ambiance, smoothstep(fondu.x, fondu.y, haut)); }`;

function programme(gl, vs, fs) {
  const p = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(p, s);
  }
  gl.bindAttribLocation(p, 0, "a");
  gl.bindAttribLocation(p, 0, "b");
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
    const nom = gl.getActiveUniform(p, i).name.replace("[0]", "");
    u[nom] = gl.getUniformLocation(p, nom);
  }
  return { p, u };
}

function maillage(gl, points, dimension, indices) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, dimension, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { vao, n: indices.length };
}

export const couleur = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

export function creerRendu(canvas, sites) {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  const piece = programme(gl, PIECE_V, PIECE_F);
  const affiche = programme(gl, AFFICHE_V, AFFICHE_F);
  const barre = programme(gl, BARRE_V, BARRE_F);

  const NX = 20, NY = 28, points = [], indices = [];
  for (let y = 0; y <= NY; y++) for (let x = 0; x <= NX; x++) points.push(x / NX, y / NY);
  for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
    const i = y * (NX + 1) + x, j = i + NX + 1;
    indices.push(i, i + 1, j, j, i + 1, j + 1);
  }
  const plan = maillage(gl, [0, 0, 1, 0, 0, 1, 1, 1], 2, [0, 1, 2, 2, 1, 3]);
  const grille = maillage(gl, points, 2, indices);
  const cube = maillage(gl, [0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [i & 1, (i >> 1) & 1, i >> 2].map((v) => v - 0.5)), 3,
    [0, 1, 2, 2, 1, 3, 4, 6, 5, 5, 6, 7, 0, 4, 1, 1, 4, 5, 2, 3, 6, 6, 3, 7, 0, 2, 4, 4, 2, 6, 1, 5, 3, 3, 5, 7]);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  const cartes = sites.map((s) => ({ image: texture(), papier: couleur(s.papier), cadre: [1, 1] }));
  const film = texture();
  let W = 1, H = 1, finesse = 1;

  // Une image d'un autre format est recadrée au centre, jamais déformée.
  const recadrer = (l, h) => { const r = l / h / 0.8; return r > 1 ? [1 / r, 1] : [1, r]; };

  return {
    taille(l, h, f) {
      [W, H, finesse] = [l, h, f];
      canvas.width = Math.round(l * f);
      canvas.height = Math.round(h * f);
    },
    image(i, img) {
      gl.bindTexture(gl.TEXTURE_2D, cartes[i].image);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
      cartes[i].cadre = recadrer(img.naturalWidth, img.naturalHeight);
    },
    film(video) {
      gl.bindTexture(gl.TEXTURE_2D, film);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
    },
    // etats : les six affiches. lieu : l'œil, le sol, la lumière.
    dessiner(etats, { w, h, haut, recul, oeil, sol, devant, ambiance }) {
      const commun = ({ p, u }) => {
        gl.useProgram(p);
        gl.uniform2f(u.ecran, W, H);
        gl.uniform2f(u.oeil, ...oeil);
        gl.uniform1f(u.recul, recul);
        gl.uniform1f(u.sol, sol);
        gl.uniform3f(u.ambiance, ...ambiance);
      };
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      commun(piece);
      gl.uniform2f(piece.u.taille, w, h);
      gl.uniform1f(piece.u.mur, 760);
      gl.uniform1f(piece.u.finesse, finesse);
      gl.uniform1f(piece.u.devant, devant);
      gl.uniform4fv(piece.u.pose, etats.flatMap((e) => [e.x, e.y, e.z, e.t]));
      gl.uniform1fv(piece.u.echelle, etats.map((e) => e.e));
      gl.bindVertexArray(plan.vao);
      gl.drawElements(gl.TRIANGLES, plan.n, gl.UNSIGNED_SHORT, 0);

      gl.enable(gl.DEPTH_TEST);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      for (const miroir of [1, 0]) {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        miroir ? gl.enable(gl.BLEND) : gl.disable(gl.BLEND);

        commun(affiche);
        const a = affiche.u;
        gl.uniform1f(a.miroir, miroir);
        gl.uniform1i(a.image, 0);
        gl.uniform1i(a.film, 1);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, film);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindVertexArray(grille.vao);
        etats.forEach((e, i) => {
          gl.bindTexture(gl.TEXTURE_2D, cartes[i].image);
          gl.uniform3f(a.lieu, e.x, e.y, e.z);
          gl.uniform2f(a.taille, w * e.e, h * e.e);
          gl.uniform4f(a.torsion, e.t, e.b, e.s, e.g);
          gl.uniform1f(a.bombe, e.bombe);
          gl.uniform1f(a.marge, e.marge);
          gl.uniform3f(a.papier, ...cartes[i].papier);
          gl.uniform2f(a.cadre, ...cartes[i].cadre);
          gl.uniform1f(a.presente, e.presente);
          gl.uniform1f(a.tourne, e.tourne);
          gl.drawElements(gl.TRIANGLES, grille.n, gl.UNSIGNED_SHORT, 0);
        });

      }

      // Les câbles se perdent dans la lumière avant d'atteindre l'en-tête.
      gl.enable(gl.BLEND);
      commun(barre);
      const b = barre.u;
      gl.uniform2f(b.fondu, -H / 2 + 58, haut - 4);
      gl.bindVertexArray(cube.vao);
      for (const e of etats) {
        const long = h * e.e, barreau = [w * e.e + 14, 7, 8];
        for (const [y, angle, dx, dz, boite] of [[0, e.t, 0, 0, barreau], [long, e.b, e.s * long, e.g * long, barreau], [-1000, e.t, 0, 0, [1.8, 2000, 1.8]]]) {
          gl.uniform3f(b.lieu, e.x, e.y + y, e.z);
          gl.uniform2f(b.decale, dx, dz);
          gl.uniform1f(b.angle, angle);
          gl.uniform3f(b.boite, ...boite);
          gl.drawElements(gl.TRIANGLES, cube.n, gl.UNSIGNED_SHORT, 0);
        }
      }
    },
  };
}

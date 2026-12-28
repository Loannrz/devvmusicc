// Les années : gros plan sur les tranches du bac. Chaque année sort, se tourne et s'ouvre en double pochette.
import { BoxGeometry, BufferAttribute, BufferGeometry, Color, Group, Matrix3, Mesh, PlaneGeometry, ShaderMaterial, Vector3, VideoTexture, SRGBColorSpace } from "three";
import { annees, mouvementReduit } from "../../src/commun.js";
import { communs, FIN, GLSL } from "../lumiere.js";
import { COTE, creerPochette } from "../objets.js";
import { matiere } from "../matiere.js";
import { adresseFilm, clipAnnee } from "../../src/attente.js";
import { ANNEES, dessinAnnee, dessinMots, GRANDE, TONS } from "../dessins.js";
import { avancer, borne, cadrer, coller, doux, mele, ressort } from "../outils.js";

const DEMI = COTE / 2, T = 0.095, LARGE = 5.4, SOL = 0.13, TEXTE = 0.64;
const tirage = (n) => { const x = Math.sin(n * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };

/* ---------- Les autres disques du bac : un seul objet, une couleur par tranche ---------- */

const COULEURS = [TONS.papier, TONS.bouteille, TONS.cobalt, "#b9beb6", TONS.nuit, TONS.emeraude, "#14181a", "#c9ccc4", "#1a35ad", "#0c7a4e", "#e8e9e4", "#2b3a36"];
function creerRangee(trous) {
  const pos = [], nor = [], teinte = [], bande = [], info = [], place = [], idx = [], c = new Color();
  let x = -LARGE / 2, i = 0;
  const reste = [...trous];
  while (x < LARGE / 2 - 0.05) {
    if (reste.length && x > reste[0] - T - 0.012) { x = reste.shift() + T + 0.008; continue; } // la place d'une année
    let l = 0.045 + tirage(i) * 0.05;
    if (reste.length) l = Math.min(l, Math.max(0.03, reste[0] - T - 0.006 - x));
    const h = COTE - tirage(i + 40) * 0.03, z = -(tirage(i + 80) ** 3) * 0.14, r = Math.min(0.016, l * 0.4), debut = pos.length / 3, cx = x + l / 2, penche = (tirage(i + 9) - 0.5) * 0.006;
    const profil = [[-l / 2, -COTE, -1, 0], [-l / 2, -r, -1, 0]];
    for (let a = 1; a < 5; a++) { const t = (a / 5) * Math.PI / 2; profil.push([-l / 2 + r - Math.cos(t) * r, -r + Math.sin(t) * r, -Math.cos(t), Math.sin(t)]); }
    for (let a = 4; a >= 1; a--) { const t = (a / 5) * Math.PI / 2; profil.push([l / 2 - r + Math.cos(t) * r, -r + Math.sin(t) * r, Math.cos(t), Math.sin(t)]); }
    profil.push([l / 2, -r, 1, 0], [l / 2, -COTE, 1, 0]);
    const fond = c.set(COULEURS[Math.floor(tirage(i + 20) * COULEURS.length)]).toArray(), autre = c.set(COULEURS[Math.floor(tirage(i + 33) * COULEURS.length)]).toArray();
    const mot = tirage(i + 55) > 0.5 && l > 0.06 ? Math.floor(tirage(i + 61) * 4) : -1;
    const sommet = (px, y, pz, n) => { pos.push(cx + px + penche * y, SOL + y, z + pz); nor.push(...n); teinte.push(...fond); bande.push(...autre); info.push(l, mot, tirage(i) * 50, h); place.push(px, y, pz); };
    for (const y of [0, h]) for (const [px, pz, nx, nz] of profil) sommet(px, y, pz, [nx, 0, nz]);
    const n = profil.length;
    for (let k = 0; k < n - 1; k++) { const a = debut + k; idx.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); }
    const haut = pos.length / 3;
    for (const [px, pz] of profil) sommet(px, h, pz, [0, 1, 0]);
    for (let k = 1; k < n - 1; k++) idx.push(haut, haut + k, haut + k + 1);
    x += l + 0.004 + (tirage(i + 70) > 0.93 ? 0.03 : 0); i++;
  }
  const g = new BufferGeometry(), att = (nom, t, n) => g.setAttribute(nom, new BufferAttribute(new Float32Array(t), n));
  att("position", pos, 3); att("normal", nor, 3); att("teinte", teinte, 3); att("bande", bande, 3); att("info", info, 4); att("place", place, 3); g.setIndex(idx);
  return g;
}
const matiereRangee = (mots) => new ShaderMaterial({
  uniforms: { ...communs, uImage: { value: mots }, uMoi: { value: -1 }, uRot: { value: new Matrix3() } },
  vertexShader: /* glsl */ `
  attribute vec3 teinte; attribute vec3 bande; attribute vec4 info; attribute vec3 place;
  varying vec3 vP; varying vec3 vN; varying vec3 vT; varying vec3 vB; varying vec4 vI; varying vec3 vL; varying vec3 vNo;
  void main(){ vT = teinte; vB = bande; vI = info; vL = place; vNo = normal; vec4 m = modelMatrix * vec4(position, 1.); vP = m.xyz; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * viewMatrix * m; }`,
  fragmentShader: /* glsl */ `
  ${GLSL}
  varying vec3 vP; varying vec3 vN; varying vec3 vT; varying vec3 vB; varying vec4 vI; varying vec3 vL; varying vec3 vNo;
  uniform sampler2D uImage; uniform int uMoi;
  void main(){
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
    vec2 o = ombres(vP, uMoi);
    float g = vI.z, y = vL.y, fibre = nuage(vec2(vL.x, y) * 46. + g);
    vec3 base = vT, kraft = vec3(.60, .565, .49);
    // deux ou trois façons d'imprimer une tranche
    float genre = fract(g * 7.31);
    if (genre < .3) base = mix(base, vB, step(y, .5 + fract(g * 3.7) * .9));
    else if (genre < .5) base = mix(base, vB, step(abs(y - 2.72), .05) + step(abs(y - .34), .05));
    // un nom imprimé de haut en bas
    float u = (vI.w - .30 - y) / 1.7, v = (vL.x / .056 + .5);
    if (vI.y >= 0. && u > 0. && u < 1. && v > 0. && v < 1.) {
      float a = texture2D(uImage, vec2(u, 1. - (vI.y + 1. - v) / 4.)).a;
      base = mix(base, dot(base, vec3(.4)) > .16 ? vec3(.02, .05, .04) : vec3(.72, .74, .70), a);
    }
    // bouts et arêtes frottés
    float bout = min(y, vI.w - y);
    float use = smoothstep(.62, 1., nuage(vec2(vL.x * 30. + g, y * 22.)) + smoothstep(.10, .0, bout) * .42 + smoothstep(vI.x * .28, vI.x * .5, abs(vL.x)) * .16);
    base = mix(base, kraft, use * .75);
    if (vNo.y > .9) base = mix(kraft * .8, vec3(.02), step(abs(abs(vL.x) - vI.x * .2), vI.x * .16)); // vue du dessus : carton et ouverture
    N = normalize(N + vec3(fibre - .5, bruit(vec2(vL.x, y) * 210.) - .5, 0.) * .10);
    // entre deux tranches, la lumière n'entre pas
    float creux = mix(1., .10, smoothstep(.0, -.05, vL.z)) * mix(1., .35, smoothstep(vI.x * .5 - .010, vI.x * .5, abs(vL.x)) * (1. - step(.9, vNo.y)));
    vec3 c = base * eclairer(vP, N, o) * creux * (.96 + .08 * fibre);
    c += studio(reflect(-V, N), .42) * (.034 + .4 * pow(1. - max(dot(N, V), 0.), 5.)) * creux * mix(.35, 1., o.x);
    gl_FragColor = vec4(c, 1.);
    ${FIN}
  }`,
});

/* ---------- Une double pochette ---------- */

// La tranche bombée, qui suit la charnière à mi-chemin.
function geometrieDos() {
  const g = new PlaneGeometry(COTE, T * 2, 1, 8), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.014 * (1 - (p.getY(i) / T) ** 2));
  g.rotateZ(-Math.PI / 2); g.rotateY(-Math.PI / 2); g.translate(-0.004, 0, 0); g.computeVertexNormals();
  return g;
}
async function creerDouble(a, s, i) {
  const [avant, photo, texte, tranche] = await Promise.all([dessinAnnee.avant(a, s), dessinAnnee.photo(a, s), dessinAnnee.texte(a, s), dessinAnnee.tranche(a, s)]);
  const place = new Group(), roule = new Group(), tourne = new Group(), battant = new Group(), dos = new Group();
  const page = creerPochette({ image: texte, tranche: s.tranche, dos: s.fond, graine: i * 5.1 + 2 }), plat = creerPochette({ image: avant, imageDos: photo, tranche: s.tranche, graine: i * 3.7 + 9 });
  page.position.set(DEMI, 0, -T / 2); plat.position.set(DEMI, 0, T / 2); battant.add(plat);
  dos.add(new Mesh(geometrieDos(), matiere({ couleur: s.fond, image: tranche, flou: 0.42, grain: 0.05, defines: { IMPRIME: 1, FACE_OK: "true" } })));
  tourne.add(page, battant, dos); roule.add(tourne); place.add(roule);
  return { a, i, s, place, roule, tourne, battant, dos, page, plat, photo, prise: ressort(), ouvert: 0 };
}

export function creerBac({ telephone }) {
  const groupe = new Group(), coins = new Vector3();
  let doubles = [], X = [], n = 0, u = 0, haut = false, video = null, film = -1;
  const caisse = { l: LARGE + 0.1 };

  // Où en est chaque année : sortie, ouverture, départ.
  const etapes = (i) => {
    const t = u - i, fin = i === n - 1;
    return { sort: doux(0, 0.24, t), ouvre: doux(0.12, 0.40, t) * (fin ? 1 : 1 - doux(0.90, 1.04, t)), part: fin ? 0 : doux(0.94, 1.2, t) };
  };

  // Une seule vidéo à la fois, muette. Si elle manque, la photo reste.
  function filmer(i) {
    if (film === i) return;
    if (video) { video.pause(); const d = doubles[film]; if (d) { d.plat.material.uniforms.uImageDos.value = d.photo; d.plat.material.uniforms.uCadreDos.value.set(1, 1, 0, 0); } video.texture?.dispose(); video.removeAttribute("src"); video = null; }
    film = i;
    if (i < 0 || !doubles[i] || !clipAnnee(doubles[i].a.annee)) return;
    const v = document.createElement("video"), d = doubles[i];
    v.muted = v.loop = v.playsInline = true; v.src = adresseFilm(clipAnnee(d.a.annee));
    v.addEventListener("playing", () => {
      if (v !== video || v.texture) return;
      v.texture = new VideoTexture(v); v.texture.colorSpace = SRGBColorSpace; v.texture.userData.garde = true;
      const f = v.videoWidth / v.videoHeight;
      d.plat.material.uniforms.uCadreDos.value.set(Math.min(1, 1 / f), Math.min(1, f), 0, f < 1 ? 0.06 : 0);
      d.plat.material.uniforms.uImageDos.value = v.texture;
    });
    video = v; v.play().catch(() => {});
  }

  return {
    groupe,
    get cibles() { const d = doubles[borne(Math.floor(u), 0, n - 1)]; return d && d.ouvert > 0.5 ? [d.page, d.plat] : []; },
    async preparer() {
      const liste = annees(); n = liste.length;
      let rang = 0;
      X = liste.map((_, i) => mele(-LARGE * 0.31, LARGE * 0.31, n > 1 ? i / (n - 1) : 0.5));
      doubles = await Promise.all(liste.map((a, i) => creerDouble(a, a.grand ? GRANDE : ANNEES[rang++ % 3], i)));
      const rangee = new Mesh(creerRangee(X), matiereRangee(await dessinMots()));
      const bois = (l, h, p, x, y, z, couches) => { const o = new Mesh(new BoxGeometry(l, h, p), matiere({ couleur: "#c9a877", flou: 0.5, defines: { BOIS: 1, COUCHES: couches } })); o.position.set(x, y, z); groupe.add(o); return o; };
      const { l } = caisse;
      caisse.fond = bois(l + 0.36, SOL, 3.4, 0, SOL / 2, -1.55, "(vO.y / .13 + .5)");
      caisse.cotes = [-1, 1].map((s) => bois(0.15, 2.3, 3.4, s * (l / 2 + 0.105), 1.15 + SOL, -1.55, "(vO.x / .15 + .5)"));
      caisse.dos = bois(l + 0.36, 2.3, 0.15, 0, 1.15 + SOL, -3.3, "(vO.x / .15 + .5)");
      groupe.add(rangee, ...doubles.map((d) => d.place));
    },
    liberer() { filmer(-1); doubles = []; },

    camera(f, { vals, fixe }) {
      haut = f.haut;
      // l'avancée dans la section : un temps pour le titre, puis une part égale par année
      const k = vals["k.annees"] * vals["n.annees"];
      u = borne((k - 0.95) / 1.3, 0, n - 0.4);
      if (fixe) u = Math.floor(u) + 0.6;
      const j = borne(Math.floor(u + 0.06), 0, n - 1), e = etapes(j), x = mele(X[j] ?? 0, X[j + 1] ?? X[j] ?? 0, 0);
      const zone = f.haut ? { ...f.zone, y0: f.zone.y0 + 4 } : f.bas ? { ...f.zone } : { ...f.zone, x0: 282 };
      const serre = cadrer(f, { centre: [x, 1.86, 0], dir: [0.46, 0.13, 1], l: 1.2, h: f.haut ? 2.7 : 2.35, zone, roulis: 0 });
      const large = f.haut
        ? cadrer(f, { centre: [0, COTE + 0.35, 2], dir: [0.02, 0.06, 1], l: COTE + 0.12, h: COTE * 2 + 0.25, zone })
        : cadrer(f, { centre: [0, 1.95, 2], dir: [0.05, 0.10, 1], l: COTE * 2 + 0.25, h: COTE + 0.5, zone });
      const o = e.ouvre;
      return { ...large, oeil: serre.oeil.lerp(large.oeil, o), vise: serre.vise.lerp(large.vise, o), dx: mele(serre.dx, large.dx, o), dy: mele(serre.dy, large.dy, o), tour: -0.1 + 0.25 * Math.sin(u * 2) };
    },

    poser({ dt, fixe, format, regard, vals }) {
      const yc = haut ? COTE + 0.35 : 1.95;
      for (const d of doubles) {
        const { sort, ouvre, part } = etapes(d.i), vient = doux(0.25, 1, ouvre * 0.6 + sort * 0.4);
        avancer(d.prise, 80, 9, dt);
        const pli = borne(ouvre - Math.abs(d.prise.p.x) * 0.42, 0, 1);
        d.ouvert = ouvre;
        d.place.visible = part < 0.995;
        d.place.position.set(mele(X[d.i], 0, vient) - part * 0.6, mele(SOL + DEMI, yc, vient) - part * 5.4, mele(0.012, 2, sort) + sort * (1 - ouvre) * 1.2 + part * 2.6);
        d.place.rotation.set(-0.03 * ouvre + part * 0.9 + d.prise.p.y * -0.12, regard.x * 0.03 * ouvre + d.prise.p.x * 0.1, 0);
        d.roule.rotation.z = haut ? -Math.PI / 2 * doux(0, 0.8, ouvre) : -0.008 * ouvre;
        d.tourne.rotation.y = mele(Math.PI / 2, 0.07, ouvre);
        d.battant.rotation.y = -Math.PI * 0.955 * pli; d.dos.rotation.y = -Math.PI * 0.4775 * pli;
        // une fois tournées sur téléphone, les images doivent rester droites
        for (const x of [d.page, d.plat]) x.material.uniforms.uSens.value.set(haut ? 0 : 1, haut ? -1 : 0);
      }
      const j = borne(Math.floor(u), 0, n - 1);
      if (!mouvementReduit.matches) filmer(doubles[j]?.ouvert > 0.55 && vals["a.clubs"] < 0.4 ? j : -1);
    },
    ombres(ajouter) {
      const l = caisse.l / 2;
      ajouter(caisse.dos, [l + 0.18, 1.15, 0.01], 1, { avance: 1.7 });
      ajouter(caisse.cotes[0], [0.001, 0.001, 0.001], 0);
      for (const d of doubles) if (d.place.visible && u - d.i > 0.02 && u - d.i < 1.25) { ajouter(d.page, [DEMI, DEMI, 0.022], 1); ajouter(d.plat, [DEMI, DEMI, 0.022], 1); }
    },
    survoler(s) { for (const d of doubles) d.prise.but.set(s && (s.object === d.plat || s.object === d.page) ? 0.12 : 0, 0, 0); },
    tirer(s, v) { const d = doubles.find((x) => s.object === x.plat || s.object === x.page); d?.prise.but.set(borne(haut ? v.y + v.x : v.x, -1.6, 1.6), borne(v.y, -1, 1), 0); },
    lacher() { for (const d of doubles) d.prise.but.set(0, 0, 0); },

    // Les moments forts sont imprimés sur la page de droite (celle du bas sur téléphone).
    textes(visible, { projeter, vals, format }) {
      // le titre s'efface quand la première pochette s'ouvre : il ne se pose jamais sur une image
      const titre = document.querySelector("#titre-annees"), a = vals["a.bac"];
      if (titre) titre.style.opacity = mouvementReduit.matches ? ((haut || format.bas) && a > 0.3 ? 0 : 1) : (a < 0.5 ? (1 - borne(a * 9)) * (haut ? borne(vals["a.annees"] * 8 - 6.6) : 1) : haut ? 0 : borne(a * 6 - 4.6)) * (1 - borne(u * 7));
      const passe = vals["a.bac"] > 0.9 ? 1 - borne(vals["a.clubs"] * 4) : 0;
      for (const el of document.querySelectorAll("#annees [data-annee]")) {
        const d = doubles[el.dataset.annee], o = visible && d ? borne((d.ouvert - 0.86) * 9) * passe * (d.place.visible ? 1 : 0) : 0;
        el.style.opacity = o; el.classList.toggle("la", o > 0.5);
        if (o < 0.01) continue;
        const bas = mele(-DEMI, DEMI, 1 - TEXTE), pt = (x, y) => projeter(coins.set(x, y, 0.045).applyMatrix4(d.page.matrixWorld));
        const quatre = haut ? [pt(-DEMI, -DEMI), pt(-DEMI, DEMI), pt(-bas, DEMI), pt(-bas, -DEMI)] : [pt(-DEMI, DEMI), pt(DEMI, DEMI), pt(DEMI, bas), pt(-DEMI, bas)];
        coller(el, quatre, 600, 600 * TEXTE);
      }
    },
  };
}

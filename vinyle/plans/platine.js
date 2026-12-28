// Dates et sons partagent la même platine. D'abord le nez sur l'étiquette, une date par tour ;
// puis la caméra recule et on découvre l'appareil entier. Unité : 10 cm, centre du plateau en (0, 0).
import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, Object3D, Shape, SphereGeometry, TubeGeometry, Vector2, Vector3, Vector4,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { avancerSon, contenu, dates, etatSon, petitEcran, spectre } from "../../src/commun.js";
import { creerDisque, RAYON } from "../objets.js";
import { matiere } from "../matiere.js";
import { dessinDate, dessinFeutrine, dessinPiste, dessinPlaque, TONS } from "../dessins.js";
import { PAR_DATE } from "../page.js";
import { borne, cadrer, doux, mele, vers } from "../outils.js";

const H0 = 1.02, DISQUE = 0.318; // hauteur de la plaque au-dessus du sol, du disque au-dessus de la plaque
const PIVOT = new Vector3(1.72, 0.5, -1.28), LONG = 2.301, DIST = Math.hypot(PIVOT.x, PIVOT.z);
const versCentre = Math.atan2(-PIVOT.x, -PIVOT.z);
// L'angle du bras pour que le diamant soit à la distance r du centre.
const angle = (r) => versCentre + Math.acos((DIST ** 2 + LONG ** 2 - r * r) / (2 * DIST * LONG)) + 0.0304;
const ENTREE = 1.445, SORTIE = 0.66, HAUTE = 0.075;
const TOURS = (33.33 / 60) * Math.PI * 2;
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

export function creerPlatine({ passes }) {
  const groupe = new Group(), corps = new Group();
  corps.position.y = H0; groupe.add(corps);
  const pistes = [...contenu.sets, ...contenu.sons];
  let plateau, tapis, bras, tete, poignee, disques = [], etiquettes = new Map(), images = null, feuTemoin, lampe, curseur, ombreBras, ombreTete, ombreSocle, ombrePlateau;
  // l'état mécanique : tout suit avec un peu d'inertie
  const m = { moteur: 0, vitesse: 0, tourne: 0, bras: 0, butBras: 0, leve: 1, butLeve: 1, dessus: 0, posee: null, echange: 1, cran: 0, vCran: 0, main: 0, vMain: 0, niveau: 0, moyen: 0 };
  let oeil = new Vector3(), part = 0; // d'où l'on regarde, et où l'on pose le bras
  let place = { cle: "" }; // où finit la liste, sur téléphone
  let jeton = 0, affichee = null, date = 0, poidsDates = 1;

  /* ---------- Construction ---------- */

  const piece = (g, mat, x = 0, y = 0, z = 0, parent = corps) => { const o = new Mesh(g, mat); o.position.set(x, y, z); parent.add(o); return o; };
  const rond = (r1, r2, h, n = 64) => new CylinderGeometry(r1, r2, h, n);
  const boite = (l, h, p, r = 0.02) => new RoundedBoxGeometry(l, h, p, 4, r);
  const socle = (l, p, r, h, biseau) => {
    const s = new Shape(), a = l / 2 - biseau, b = p / 2 - biseau;
    s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.absarc(a - r, -b + r, r, -Math.PI / 2, 0); s.lineTo(a, b - r); s.absarc(a - r, b - r, r, 0, Math.PI / 2);
    s.lineTo(-a + r, b); s.absarc(-a + r, b - r, r, Math.PI / 2, Math.PI); s.lineTo(-a, -b + r); s.absarc(-a + r, -b + r, r, Math.PI, Math.PI * 1.5);
    const g = new ExtrudeGeometry(s, { depth: h - biseau * 2, bevelThickness: biseau, bevelSize: biseau, bevelSegments: 4, curveSegments: 12 });
    g.rotateX(-Math.PI / 2); g.translate(0, -h + biseau, 0); // le dessus est à zéro
    const pos = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / l + 0.5, 0.5 - pos.getZ(i) / p);
    return g;
  };
  const plat = (forme) => { const o = new Object3D(); o.rotation.x = -Math.PI / 2; o.userData.forme = forme; return o; };

  function construire(plaque, feutrine) {
    const alu = matiere({ couleur: "#b9c0bb", metal: 0.55, flou: 0.5, grain: 0.10, fin: 150, image: plaque, defines: { IMPRIME: 1 } });
    const noir = matiere({ couleur: "#0b0e0d", flou: 0.35, grain: 0.10, fin: 110 }), noirBrillant = matiere({ couleur: "#070908", flou: 0.10 });
    const chrome = matiere({ couleur: "#d9dddb", metal: 1, flou: 0.07 }), satin = matiere({ couleur: "#c4cac6", metal: 1, flou: 0.24, grain: 0.02 });
    const caoutchouc = matiere({ couleur: "#0c0f0e", flou: 0.55, grain: 0.05 }), acide = matiere({ couleur: TONS.acide, flou: 0.16 });

    // socle : plaque d'aluminium sablé sur une base sombre, quatre pieds
    const dalle = piece(socle(4.5, 3.5, 0.10, 0.34, 0.022), alu, 0.42, 0, 0);
    const base = piece(socle(4.42, 3.42, 0.09, 0.5, 0.03), noir, 0.42, -0.35, 0);
    for (const x of [-1.42, 2.26]) for (const z of [-1.35, 1.35]) { piece(rond(0.30, 0.33, 0.14), caoutchouc, x, -0.945, z); piece(rond(0.27, 0.27, 0.08), satin, x, -0.86, z); }
    ombreSocle = plat([2.25, 1.75, 0.1]); ombreSocle.position.set(0.42, -0.42, 0); corps.add(ombreSocle);
    ombreSocle.userData.pour = [dalle, base];

    // plateau tourné, bord à points, feutrine
    piece(rond(1.70, 1.70, 0.012, 128), noir, 0, 0.004, 0);
    const profil = [[0.001, 0.262], [1.5, 0.262], [1.562, 0.262], [1.578, 0.252], [1.604, 0.206], [1.614, 0.19], [1.657, 0.026], [1.655, 0.012], [1.6, 0.006]].map(([r, y]) => new Vector2(r, y));
    const gp = new LatheGeometry(profil, 200); gp.rotateX(Math.PI / 2);
    plateau = piece(gp, matiere({ couleur: "#c9cfcb", metal: 1, flou: 0.16, defines: { TOURNE: 1, PLATEAU: 1 } })); plateau.rotation.x = -Math.PI / 2;
    const gt = rond(1.485, 1.485, 0.03, 128); gt.rotateX(Math.PI / 2);
    const uv = gt.attributes.uv, pt = gt.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pt.getX(i) / 2.97 + 0.5, pt.getY(i) / 2.97 + 0.5);
    tapis = piece(gt, matiere({ couleur: "#10201b", flou: 0.7, image: feutrine, defines: { FEUTRE: 1 } }), 0, 0, 0.278, plateau);
    piece(rond(0.034, 0.036, 0.16, 32), chrome, 0, 0.32, 0); piece(new SphereGeometry(0.034, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), chrome, 0, 0.40, 0);
    ombrePlateau = plat([0, 0, 1.64]); ombrePlateau.position.y = 0.16; corps.add(ombrePlateau);

    // boutons : marche, vitesses, lampe qui éclaire les points
    piece(boite(0.52, 0.10, 0.52, 0.025), satin, -1.46, 0.035, 1.34); piece(boite(0.56, 0.02, 0.56, 0.008), noir, -1.46, 0.004, 1.34);
    for (const [x, on] of [[-1.02, 1], [-0.76, 0]]) { piece(boite(0.21, 0.02, 0.17, 0.006), noir, x, 0.004, 1.52); piece(boite(0.18, 0.06, 0.14, 0.018), satin, x, 0.028, 1.52); if (on) piece(boite(0.05, 0.012, 0.02, 0.005), matiere({ couleur: TONS.acide, emet: 1.1 }), x, 0.06, 1.52); }
    piece(rond(0.165, 0.165, 0.2, 48), noirBrillant, -1.585, 0.10, 0.88); piece(rond(0.17, 0.17, 0.03, 48), satin, -1.585, 0.205, 0.88);
    feuTemoin = piece(boite(0.05, 0.07, 0.10, 0.01), matiere({ couleur: "#ff4a2a", emet: 0.4 }), -1.46, 0.12, 0.80); feuTemoin.rotation.y = 0.62;
    // la petite lampe et l'adaptateur 45 tours
    piece(rond(0.085, 0.085, 0.26, 40), satin, 1.70, 0.13, 0.94); lampe = piece(rond(0.062, 0.062, 0.014, 32), matiere({ couleur: "#5a6400", flou: 0.6, emet: 0.5 }), 1.70, 0.266, 0.94);
    piece(rond(0.23, 0.23, 0.012, 64), noir, -1.52, 0.004, -1.44); const cone = rond(0.10, 0.19, 0.09, 64); piece(cone, chrome, -1.52, 0.05, -1.44);

    // réglette de vitesse : fente, repères, bouton
    piece(boite(0.40, 0.014, 1.52, 0.006), noir, 2.30, 0.003, 0.74); piece(boite(0.045, 0.02, 1.36, 0.008), noirBrillant, 2.30, 0.008, 0.74);
    curseur = new Group(); curseur.position.set(2.30, 0, 0.74); corps.add(curseur);
    piece(boite(0.36, 0.085, 0.17, 0.03), satin, 0, 0.062, 0, curseur); piece(boite(0.33, 0.004, 0.016, 0.002), noirBrillant, 0, 0.106, 0, curseur);

    // base du bras : embase ronde, bague de hauteur, chape
    piece(rond(0.46, 0.47, 0.05, 96), satin, PIVOT.x, 0.022, PIVOT.z); piece(rond(0.38, 0.38, 0.13, 96), matiere({ couleur: "#cdd2cf", metal: 1, flou: 0.18, defines: {} }), PIVOT.x, 0.11, PIVOT.z);
    piece(rond(0.31, 0.33, 0.10, 72), noir, PIVOT.x, 0.215, PIVOT.z);
    piece(rond(0.045, 0.045, 0.20, 24), satin, PIVOT.x + 0.44, 0.13, PIVOT.z + 0.34); piece(boite(0.10, 0.035, 0.30, 0.015), noir, PIVOT.x + 0.44, 0.24, PIVOT.z + 0.42); // levier de descente
    piece(rond(0.04, 0.045, 0.36, 24), satin, PIVOT.x + 0.015, 0.18, PIVOT.z + 1.34); piece(boite(0.15, 0.05, 0.07, 0.02), noir, PIVOT.x + 0.015, 0.385, PIVOT.z + 1.34); // repose-bras

    bras = new Group(); bras.position.copy(PIVOT); corps.add(bras);
    const chape = new Group(); bras.add(chape);
    for (const s of [-1, 1]) piece(boite(0.05, 0.30, 0.17, 0.02), satin, s * 0.17, -0.03, 0, chape);
    piece(boite(0.39, 0.05, 0.19, 0.02), satin, 0, -0.18, 0, chape); piece(rond(0.055, 0.055, 0.42, 32), chrome, 0, 0.02, 0, chape).rotation.z = Math.PI / 2;
    bras.userData.bascule = new Group(); bras.add(bras.userData.bascule);
    const b = bras.userData.bascule;
    piece(boite(0.19, 0.17, 0.24, 0.05), noir, 0, 0, 0, b);
    const ligne = new CatmullRomCurve3([[0, 0, 0.05], [0, 0, 0.45], [0, -0.002, 0.82], [0.055, -0.006, 1.10], [0.15, -0.012, 1.34], [0.185, -0.018, 1.55], [0.155, -0.024, 1.73], [0.088, -0.03, 1.90]].map((p) => new Vector3(...p)), false, "centripetal");
    piece(new TubeGeometry(ligne, 120, 0.047, 20), chrome, 0, 0, 0, b);
    const contre = new Group(); b.add(contre);
    const cyl = (r1, r2, l, z, mat) => { const o = piece(rond(r1, r2, l, 72), mat, 0, 0, z, contre); o.rotation.x = Math.PI / 2; return o; };
    cyl(0.045, 0.045, 0.62, -0.28, chrome); cyl(0.175, 0.175, 0.26, -0.40, satin); cyl(0.185, 0.185, 0.05, -0.255, noir); cyl(0.16, 0.175, 0.03, -0.545, satin);
    for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2, o = piece(boite(0.012, 0.006, 0.05, 0.002), satin, Math.sin(a) * 0.186, Math.cos(a) * 0.186, -0.255, contre); o.rotation.z = -a; }

    // tête de lecture : bague, porte-cellule ajouré, cellule jaune, diamant, quatre fils
    tete = new Group(); tete.position.set(0.088, -0.03, 1.90); tete.rotation.y = Math.atan2(-0.158, 0.40); tete.rotation.x = 0.035; b.add(tete);
    const bague = piece(rond(0.066, 0.066, 0.13, 40), satin, 0, 0, 0.02, tete); bague.rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) piece(boite(0.034, 0.028, 0.34, 0.012), noirBrillant, s * 0.066, 0.004, 0.27, tete);
    piece(boite(0.165, 0.030, 0.10, 0.012), noirBrillant, 0, 0.004, 0.115, tete); piece(boite(0.165, 0.030, 0.09, 0.012), noirBrillant, 0, 0.004, 0.425, tete);
    for (const s of [-1, 1]) { piece(rond(0.022, 0.022, 0.02, 20), chrome, s * 0.066, 0.028, 0.30, tete); }
    const anse = new CatmullRomCurve3([[0.08, 0, 0.40], [0.13, 0.01, 0.42], [0.185, 0.03, 0.45], [0.215, 0.07, 0.47]].map((p) => new Vector3(...p)));
    piece(new TubeGeometry(anse, 24, 0.010, 10), chrome, 0, 0, 0, tete);
    piece(boite(0.135, 0.075, 0.27, 0.014), acide, 0, -0.052, 0.31, tete);
    const nez = piece(boite(0.105, 0.05, 0.12, 0.014), acide, 0, -0.092, 0.385, tete); nez.rotation.x = 0.22;
    const tige = piece(rond(0.006, 0.009, 0.10, 10), satin, 0, -0.128, 0.41, tete); tige.rotation.x = 1.05;
    piece(rond(0.007, 0.001, 0.028, 10), chrome, 0, -0.158, 0.44, tete);
    ["#d8d8d8", "#c23b2a", "#1f9d62", "#2243d6"].forEach((c, i) => {
      const x = (i - 1.5) * 0.026, f = new CatmullRomCurve3([[x * 0.6, -0.01, 0.075], [x * 1.4, -0.035, 0.11], [x * 1.25, -0.045, 0.15], [x, -0.05, 0.18]].map((p) => new Vector3(...p)));
      piece(new TubeGeometry(f, 16, 0.0062, 8), matiere({ couleur: c, flou: 0.35 }), 0, 0, 0, tete);
    });
    // une poignée invisible, plus large que la tête : on l'attrape au doigt
    poignee = piece(new BoxGeometry(0.62, 0.5, 1.1), new MeshBasicMaterial(), 0.05, 0, 0.12, tete); poignee.visible = false;
    ombreBras = plat([0.055, 1.02, 0.05]); ombreBras.position.set(0.03, -0.005, 0.95); b.add(ombreBras);
    ombreTete = plat([0.082, 0.20, 0.02]); ombreTete.position.set(0, -0.03, 0.27); tete.add(ombreTete);
  }

  /* ---------- Étiquettes ---------- */

  const etiquette = async (cle) => {
    if (!etiquettes.has(cle)) {
      const [genre, i] = cle.split("."), l = dates().aVenir;
      etiquettes.set(cle, (genre === "date" ? dessinDate(l[i], +i, petitEcran.matches ? 1024 : 1536) : dessinPiste(pistes[i], +i)).then((x) => { x.userData.garde = true; etiquettes.set(cle, x); return x; }));
    }
    return etiquettes.get(cle);
  };
  const coller = (o, cle) => { o.userData.cle = cle; const x = etiquettes.get(cle); if (x?.isTexture) { o.material.uniforms.uImage.value = x; return true; } etiquette(cle).then((y) => { if (o.userData.cle === cle) o.material.uniforms.uImage.value = y; }); return false; };

  /* ---------- Gestes de la machine, appelés par le lecteur ---------- */

  const lever = () => { jeton++; m.butLeve = 1; m.tourne = 0; m.butBras = 0; m.dessus = 0; };
  async function poserDisque(fichier) {
    const moi = ++jeton, i = pistes.findIndex((p) => p.fichier === fichier), cle = `piste.${i}`, fini = () => moi !== jeton;
    m.butLeve = 1; m.dessus = 0;
    if (m.posee !== cle) {
      m.butBras = 0; if (m.bras < -0.05) await pause(380); if (fini()) return;
      await etiquette(cle); if (fini()) return;
      m.posee = cle; m.echange = 0; // l'ancien disque s'envole, le nouveau se pose
      disques.reverse(); coller(disques[0], cle); affichee = cle;
      await pause(1050); if (fini()) return;
    }
    m.tourne = 1; await pause(260); if (fini()) return;
    const { temps, duree, piste } = etatSon();
    m.butBras = angle(piste === fichier && duree && temps < duree - 0.05 ? mele(ENTREE, SORTIE, temps / duree) : ENTREE);
    await pause(820); if (fini()) return;
    m.butLeve = 0; await pause(430); if (fini()) return;
    m.dessus = 1;
  }

  // Où la main tient le bras, à plat sur le disque : la distance au centre donne la place dans le morceau.
  const rayonDe = (p) => { const k = (H0 + DISQUE - oeil.y) / (p.y - oeil.y); return Math.hypot(oeil.x + (p.x - oeil.x) * k, oeil.z + (p.z - oeil.z) * k); };
  function deplacerBras(s, v) {
    if (s.part === undefined) { const { temps, duree } = etatSon(); s.part = duree ? temps / duree : 0; s.rayon = rayonDe(s.depart); jeton++; }
    part = borne(s.part + (rayonDe(s.depart.clone().add(v)) - s.rayon) / (SORTIE - ENTREE));
    m.dessus = 0; m.butLeve = 1; m.butBras = angle(mele(ENTREE, SORTIE, part)); m.brasTenu = true;
  }
  async function reposerBras() {
    const moi = ++jeton; m.brasTenu = false; m.butLeve = 0; await pause(260);
    if (moi !== jeton) return;
    if (!etatSon().lecture) return lever();
    avancerSon(part); m.dessus = 1;
  }

  return {
    groupe, lever, poserDisque,
    get pret() { return this.etat === "pret"; },
    get cibles() { return !disques.length ? [] : (m.dessus || m.brasTenu) && !poidsDates ? [poignee, disques[0]] : [disques[0]]; },
    // toutes les étiquettes, envoyées d'avance à la carte graphique
    get textures() { return [...etiquettes.values()].filter((x) => x.isTexture); },
    async preparer() {
      await Promise.all([...dates().aVenir.slice(0, 12).map((_, i) => `date.${i}`), ...pistes.slice(0, 12).map((_, i) => `piste.${i}`)].map(etiquette));
      const [plaque, feutrine] = await Promise.all([dessinPlaque(), dessinFeutrine()]);
      construire(plaque, feutrine);
      // un son joue déjà (changement de langue, retour de loin) : la platine se remonte avec son disque
      const son = etatSon(), i = son.lecture ? pistes.findIndex((p) => p.fichier === son.piste) : -1;
      const depart = i >= 0 ? `piste.${i}` : dates().aVenir.length ? "date.0" : "piste.0", x = await etiquette(depart);
      if (i >= 0) { m.posee = depart; m.tourne = 1; m.butLeve = m.leve = 0; m.bras = m.butBras = angle(mele(ENTREE, SORTIE, son.temps / son.duree)); m.dessus = 1; }
      disques = [0, 1].map(() => { const o = creerDisque({ image: x, passes }); o.rotation.x = -Math.PI / 2; const g = new Group(); g.add(o); corps.add(g); return o; });
      groupe.add(corps); affichee = depart; disques[0].userData.cle = depart; disques[1].parent.visible = false; m.echange = 1;
    },
    liberer() { corps.clear(); disques = []; for (const x of etiquettes.values()) if (x.isTexture) x.dispose(); etiquettes = new Map(); lever(); m.posee = null; place = { cle: "" }; },

    camera(f, { vals, fixe, saut, dt }, id) {
      if (saut) m.direct = true;
      const y = H0 + DISQUE, tablette = f.bas && f.H > 520;
      // la barre d'avance agrandit la liste : la platine remonte d'autant
      const cle = f.haut && `${f.L} ${f.H} ${!!document.querySelector(".avance:not([hidden])")}`;
      if (f.haut && place.cle !== cle) {
        const fin = (s) => { const l = document.querySelector(s); return l ? l.getBoundingClientRect().bottom - l.closest(".cadre").getBoundingClientRect().top : 0; };
        place = { cle, dates: fin(".avenir"), sons: fin("#sons h2") - document.querySelector("#sons h2").offsetHeight };
      }
      if (id === "dates") {
        const zone = f.haut ? { x0: 0, x1: f.L, y0: Math.max(place.dates + 8, f.H * 0.4), y1: f.zone.y1 - 4 } : { x0: f.L * (tablette ? 0.47 : 0.42), x1: f.L * (tablette ? 1.02 : 0.99), y0: 0, y1: f.H };
        const o = { dir: [0.02, 1, 0.16], tache: new Vector4(0, 0, 0.12, 0.12), prof: 1 };
        const nez = cadrer(f, { centre: [0, y, 0], l: f.haut ? 1.12 : 0.9, h: f.haut ? 1.04 : 1.14, zone, tour: f.haut ? 1.1 : 2.2, ...o });
        const s = f.haut ? doux(0, 1, fixe ? Math.round(vals["s.dates"]) : vals["s.dates"]) : 0;
        if (!s) return nez;
        // sur téléphone, les dates passées se lisent sur les sillons : l'étiquette sort du cadre
        const a = f.L / f.H, h = Math.min(1.45, 0.82 / a), sillons = cadrer(f, { centre: [-0.56 - (h * a) / 2, y, 0], l: h * a, h, zone: { x0: 0, x1: f.L, y0: 0, y1: f.H }, tour: 2.6, ...o });
        for (const n of ["fov", "roulis", "dx", "dy", "tour"]) sillons[n] = mele(nez[n] ?? 0, sillons[n] ?? 0, s);
        return { ...sillons, oeil: nez.oeil.lerp(sillons.oeil, s), vise: nez.vise.lerp(sillons.vise, s) };
      }
      const k = doux(0.35, 0.95, vals["k.sons"]);
      m.bord = fixe || saut || !m.bord ? place.sons : vers(m.bord, place.sons, 5, dt);
      const zone = f.haut ? { x0: 0, x1: f.L, y0: 62, y1: m.bord - 4 } : { x0: f.L * 0.33, x1: f.L * 1.03, y0: f.H * (tablette ? 0.16 : 0.04), y1: f.H };
      const loin = cadrer(f, { centre: [0.5, H0 - 0.1, 0.05], dir: [-0.34, 1.02, 1], l: f.haut ? 4.5 : 5.0, h: 4.0, zone: f.haut || (f.bas && !tablette) ? zone : { ...zone, x0: f.L * 0.4, x1: f.L * 1.06 }, fov: 26 });
      const pres = cadrer(f, { centre: [0.95, y + 0.1, 0.15], dir: [-0.5, 0.52, 1], l: 2.6, h: 2.1, zone: f.haut ? zone : { ...zone, x0: f.L * 0.38, x1: f.L * 1.12, y0: f.H * 0.18, y1: f.H * 1.08 }, fov: 26 });
      // les basses font danser la lumière sur les sillons
      const o = { tache: new Vector4(0.6, 0, 0.16, 0.16), prof: 1, cle: new Vector3(-3.7, 7.2, 3.4), tour: mele(0, 0.5, k) + m.niveau * 0.5 };
      oeil = loin.oeil.lerp(pres.oeil, k);
      return { ...loin, oeil, vise: loin.vise.lerp(pres.vise, k), ...o };
    },

    poser({ dt, fixe, vals, temps }) {
      if (!disques.length) return;
      poidsDates = (this.poids?.dates ?? 0) > 0.5 ? 1 : 0;
      const son = etatSon(), n = dates().aVenir.length;
      // le coup de basse : ce qui dépasse le niveau moyen, pour battre autant sur un morceau fort que doux
      const graves = fixe ? null : spectre()?.graves;
      m.moyen = vers(m.moyen, graves ?? 0, 1.5, dt);
      m.niveau = vers(m.niveau, graves == null ? 0 : borne(0.35 + (graves - m.moyen) * 4), 18, dt);
      // la bonne étiquette, un tour complet pour changer
      const i = borne(Math.round(borne((vals["k.dates"] * vals["n.dates"] - 0.15) / PAR_DATE, 0, Math.max(0, n - 1))), 0, Math.max(0, n - 1));
      for (let j = i - 1; j <= i + 1; j++) if (n && poidsDates && j >= 0 && j < n) etiquette(`date.${j}`);
      const voulue = poidsDates && n ? `date.${i}` : m.posee ?? affichee;
      if (voulue !== affichee && m.cran === 0 && etiquettes.get(voulue)?.isTexture) { m.cran = m.direct ? 0 : Math.PI * 2; m.change = voulue; }
      if (voulue === affichee && etiquettes.get(voulue)?.isTexture) m.direct = false; // après un saut, la bonne date est posée sans tour
      if (m.change && (m.cran < Math.PI || fixe)) { coller(disques[0], m.change); affichee = m.change; m.change = null; }
      const avant = m.cran;
      if (fixe) m.cran = 0;
      else if (m.cran > 0) { m.vCran = Math.min(m.vCran + dt * 70, 17 * Math.min(1, m.cran + 0.06)); m.cran -= m.vCran * dt; if (m.cran < 0.004) { m.cran = 0; m.vCran = 0; } }
      date = i;

      // moteur, avec sa mise en route et son arrêt
      m.vitesse = vers(m.vitesse, m.tourne && !poidsDates ? TOURS : 0, m.tourne ? 3.2 : 2.2, dt);
      m.moteur -= m.vitesse * dt;
      m.main = vers(m.main, 0, m.tient ? 0 : 0, dt); m.vMain = m.tient ? m.vMain : vers(m.vMain, 0, 2.6, dt); if (!m.tient) m.main += m.vMain * dt;
      if (poidsDates && !m.tient) { m.moteur = vers(m.moteur, Math.round(m.moteur / 6.28319) * 6.28319, 6, dt); m.main = vers(m.main, Math.round(m.main / 6.28319) * 6.28319, 3, dt); }
      const tour = m.moteur + m.cran + m.main;
      plateau.rotation.z = tour;
      disques[0].rotation.z = tour + (poidsDates ? 0 : 0);
      disques[0].material.uniforms.uVitesse.value = fixe ? 0 : borne((avant - m.cran) / Math.max(dt, 0.008) + m.vitesse, 0, 14) * 0.018;

      // l'échange des disques
      if (m.echange < 1) m.echange = fixe ? 1 : Math.min(1, m.echange + dt / 1.0);
      const e = m.echange, part = doux(0, 0.55, e), vient = 1 - doux(0.25, 1, e);
      const [neuf, vieux] = disques.map((d) => d.parent);
      neuf.position.set(-vient * 5.5, DISQUE + vient * 1.7 + Math.sin(vient * Math.PI) * 0.4, vient * 1.6); neuf.rotation.set(vient * 0.5, 0, vient * 0.5);
      vieux.position.set(-part * 5.8, DISQUE + part * 2.6, -part * 1.5); vieux.rotation.set(-part * 0.4, 0, part * 0.6);
      neuf.visible = true; vieux.visible = e < 0.6;

      // le bras : balayage doux, descente lente au vérin
      if (m.dessus && son.duree) m.butBras = angle(mele(ENTREE, SORTIE, son.temps / son.duree));
      m.bras = fixe ? m.butBras : vers(m.bras, m.butBras, m.dessus ? 6 : 4.6, dt);
      m.leve = fixe ? m.butLeve : vers(m.leve, m.butLeve, m.butLeve ? 8 : 6, dt);
      bras.rotation.y = m.bras;
      const pose = m.bras < -0.12 ? 0 : 0.02;
      bras.userData.bascule.rotation.x = -HAUTE * m.leve * (m.bras < -0.05 ? 1 : 0.35) + pose + (m.dessus && !fixe ? Math.sin(temps * 3.49) * 0.0012 + m.niveau * 0.004 : 0);
      feuTemoin.material.uniforms.uEmet.value = (m.vitesse > 0.2 ? 1.2 : 0.35) + m.niveau * 2.4;
      lampe.material.uniforms.uEmet.value = 0.5 + m.niveau * 9; // une ampoule sombre qui s'allume sur les basses
    },
    ombres(ajouter) {
      if (!disques.length) return;
      const f = (o, force = 1, opt = {}) => ajouter(o, o.userData.forme, force, opt);
      f(ombrePlateau, 1, { pour: [plateau, tapis, ...disques] });
      f(ombreBras); f(ombreTete);
      if (poidsDates && this.poids.sons < 0.02) return;
      f(ombreSocle, 1, { pour: ombreSocle.userData.pour });
      if (m.echange < 1) for (const d of disques) if (d.parent.visible) ajouter(d, [0, 0, RAYON], d === disques[0] ? borne(1 - m.echange) * 0.9 : 0.8, { pour: [] });
    },
    tirer(s, v) {
      if (s.object === poignee) return deplacerBras(s, v);
      // la main fait tourner le disque : le point tenu suit le doigt
      m.tient = true;
      const r = Math.max(0.3, Math.hypot(s.depart.x, s.depart.z)), a = (v.x * -s.depart.z + v.z * s.depart.x) / (r * r);
      s.debut ??= m.main; const but = s.debut - a; m.vMain = (but - m.main) * 12; m.main = but;
    },
    lacher(s) { if (s.object === poignee) return s.part === undefined ? null : reposerBras(); m.tient = false; m.vMain = borne(m.vMain, -9, 9); },
    textes(visible) {
      if (!visible || !dates().aVenir.length) return;
      for (const li of document.querySelectorAll("[data-date]")) li.classList.toggle("la", +li.dataset.date === date);
    },
  };
}

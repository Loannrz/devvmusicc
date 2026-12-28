// Le cadrage de chaque section. Tout le rythme de la page se règle ici.
import { bande, ETROIT, FIN, LARGE } from "./decors.js";
import { PLAQUE, RANGS } from "./scene.js";

export const SECTIONS = ["haut", "annees", "clubs", "artistes", "dates", "sons", "equipe", "booking"];
// Quelle ligne est mise en avant, et à partir de quand le texte s'efface pour laisser la place au passage suivant.
export const RYTHME = {
  haut: { fin: 0.8 },
  annees: { debut: 0.08, fin: 0.9 }, clubs: { debut: 0.03, fin: 0.86 }, artistes: { debut: 0.05, fin: 0.88 },
  sons: { debut: 0, fin: 0.78 }, equipe: { debut: 0, fin: 0.74 }, booking: { fin: 2 },
};
const LOIN = 9;
// Distance entre deux photos d'années, en hauteurs de photo.
export const PAS_EQUIPE = (leger) => (leger ? { x: 1.48, y: 1.267 } : { x: 1.43, y: 1 }); // écart entre deux photos, en photos
export const PAS_PHOTO = (leger) => (leger ? 2.35 : 3.15);

// Sur téléphone, un rôle long tient sur deux lignes.
const enDeux = (t) => { const k = t.lastIndexOf(" "); return k < 0 ? ["", t] : [t.slice(0, k), t.slice(k + 1)]; };

export function mesurer({ styles, annees, noms, jours, email, roles }, leger) {
  return {
    styles: bande(styles.map((t, i) => ({ textes: [t], p: [LARGE, ETROIT, FIN, ETROIT][i % 4] })), { vide: 0.42 }),
    annees: bande(annees.map((a) => ({ textes: leger ? [a.slice(0, 2), a.slice(2)] : [a], p: ETROIT })), { large: leger ? 2.35 : 3.3 }),
    noms: bande(noms.map((t, i) => ({ textes: [t], p: t.length < 6 ? LARGE : i % 2 ? ETROIT : "300 condensed" })), { vide: leger ? 1.4 : 1.1, jambage: 0.2 }),
    jours: bande(jours.map((t) => ({ textes: [t], p: ETROIT })), { enColonne: true, large: 0.92 }),
    roles: bande(roles.map((t) => ({ textes: leger ? enDeux(t) : [t], p: ETROIT })), { vide: 1.2, jambage: 0.2 }),
    email: bande([{ textes: [email], p: ETROIT }], { vide: 0.1, jambage: 0.2 }),
  };
}

export function ecrirePoses({ etat, vers, leger, m, nClubs, libre }) {
  const R = RANGS(leger), D = R[0], E = R[1];
  const saut = (id, t, v) => vers(id, t, t, v);
  const seul = (k, plus = {}) => ({ l: Object.fromEntries([0, 1, 2, 3].map((i) => [i, i === k ? { r: 0, t: 0, z: 0, ...plus } : { x: i < k ? -LOIN : LOIN, r: 0, t: 0, z: 0 }])) });
  const T = (x) => (x / 9.8) * 0.7;

  /* ---------- Ouverture : la photo passe, le studio s'éteint boîte par boîte ---------- */
  etat.mots.h = (leger ? 2.6 : 1.35) * (m.styles.H / 0.98);
  if (leger) {
    vers("haut", T(0), T(5), { lacet: -0.42 }); vers("haut", T(0.3), T(3.3), { portrait: { x: -4.8 } }, "part"); saut("haut", T(3.4), { portrait: { a: 0 } });
    saut("haut", T(0.4), { photo: { a: 1 } }); vers("haut", T(0.8), T(3.8), { photo: { x: 0 } }, "arrive"); saut("haut", T(6.6), { photo: { a: 0 } });
    vers("haut", T(5), T(9.6), { cam: { x: 1.1, y: 1.5, z: 9.6 }, vise: { x: 0, y: 1.25 }, decalY: 0.36, lacet: 0.3 });
  } else {
    vers("haut", T(0), T(5), { lacet: -0.5, cam: { x: 1.7, y: 0.5, z: 5.4 } }); vers("haut", T(0.2), T(3.6), { portrait: { x: -6 } }, "part"); saut("haut", T(3.7), { portrait: { a: 0 } });
    saut("haut", T(0.3), { photo: { a: 1 } }); vers("haut", T(0.6), T(3.8), { photo: { x: 0.5 } }, "arrive"); saut("haut", T(6.6), { photo: { a: 0 } });
    vers("haut", T(5.4), T(9.8), { cam: { x: 0.8, y: 0.62, z: 5.1 }, vise: { x: 0.02, y: 0.5 }, decalY: 0.32, lacet: 0.26 });
  }
  vers("haut", T(6.2), T(6.6), { mots: { a: 0 } });
  vers("haut", T(4.4), T(8.4), { nuit: 1 }, "droit");
  vers("haut", T(6.9), T(8.6), { video: { a: 1 } }); vers("haut", T(7), T(9.8), { ecart: leger ? 0.1 : 0.16, main: 0.6 });
  // Le jour revient, la caméra va vers le D.
  vers("haut", 0.8, 0.88, { video: { a: 0 } }); saut("haut", 0.885, { acte: 1, mots: { h: m.annees.H * (leger ? 0.8 : 1.05), y: D[1], z: -3.2 } });
  vers("haut", 0.81, 0.97, { nuit: 0 }, "droit");

  /* ---------- Années : dans l'épaisseur du D ---------- */
  // Pour chaque année : la caméra traverse le montant (chiffres gonflés par le verre ; sur téléphone elle le frôle, pour garder toujours une année ou une photo à l'écran), arrive dans le creux du D
  // (chiffres nets, encadrés par les parois), puis glisse vers la photo.
  const nA = m.annees.places.length, corps = leger ? 0.8 : 1.05, pasA = m.annees.places[0].x * 2 * corps, W = m.annees.L * corps;
  const caseA = (i, x) => x - (m.annees.places[i].x / m.annees.L - 0.5) * W, cote = leger ? 0.94 : 1.72;
  const annee = (i, dx, z) => ({ mots: { x: caseA(i, D[0] + dx), ...z }, photo: { x: caseA(i, D[0] + dx + cote), ...z } });
  const face = (x, z) => ({ cam: { x, y: D[1], z }, vise: { x, y: D[1], z: -9 } });
  const x0 = leger ? D[0] : D[0] - 0.72, z0 = leger ? 4.9 : 3.35, zD = leger ? 0.8 : 0.42;
  vers("haut", 0.82, 0.99, { ...face(x0, z0), decalY: leger ? 0.1 : 0, lacet: 0, ecart: 0, main: 0.35 });
  saut("haut", 0.886, { mots: { x: caseA(0, D[0] + 5) }, photo: { x: caseA(0, D[0] + 5 + cote), y: D[1], h: pasA / PAS_PHOTO(leger), z: -3.21, a: 0 } });
  vers("haut", 0.89, 0.99, { mots: { a: 1 }, photo: { a: 1 } }, "droit"); vers("haut", 0.89, 0.99, annee(0, 0), "arrive");
  saut("annees", 0, { dedans: 1 }); vers("annees", 0, 0.03, { main: 0, epaisseur: 0.5 }); vers("annees", 0, RYTHME.annees.debut, { ...face(D[0], zD), decalY: leger ? 0.08 : 0 });
  const long = (RYTHME.annees.fin - RYTHME.annees.debut) / nA;
  for (let i = 0; i < nA; i++) {
    const t = (k) => RYTHME.annees.debut + (i + k) * long;
    vers("annees", t(0.28), t(0.5), annee(i, -cote));
    if (i < nA - 1) {
      vers("annees", t(0.78), t(0.96), face(D[0] - (leger ? 0.14 : 0.5), zD)); vers("annees", t(0.96), t(1.14), face(D[0], zD));
      vers("annees", t(0.8), t(1.12), annee(i + 1, 0));
    } else vers("annees", t(0.52), t(0.85), { ...face(D[0], -1), ...annee(i, -cote / 2, { z: leger ? -8 : -5.2 }) }); // sortie par l'arrière
  }
  // Noir complet, très court : le décor change pendant que tout est éteint, et la première photo de club rallume l'écran.
  vers("annees", 0.9, 0.935, { nuit: 0.73 }, "droit"); vers("annees", 0.918, 0.935, { aretes: 0 }, "droit");

  /* ---------- Clubs : une grande photo posée sur le sol ciré, le E devant la prend dans ses barres ---------- */
  // Sur tablette, la photo s'élargit jusqu'aux bords et descend d'autant : les visages restent au-dessus du E.
  const hB = leger ? 2.6 * Math.max(1, innerWidth / innerHeight / 0.48) : 2.35, descente = leger ? 0.64 * (hB - 2.6) : 0, pasB = hB * (leger ? 740 / 720 : 818 / 800), yB = (k) => hB / 2 - descente - (nClubs * pasB) / 2 + (k + 0.5) * pasB, xB = E[0] - (leger ? 0 : 1.3);
  const vueE = leger ? { cam: { x: xB, y: 0.75, z: 5.5 }, vise: { x: xB, y: 0.75, z: 0 }, decalX: 0, decalY: 0.126 } : { cam: { x: xB, y: 0.5, z: 4.2 }, vise: { x: xB, y: 0.5, z: 0 }, decalX: 0.17, decalY: -0.216 };
  saut("annees", 0.936, { acte: 2, dedans: 0, cache: 1, epaisseur: 0.33, mots: { a: 0 }, ...seul(1, { y: 0.5 }), pivot: E[0], main: 0.7, ...vueE, lacet: 0.5, photo: { x: xB + (leger ? 0 : 0.905), y: yB(0), h: nClubs * pasB, z: -1.2, a: 0 } });
  vers("annees", 0.937, 0.952, { photo: { a: 1 }, aretes: 1 }, "droit"); vers("annees", 0.937, 0.975, { nuit: 1 }, "droit"); vers("annees", 0.937, 1, { lacet: 0.3 }, "arrive");
  const pc = (RYTHME.clubs.fin - RYTHME.clubs.debut) / nClubs;
  for (let k = 1; k < nClubs; k++) vers("clubs", RYTHME.clubs.debut + (k - 0.2) * pc, RYTHME.clubs.debut + (k + 0.2) * pc, { photo: { y: yB(k) } });
  vers("clubs", 0, 0.86, { lacet: -0.3 }, "droit");
  // Le jour se lève sur le même E, la caméra recule.
  vers("clubs", 0.86, 0.91, { photo: { a: 0 } }); saut("clubs", 0.915, { cache: 0 }); vers("clubs", 0.87, 0.97, { nuit: 0 }, "droit"); vers("clubs", 0.87, 0.99, { l: { 1: { y: E[1] } } });

  /* ---------- Artistes : les noms traversent le E et ressortent nets ---------- */
  const cN = Math.min(leger ? 1.5 : 1.26, (leger ? 1.95 : 4.1) / Math.max(...m.noms.places.map((p) => p.l))), WN = m.noms.L * cN, hN = m.noms.H * cN, zN = leger ? -1.4 : -1.5, yN = leger ? 0.52 : innerHeight < 520 ? 0.42 : 0.66; // téléphone couché : le nom passe sous le titre
  const caseN = (i, x) => x - (m.noms.places[i].x / m.noms.L - 0.5) * WN, nN = m.noms.places.length;
  const repos = (i) => (leger ? E[0] - 0.16 : E[0] - 0.95 - (m.noms.places[i].l * cN) / 2);
  vers("clubs", 0.88, 1, leger ? { cam: { x: E[0] + 0.8, y: E[1] - 0.1, z: 6.6 }, vise: { x: E[0], y: E[1] - 0.05 }, decalY: 0.3, lacet: 0.3 } : { cam: { x: E[0] + 0.5, y: 0.7, z: 5.5 }, vise: { x: E[0] + 0.1, y: 0.66 }, decalX: 0.62, decalY: 0.12, lacet: 0.5 });
  saut("clubs", 0.9, { mots: { h: hN, z: zN, y: leger ? E[1] : yN, x: caseN(0, E[0] + 5) } });
  vers("clubs", 0.91, 1, { mots: { a: 1, x: caseN(0, repos(0)), y: yN } }, "arrive");
  const pn = (RYTHME.artistes.fin - RYTHME.artistes.debut) / nN;
  for (let i = 1; i < nN; i++) vers("artistes", RYTHME.artistes.debut + i * pn - pn * 0.28, RYTHME.artistes.debut + i * pn + pn * 0.2, { mots: { x: caseN(i, repos(i)) } });
  // Sur téléphone, le nom monte derrière le E, change, puis redescend net dessous.
  if (leger) for (let i = 1; i < nN; i++) {
    const t = RYTHME.artistes.debut + i * pn;
    vers("artistes", t - pn * 0.34, t - pn * 0.08, { mots: { y: E[1] } }); vers("artistes", t, t + pn * 0.26, { mots: { y: yN } });
  }
  vers("artistes", 0, 0.88, { lacet: -0.45, cam: { x: E[0] - 0.2 } }, "droit");

  /* ---------- Dates : le V couché sur la feuille ---------- */
  vers("artistes", 0.88, 0.95, { mots: { a: 0, x: caseN(nN - 1, repos(nN - 1) - 5) }, l: { 1: { x: -LOIN } } }, "part");
  saut("artistes", 0.951, { acte: 3, sol: 1, pivot: 0, lacet: 0, tangage: -Math.PI / 2, epaisseur: 0.2, l: { 2: { x: 3.4, y: 0.5, r: 0, t: 0 } }, mots: { h: m.jours.H * (leger ? 0.6 : 0.62), x: 0, y: 0.5, a: 0 } });
  vers("artistes", 0.88, 0.99, leger ? { cam: { x: 0, y: 5.9, z: 0.3 }, vise: { x: 0, y: 0, z: -0.5 }, decalX: 0, decalY: 0.34, papier: 1 } : { cam: { x: 0, y: 3.85, z: 0.12 }, vise: { x: 0, y: 0, z: -0.5 }, decalX: 1.0, decalY: -0.04, papier: 1 });
  vers("artistes", 0.952, 1, { main: 0.12, mots: { a: 1 }, l: { 2: { x: 0 } } }, "arrive");
  vers("dates", 0, 0.8, { lacet: 0 });

  /* ---------- Sons : la nuit, le V se relève ---------- */
  vers("dates", 0.74, 0.8, { mots: { a: 0 } }, "droit"); saut("dates", 0.801, { sol: 0 });
  vers("dates", 0.78, 0.96, { nuit: 1 }, "droit"); vers("dates", 0.84, 0.94, { papier: 0 });
  vers("dates", 0.78, 0.98, { tangage: 0, epaisseur: 0.36, lacet: 0.72, main: 1, ...(leger ? { cam: { x: -0.9, y: 0.7, z: 5 }, vise: { x: 0, y: 0.5, z: 0 }, decalY: 0.42 } : { cam: { x: -0.7, y: 0.42, z: 2.95 }, vise: { x: 0.1, y: 0.5, z: 0 }, decalX: -0.82, decalY: 0.02 }) });
  saut("dates", 0.802, { video: leger ? { x: 0.2, y: 0.8, h: 2.7, z: -2 } : { x: -0.05, y: 0.9, h: 3.2, z: -1.9 } }); vers("dates", 0.88, 0.98, { video: { a: 1 } }); vers("sons", 0.81, 0.869, { video: { a: 0 } });
  vers("sons", 0, 0.8, { lacet: 0.22, cam: { x: leger ? 0.4 : 0.35 } }, "droit");

  /* ---------- Équipe : quatre plaques, une par rôle, au-dessus de leur colonne ---------- */
  vers("sons", 0.8, 0.87, { nuit: 0.73, aretes: 0 }, "droit");
  const zE = leger ? 7.4 : 4.7, hE = PLAQUE(leger)[1] + 0.02, avance = leger ? 0.55 : 0.8;
  const place = (i) => (leger ? [i % 2 ? 0.49 : -0.49, i < 2 ? hE * 3 + 0.07 : hE] : [(i - 1.5) * 1.053, hE]);
  // La plaque active vient vers nous, de face. Les autres restent en retrait, de trois quarts.
  const plaque = (i, active) => { const [x, y] = place(i); return active ? { x: x * (1 - avance / zE), y: leger ? 1 + (y - 1) * (1 - avance / zE) : y, z: avance, r: 0 } : { x, y, z: 0, r: (x < 0 ? 0.5 : -0.5) }; };
  const cR = Math.min(leger ? 0.54 : 1.2, (leger ? 2.1 : 5.6) / Math.max(...m.roles.places.map((p) => p.l))),
    // Le rôle dépasse au-dessus des plaques, du côté de la plaque active.
    bord = (i) => Math.max((leger ? 1.18 : 2.86) - (m.roles.places[i].l * cR) / 2, 0) * (leger ? [-1, 1, -1, 1] : [-1, -0.36, 0.36, 1])[i % 4], caseR = (i) => bord(i) - (m.roles.places[i].x / m.roles.L - 0.5) * m.roles.L * cR, nR = m.roles.places.length;
  saut("sons", 0.871, { acte: 4, plaques: 1, dense: 1.5, pivot: 0, lacet: -0.1, main: 0.5, epaisseur: 0.3, decalX: 0, mots: { h: m.roles.H * cR, x: caseR(0) + 6, y: leger ? 1.87 : 0.86, z: -1.5, a: 1 }, l: Object.fromEntries([0, 1, 2, 3].map((i) => [i, { ...plaque(i, i === 0), t: 0, e: 1, y: place(i)[1] + 4 }])) });
  saut("sons", 0.871, leger ? { cam: { x: 0, y: 1, z: zE }, vise: { x: 0, y: 0.8, z: 0 }, decalY: 0.12 } : { cam: { x: 0, y: 0.78, z: zE }, vise: { x: 0, y: 0.62, z: 0 }, decalY: 0.17 });
  vers("sons", 0.871, 0.885, { aretes: 1 }, "droit"); vers("sons", 0.875, 0.97, { nuit: 0 }, "droit");
  for (let i = 0; i < 4; i++) vers("sons", 0.875 + i * 0.02, 0.935 + i * 0.02, { l: { [i]: { y: place(i)[1] } } }, "arrive");
  vers("sons", 0.92, 1, { mots: { x: caseR(0) } }, "arrive");
  // Une photo derrière chaque plaque, de la même taille à l'écran : le verre se remplit de couleur. Elles montent du sol.
  const zF = -0.5, loupe = (zE - zF) / zE, lF = (leger ? 0.66 : 0.74) * loupe, hF = (lF * 0.9) * PAS_EQUIPE(leger).y * (leger ? 2 : 1), yF = leger ? hF / 2 - 0.05 : 0.35;
  saut("sons", 0.871, { photo: { x: 0, y: yF - hF, h: hF, z: zF, a: 1 } }); vers("sons", 0.93, 1, { photo: { y: yF } }, "arrive"); vers("equipe", 0.76, 0.86, { photo: { y: yF - hF - 0.1 } }, "part"); saut("equipe", 0.87, { photo: { a: 0 } });
  const pr = RYTHME.equipe.fin / nR;
  for (let i = 1; i < Math.min(nR, 4); i++) {
    const t0 = (i - 0.22) * pr, t1 = (i + 0.2) * pr;
    vers("equipe", t0, t1, { l: { [i - 1]: plaque(i - 1), [i]: plaque(i, true) }, mots: { x: caseR(i) } });
  }
  vers("equipe", 0, 0.76, { lacet: 0.1 }, "droit");

  /* ---------- Booking : les quatre lettres se retrouvent ---------- */
  [0, 1, 2, 3].forEach((i) => vers("equipe", 0.76 + i * 0.02, 0.86 + i * 0.01, { l: { [i]: { y: 4 + i * 0.4 } } }, "part"));
  vers("equipe", 0.76, 0.84, { mots: { a: 0 } });
  // DEVV et les lettres tiennent entre l'en-tête et le titre : sur un écran court, la caméra recule d'autant.
  const place5 = innerHeight * (leger ? 0.405 : 0.395), k5 = Math.min(1, Math.max(0.3, (libre - 102) / place5)), recul = (z) => (z + 1.45) / k5 - 1.45;
  const y5 = 1 - (2 * (innerHeight * 0.088 + (leger ? 0.693 : 0.72) * place5 * k5)) / innerHeight;
  saut("equipe", 0.9, { acte: 5, plaques: 0, l: Object.fromEntries(R.map(([x, y], i) => [i, { x: ((i < 2 ? -1 : 1) * 6.9) / k5 + x * 0.1, y, z: 0, r: [1.2, -0.9, 0.9, -1.2][i], t: 0, e: 1 }])) });
  vers("equipe", 0.78, 0.98, leger ? { cam: { x: -1.4, y: 1.2, z: recul(13.5) }, vise: { x: 0, y: 1.05 }, decalY: y5 } : { cam: { x: -1.2, y: 0.7, z: recul(10) }, vise: { x: 0, y: 0.5 }, decalY: y5 });
  R.forEach(([x], i) => vers("equipe", 0.9, 0.985 + i * 0.004, { l: { [i]: { x, r: 0 } } }, "arrive"));
  saut("equipe", 0.9, { pivot: 0, decalX: 0, lacet: 0.3, main: 1, dense: 1.2, mots: { h: m.email.H * (leger ? 1.8 : 2.1), y: leger ? 1 : 0.5, z: -1.9, a: 0, x: 9 } });
  // DEVV revient en grand, entre les lettres et son adresse.
  const hP = leger ? 4.35 : 4.1;
  saut("equipe", 0.9, { portrait: { h: hP, y: hP / 2 - (leger ? 0.73 : 1.79), z: -1.45, a: 1, x: 8.5 / k5 } }); vers("equipe", 0.9, 1, { portrait: { x: 0.06 } }, "arrive");
  vers("equipe", 0.93, 1, { mots: { a: 1, x: leger ? 3.4 : 3.2 } }, "arrive");
  vers("booking", 0, 1, { mots: { x: leger ? -8.8 : -11 }, lacet: -0.34, cam: { x: leger ? 1.2 : 1.1 } }, "droit");
}

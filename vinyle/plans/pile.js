// L'ouverture : une pile de pochettes debout. Le défilement bascule la première.
import { Group, Matrix3, Vector3, Vector4 } from "three";
import { COTE, creerDisque, creerPochette, RAYON } from "../objets.js";
import { dessinEtiquette, dessinPochette, TONS } from "../dessins.js";
import { avancer, borne, doux, mele, ressort } from "../outils.js";

// De l'avant vers l'arrière.
const PILE = [
  { id: "devv", taille: 1536, tranche: TONS.cobalt, dos: TONS.bouteille, etiquette: [TONS.acide, TONS.nuit], x: 0, lacet: 0 },
  { id: "annees", taille: 1536, tranche: TONS.papier, dos: TONS.cobalt, etiquette: [TONS.papier, TONS.cobalt], absorbe: [2.6, 1.5, 0.16], x: -0.05, lacet: 0.02 },
  { id: "clubs", taille: 768, tranche: TONS.emeraude, dos: TONS.nuit, x: 0.07, lacet: -0.018 },
  { id: "artistes", taille: 768, tranche: TONS.papier, dos: TONS.papier, x: -0.1, lacet: 0.012 },
  { id: "dates", taille: 512, tranche: TONS.nuit, dos: TONS.nuit, x: 0.03, lacet: -0.03 },
  { id: "sons", taille: 512, tranche: TONS.cobalt, dos: TONS.emeraude, x: -0.04, lacet: 0.025 },
];

export function creerPile({ telephone, passes }) {
  const groupe = new Group(), pile = new Group(), objets = [];
  groupe.add(pile);
  let haut = false, cadre = { sortie: 1.9, lacet: 0.27 }, entree = 0, p = 0;

  return {
    groupe, objets,
    get cibles() {
      const o = objets[Math.round(p)];
      return o ? [o.pochette, ...(o.disque ? [o.disque] : [])] : [];
    },
    async preparer() {
      objets.push(...await Promise.all(PILE.slice(0, telephone ? 5 : 6).map(async (d, i) => {
        const pied = new Group(), corps = new Group(), chariot = new Group();
        const pochette = creerPochette({ image: await dessinPochette(d.id, d.taille), tranche: d.tranche, dos: d.dos, graine: i * 7.3 + 1 });
        corps.position.y = COTE / 2;
        corps.add(pochette, chariot); pied.add(corps); pile.add(pied);
        let disque = null;
        if (d.etiquette) {
          disque = creerDisque({ image: await dessinEtiquette(...d.etiquette), absorbe: d.absorbe, passes });
          chariot.add(disque);
        }
        const o = { ...d, i, pied, corps, chariot, pochette, disque, prise: ressort(), penche: ressort(), sortie: 0, tirage: { x: 0, v: 0, but: 0 }, tour: 0 };
        pochette.userData.o = o; if (disque) disque.userData.o = o;
        return o;
      })));
      for (const o of objets) o.pied.visible = o.chariot.visible = true;
    },
    async langue() {
      for (const o of objets) { const u = o.pochette.material.uniforms.uImage, avant = u.value; u.value = await dessinPochette(o.id, o.taille); avant.dispose(); }
    },

    camera({ L, H, haut: h }) {
      haut = h;
      // part = place de la pochette dans la hauteur de l'écran, dx/dy = décalage de l'image
      cadre = haut
        ? { part: Math.min(0.40, (0.86 * L) / H), lacet: 0.16, dx: -0.03, dy: 0.135, sortie: 1.7 }
        : { part: Math.min(0.81, (L / 2 - 285) / (0.63 * H)), lacet: 0.27, dx: -0.022, dy: 0, sortie: 1.92 }; // à droite des tranches
      if (haut && H < 600) Object.assign(cadre, { part: 0.36, dy: 0.1, sortie: 1.6 });
      // fenêtre basse ou étroite : les tranches passent en bas (mêmes seuils que style.css)
      if (!haut && (H <= 640 || L <= 1180)) Object.assign(cadre, L / H >= 1.9 ? { part: 0.7, dy: -0.045 } : { part: Math.min(0.62, (0.5 * L) / H), dy: 0.03 });
      for (const o of objets) { o.pochette.rotation.z = haut ? Math.PI / 2 : 0; o.pochette.material.uniforms.uSens.value.set(haut ? 0 : 1, haut ? 1 : 0); }
      const dist = COTE / (2 * Math.tan((24 * Math.PI) / 360) * cadre.part);
      return { oeil: new Vector3(0, COTE * 0.5 + dist * 0.15, dist * 0.99), vise: new Vector3(0, COTE * 0.5, 0), fov: 24, roulis: 0, dx: cadre.dx, dy: cadre.dy, tour: (1 - doux(0, 1, entree)) * 1.1 - p * 0.12 - 0.22 };
    },

    poser({ p: ou, dt, fixe, regard }) {
      p = ou;
      entree = fixe ? 1 : Math.min(1, entree + dt / 1.7);
      pile.rotation.y = cadre.lacet + regard.x * 0.035;
      for (const o of objets) {
        const rel = o.i - p, q = borne(-rel), attente = Math.max(rel, 0);
        const devant = 1 - borne(attente); // 1 quand la pochette est présentée
        // rangée derrière, puis présentée, puis basculée vers nous comme dans un bac
        const leve = Math.sin(Math.PI * borne(q * 1.6)) * 0.28 * (q > 0 ? 1 : 0), chute = doux(0.18, 1, q);
        o.pied.position.set(o.x * (1 - devant) + (haut ? 0 : 0.35 * chute), leve - chute * (haut ? 3.6 : 2.6), -attente * 0.26 + chute * 3.4);
        o.pied.rotation.set(-0.13 - attente * 0.022 + chute * 1.45, o.lacet * (1 - devant), (haut ? 0.012 : -0.012) * devant + chute * -0.12);
        o.pied.visible = q < 0.995;

        // le geste : on soulève, ça suit avec du retard
        avancer(o.prise, 90, 9, dt); avancer(o.penche, 70, 7, dt);
        o.corps.position.copy(o.prise.p).y += COTE / 2;
        o.corps.rotation.set(o.penche.p.x, o.penche.p.y, o.penche.p.z);

        if (!o.disque) continue;
        // sur téléphone, le disque suivant monte plus tôt : le haut de l'écran n'est jamais vide
        const ouvre = (haut ? doux(0.92, 0.25, attente) : doux(0.55, 0, attente)) * (1 - doux(0, 0.34, q)) * (o.i ? 1 : doux(0.15, 1, entree));
        o.tirage.v = (o.tirage.v + (o.tirage.but - o.tirage.x) * 60 * dt) * Math.exp(-8 * dt); o.tirage.x += o.tirage.v * dt;
        const avant = o.sortie;
        o.sortie = borne(cadre.sortie * ouvre + o.tirage.x, 0, 2.6);
        o.chariot.position.set(haut ? 0.04 : o.sortie, haut ? o.sortie : -0.06, 0);
        o.tour -= (o.sortie - avant) / RAYON; // il roule en glissant
        if (o.i === 0 && !fixe) o.tour -= dt * 0.05;
        o.disque.rotation.z = o.tour + cadre.sortie / RAYON - 0.12; // l'étiquette finit presque droite
        o.chariot.visible = o.sortie > 0.01;
      }
    },
    ombres(ajouter) {
      for (const o of objets) {
        // seules les pochettes proches de l'avant portent une ombre visible
        o.pochette.material.uniforms.uMoi.value = -1;
        if (!o.pied.visible || o.i > p + 1.6) continue;
        ajouter(o.pochette, [COTE / 2, COTE / 2, 0.022], 1 - doux(0.35, 0.6, p - o.i), { avance: 0.03 }); // elle passe sous le sol : son ombre s'efface
        if (o.disque && o.sortie > 0.03) ajouter(o.disque, [0, 0, RAYON], o.absorbe ? 0.95 : 1, { teinte: o.absorbe && [0.03, 0.09, 0.5] });
      }
    },

    // Attraper la pochette, ou tirer le disque.
    survoler(s) {
      for (const o of objets) { const moi = s?.object.userData.o === o; if (!moi) relacher(o); }
      if (!s) return;
      const o = s.object.userData.o, local = o.corps.worldToLocal(s.point.clone());
      o.prise.but.set(0, 0.05, 0.16);
      o.penche.but.set(-local.y * 0.035, local.x * 0.045, 0);
      o.tirage.but = s.object === o.disque ? 0.16 : 0.06;
    },
    tirer(s, v) {
      const o = s.object.userData.o;
      v = v.clone().applyMatrix3(new Matrix3().setFromMatrix4(o.pied.matrixWorld).transpose());
      if (s.object === o.disque) o.tirage.but = borne(haut ? v.x + v.y : v.x, -cadre.sortie, 0.85);
      else {
        o.prise.but.set(borne(v.x, -1.4, 1.4) * 0.8, borne(v.y, -0.1, 1.2) * 0.8, 0.45);
        o.penche.but.set(-v.y * 0.12, v.x * 0.16, -v.x * 0.10);
      }
    },
    lacher: (s) => relacher(s.object.userData.o),

    // Un cercle autour du premier disque, pour que le texte le longe à l'écran.
    longer(projeter, ecart, de, a, pas = 40) {
      const v = new Vector3(), r = RAYON + ecart, o = objets[0];
      return Array.from({ length: pas + 1 }, (_, i) => {
        const x = mele(de, a, i / pas);
        return projeter(v.set(Math.cos(x) * r, Math.sin(x) * r, 0).applyMatrix4(o.chariot.matrixWorld));
      });
    },
    // le texte s'efface quand on tire franchement la pochette ou le disque
    get sorti() {
      const o = objets[0], tire = Math.max(0, o.prise.p.length() - 0.25) + Math.max(0, Math.abs(o.tirage.x) - 0.25);
      return Math.min(1, o.sortie / cadre.sortie) - tire;
    },
    liberer() {},
  };
}
function relacher(o) { o.prise.but.set(0, 0, 0); o.penche.but.set(0, 0, 0); o.tirage.but = 0; }

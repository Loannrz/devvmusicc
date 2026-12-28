// L'équipe : le moment calme. La pochette de l'ouverture se retourne ; au dos, les crédits.
import { Group, Vector3, Vector4 } from "three";
import { COTE, creerDisque, creerPochette, RAYON } from "../objets.js";
import { dessinJaune, dessinPochette, dessinVerso, TONS } from "../dessins.js";
import { avancer, borne, cadrer, coller, doux, mele, ressort } from "../outils.js";

const DEMI = COTE / 2;
export function creerEquipe({ passes }) {
  const groupe = new Group(), corps = new Group(), v = new Vector3(), prise = ressort();
  let pochette = null, disque = null, haut = false, face = 0;
  groupe.add(corps);
  return {
    groupe,
    get cibles() { return pochette ? [pochette] : []; },
    async preparer() {
      pochette = creerPochette({ image: await dessinPochette("devv", 1024), imageDos: await dessinVerso(), tranche: TONS.cobalt, graine: 1 });
      disque = creerDisque({ image: await dessinJaune(), passes });
      corps.add(pochette, disque);
    },
    liberer() { pochette = disque = null; corps.clear(); groupe.add(corps); },
    camera(f) {
      haut = f.haut;
      const zone = haut ? f.zone : f.bas ? { ...f.zone, y0: 8 } : { ...f.zone, x0: f.L * 0.3, y0: 0, y1: f.H + 12 };
      return cadrer(f, { centre: [haut ? 0 : -0.25, haut ? 1.9 : 1.72, 0], dir: [-0.16, 0.05, 1], l: haut ? COTE + 0.06 : COTE + 0.9, h: COTE + 0.16, zone, tache: new Vector4(1.4, 2.4, 0.2, 0.24), tour: 0.12 });
    },
    poser({ dt, fixe, regard, vals }) {
      if (!pochette) return;
      avancer(prise, 40, 6.5, dt);
      const e = fixe ? 1 : borne(vals["a.equipe"]);
      face = mele(0.0, Math.PI, doux(0.42, 1, e)) + prise.p.x;
      corps.position.set(0, haut ? 1.9 : 1.72, 0);
      corps.rotation.set(-0.05, face + regard.x * 0.02, haut ? 0 : 0.028, "ZXY");
      // le disque jaune dépasse, puis part vers la suite
      const s = doux(0.75, 1, e) * 0.62 + doux(0, 0.7, vals["a.booking"]) * 2.2;
      disque.position.set(haut ? 0 : s, haut ? s * 0.9 : -0.04, 0); disque.rotation.set(0, Math.PI, s / RAYON);
    },
    ombres(ajouter) { if (pochette) { ajouter(pochette, [DEMI, DEMI, 0.022], 1); ajouter(disque, [0, 0, RAYON], 1); } },
    survoler(s) { prise.but.x = s ? 0.05 : 0; },
    tirer(s, w) { prise.but.x = borne(w.x * 1.1, -3.6, 3.6); }, // on la retourne à la main
    lacher() { prise.but.x = 0; },
    textes(visible, { projeter, vals }) {
      const el = document.querySelector("[data-equipe]"); if (!el) return;
      const o = visible && pochette ? borne(-Math.cos(face) * 9 - 7.4) * (1 - borne(vals["a.booking"] * 3.5)) : 0;
      el.style.opacity = o; if (o < 0.01) return;
      // vu de dos, la gauche et la droite s'échangent
      const pt = (x, y) => projeter(v.set(-x, y, -0.045).applyMatrix4(pochette.matrixWorld));
      const q = [pt(-DEMI, DEMI), pt(DEMI, DEMI), pt(DEMI, -DEMI), pt(-DEMI, -DEMI)];
      el.classList.toggle("petit", q[1][0] - q[0][0] < 560);
      coller(el, q, el.offsetWidth, el.offsetHeight);
    },
  };
}

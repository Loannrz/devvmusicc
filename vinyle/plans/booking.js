// Le booking : le nez sur une étiquette jaune, plein cadre.
import { Group, Vector4 } from "three";
import { creerDisque, RAYON } from "../objets.js";
import { dessinJaune } from "../dessins.js";
import { borne, cadrer, vers } from "../outils.js";

export function creerBooking({ passes }) {
  const groupe = new Group();
  let disque = null, tour = 0, elan = 0, tient = false;
  return {
    groupe,
    get cibles() { return disque ? [disque] : []; },
    async preparer() { disque = creerDisque({ image: await dessinJaune(), passes }); disque.position.y = 1.7; groupe.add(disque); },
    liberer() { disque = null; },
    camera(f) {
      // l'étiquette couvre toujours tout l'écran ; le trou du disque reste entre l'adresse et les liens
      // (sur un téléphone couché il n'y a pas la place : le trou passe sous l'écran)
      const a = f.L / f.H, c = f.haut ? (f.H < 620 ? 0.33 : 0.43) : f.H < 520 ? 1.3 : 0.5 + borne(a - 1.6, 0, 0.2) * 0.45;
      const h = 0.43 / Math.hypot(Math.max(c, 1 - c), a / 2);
      return cadrer(f, { centre: [0, 1.7, 0], dir: [0.05, 0.03, 1], l: h * a, h, zone: { x0: 0, x1: f.L, y0: (c - 0.5) * f.H, y1: (c + 0.5) * f.H }, tache: new Vector4(0, 1.7, 0.2, 0.2), tour: 0.3 });
    },
    poser({ dt, fixe, vals }) {
      if (!disque) return;
      if (!tient) { elan = vers(elan, 0, 1.2, dt); tour += elan * dt; }
      disque.rotation.z = tour + (fixe ? 0 : (1 - vals["a.booking"]) * -5);
    },
    ombres(ajouter) { if (disque) ajouter(disque, [0, 0, RAYON], 1); },
    // l'adresse n'est lisible que sur le jaune : elle attend que l'étiquette couvre l'écran
    textes(visible, { vals, fixe }) {
      const el = document.querySelector("#booking .cadre"); if (!el) return;
      el.style.opacity = visible ? (fixe ? 1 : Math.max(0, vals["a.booking"] * 6 - 5)) : 0;
      // mouvement réduit : le texte est tout de suite à sa place, il ne passe jamais sur le trou du disque
      el.style.translate = fixe && visible ? `0 ${-Math.max(0, el.parentElement.getBoundingClientRect().top)}px` : "";
    },
    tirer(s, v) { tient = true; s.debut ??= tour; const but = s.debut - v.x * 6; elan = (but - tour) * 12; tour = but; },
    lacher() { tient = false; },
  };
}

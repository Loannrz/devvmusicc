// Les clubs, vus de dessus : des affiches posées sur le papier vert, la caméra glisse de l'une à l'autre.
import { Group, Vector3, Vector4 } from "three";
import { choisir, contenu, nomFr, slug } from "../../src/commun.js";
import { COTE, creerDisque, creerPochette, RAYON } from "../objets.js";
import { dessinClub, dessinEtiquette, TONS, TRANCHES_CLUBS } from "../dessins.js";
import { avancer, borne, cadrer, coller, doux, mele, ressort } from "../outils.js";

const DEMI = COTE / 2;
// Une main les a étalées : tailles, angles et décalages différents.
const POSES = [
  { z: -0.25, angle: 0.07, e: 1.1 }, { z: 0.75, angle: -0.15, e: 0.84 }, { z: -0.5, angle: 0.11, e: 1.28 }, { z: 0.55, angle: -0.06, e: 0.95 }, { z: -0.2, angle: 0.19, e: 1.08 },
];
const presentes = new Set(document.querySelector('meta[name="photos"]')?.content.split(" "));

export function creerClubs({ passes }) {
  const groupe = new Group(), etal = new Group(), v = new Vector3(), foyer = new Vector3();
  let affiches = [], u = -1, haut = false;
  groupe.add(etal);
  const ou = (i) => affiches[borne(i, 0, affiches.length - 1)];

  return {
    groupe,
    get cibles() { return affiches.filter((a) => a.tout.visible).map((a) => a.mesh); },
    async preparer() {
      let x = 0;
      const places = contenu.clubs.map((c, i) => { const p = POSES[i % POSES.length]; if (i) x += (POSES[(i - 1) % 5].e + p.e) * DEMI * 1.0 + 0.16; return { ...p, x }; });
      affiches = await Promise.all(contenu.clubs.map(async (c, i) => {
        const p = places[i], cle = `clubs/${slug(nomFr(c.nom))}`;
        const mesh = creerPochette({ image: await dessinClub(choisir(c.nom), presentes.has(cle) ? `/media/${cle}.jpg` : null, i), tranche: TRANCHES_CLUBS[i % 5], dos: TONS.nuit, graine: i * 4.3 + 6 });
        const tout = new Group(), plat = new Group();
        plat.rotation.x = -Math.PI / 2; plat.scale.setScalar(p.e); plat.add(mesh); tout.add(plat); etal.add(tout);
        let disque = null;
        if (i % 2 === 1) { // une pochette sur deux laisse voir son disque
          disque = creerDisque({ image: await dessinEtiquette(TONS.papier, TONS.nuit), passes });
          disque.position.set(i % 4 === 1 ? 0.95 : -0.9, 0.12, 0); disque.scale.setScalar(p.e * 0.98); const g = new Group(); g.rotation.x = -Math.PI / 2; g.add(disque); tout.add(g);
        }
        const a = { ...p, i, tout, plat, mesh, disque, prise: ressort(), tourne: ressort() };
        mesh.userData.a = a; return a;
      }));
    },
    liberer() { affiches = []; etal.clear(); groupe.add(etal); },

    camera(f, { vals, fixe }) {
      haut = f.haut;
      if (!affiches.length) return cadrer(f, { centre: [0, 0, 0], dir: [0, 1, 0.2], l: 4, h: 4, zone: f.zone });
      const n = affiches.length;
      u = borne((vals["k.clubs"] * vals["n.clubs"] - 0.8) / 0.95, -1, n - 1);
      if (fixe) u = Math.round(u);
      const i = Math.floor(u), k = doux(0.2, 0.92, u - i);
      // le départ : le titre imprimé sur le papier, la première affiche qui entre dans le cadre
      const arret = (j) => j < 0
        ? (haut ? { x: 0, z: -1.35, h: 5.4, l: 3.5, r: 0 } : { x: -2.95, z: -0.1, h: 4.3, l: f.bas ? 7.5 : 6.6, r: 0 })
        : { x: ou(j).x, z: ou(j).z + 0.2, h: COTE * ou(j).e + (haut ? 0.9 : 0.62), l: COTE * ou(j).e * (haut ? 1.02 : 1.05), r: ou(j).angle * 0.55 };
      const a = arret(i), b = arret(Math.min(i + 1, n - 1)), arc = Math.sin(Math.PI * k) * (u < 0 ? 0.2 : 0.8);
      foyer.set(mele(a.x, b.x, k), 0, mele(a.z, b.z, k));
      etal.position.set(-foyer.x, 0, -foyer.z);
      return cadrer(f, { centre: [0, 0, 0], dir: [0, 1, 0.2], l: mele(a.l, b.l, k) + arc, h: mele(a.h, b.h, k) + arc, zone: u < 0 && !haut && !f.bas ? { ...f.zone, x0: mele(20, f.zone.x0, k) } : f.zone, roulis: -mele(a.r, b.r, k), cle: new Vector3(-3.4, 7.4, 1.6), tache: new Vector4(0.2, 0.3, 0.15, 0.17), prof: 1, tour: 0.25 * Math.sin(u * 1.7) });
    },

    poser({ dt }) {
      for (const a of affiches) {
        a.tout.visible = Math.abs(a.x - foyer.x) < 7.2;
        avancer(a.prise, 46, 8, dt); avancer(a.tourne, 46, 8, dt);
        a.tout.position.set(a.x + a.prise.p.x, 0.055 * a.e + a.prise.p.y, a.z + a.prise.p.z);
        a.tout.rotation.set(0, a.angle + a.tourne.p.y, 0);
      }
    },
    ombres(ajouter) {
      for (const a of affiches) {
        if (!a.tout.visible || Math.abs(a.x - foyer.x) > 4.6) continue;
        ajouter(a.mesh, [DEMI, DEMI, 0.022], 1);
        if (a.disque) ajouter(a.disque, [0, 0, RAYON], 1);
      }
    },
    // Pousser une affiche : elle glisse et pivote autour du point tenu, puis revient.
    survoler(s) { for (const a of affiches) a.prise.but.set(0, s?.object === a.mesh ? 0.07 : 0, 0); },
    tirer(s, d) {
      const a = s.object.userData.a, bx = s.depart.x - (a.x - foyer.x), bz = s.depart.z - (a.z - foyer.z);
      a.prise.but.set(borne(d.x, -2.4, 2.4), 0.12, borne(d.z, -2, 2));
      a.tourne.but.y = borne((d.x * bz - d.z * bx) * 0.22, -0.7, 0.7);
    },
    lacher(s) { const a = s.object.userData.a; a.prise.but.set(0, 0, 0); a.tourne.but.set(0, 0, 0); },

    // Le titre et les villes sont écrits à plat sur le papier.
    textes(visible, { projeter, vals }) {
      const la = visible && affiches.length ? borne(vals["a.clubs"] * 4 - 2.6) * (1 - borne(vals["a.artistes"] * 4)) : 0;
      const sol = (el, x, z, l, h, angle, o) => {
        el.style.opacity = o; if (o < 0.01) return;
        const c = Math.cos(angle), s = Math.sin(angle), pt = (a, b) => projeter(v.set(x + a * c + b * s, 0.004, z - a * s + b * c).add(etal.position).add(groupe.position));
        coller(el, [pt(0, 0), pt(l, 0), pt(l, h), pt(0, h)], el.offsetWidth, el.offsetHeight);
      };
      const titre = document.querySelector("[data-clubs]");
      if (titre) haut ? sol(titre, -1.62, -3.35, 3.24, 1.08, 0, la * borne(1.35 - (u + 1) * 1.6)) : sol(titre, -6.35, -2.05, 4.2, 1.4, 0, la * borne(1.6 - (u + 1) * 1.6));
      for (const el of document.querySelectorAll("[data-club]")) {
        const a = affiches[el.dataset.club]; if (!a) { el.style.opacity = 0; continue; } // plan rangé : rien ne reste à l'écran
        const e = a.e, c = Math.cos(a.angle), s = Math.sin(a.angle), dx = -DEMI * e + (haut && s < 0 ? 0.28 : 0), dz = DEMI * e + 0.12;
        sol(el, a.x + dx * c + dz * s, a.z - dx * s + dz * c, haut ? 2.4 : 1.75, haut ? 0.54 : 0.394, a.angle, la * borne(1.5 - Math.abs(u - a.i) * 2.6) * borne(1 - a.prise.p.length() * 2)); // une affiche tirée ne passe pas sous sa ville
      }
    },
  };
}

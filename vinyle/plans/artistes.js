// Les artistes : des 45 tours qui roulent sur la tranche, caméra au ras du sol. Le nom suit la courbe du disque.
import { Group, Vector3 } from "three";
import { choisir, contenu } from "../../src/commun.js";
import { creerDisque } from "../objets.js";
import { dessin45, QUARANTE_CINQ } from "../dessins.js";
import { borne, cadrer, doux, mele, vers } from "../outils.js";

const R = 1.3, PAS = 4.1, NS = "http://www.w3.org/2000/svg";

export function creerArtistes({ passes }) {
  const groupe = new Group(), v = new Vector3(), svg = document.querySelector("#noms"), mesure = document.createElement("canvas").getContext("2d");
  let disques = [], u = 0, vu = 0, haut = false;

  return {
    groupe,
    get cibles() { return disques.filter((d) => d.pied.visible).map((d) => d.mesh); },
    async preparer() {
      mesure.font = "800 100px BricoEtroit";
      disques = await Promise.all(contenu.talent.map(async (a, i) => {
        const s = QUARANTE_CINQ[i % QUARANTE_CINQ.length], pied = new Group();
        const mesh = creerDisque({ image: await dessin45(s), absorbe: s.absorbe, passes, modele: 45 });
        pied.add(mesh); groupe.add(pied);
        const nom = choisir(a.nom), trace = document.createElementNS(NS, "path"), texte = document.createElementNS(NS, "text"), porte = document.createElementNS(NS, "textPath");
        trace.id = `nom-${i}`; trace.setAttribute("fill", "none"); porte.setAttribute("href", `#nom-${i}`); porte.setAttribute("startOffset", "50%");
        texte.setAttribute("text-anchor", "middle"); porte.textContent = nom; texte.append(porte); svg.append(trace, texte);
        return { i, s, pied, mesh, trace, texte, large: mesure.measureText(nom).width / 100, spin: 0, vSpin: 0, saut: 0, vSaut: 0 };
      }));
    },
    liberer() { disques = []; svg.replaceChildren(); },

    camera(f, { vals, fixe, saut, dt }) {
      haut = f.haut;
      const n = Math.max(1, contenu.talent.length), brut = borne((vals["k.artistes"] * vals["n.artistes"] - 0.15) / 0.75, 0, n - 1), i = Math.round(brut);
      // un seul disque présenté à la fois : on ne s'arrête jamais entre deux, le suivant roule d'un coup jusqu'au centre
      const but = fixe ? i : i + (brut - i) * (haut ? 0.05 : 0.14);
      if (fixe || saut || !dt || Math.abs(but - u) > 1.6) { u = but; vu = 0; }
      else { vu += ((but - u) * 70 - vu * 15.5) * dt; u += vu * dt; }
      const zone = f.haut ? { ...f.zone, y0: f.H * 0.19, y1: f.zone.y1 - 60 } : f.bas ? { ...f.zone, x0: f.L * 0.22 } : { ...f.zone, x0: 250 };
      return cadrer(f, { centre: [0, 1.75, 0], dir: [haut ? -0.12 : -0.3, haut ? -0.09 : -0.155, 1], l: haut ? 3.1 : 4.6, h: 4.0, zone, fov: 34, tour: -0.35 + u * 0.12 });
    },

    poser({ dt, fixe }) {
      for (const d of disques) {
        const x = (d.i - u) * PAS;
        d.pied.visible = Math.abs(x) < 7.5;
        if (!d.tient) d.vSpin = vers(d.vSpin, 0, 1.3, dt);
        d.spin += d.vSpin * dt;
        d.vSaut += (-d.saut * 90 - d.vSaut * 9) * dt; d.saut = Math.max(0, d.saut + d.vSaut * dt);
        d.pied.position.set(x, R + 0.004 + d.saut, Math.abs(x) * -0.12);
        d.pied.rotation.set(-0.07, -0.12 + x * 0.05, 0);
        d.mesh.rotation.z = -x / R + d.spin; // il roule sans glisser
      }
    },
    ombres(ajouter) {
      const proches = disques.filter((d) => d.pied.visible).sort((a, b) => Math.abs(a.i - u) - Math.abs(b.i - u)).slice(0, 3);
      for (const d of proches) ajouter(d.mesh, [0, 0, R], d.s.absorbe ? 0.95 : 1, { teinte: d.s.ombre });
    },
    // Lancer le disque : il garde son élan.
    survoler(s) { for (const d of disques) if (s?.object === d.mesh && !d.sur) d.vSaut += 0.5; for (const d of disques) d.sur = s?.object === d.mesh; },
    tirer(s, w) {
      const d = disques.find((x) => x.mesh === s.object); if (!d) return;
      s.debut ??= d.spin; d.tient = true;
      const but = s.debut - w.x / R; d.vSpin = borne((but - d.spin) * 14, -16, 16); d.spin = but;
    },
    lacher(s) { const d = disques.find((x) => x.mesh === s.object); if (d) d.tient = false; },

    textes(visible, { projeter, vals }) {
      const la = visible ? borne(vals["a.artistes"] * 5 - 3.4) * (1 - borne(vals["a.dates"] * 4)) : 0;
      for (const el of document.querySelectorAll("[data-artiste]")) el.classList.toggle("la", la > 0.5 && +el.dataset.artiste === Math.round(u));
      for (const d of disques) {
        const x = d.i - u, o = la * borne(1.25 - Math.abs(x) * 1.9);
        d.texte.style.opacity = o; if (o < 0.01) continue;
        const r = R + 0.17, milieu = Math.PI / 2 - x * 0.9, pts = [];
        for (let k = 0; k <= 48; k++) { const a = milieu + mele(2.3, -2.3, k / 48); pts.push(projeter(v.set(Math.cos(a) * r, Math.sin(a) * r, 0).applyMatrix4(d.pied.matrixWorld))); }
        const c = projeter(v.set(0, 0, 0).applyMatrix4(d.pied.matrixWorld)), b = projeter(v.set(0, R, 0).applyMatrix4(d.pied.matrixWorld)), unite = Math.hypot(b[0] - c[0], b[1] - c[1]) / R;
        d.trace.setAttribute("d", "M" + pts.map(([X, Y]) => `${X.toFixed(1)} ${Y.toFixed(1)}`).join("L"));
        // le nom entier tient dans l'écran, courbe comprise
        let t = Math.min(1.12, 3.9 / d.large); const place = (innerWidth - 28) / unite;
        while (t > 0.3 && 2 * (r + t * 0.72) * Math.sin(Math.min(Math.PI / 2, (d.large * t) / r / 2)) > place) t *= 0.97;
        d.texte.style.fontSize = `${(t * unite).toFixed(1)}px`;
      }
    },
  };
}

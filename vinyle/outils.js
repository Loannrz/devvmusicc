// Petits calculs partagés par tous les plans.
import { Vector3 } from "three";

export const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const doux = (a, b, v) => { const x = borne((v - a) / (b - a)); return x * x * x * (x * (x * 6 - 15) + 10); };
export const mele = (a, b, k) => a + (b - a) * k;
export const vers = (a, b, vitesse, dt) => mele(a, b, 1 - Math.exp(-dt * vitesse));

// Un ressort : la masse donne l'impression de poids.
export const ressort = () => ({ v: new Vector3(), p: new Vector3(), but: new Vector3() });
const ecart = new Vector3();
export function avancer(r, raideur, frein, dt) {
  r.v.addScaledVector(ecart.subVectors(r.but, r.p), raideur * dt).multiplyScalar(Math.exp(-frein * dt));
  r.p.addScaledVector(r.v, dt);
}

// Place la caméra pour qu'un objet de l par h remplisse une zone de l'écran.
export function cadrer({ L, H }, { centre, dir, l, h, zone, fov = 24, part = 1, roulis = 0, ...reste }) {
  const zl = zone.x1 - zone.x0, zh = zone.y1 - zone.y0;
  const d = Math.max((h * H) / zh, (l * H) / zl) / (2 * Math.tan((fov * Math.PI) / 360)) / part;
  const vise = new Vector3(...centre);
  return {
    vise, oeil: vise.clone().addScaledVector(new Vector3(...dir).normalize(), d), fov, roulis,
    dx: ((zone.x0 + zone.x1) / 2 - L / 2) / L, dy: ((zone.y0 + zone.y1) / 2 - H / 2) / H, ...reste,
  };
}

// Colle un bloc HTML de l par h sur quatre points de l'écran : haut gauche, haut droite, bas droite, bas gauche.
export function coller(el, [a, b, c, d], l, h) {
  const x1 = b[0] - c[0], x2 = d[0] - c[0], x3 = a[0] - b[0] + c[0] - d[0];
  const y1 = b[1] - c[1], y2 = d[1] - c[1], y3 = a[1] - b[1] + c[1] - d[1];
  const den = x1 * y2 - x2 * y1, g = (x3 * y2 - x2 * y3) / den, k = (x1 * y3 - x3 * y1) / den;
  const m = [
    (b[0] - a[0] + g * b[0]) / l, (b[1] - a[1] + g * b[1]) / l, 0, g / l,
    (d[0] - a[0] + k * d[0]) / h, (d[1] - a[1] + k * d[1]) / h, 0, k / h,
    0, 0, 1, 0, a[0], a[1], 0, 1,
  ];
  if (m.every(Number.isFinite)) el.style.transform = `matrix3d(${m.map((n) => +n.toFixed(6)).join()})`;
}

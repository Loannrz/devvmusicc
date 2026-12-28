// La lumière de la promenade, de l'aube à la nuit. Couleurs en lumière linéaire.
// zenith, milieu, brume : le ciel de haut en bas. halo : la lueur autour du soleil.
// soleil : couleur et force. ombre : lumière du ciel reçue par le bois, la pierre et le sol. portee : force des ombres portées.
// fleur : lumière du ciel sur les pétales, plus chaude pour garder un vrai rose. nuage : force, clarté, soleil bas (0) ou haut (1). poids : lumière traversante, du dessus, de face. dens / haut : épaisseur et hauteur de la brume.
export const HEURES = [
  { cle: "aube", zenith: [0.070, 0.125, 0.225], milieu: [0.225, 0.30, 0.405], brume: [0.45, 0.46, 0.52], halo: [2.4, 1.30, 0.72], soleil: [4.2, 3.0, 2.1], ombre: [0.42, 0.49, 0.62], fleur: [0.66, 0.56, 0.60], nuage: [0.55, 1.0, 0], poids: [1.15, 0.24, 0.04], dir: [-0.12, 0.10, -1], dens: 0.021, haut: 2.4, expo: 1.45, portee: 0 },
  { cle: "jour", zenith: [0.085, 0.235, 0.60], milieu: [0.25, 0.47, 0.84], brume: [0.56, 0.71, 0.92], halo: [0.9, 0.72, 0.50], soleil: [5.4, 4.6, 3.5], ombre: [0.36, 0.45, 0.66], fleur: [0.84, 0.66, 0.75], nuage: [0.8, 1.15, 1], poids: [0.70, 0.62, 0.12], dir: [-0.85, 0.80, -0.55], dens: 0.005, haut: 3.5, expo: 1.25, portee: 1 },
  { cle: "dore", zenith: [0.14, 0.19, 0.30], milieu: [0.52, 0.40, 0.36], brume: [0.95, 0.58, 0.36], halo: [3.2, 1.5, 0.55], soleil: [5.4, 2.7, 1.05], ombre: [0.40, 0.36, 0.42], fleur: [0.60, 0.44, 0.42], nuage: [0.8, 0.95, 0], poids: [1.1, 0.12, 0.03], dir: [-0.14, 0.13, -1], dens: 0.018, haut: 3.0, expo: 0.95, portee: 0.85 },
  { cle: "bleue", zenith: [0.018, 0.035, 0.085], milieu: [0.045, 0.082, 0.17], brume: [0.125, 0.16, 0.27], halo: [0.36, 0.17, 0.16], soleil: [0.22, 0.16, 0.20], ombre: [0.12, 0.17, 0.31], fleur: [0.22, 0.18, 0.28], nuage: [0.7, 0.8, 0], poids: [1, 0.3, 0.1], dir: [-0.14, 0.03, -1], dens: 0.026, haut: 3.0, expo: 1.35, portee: 0 },
  { cle: "nuit", zenith: [0.004, 0.007, 0.018], milieu: [0.010, 0.016, 0.036], brume: [0.030, 0.036, 0.066], halo: [0.03, 0.035, 0.06], soleil: [0.05, 0.06, 0.10], ombre: [0.030, 0.042, 0.085], fleur: [0.055, 0.050, 0.085], nuage: [0.6, 0.9, 1], poids: [0.7, 0.6, 0.1], dir: [-0.10, 0.45, -1], dens: 0.026, haut: 2.8, expo: 1.9, portee: 0 },
];
const mel = (a, b, t) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * t) : typeof a === "number" ? a + (b - a) * t : a);
export function lumiere(h) {
  const i = Math.min(Math.floor(h), HEURES.length - 2), t = Math.min(h - i, 1), s = t * t * (3 - 2 * t), o = {};
  for (const k in HEURES[i]) o[k] = mel(HEURES[i][k], HEURES[i + 1][k], s);
  return o;
}

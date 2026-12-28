// Les formes découpées dans la maison, partagées par la maquette et par les objets qui bougent. Mètres, coupe en z = 0.
import { PIECES as P } from "./pieces.js";

const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
export const arc = (cx, cy, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; });
// Rectangle dont les deux coins du haut sont arrondis.
const voute = (x0, y0, x1, y1, r, n = 10) => [[x0, y0], [x1, y0], ...arc(x1 - r, y1 - r, r, 0, Math.PI / 2, n), ...arc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI, n)];

const vagues = [];
for (let i = 0; i < 4; i++) { const x1 = 4.5 - i * 0.925; vagues.push(...arc(x1 - 0.4625, 6.36, 0.4625, 0, Math.PI, 8).slice(i ? 1 : 0)); }

export const CREUX = {
  [P.salle]: voute(0.8, -3.5, 7.78, 3.32, 1.5, 14),
  [P.loges]: rect(-7.78, -3.5, -1.2, -0.28),
  [P.hall]: voute(-7.78, 0, -1.2, 3.32, 0.45, 6),
  [P.clubA]: voute(-7.78, 3.6, -5.95, 6.8, 0.915, 12),
  [P.clubB]: arc(-4.38, 5.2, 1.42, -Math.PI / 2, Math.PI * 1.5, 48).slice(0, -1),
  [P.clubC]: [[-2.8, 3.6], [-1.2, 3.6], [-1.2, 5.7], [-1.42, 5.7], [-1.42, 6.15], [-1.64, 6.15], [-1.64, 6.6], [-2.36, 6.6], [-2.36, 6.15], [-2.58, 6.15], [-2.58, 5.7], [-2.8, 5.7]],
  [P.clubD]: [[0.8, 3.6], [4.5, 3.6], ...vagues.slice(0, -1), [0.8, 6.36]],
  [P.clubE]: [[4.72, 3.6], [7.78, 3.6], [7.78, 5.1], [6.25, 6.84], [4.72, 5.1]],
  [P.studio]: [[-7.78, 7.1], [-1.2, 7.1], [-1.2, 10.22], [-4.4, 9.7], [-7.78, 10.22]],
  [P.cage]: [[-1, -3.5], [0.6, -3.5], ...arc(-0.2, 11.7, 0.8, 0, Math.PI, 14)],
  [P.bureau]: rect(0.8, 7.1, 7.78, 9.7),
};
export const PORTES = Array.from({ length: 6 }, (_, i) => -7.04 + i * 1.02); // le milieu des portes des loges

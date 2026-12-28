// Les lettres de DEVV, tirées de public/commun/logo.svg (contour sans ses liserés de bord). Unité du logo : 1794 x 342.
const BORD = "M 0 171 L 0 342 175.855 342 C 288.350 342 356.356 341.626 364.605 340.963 C 430.046 335.699 485.832 295.044 510.612 234.559 L 513.913 226.5 513.957 284.25 L 514 342 735 342 L 956 342 956 292 L 956 242 815.5 242 L 675 242 675 221.5 L 675 201 745.5 201 L 816 201 816 171 L 816 141 745.5 141 L 675 141 675 120.5 L 675 100 807.367 100 L 939.734 100 951.902 125.75 C 958.594 139.912 984.195 194.25 1008.792 246.5 L 1053.515 341.5 1133.84 341.5 L 1214.166 341.5 1278.167 205.5 C 1313.367 130.7 1342.512 69.141 1342.932 68.702 C 1343.353 68.263 1372.678 129.463 1408.1 204.702 L 1472.504 341.5 1552.836 341.5 L 1633.168 341.5 1713.334 171.2 L 1793.5 0.901 1704.173 0 L 1613.346 0 1583.527 72.75 C 1552.035 149.583 1553.292 146.625 1552.463 145.797 C 1551.966 145.299 1492 1.014 1492 0.315 L 1343.173 0 L 1194.346 0 1164.527 72.75 C 1133.035 149.583 1134.292 146.625 1133.463 145.797 C 1132.966 145.299 1073 1.014 1073 0.315 L 793.5 0 L 514 0 513.969 57.75 L 513.939 115.5 510.164 106.438 C 485.065 46.172 429.412 6.105 363.705 0.995 C 356.661 0.447 277.182 0.036 175.75 0.023 L 0 0";
const CREUX = "M 161 171.04 L 161 242.079 228.25 241.788 L 295.5 241.497 303.5 238.774 C 345.964 224.32 364.267 177.153 343.187 136.5 C 337.938 126.379 325.078 113.759 314.376 108.228 C 298.532 100.04 298.258 100.015 225.25 100.007 L 161 100";

function lire(trace) {
  const pts = [];
  let ordre = "", p = [0, 0];
  const mots = trace.split(" ");
  for (let i = 0; i < mots.length;) {
    if (/[MLC]/.test(mots[i])) ordre = mots[i++];
    const n = ordre === "C" ? 6 : 2, v = mots.slice(i, i + n).map(Number);
    i += n;
    if (n === 2) pts.push((p = v));
    else {
      for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; pts.push([0, 1].map((a) => u ** 3 * p[a] + 3 * u * u * t * v[a] + 3 * u * t * t * v[2 + a] + t ** 3 * v[4 + a])); }
      p = v.slice(4);
    }
  }
  // Deux points trop proches gênent la découpe.
  return pts.filter((q, k) => { const r = pts[(k + 1) % pts.length]; return Math.hypot(q[0] - r[0], q[1] - r[1]) > 0.9; });
}
const dedans = (f, x, y) => { let d = false; for (let i = 0, j = f.length - 1; i < f.length; j = i++) if (f[i][1] > y !== f[j][1] > y && x < ((f[j][0] - f[i][0]) * (y - f[i][1])) / (f[j][1] - f[i][1]) + f[i][0]) d = !d; return d; };
const loin = (f, x, y) => { let m = 1e9; for (let i = 0, j = f.length - 1; i < f.length; j = i++) { const [a, b] = f[j], [c, d] = f[i], l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.min(1, Math.max(0, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; m = Math.min(m, Math.hypot(a + (c - a) * t - x, b + (d - b) * t - y)); } return m; };

// Contours en mètres (coin bas gauche à zéro) et place des ampoules.
export function lettres(largeur, pas = 24, marge = 13) {
  const e = largeur / 1794, forme = [lire(BORD), lire(CREUX)], points = [];
  for (let j = 0, y = marge + 3; y < 342 - marge; j++, y += pas * 0.866) for (let x = marge + (j % 2 ? pas / 2 : 0); x < 1794; x += pas) {
    if (dedans(forme[0], x, y) && !dedans(forme[1], x, y) && loin(forme[0], x, y) > marge && loin(forme[1], x, y) > marge) points.push([x * e, (342 - y) * e]);
  }
  return { contours: forme.map((f) => f.map(([x, y]) => [x * e, (342 - y) * e])), points };
}

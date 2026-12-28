// Les quatre lettres, relevées sur les points de public/commun/logo.svg puis séparées en quatre blocs.
// Chaque lettre est une liste de contours. Unité finale : la hauteur du logo vaut 1.
const H = 342;

const courbe = (a, b, c, d, n = 40) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i + 1) / n, u = 1 - t;
    return [0, 1].map((k) => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]);
  });

const D = [
  [[0, 342], [175.9, 342], [364.6, 341],
    ...courbe([364.6, 341], [430, 335.7], [485.8, 295], [510.6, 234.6]),
    [513.9, 226.5], [513.9, 115.5], [510.2, 106.4],
    ...courbe([510.2, 106.4], [485.1, 46.2], [429.4, 6.1], [363.7, 1]),
    [175.8, 0], [0, 0]],
  [[161, 100], [225.3, 100], ...courbe([225.3, 100], [298.3, 100], [298.5, 100], [314.4, 108.2], 14),
    ...courbe([314.4, 108.2], [325.1, 113.8], [337.9, 126.4], [343.2, 136.5], 14),
    ...courbe([343.2, 136.5], [364.3, 177.2], [346, 224.3], [303.5, 238.8], 34),
    [295.5, 241.6], [161, 242]],
];
const E = [[[514, 342], [956, 342], [956, 242], [675, 242], [675, 201], [816, 201], [816, 141], [675, 141], [675, 100], [939.7, 100], [892.6, 0], [514, 0]]];
const V1 = [[[1053.5, 342], [1214.2, 342], [1342.9, 68.7], [1342.9, 0], [1194.3, 0], [1133.6, 146.4], [1073, 0], [892.6, 0]]];
const V2 = [[[1472.5, 342], [1633.2, 342], [1794, 0], [1613.3, 0], [1552.6, 146.4], [1492, 0], [1342.9, 0], [1342.9, 68.7]]];

const aire = (c) => c.reduce((s, [x, y], i) => { const [u, v] = c[(i + 1) % c.length]; return s + x * v - u * y; }, 0) / 2;

// Recule chaque côté vers la matière : la forme retrouvera sa taille, avec des coins adoucis.
function retrait(c, r) {
  const n = c.length;
  return c.map((p, i) => {
    const a = c[(i + n - 1) % n], b = c[(i + 1) % n];
    const u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]];
    const lu = Math.hypot(...u), lv = Math.hypot(...v);
    const nu = [-u[1] / lu, u[0] / lu], nv = [-v[1] / lv, v[0] / lv];
    const k = r / (1 + nu[0] * nv[0] + nu[1] * nv[1]);
    return [p[0] + (nu[0] + nv[0]) * k, p[1] + (nu[1] + nv[1]) * k];
  });
}

export const RAYON = 0.012;

export const lettres = [D, E, V1, V2].map((contours) => {
  const xs = contours[0].map((p) => p[0]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), cx = (x0 + x1) / 2;
  const segments = contours.flatMap((contour, k) => {
    let c = contour.map(([x, y]) => [(x - cx) / H, (H / 2 - y) / H]);
    if (aire(c) > 0 !== (k === 0)) c = c.reverse(); // matière toujours à gauche du tracé
    c = retrait(c, RAYON);
    return c.map((p, i) => [...p, ...c[(i + 1) % c.length]]);
  });
  return { segments, x: (cx - 897) / H, demi: (x1 - x0) / 2 / H };
});

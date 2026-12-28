// Passe d'une image en noir et blanc à des contours à découper.

// Suit le bord d'une zone (valeur > 0.5) et renvoie des boucles fermées.
function contours(champ, w, h) {
  // Chaque point est repéré par le côté de case qui le porte : deux points voisins ne se confondent jamais.
  const suite = new Map(), cle = (p) => p[2];
  const v = (i, j) => (i < 0 || j < 0 || i >= w || j >= h ? 0 : champ[j * w + i]);
  for (let j = -1; j < h; j++) for (let i = -1; i < w; i++) {
    const [a, b, c, d] = [v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)];
    const m = (a > 0.5) | ((b > 0.5) << 1) | ((c > 0.5) << 2) | ((d > 0.5) << 3);
    if (!m || m === 15) continue;
    const f = (p, q) => (0.5 - p) / (q - p);
    const cote = (x, y, k) => ((y + 1) * (w + 2) + x + 1) * 2 + k;
    const H = [i + f(a, b), j, cote(i, j, 0)], D = [i + 1, j + f(b, c), cote(i + 1, j, 1)], B = [i + f(d, c), j + 1, cote(i, j + 1, 0)], G = [i, j + f(a, d), cote(i, j, 1)];
    const seg = { 1: [[G, H]], 2: [[H, D]], 3: [[G, D]], 4: [[D, B]], 5: [[G, H], [D, B]], 6: [[H, B]], 7: [[G, B]], 8: [[B, G]], 9: [[B, H]], 10: [[B, G], [H, D]], 11: [[B, D]], 12: [[D, G]], 13: [[D, H]], 14: [[H, G]] }[m];
    for (const [p, q] of seg) suite.set(cle(p), [p, q]);
  }
  const boucles = [];
  while (suite.size) {
    const [k0, s0] = suite.entries().next().value;
    const pts = [];
    let k = k0, s = s0;
    while (s) { pts.push(s[0]); suite.delete(k); k = cle(s[1]); s = suite.get(k); }
    if (pts.length > 8) boucles.push(pts);
  }
  return boucles;
}
const surface = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
function simplifier(p, eps) {
  const garder = (a, b) => {
    let m = 0, k = -1;
    for (let i = a + 1; i < b; i++) {
      const [x0, y0] = p[a], [x1, y1] = p[b], l = Math.hypot(x1 - x0, y1 - y0) || 1;
      const d = Math.abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / l;
      if (d > m) { m = d; k = i; }
    }
    return m > eps ? [...garder(a, k), ...garder(k, b)] : [p[a]];
  };
  const milieu = p.length >> 1;
  const deb = garder(0, milieu);
  const q = [...p.slice(milieu), p[0]];
  return [...deb, ...simplifierLigne(q, eps)];
}
function simplifierLigne(p, eps) {
  let m = 0, k = -1;
  const b = p.length - 1, [x0, y0] = p[0], [x1, y1] = p[b], l = Math.hypot(x1 - x0, y1 - y0) || 1;
  for (let i = 1; i < b; i++) { const d = Math.abs((x1 - x0) * (y0 - p[i][1]) - (x0 - p[i][0]) * (y1 - y0)) / l; if (d > m) { m = d; k = i; } }
  return m > eps ? [...simplifierLigne(p.slice(0, k + 1), eps), ...simplifierLigne(p.slice(k), eps)] : [p[0]];
}
// Garde le grand contour et les vrais trous.
export function forme(champ, w, h, eps, trouMin) {
  const b = contours(champ, w, h).sort((a, c) => Math.abs(surface(c)) - Math.abs(surface(a)));
  return b.filter((p, i) => !i || (Math.sign(surface(p)) !== Math.sign(surface(b[0])) && Math.abs(surface(p)) > trouMin)).map((p) => simplifier(p, eps));
}

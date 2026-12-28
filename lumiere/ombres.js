// Quatre ombres anonymes, dessinées au chargement : au téléphone, à l'ordinateur, à l'appareil photo, main au menton.
// Chaque dessin tient dans un carré de 512, pieds hors du cadre, coupé sous la taille.
const T = 512;

export function silhouettes() {
  const c = document.createElement("canvas"); c.width = T * 4; c.height = T;
  const x = c.getContext("2d");
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, T); x.fillStyle = "#fff"; x.strokeStyle = "#fff"; x.lineJoin = x.lineCap = "round";
  // Un membre : une suite de disques dont la taille change.
  const membre = (pts) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x0, y0, r0] = pts[i], [x1, y1, r1] = pts[i + 1], a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, co = Math.cos(a), si = Math.sin(a);
      x.beginPath(); x.moveTo(x0 + co * r0, y0 + si * r0); x.lineTo(x1 + co * r1, y1 + si * r1); x.lineTo(x1 - co * r1, y1 - si * r1); x.lineTo(x0 - co * r0, y0 - si * r0); x.fill();
      for (const [a0, b0, r] of [[x0, y0, r0], [x1, y1, r1]]) { x.beginPath(); x.arc(a0, b0, r, 0, 7); x.fill(); }
    }
  };
  const forme = (pts) => { // contour lissé
    x.beginPath(); const n = pts.length, mi = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    x.moveTo(...mi(pts[n - 1], pts[0]));
    pts.forEach((p, i) => x.quadraticCurveTo(...p, ...mi(p, pts[(i + 1) % n])));
    x.fill();
  };
  const trou = (f) => { x.save(); x.globalCompositeOperation = "destination-out"; f(); x.restore(); };
  const dessin = (i, f) => { x.save(); x.beginPath(); x.rect(i * T, 0, T, T); x.clip(); x.translate(i * T, 0); f(); x.restore(); };
  // Tête de profil tourné, front, nez, menton. s = 1 regarde à droite.
  const profil = (cx, cy, s, h = 1) => forme([[-4, -62], [34, -58], [50, -34], [50, -12], [62, 8], [52, 16], [54, 28], [48, 36], [44, 54], [16, 60], [-12, 46], [-40, 26], [-52, -8], [-42, -46]].map(([a, b]) => [cx + a * s * h, cy + b * h]));
  const face = (cx, cy, h = 1) => forme([[-20, -64], [20, -64], [46, -40], [48, 0], [40, 36], [18, 60], [-18, 60], [-40, 36], [-48, 0], [-46, -40]].map(([a, b]) => [cx + a * h, cy + b * h]));

  // Booking : de profil, téléphone à l'oreille.
  dessin(0, () => {
    profil(266, 108, 1, 0.98);
    forme([[214, 60], [262, 34], [304, 48], [300, 74], [250, 84], [222, 116], [206, 104]]); // cheveux
    membre([[252, 160, 27], [250, 200, 34]]);
    forme([[246, 184], [312, 204], [338, 250], [334, 350], [340, 540], [150, 540], [160, 360], [156, 256], [186, 206]]);
    membre([[186, 244, 36], [142, 330, 31], [196, 262, 25], [236, 166, 18]]); // bras levé
    membre([[236, 164, 17], [246, 138, 14]]);
    x.save(); x.translate(248, 126); x.rotate(0.16); x.fillRect(-9, -42, 17, 88); x.restore();
    membre([[318, 262, 30], [350, 356, 26], [330, 452, 21]]);
  });
  // Technique : penché sur un ordinateur ouvert.
  dessin(1, () => {
    profil(296, 150, 1, 0.94);
    x.beginPath(); x.ellipse(286, 104, 52, 26, -0.08, Math.PI, 0); x.fill(); membre([[250, 108, 7], [360, 110, 6]]); // casquette
    membre([[272, 196, 26], [254, 234, 34]]);
    forme([[258, 210], [306, 246], [318, 310], [300, 420], [306, 540], [116, 540], [124, 380], [146, 278], [194, 224]]);
    membre([[284, 278, 31], [296, 372, 26], [384, 398, 17], [412, 402, 12]]);
    x.beginPath(); x.moveTo(340, 414); x.lineTo(464, 414); x.lineTo(464, 424); x.lineTo(336, 424); x.fill();
    x.beginPath(); x.moveTo(456, 418); x.lineTo(500, 322); x.lineTo(507, 325); x.lineTo(466, 424); x.fill();
  });
  // Image : appareil photo à l'œil.
  dessin(2, () => {
    profil(224, 124, 1, 0.98);
    forme([[176, 82], [206, 50], [258, 54], [276, 78], [226, 92], [196, 122], [190, 190], [160, 198], [164, 130]]); // cheveux longs
    membre([[212, 176, 24], [208, 214, 32]]);
    forme([[206, 202], [270, 224], [292, 268], [286, 370], [298, 540], [116, 540], [124, 370], [122, 270], [150, 222]]);
    x.fillRect(270, 92, 66, 56); x.fillRect(288, 80, 28, 16); x.fillRect(332, 98, 56, 42); x.fillRect(384, 92, 14, 54);
    membre([[262, 264, 30], [338, 300, 25], [356, 150, 17]]); membre([[268, 280, 28], [318, 296, 23], [304, 152, 16]]);
  });
  // Direction : de trois quarts, bras croisé, main au menton.
  dessin(3, () => {
    profil(248, 116, -1, 0.98);
    forme([[300, 74], [272, 38], [220, 38], [196, 62], [222, 78], [262, 74], [290, 96], [302, 128], [312, 100]]);
    membre([[262, 170, 26], [264, 208, 34]]);
    forme([[262, 194], [330, 216], [356, 262], [350, 370], [356, 540], [168, 540], [172, 370], [170, 264], [200, 218]]);
    membre([[186, 262, 31], [160, 352, 27], [286, 360, 24], [330, 348, 20]]);
    membre([[338, 268, 31], [330, 356, 27], [246, 318, 22], [212, 196, 14], [208, 182, 15]]);
    trou(() => { x.lineWidth = 3; x.strokeStyle = "rgba(0,0,0,.55)"; x.beginPath(); x.moveTo(190, 384); x.lineTo(300, 384); x.stroke(); });
  });
  // Le fond doit rester noir plein là où l'on a gommé.
  x.globalCompositeOperation = "destination-over"; x.fillStyle = "#000"; x.fillRect(0, 0, c.width, T);
  return c;
}

// Une seule table de réglages pour toute la page : à chaque hauteur de défilement correspond une seule image.
// Chaque ligne dit : dans cette section, entre t0 et t1 (0 = début, 1 = fin), tel réglage va vers telle valeur.
export const allures = {
  droit: (x) => x,
  doux: (x) => (1 - Math.cos(x * Math.PI)) / 2,
  part: (x) => x * x * (2 - x),
  arrive: (x) => 1 - (1 - x) ** 3,
};

export function creerPistes(etat) {
  const pistes = new Map();
  const noter = (objet, valeurs, chemin, pas) => {
    for (const [cle, v] of Object.entries(valeurs)) {
      const nom = `${chemin}.${cle}`;
      if (typeof v === "object") { noter(objet[cle], v, nom, pas); continue; }
      if (!pistes.has(nom)) pistes.set(nom, { objet, cle, base: objet[cle], suite: [] });
      pistes.get(nom).suite.push({ ...pas, v });
    }
  };
  const vers = (id, t0, t1, valeurs, allure = "doux") => noter(etat, valeurs, "", { id, t0, t1, f: allures[allure] });

  // Les hauteurs réelles, refaites quand la fenêtre change.
  let bornes = {};
  function caler(ids) {
    const h = innerHeight;
    bornes = Object.fromEntries(ids.map((id) => {
      const e = document.getElementById(id), haut = e.getBoundingClientRect().top + scrollY;
      return [id, { haut, course: Math.max(e.offsetHeight - h, 1), fin: haut + e.offsetHeight }];
    }));
    for (const { suite } of pistes.values()) {
      for (const p of suite) { const b = bornes[p.id]; p.y0 = b.haut + p.t0 * b.course; p.y1 = b.haut + p.t1 * b.course; }
      suite.sort((a, b) => a.y0 - b.y0);
    }
  }
  function suivre(y) {
    for (const { objet, cle, base, suite } of pistes.values()) {
      let v = base;
      for (const p of suite) {
        if (y >= p.y1) v = p.v;
        else { if (y > p.y0) v += (p.v - v) * p.f((y - p.y0) / (p.y1 - p.y0)); break; }
      }
      objet[cle] = v;
    }
  }
  const avance = (id, y) => (y - bornes[id].haut) / bornes[id].course;
  return { vers, caler, suivre, avance, bornes: () => bornes };
}

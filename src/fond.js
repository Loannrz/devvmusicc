// La vidéo de fond. Elle vit en dehors des pages et n'est jamais recréée
// quand on navigue.
//
// Principe du fondu sans noir : on empile. La vidéo d'accueil tourne toujours
// en dessous ; chaque ville est une couche ajoutée au-dessus, qui n'apparaît
// qu'une fois son image prête. Rien n'est retiré avant d'être recouvert.

const DUREE_FONDU = 700;
const portrait = matchMedia("(max-aspect-ratio: 4/5)");
const moinsDeMouvement = matchMedia("(prefers-reduced-motion: reduce)");
const economie = () => navigator.connection?.saveData === true;

const accueil = () => `/media/accueil/accueil-${portrait.matches ? "vertical" : "horizontal"}`;

let zone;
let base; // couche d'accueil
const bases = []; // l'actuelle, et celles qu'elle remplace après une rotation
let villes = []; // couches de ville, de la plus ancienne à la plus récente
let villeVoulue = null;
let enPause = moinsDeMouvement.matches || economie();
let refusee = false; // lecture automatique refusée par le navigateur
let surChangement = () => {};

export const estEnPause = () => enPause;

function creerCouche(chemin, { surEchec } = {}) {
  const el = document.createElement("div");
  el.className = "couche";

  const image = new Image();
  image.alt = "";
  image.decoding = "async";

  const video = document.createElement("video");
  // Les attributs comptent autant que les propriétés pour la lecture auto sur iPhone.
  video.muted = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("aria-hidden", "true");
  video.loop = true;
  video.disableRemotePlayback = true;
  video.tabIndex = -1;
  video.preload = enPause ? "none" : "auto";

  el.append(image, video);
  const couche = { el, image, video, chemin, retiree: false };

  // L'image est la première image de la vidéo : le passage de l'une à l'autre
  // ne se voit pas.
  couche.prete = new Promise((resolve) => {
    let echecs = 0;
    // En pause, la vidéo n'est pas demandée : l'image manquante suffit à conclure.
    const maximum = enPause ? 1 : 2;
    const echec = () => {
      if (++echecs === maximum) {
        surEchec?.();
        resolve(false);
      }
    };
    image.onload = () => image.decode().then(() => resolve(true), () => resolve(true));
    image.onerror = echec;
    video.addEventListener("error", echec, { once: true });
    video.addEventListener("playing", () => {
      const montrer = () => {
        video.classList.add("visible");
        resolve(true);
      };
      video.requestVideoFrameCallback ? video.requestVideoFrameCallback(montrer) : requestAnimationFrame(montrer);
    });
  });

  image.src = `${chemin}.jpg`;
  video.src = `${chemin}.mp4`;
  return couche;
}

function lire(couche) {
  if (enPause || couche.retiree) return;
  couche.video.play().catch((erreur) => {
    // Refus du navigateur (économie d'énergie sur iPhone) : on garde l'image et
    // on propose le bouton de lecture.
    if (erreur.name === "NotAllowedError" && couche === base) {
      changerPause(true);
      refusee = true;
    }
  });
}

function retirer(couche) {
  if (couche.retiree) return;
  couche.retiree = true;
  couche.video.pause();
  couche.video.removeAttribute("src");
  couche.video.load();
  couche.el.remove();
}

const attendreFondu = (couche, suite) =>
  setTimeout(suite, moinsDeMouvement.matches ? 0 : DUREE_FONDU + 60);

function installerBase() {
  const ancienne = base;
  const nouvelle = creerCouche(accueil());
  base = nouvelle;
  bases.push(nouvelle);
  ancienne ? ancienne.el.after(nouvelle.el) : zone.prepend(nouvelle.el);
  lire(nouvelle);
  nouvelle.prete.then(() => {
    if (nouvelle.retiree) return;
    nouvelle.el.classList.add("visible");
    if (ancienne) attendreFondu(nouvelle, () => bases.splice(0, bases.indexOf(nouvelle)).forEach(retirer));
  });
}

export function montrerVille(id) {
  if (villeVoulue === id) return;
  villeVoulue = id;

  if (!id) {
    const sortantes = villes;
    villes = [];
    for (const couche of sortantes) {
      couche.el.classList.remove("visible");
      attendreFondu(couche, () => retirer(couche));
    }
    return;
  }

  // Une couche demandée puis dépassée avant d'être prête ne s'affichera jamais.
  villes = villes.filter((c) => c.el.classList.contains("visible") || (retirer(c), false));

  const couche = creerCouche(`/media/villes/${id}`, {
    // Ville sans média : on revient à la vidéo d'accueil.
    surEchec: () => villeVoulue === id && (montrerVille(null), (villeVoulue = id)),
  });
  villes.push(couche);
  zone.append(couche.el);
  lire(couche);

  couche.prete.then((ok) => {
    if (!ok) return retirer(couche);
    if (couche.retiree || villeVoulue !== id) return;
    couche.el.getBoundingClientRect(); // fige l'état de départ du fondu
    couche.el.classList.add("visible");
    attendreFondu(couche, () => {
      // Entièrement opaque : les villes cachées dessous peuvent partir.
      if (!villes.includes(couche)) return;
      const rang = villes.indexOf(couche);
      villes.splice(0, rang).forEach(retirer);
    });
  });
}

export function changerPause(valeur) {
  enPause = valeur;
  refusee = false;
  for (const couche of [base, ...villes]) {
    if (enPause) couche.video.pause();
    else lire(couche);
  }
  surChangement(enPause);
}

// Un premier toucher autorise la vidéo que le navigateur avait refusée.
export const relancerSiRefusee = () => refusee && changerPause(false);

// Images des villes en avance : le survol répond tout de suite.
export function prechargerVilles(ids) {
  if (economie()) return;
  for (const id of ids) new Image().src = `/media/villes/${id}.jpg`;
}

export function demarrerFond(element, rappel) {
  zone = element;
  surChangement = rappel;
  installerBase();
  portrait.addEventListener("change", installerBase);
  moinsDeMouvement.addEventListener("change", (e) => e.matches && changerPause(true));
  // Le navigateur coupe parfois la vidéo quand l'onglet est caché.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) return;
    refusee ? changerPause(false) : [base, ...villes].forEach(lire);
  });
}

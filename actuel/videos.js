// Toutes les vidéos de la page. Elles sont déjà en mémoire quand la page s'ouvre, et
// chacune ne tourne que si on la voit vraiment (pas sous une autre boîte).
import { adresseFilm, premiereImage } from "../src/attente.js";

const moinsDeMouvement = matchMedia("(prefers-reduced-motion: reduce)");
const economie = navigator.connection?.saveData === true;

let enPause = moinsDeMouvement.matches || economie;
let refusee = false; // lecture automatique refusée par le navigateur
let videos = [];

const visible = (v) => {
  const r = v.getBoundingClientRect();
  if (r.bottom < 40 || r.top > innerHeight - 40) return false;
  const boite = v.closest(".annee");
  const suivante = boite?.nextElementSibling;
  return !suivante || suivante.getBoundingClientRect().top > boite.getBoundingClientRect().top + 60;
};

export function reglerVideos() {
  for (const v of videos) {
    if (enPause || document.hidden || !v.src || !visible(v)) {
      if (!v.paused) v.pause();
    } else if (v.paused) {
      v.play().catch((e) => {
        if (e.name !== "NotAllowedError") return;
        changerPause(true);
        refusee = true;
      });
    }
  }
}

function changerPause(valeur) {
  enPause = valeur;
  refusee = false;
  reglerVideos();
}
export const relancerSiRefusee = () => refusee && changerPause(false);

// Affichée telle quelle, une vidéo cale toute la page sur 30 images par seconde dans
// Chrome : on recopie donc ses images sur une toile, et le défilement reste fluide.
function montrer(video) {
  if (!video.requestVideoFrameCallback) return video.classList.add("visible");
  const toile = document.createElement("canvas");
  toile.width = video.videoWidth;
  toile.height = video.videoHeight;
  const crayon = toile.getContext("2d", { alpha: false });
  const copier = () => {
    crayon.drawImage(video, 0, 0);
    toile.classList.add("visible");
    video.requestVideoFrameCallback(copier);
  };
  video.after(toile);
  video.requestVideoFrameCallback(copier);
}

// Rend une promesse : la première image de chaque vidéo est prête.
export function suivreVideos(racine) {
  videos = economie || moinsDeMouvement.matches ? [] : [...racine.querySelectorAll("video[data-src]")];
  for (const v of videos) {
    if (v.src) continue; // déjà prête
    v.addEventListener("playing", () => montrer(v), { once: true });
    v.src = adresseFilm(v.dataset.src);
  }
  reglerVideos();
  return Promise.all(videos.map((v) => premiereImage(v, 2500)));
}

export function demarrerVideos() {
  let attente = 0;
  addEventListener("scroll", () => {
    attente ||= setTimeout(() => { attente = 0; reglerVideos(); }, 140);
  }, { passive: true });
  document.addEventListener("visibilitychange", reglerVideos);
  moinsDeMouvement.addEventListener("change", (e) => e.matches && changerPause(true));
}

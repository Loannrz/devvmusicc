// Toutes les vidéos de la page. Une vidéo n'est demandée qu'à l'approche, et
// elle ne tourne que si on la voit vraiment (pas sous une autre boîte).

const moinsDeMouvement = matchMedia("(prefers-reduced-motion: reduce)");
const economie = navigator.connection?.saveData === true;

let enPause = moinsDeMouvement.matches || economie;
let refusee = false; // lecture automatique refusée par le navigateur
let surChangement = () => {};
let videos = [];
let proche = null;

export const estEnPause = () => enPause;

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

export function changerPause(valeur) {
  enPause = valeur;
  refusee = false;
  reglerVideos();
  surChangement();
}
export const relancerSiRefusee = () => refusee && changerPause(false);

export function suivreVideos(racine) {
  proche?.disconnect();
  videos = [...racine.querySelectorAll("video[data-src]")];
  proche = new IntersectionObserver((vues) => {
    for (const { isIntersecting, target } of vues) {
      if (!isIntersecting) continue;
      proche.unobserve(target);
      if (economie) continue;
      target.src = target.dataset.src;
      target.addEventListener("playing", () => target.classList.add("visible"), { once: true });
    }
    reglerVideos();
  }, { rootMargin: "80% 0px" });
  videos.forEach((v) => proche.observe(v));
}

export function demarrerVideos(rappel) {
  surChangement = rappel;
  let attente = 0;
  addEventListener("scroll", () => {
    attente ||= setTimeout(() => { attente = 0; reglerVideos(); }, 140);
  }, { passive: true });
  document.addEventListener("visibilitychange", reglerVideos);
  moinsDeMouvement.addEventListener("change", (e) => e.matches && changerPause(true));
}

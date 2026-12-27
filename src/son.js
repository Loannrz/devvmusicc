// L'extrait de set : un seul lecteur, créé une fois, indépendant de la vidéo.
// Il continue donc quand la page ou la ville change.

const audio = new Audio();
audio.src = "/media/son/extrait-set.m4a";
audio.loop = true;
audio.preload = "none";

let voulu = false; // ce que le visiteur a demandé
let fondu = 0;
let surChangement = () => {};

export const sonActif = () => voulu;

// Monte ou baisse le volume en douceur. Sur iPhone le volume est réservé aux
// boutons du téléphone : le son démarre et s'arrête alors directement.
function volumeVers(cible, suite) {
  cancelAnimationFrame(fondu);
  const depart = audio.volume;
  const t0 = performance.now();
  const pas = (t) => {
    const p = Math.min(1, Math.max(0, (t - t0) / 350));
    audio.volume = depart + (cible - depart) * p;
    if (p < 1) fondu = requestAnimationFrame(pas);
    else suite?.();
  };
  fondu = requestAnimationFrame(pas);
}

function annoncer(valeur) {
  voulu = valeur;
  surChangement(voulu);
}

export function basculerSon() {
  if (voulu) {
    annoncer(false);
    volumeVers(0, () => audio.pause());
    return;
  }
  annoncer(true);
  if (audio.error) audio.load(); // nouvel essai après une coupure réseau
  if (audio.paused) audio.volume = 0;
  audio.play().then(
    () => voulu && volumeVers(1),
    (erreur) => {
      if (erreur.name !== "AbortError") annoncer(false);
    },
  );
}

export function demarrerSon(rappel) {
  surChangement = rappel;
  audio.addEventListener("error", () => annoncer(false));

  // Onglet caché ou téléphone verrouillé : silence, puis reprise au retour.
  const suivreOnglet = () => {
    if (document.hidden) {
      cancelAnimationFrame(fondu);
      audio.pause();
    } else if (voulu) {
      audio.volume = 1;
      audio.play().catch(() => annoncer(false));
    }
  };
  document.addEventListener("visibilitychange", suivreOnglet);
  addEventListener("pageshow", (e) => e.persisted && suivreOnglet());

  // Son arrêté hors du site (écouteurs retirés, appel) : le bouton doit le dire.
  audio.addEventListener("pause", () => {
    if (voulu && audio.paused && !document.hidden) annoncer(false);
  });

  // Le fichier se charge une fois la page affichée : le premier clic répond vite.
  addEventListener("load", () => setTimeout(() => {
    if (navigator.connection?.saveData || !audio.paused) return;
    audio.preload = "auto";
  }, 1500));
}

// Pour les tests automatiques, en développement seulement.
if (import.meta.env.DEV) window.__audio = audio;

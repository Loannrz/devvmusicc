// Le lecteur : le son part quand le diamant touche le disque.
import { avancerSon, basculerSon, etatSon, mouvementReduit, t } from "../src/commun.js";
import { ici } from "./page.js";

const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function creerLecteur(platine) {
  let voulu = null; // la piste demandée, tant que le bras descend
  let tour = 0;

  async function jouer(fichier) {
    const moi = ++tour, { piste, lecture } = etatSon();
    if (voulu === fichier || (piste === fichier && lecture)) { // pause
      voulu = null; if (lecture) basculerSon(piste);
      platine()?.lever(); return montrer(etatSon());
    }
    const p = platine();
    // Safari n'autorise le son que pendant le clic : on lance et on coupe aussitôt, puis on relance au bon moment.
    if (!p?.pret || mouvementReduit.matches) { basculerSon(fichier); p?.poserDisque(fichier); return; }
    voulu = fichier;
    basculerSon(fichier); basculerSon(fichier);
    montrer(etatSon());
    await p.poserDisque(fichier);
    if (moi !== tour) return; // une autre piste a été choisie entre-temps
    voulu = null;
    if (!etatSon().lecture) basculerSon(fichier);
  }
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-jouer]"); if (b?.dataset.jouer) jouer(b.dataset.jouer); });

  // La barre d'avance : au doigt, à la souris, aux flèches du clavier. Le bras de la platine suit.
  // Au doigt, le temps change quand on lâche : un balayage vertical parti de la barre fait seulement défiler.
  let tenue = false, doigt = false, voulue = null;
  document.addEventListener("pointerdown", (e) => { if (e.target.matches?.(".avance")) { tenue = true; doigt = e.pointerType === "touch"; voulue = null; } });
  for (const n of ["pointerup", "pointercancel"]) document.addEventListener(n, () => {
    if (!tenue) return;
    tenue = false;
    if (n === "pointerup" && voulue !== null) avancerSon(voulue); else montrer(etatSon());
    voulue = null;
  });
  // au clavier, une flèche vaut cinq secondes
  document.addEventListener("keydown", (e) => {
    const sens = e.target.matches?.(".avance") && { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key], { temps, duree } = etatSon();
    if (sens && duree) { e.preventDefault(); avancerSon((temps + sens) / duree); }
  });
  document.addEventListener("input", (e) => {
    if (!e.target.matches(".avance")) return;
    const part = e.target.value / 1000;
    if (tenue && doigt) { voulue = part; e.target.style.setProperty("--part", part); } else avancerSon(part);
  });

  function montrer({ piste, lecture, temps, duree }) {
    const actif = voulu ?? (lecture ? piste : null);
    for (const b of document.querySelectorAll("li [data-jouer]")) {
      const moi = b.dataset.jouer === actif, li = b.closest("li"), heure = b.querySelector("time");
      b.setAttribute("aria-pressed", moi); b.querySelector(".cache").textContent = t(moi ? "pause" : "ecouter");
      heure.dataset.duree ??= heure.textContent;
      const mienne = b.dataset.jouer === piste && temps > 0;
      heure.textContent = mienne && duree ? mmss(Math.max(0, duree - temps)) : heure.dataset.duree;
      const barre = li.querySelector(".avance"), part = mienne && duree ? temps / duree : 0;
      barre.hidden = !(moi || mienne); barre.disabled = !duree;
      if (!tenue) barre.value = Math.round(part * 1000);
      if (!tenue) barre.style.setProperty("--part", part);
      barre.setAttribute("aria-valuetext", `${mmss(part * duree)} ${ici("sur")} ${mmss(duree)}`);
    }
    // la pause reste à portée quand on quitte la platine
    const m = document.querySelector(".minilecteur");
    m.hidden = !actif; m.dataset.jouer = actif ?? "";
    m.textContent = t("pause");
    if (!lecture && !voulu && duree && temps >= duree - 0.05) platine()?.lever();
  }
  return { montrer };
}

// Le chef d'orchestre : un seul décor vert, une seule lumière. Chaque plan est installé au centre,
// et c'est le monde qui glisse : la caméra passe d'un plan à l'autre avec le défilement.
import { Group, NeutralToneMapping, PerspectiveCamera, Plane, Raycaster, Scene, Vector2, Vector3, Vector4, WebGLRenderer, Matrix4 } from "three";
import { boucle, finesse, mouvementReduit, petitEcran } from "../src/commun.js";
import { amorcer, etape, finirDessin, patienter, souffler } from "../src/attente.js";
import { communs, MAX_CACHES } from "./lumiere.js";
import { creerPapier } from "./objets.js";
import { borne, doux, mele, vers } from "./outils.js";
import { creerPile } from "./plans/pile.js";
import { creerBac } from "./plans/bac.js";
import { creerClubs } from "./plans/clubs.js";
import { creerArtistes } from "./plans/artistes.js";
import { creerPlatine } from "./plans/platine.js";
import { creerEquipe } from "./plans/equipe.js";
import { creerBooking } from "./plans/booking.js";

const CLE = new Vector3(-3.7, 6.2, 5.6), TACHE = new Vector4(2.4, 3.2, 0.2, 0.27);

export async function creerScene(canvas, { avancee, surImage }) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  rendu.toneMapping = NeutralToneMapping;
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, 0.5, 90), papier = creerPapier();
  papier.renderOrder = 10; // dessiné en dernier : ce qui est caché ne coûte rien
  scene.add(papier);
  const telephone = petitEcran.matches, aide = { telephone, passes: telephone ? 10 : 14 };

  // Les arrêts de la caméra, dans l'ordre de la page. « entre » : d'où arrive le plan (« etroit » : sur téléphone).
  // Jamais plus loin que la largeur visible : l'un entre dans le cadre avant que l'autre en sorte.
  const platine = creerPlatine(aide);
  const ARRETS = [
    { plan: creerPile(aide), id: "accueil" },
    { plan: creerBac(aide), id: "bac", entre: new Vector3(9.5, 0, 0), etroit: new Vector3(6, 0, 0) },
    { plan: creerClubs(aide), id: "clubs", entre: new Vector3(1, 0, 6), etroit: new Vector3(0.6, 0, 6.6) },
    { plan: creerArtistes(aide), id: "artistes", entre: new Vector3(6.4, 0, -1), etroit: new Vector3(4.4, 0, -1) },
    { plan: platine, id: "dates", entre: new Vector3(-6.4, 0, 2), etroit: new Vector3(-4.4, 0, 1) },
    { plan: platine, id: "sons", entre: new Vector3() },
    { plan: creerEquipe(aide), id: "equipe", entre: new Vector3(6, 0, -1), etroit: new Vector3(4.6, 0, -1) },
    { plan: creerBooking(aide), id: "booking", entre: new Vector3(3.6, -0.6, 1.5), etroit: new Vector3(2.6, -1, 1.5) },
  ];
  const plans = [...new Set(ARRETS.map((a) => a.plan))];
  for (const p of plans) { scene.add(p.groupe); p.groupe.visible = false; p.etat = "vide"; }

  /* ---------- Format de l'écran ---------- */

  const format = { L: 1, H: 1 };
  function regler() {
    const L = canvas.clientWidth, H = canvas.clientHeight, haut = L / H < 0.85, bas = !haut && (H <= 640 || L <= 1180);
    rendu.setSize(L, H, false);
    // la place libre sous l'en-tête ; sur téléphone les tranches sont repliées dans le menu
    const zone = haut ? { x0: 0, x1: L, y0: 54, y1: H - 10 } : bas ? { x0: 0, x1: L, y0: 40, y1: H < 520 ? H - 8 : H - 52 } : { x0: 290, x1: L - 24, y0: 16, y1: H - 16 };
    Object.assign(format, { L, H, haut, bas, zone });
    camera.aspect = L / H;
  }

  /* ---------- Où en est-on ? ---------- */

  const vals = {}; // valeurs du défilement, amorties
  let net = true, ici = 0, avant = null;
  function lire(dt) {
    const fixe = mouvementReduit.matches, brut = avancee();
    // un long saut (clavier, lien, barre de défilement) ne traverse pas toute la page
    if (avant !== null && Math.abs(scrollY - avant) > format.H * 1.6) net = true;
    avant = scrollY; const saut = net;
    for (const cle in brut) {
      const v = vers(vals[cle] ?? brut[cle], brut[cle], 7, dt);
      vals[cle] = net || fixe || Math.abs(v - brut[cle]) < 0.002 ? brut[cle] : v;
    }
    net = false;
    const a = ARRETS.map(({ id }, i) => (i ? doux(0, 1, fixe ? Math.round(vals[`a.${id}`]) : vals[`a.${id}`]) : 1));
    ici = 0; while (ici < ARRETS.length - 1 && a[ici + 1] >= 1) ici++;
    return { f: ici < ARRETS.length - 1 ? a[ici + 1] : 0, fixe, saut };
  }

  /* ---------- Préparer tous les plans avant d'ouvrir la page ---------- */

  async function preparer(p) {
    if (p.etat !== "vide") return p.attente;
    p.etat = "prepare";
    return (p.attente = (async () => {
      await p.preparer();
      p.camera(format, { vals, fixe: mouvementReduit.matches, regard, format, temps: 0, dt: 0 }, ARRETS.find((a) => a.plan === p).id);
      const vu = p.groupe.visible; p.groupe.visible = true;
      await rendu.compileAsync(p.groupe, camera, scene).catch(() => {});
      p.groupe.visible = vu;
      p.groupe.traverse((o) => { for (const u of Object.values(o.material?.uniforms ?? {})) if (u.value?.isTexture) rendu.initTexture(u.value); });
      p.textures?.forEach((x) => rendu.initTexture(x));
      p.etat = "pret";
    })());
  }
  function ranger(p) {
    if (p.etat !== "pret" || p === plans[0]) return;
    p.groupe.traverse((o) => { for (const u of Object.values(o.material?.uniforms ?? {})) if (u.value?.isTexture && !u.value.userData.garde) u.value.dispose(); });
    p.groupe.clear(); p.liberer(); p.etat = "vide"; // vider avant : certains plans remettent leur base
  }
  let dernier = -1, passage = 0;
  function entretenir() {
    if (ici === dernier) return;
    dernier = ici;
    // après un changement de langue, tout est refait : le plan présent d'abord, puis les plus proches
    const moi = ++passage, ordre = ARRETS.map((_, i) => i).sort((i, j) => Math.abs(i - ici - 0.1) - Math.abs(j - ici - 0.1));
    (async () => { for (const i of ordre) { if (moi !== passage) return; await preparer(ARRETS[i].plan); } })();
  }

  /* ---------- Une image ---------- */

  const pointeur = new Vector2(), regard = new Vector2(), P = {}, tmp = new Vector3(), haut3 = new Vector3();
  const lum = { cle: CLE.clone(), tache: TACHE.clone() };
  const plein = (c) => ({ tour: 0, cle: CLE, tache: TACHE, prof: 0, ...c });
  function viser(A, B, f, temps, fixe) {
    P.oeil = A.oeil.clone().lerp(B.oeil, f); P.vise = A.vise.clone().lerp(B.vise, f);
    for (const n of ["fov", "roulis", "dx", "dy", "tour", "prof"]) P[n] = mele(A[n], B[n], f);
    lum.cle.lerpVectors(A.cle, B.cle, f); lum.tache.lerpVectors(A.tache, B.tache, f);
    communs.uCle.value.copy(lum.cle); communs.uTache.value.copy(lum.tache); communs.uProf.value = P.prof;
    communs.uTour.value = P.tour + (fixe ? 0 : regard.x * 0.22 + Math.sin(temps * 0.35) * 0.05);
    camera.fov = P.fov; camera.position.copy(P.oeil);
    // le haut de l'image : la verticale, ou le fond du décor quand on regarde de dessus
    tmp.subVectors(P.vise, P.oeil).normalize();
    haut3.set(0, 1, 0); if (Math.abs(tmp.y) > 0.9) haut3.lerp(new Vector3(0, 0, -1), borne((Math.abs(tmp.y) - 0.9) / 0.08));
    camera.up.copy(haut3).applyAxisAngle(tmp, P.roulis);
    camera.lookAt(P.vise);
    camera.setViewOffset(format.L, format.H, -P.dx * format.L, -P.dy * format.H, format.L, format.H);
    camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  }

  const m = new Matrix4(), avance = new Matrix4();
  let n = 0;
  const ajouter = (force0) => (objet, forme, force = 1, { avance: z = 0, teinte = null, pour = null } = {}) => {
    if (n >= MAX_CACHES || force * force0 < 0.01) return;
    m.copy(objet.matrixWorld); if (z) m.multiply(avance.makeTranslation(0, 0, z));
    communs.uCacheInv.value[n].copy(m).invert();
    const [l, h, r] = forme;
    communs.uCache.value[n].set(l, h, r, force * force0);
    teinte ? communs.uCacheTeinte.value[n].set(...teinte).multiplyScalar(force0) : communs.uCacheTeinte.value[n].set(0, 0, 0);
    for (const x of pour ?? [objet]) if (x.material) x.material.uniforms.uMoi.value = n;
    n++;
  };

  const v = new Vector3();
  const projeter = (p) => { v.copy(p).project(camera); return [(v.x * 0.5 + 0.5) * format.L, (0.5 - v.y * 0.5) * format.H]; };

  let presents = [], attendu = false, n0 = false;
  function image(temps, dt) {
    surveiller(dt);
    const { f, fixe, saut } = lire(dt), A = ARRETS[ici], B = ARRETS[ici + 1];
    regard.lerp(pointeur, 1 - Math.exp(-dt * 3));
    entretenir();
    // le plan n'est pas encore prêt : on garde la dernière image plutôt qu'un écran vide
    if (n0 && A.plan.etat !== "pret" && !(f > 0 && B.plan.etat === "pret")) { attendu ||= saut; return; }
    const net0 = saut || attendu; attendu = false; n0 = true;
    const actifs = [[A, 1 - f, f ? -f : 0]]; if (f > 0) actifs.push([B, f, 1 - f]);
    for (const p of plans) p.groupe.visible = false;
    const etat = { temps, dt, fixe, saut: net0, regard, format, p: vals["a.annees"] ?? 0, projeter, vals };
    if (fixe) etat.p = Math.round(etat.p);
    presents = [];
    for (const [arret, poids, glisse] of actifs) {
      const { plan, id } = arret; if (plan.etat !== "pret") continue;
      if (!presents.includes(plan)) { plan.groupe.position.set(0, 0, 0); presents.push(plan); }
      if (A.plan !== B?.plan && glisse) plan.groupe.position.copy((format.haut && B.etroit) || B.entre).multiplyScalar(glisse);
      plan.groupe.visible = true;
      plan.poids ??= {}; plan.poids[id] = poids;
    }
    for (const plan of presents) for (const a of ARRETS) if (a.plan === plan && a !== A && a !== B) plan.poids[a.id] = 0;
    const poseDe = (arret) => plein(arret.plan.camera(format, etat, arret.id));
    const a0 = poseDe(A); viser(a0, f > 0 ? poseDe(B) : a0, f, temps, fixe);
    for (const plan of presents) plan.poser(etat);
    scene.updateMatrixWorld();
    n = 0;
    for (const plan of presents) {
      // l'ombre d'un plan s'efface pendant le voyage, celle de l'autre arrive ensuite
      const poids = presents.length < 2 ? 1 : doux(0.5, 0.8, ARRETS.find((x) => x.plan === plan && (x === A || x === B)) === A ? 1 - f : f);
      plan.groupe.traverse((o) => { if (o.material?.uniforms?.uMoi) { o.material.uniforms.uMoi.value = -1; o.material.uniforms.uRot.value.setFromMatrix4(o.matrixWorld); } });
      plan.ombres(ajouter(poids));
    }
    communs.uNbCaches.value = n;
    for (const plan of plans) plan.textes?.(plan.groupe.visible, etat);
    surImage?.({ pile: plans[0], visible: plans[0].groupe.visible ? 1 - f : 0, p: etat.p, projeter, format, arret: f > 0.5 ? B.id : A.id });
    rendu.render(scene, camera);
  }

  /* ---------- Attraper ---------- */

  // Sur un écran tactile, le geste vertical fait toujours défiler : seul l'horizontal attrape.
  const rayon = new Raycaster(), plan3 = new Plane(), touche = new Vector3(), normale = new Vector3();
  let survol = null, prise = null, attente = null;
  const racine = document.documentElement;
  const visee = (e) => { pointeur.set((e.clientX / format.L) * 2 - 1, 1 - (e.clientY / format.H) * 2); rayon.setFromCamera(pointeur, camera); };
  const dessous = () => {
    for (const plan of presents) {
      const r = plan.cibles?.length && rayon.intersectObjects(plan.cibles, false)[0];
      if (r) return { plan, object: r.object, point: r.point.clone() };
    }
    return null;
  };
  function prendre(s) {
    camera.getWorldDirection(normale); plan3.setFromNormalAndCoplanarPoint(normale, s.point);
    prise = { ...s, depart: s.point.clone() };
    racine.style.cursor = "grabbing";
  }
  addEventListener("pointermove", (e) => {
    visee(e);
    if (attente) {
      const dx = Math.abs(e.clientX - attente.x), dy = Math.abs(e.clientY - attente.y);
      if (dy > 8 && dy >= dx) attente = null; else if (dx > 8) { prendre(attente.s); attente = null; }
    }
    if (prise) { if (rayon.ray.intersectPlane(plan3, touche)) prise.plan.tirer(prise, touche.clone().sub(prise.depart)); return; }
    if (e.pointerType === "touch") return;
    const s = e.target === canvas ? dessous() : null;
    if (survol && survol.plan !== s?.plan) survol.plan.survoler?.(null);
    s?.plan.survoler?.(s); survol = s;
    racine.style.cursor = s ? "grab" : "";
  }, { passive: true });
  addEventListener("pointerdown", (e) => {
    if (e.target !== canvas) return;
    visee(e);
    const s = dessous(); if (!s) return;
    if (e.pointerType === "touch") attente = { s, x: e.clientX, y: e.clientY }; else prendre(s);
  });
  const fin = () => { attente = null; if (prise) { prise.plan.lacher(prise); prise = null; racine.style.cursor = ""; } };
  for (const e of ["pointerup", "pointercancel", "blur"]) addEventListener(e, fin);
  racine.addEventListener("pointerleave", () => { fin(); survol?.plan.survoler?.(null); survol = null; });

  /* ---------- Finesse ---------- */

  let ratio = finesse(), lent = 0, calme = 0;
  const plafond = ratio, plancher = Math.min(ratio, telephone ? 1.5 : 1);
  // Si la machine peine, on baisse la finesse plutôt que la fluidité. On la remonte une fois au calme.
  function surveiller(dt) {
    if (plans.some((p) => p.etat === "prepare")) return; // une image lente pendant une préparation ne compte pas
    lent = mele(lent, dt > 0.024 ? 1 : 0, 0.03); calme = dt < 0.0185 ? calme + dt : 0;
    if (lent > 0.7 && ratio > plancher) changer(Math.max(plancher, ratio - 0.25));
    else if (calme > 12 && ratio < plafond) changer(Math.min(plafond, ratio + 0.25));
  }
  const changer = (x) => { ratio = x; lent = calme = 0; rendu.setPixelRatio(x); };

  rendu.setPixelRatio(ratio);
  regler(); addEventListener("resize", regler);
  lire(0); net = true; // où en est la page, avant de placer les caméras
  const pas = plans.map(() => etape(1.5)), chauffe = etape(2);
  for (const [i, p] of plans.entries()) { await patienter(preparer(p), pas[i], 500); await souffler(); }
  await patienter((async () => { amorcer(rendu, scene, camera); await souffler(); finirDessin(rendu); })(), chauffe);
  image(0, 0);
  return {
    lancer() { boucle(canvas, image); },
    sauter() { net = true; },
    // attend que le plan d'une section soit prêt
    pret: (id) => { const a = ARRETS.find((x) => x.id === id) ?? ARRETS[0]; return preparer(a.plan); },
    async langue() {
      for (const p of plans) if (p !== plans[0]) ranger(p);
      await plans[0].langue(); dernier = -1;
    },
    platine,
  };
}

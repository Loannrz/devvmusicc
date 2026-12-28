// Calcule la lumière de la maquette et l'enregistre dans public/immeuble.
// node immeuble/calcul/calculer.mjs [--densite 60] [--rayons 96] [--travail dossier]
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { construire, LUMIERE, PIECES } from "../batiment.js";

const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? d : process.argv[i + 1]; };
const ici = (c) => fileURLToPath(new URL(c, import.meta.url));
const travail = arg("travail", tmpdir());
const sortie = ici("../../public/immeuble");
mkdirSync(travail, { recursive: true });

let t = Date.now();
const m = construire({ densite: +arg("densite", 0) || undefined });
const nv = m.pos.length / 3, nt = m.idx.length / 3;
console.log("maquette", nv, "points,", nt, "triangles,", m.cartes.length, "cartes, image", m.largeur, "x", m.hauteur, Date.now() - t, "ms");

const f32 = (a) => Buffer.from(new Float32Array(a).buffer);
const i32 = (a) => Buffer.from(new Int32Array(a).buffer);
const cache = Buffer.alloc(nv);
for (let i = 0; i < nv; i++) cache[i] = m.inf[i * 3] === m.MAT.lampe || m.inf[i * 3] === m.MAT.plexi || m.inf[i * 3 + 1] === PIECES.cabine ? 1 : 0;
writeFileSync(`${travail}/scene.bin`, Buffer.concat([
  i32([nv, nt, m.cartes.length, m.lampes.length, m.largeur, m.hauteur]),
  f32([...LUMIERE.direction, LUMIERE.cosinus, ...LUMIERE.cle, ...LUMIERE.haut, ...LUMIERE.bas]),
  f32(m.pos), f32(m.nor), f32(m.col), f32(m.cu), cache, i32(m.idx),
  i32(m.cartes.flatMap((c) => [c.type, c.x, c.y, c.w, c.h, c.v0, c.n, c.nu, c.nv, c.t0, c.nt])),
  ...m.lampes.map((l) => Buffer.concat([i32([l.type]), f32([...l.p, ...l.n, ...l.u, ...l.v, l.r, ...l.rgb, l.c0, l.c1])])),
]));

const prog = `${travail}/lumiere`, sources = ["lissage.h", "lissage.c", "lumiere.swift"].map((f) => ici(`./${f}`));
if (!existsSync(prog) || sources.some((s) => statSync(s).mtimeMs > statSync(prog).mtimeMs)) {
  execFileSync("clang", ["-O3", "-ffast-math", "-c", sources[1], "-o", `${travail}/lissage.o`], { stdio: "inherit" });
  execFileSync("swiftc", ["-O", "-import-objc-header", sources[0], sources[2], `${travail}/lissage.o`, "-o", prog], { stdio: "inherit" });
}
t = Date.now();
execFileSync(prog, [`${travail}/scene.bin`, `${travail}/lum`, arg("rayons", "48")], { stdio: "inherit" });
console.log("lumière", ((Date.now() - t) / 1000).toFixed(0), "s");
for (const n of ["studio", "pieces"]) {
  const q = n === "studio" ? "91" : "93";
  execFileSync("cwebp", ["-quiet", "-m", "6", "-sharp_yuv", "-q", "84", `${travail}/lum-${n}.ppm`, "-o", `${sortie}/lumiere-${n}.webp`]);
  execFileSync("cwebp", ["-quiet", "-m", "4", "-sharp_yuv", "-q", q, "-resize", String(m.largeur / 2), "0", `${travail}/lum-${n}.ppm`, "-o", `${sortie}/lumiere-${n}-petit.webp`]);
  console.log(n, (statSync(`${sortie}/lumiere-${n}.webp`).size / 1e6).toFixed(2), "Mo,", (statSync(`${sortie}/lumiere-${n}-petit.webp`).size / 1e6).toFixed(2), "Mo");
}

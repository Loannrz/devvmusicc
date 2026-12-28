// Un objet qui bouge : même matière que la maquette, et la lumière du mur contre lequel il se repose.
import { BufferAttribute, BufferGeometry, CustomBlending, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NoBlending, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, ShaderMaterial, Texture, Vector4, VideoTexture } from "three";
import { limiter } from "../src/attente.js";
import { MAQUETTE_F, MAQUETTE_V, VOILE_F } from "./nuances.js";
import { creerTrousse } from "./trousse.js";

export function creerObjets({ u, murs, rendu }) {
  const finir = (t, mip) => { t.flipY = false; t.colorSpace = NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? LinearMipmapLinearFilter : LinearFilter; t.anisotropy = mip ? Math.min(8, rendu.capabilities.getMaxAnisotropy()) : 1; t.needsUpdate = true; return t; };
  const texture = (image) => finir(new Texture(image), true);
  const film = (video) => finir(new VideoTexture(video), false);

  // repos : la place de départ [x, y, z]. fn(k) dessine autour de l'origine avec la trousse.
  function objet({ mur, piece, repos = [0, 0, 0], image, propre = [0, 0, 0, 0] }, fn) {
    const k = creerTrousse(8);
    k.dans(piece, 1, () => fn(k));
    const n = k.pos.length / 3, lum = new Float32Array(n * 2), q = murs[mur], [x0, y0, w, h] = q.cadre;
    const borne = (v) => Math.min(0.985, Math.max(0.015, v));
    for (let i = 0; i < n; i++) {
      lum[i * 2] = q.u + borne((repos[0] + k.pos[i * 3] - x0) / w) * q.du;
      lum[i * 2 + 1] = q.v + borne((repos[1] + k.pos[i * 3 + 1] - y0) / h) * q.dv;
      if (k.inf[i * 3] === k.MAT.photo) k.uv[i * 2 + 1] = 1 - k.uv[i * 2 + 1];
    }
    const g = new BufferGeometry(), a = (nom, t, c) => g.setAttribute(nom, new BufferAttribute(new Float32Array(t), c));
    a("position", k.pos, 3); a("normal", k.nor, 3); a("couleur", k.col.map(Math.sqrt), 3); a("info", k.inf, 3); a("uv", k.uv, 2); a("lum", lum, 2);
    g.setIndex(k.idx);
    const uniforms = { ...u, uPhotos: { value: image ?? null }, uPropre: { value: new Vector4(...propre) }, uRecadre: { value: new Vector4(0, 0, 1, 1) }, uForce: { value: 1 }, uRoule: { value: 0 } };
    const m = new Mesh(g, new ShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader: MAQUETTE_V, fragmentShader: MAQUETTE_F, defines: { MOBILE: 1 }, blending: NoBlending, side: 2 }));
    m.frustumCulled = false; m.position.set(...repos);
    return Object.assign(m, { r: uniforms });
  }

  // Une ombre (ton noir) ou une flaque de lumière (ton clair). coins : origine et deux bords.
  function voile([o, a, b], ton, bords = [0.3, 0.3, 0.3, 0.3]) {
    const g = new BufferGeometry(), p = [o, [0, 1, 2].map((i) => o[i] + a[i]), [0, 1, 2].map((i) => o[i] + b[i]), [0, 1, 2].map((i) => o[i] + a[i] + b[i])];
    g.setAttribute("position", new BufferAttribute(new Float32Array(p.flat()), 3)); g.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
    for (const [nom, c] of [["normal", 3], ["couleur", 3], ["info", 3], ["lum", 2]]) g.setAttribute(nom, new BufferAttribute(new Float32Array(4 * c), c));
    g.setIndex([0, 1, 2, 1, 3, 2]);
    const uniforms = { ...u, uTon: { value: new Vector4(...ton) }, uBords: { value: new Vector4(...bords) } };
    const m = new Mesh(g, new ShaderMaterial({ glslVersion: GLSL3, uniforms, vertexShader: MAQUETTE_V, fragmentShader: VOILE_F, transparent: true, depthWrite: false, side: 2, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor }));
    m.frustumCulled = false; m.renderOrder = 2;
    return Object.assign(m, { r: uniforms });
  }
  // Recadre une image pour remplir une case sans la déformer. haut : la part gardée en haut.
  const recadrer = (o, image, format, haut = 0.4) => {
    const f = (image.videoWidth || image.width) / (image.videoHeight || image.height), v = f > format ? [(1 - format / f) / 2, 0, format / f, 1] : [0, (1 - f / format) * haut, 1, f / format];
    o.r.uRecadre.value.set(...v);
  };
  return { objet, voile, texture, film, recadrer };
}
export const charger = async (url, large = 1400) => {
  const b = await limiter(fetch(url).then((r) => r.blob())), brute = await createImageBitmap(b);
  if (brute.width <= large) return brute;
  const nette = await createImageBitmap(brute, { resizeWidth: large, resizeQuality: "high" }); brute.close(); return nette;
};

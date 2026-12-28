import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { contenu } from "./src/contenu.js";
import { verifierContenu } from "./src/donnees.js";

const ici = (chemin) => fileURLToPath(new URL(chemin, import.meta.url));

// Chaque dossier qui contient un index.html est un site : japon/, actuel/...
const sites = () =>
  readdirSync(ici("./"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && !/^(\.|node_modules|dist|public|src)/.test(d.name) && existsSync(ici(`./${d.name}/index.html`)))
    .map((d) => d.name);

// Les médias déposés : "clubs/casita", "equipe/manager", et les clips des années : "clips/2019".
const photos = () =>
  [["clubs", ".jpg"], ["equipe", ".jpg"], ["annees", ".mp4", "clips"]].flatMap(([d, fin, nom = d]) => {
    const dossier = ici(`./public/media/${d}/`);
    return existsSync(dossier) ? readdirSync(dossier).filter((f) => f.endsWith(fin)).map((f) => `${nom}/${f.slice(0, -4)}`) : [];
  });

// Préparés d'avance, pour que la page ne se recharge pas pendant le travail.
const TROIS = [
  "three/addons/loaders/GLTFLoader.js",
  "three/addons/loaders/DRACOLoader.js",
  "three/addons/loaders/RGBELoader.js",
  "three/addons/loaders/HDRLoader.js",
  "three/addons/loaders/SVGLoader.js",
  "three/addons/loaders/FontLoader.js",
  "three/addons/geometries/TextGeometry.js",
  "three/addons/geometries/RoundedBoxGeometry.js",
  "three/addons/environments/RoomEnvironment.js",
  "three/addons/objects/Reflector.js",
  "three/addons/objects/Water.js",
  "three/addons/objects/Sky.js",
  "three/addons/math/MeshSurfaceSampler.js",
  "three/addons/math/SimplexNoise.js",
  "three/addons/math/ImprovedNoise.js",
  "three/addons/utils/BufferGeometryUtils.js",
  "three/addons/postprocessing/EffectComposer.js",
  "three/addons/postprocessing/RenderPass.js",
  "three/addons/postprocessing/ShaderPass.js",
  "three/addons/postprocessing/UnrealBloomPass.js",
  "three/addons/postprocessing/OutputPass.js",
  "three/addons/postprocessing/BokehPass.js",
  "three/addons/libs/meshopt_decoder.module.js",
  "three/addons/controls/OrbitControls.js",
  "three/addons/lights/RectAreaLightUniformsLib.js",
  "three/addons/misc/GPUComputationRenderer.js",
];

export default defineConfig({
  // Le suffixe .nosync empêche iCloud d'envoyer le site compilé.
  build: {
    outDir: "dist.nosync",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1200,
    rolldownOptions: { input: Object.fromEntries([["index", ici("./index.html")], ...sites().map((s) => [s, ici(`./${s}/index.html`)])]) },
  },
  optimizeDeps: { include: ["three", ...TROIS, "gsap", "gsap/ScrollTrigger", "gsap/SplitText", "lenis", "postprocessing"] },
  plugins: [
    {
      // /japon ouvre /japon/, comme en ligne.
      name: "barre-finale",
      configureServer(serveur) {
        serveur.middlewares.use((req, res, suite) => {
          const [chemin, reste] = (req.url ?? "").split("?");
          if (!sites().includes(chemin.slice(1))) return suite();
          res.writeHead(302, { Location: `${chemin}/${reste ? `?${reste}` : ""}` });
          res.end();
        });
      },
    },
    {
      // Une faute dans contenu.js arrête la publication, avec une phrase claire.
      name: "verifier-contenu",
      buildStart() {
        const fautes = verifierContenu();
        if (!fautes.length) return;
        const message = `À corriger dans src/contenu.js :\n- ${fautes.join("\n- ")}`;
        this.meta.watchMode || process.env.NODE_ENV !== "production" ? console.warn(message) : this.error(message);
      },
    },
    {
      // Le site sait ainsi quelles photos existent, et ne demande jamais un fichier absent.
      name: "photos-presentes",
      transformIndexHtml: () => [{ tag: "meta", attrs: { name: "photos", content: photos().join(" ") }, injectTo: "head" }],
    },
    {
      name: "noindex-provisoire",
      transformIndexHtml: () =>
        contenu.provisoire ? [{ tag: "meta", attrs: { name: "robots", content: "noindex, nofollow" }, injectTo: "head" }] : [],
    },
  ],
});

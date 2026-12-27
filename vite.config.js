import { defineConfig } from "vite";
import { contenu } from "./src/contenu.js";
import { verifierContenu } from "./src/donnees.js";

export default defineConfig({
  // Le suffixe .nosync empêche iCloud d'envoyer le site compilé.
  build: { outDir: "dist.nosync", emptyOutDir: true, assetsInlineLimit: 0 },
  plugins: [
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
      name: "noindex-provisoire",
      transformIndexHtml: () =>
        contenu.provisoire ? [{ tag: "meta", attrs: { name: "robots", content: "noindex, nofollow" }, injectTo: "head" }] : [],
    },
  ],
});

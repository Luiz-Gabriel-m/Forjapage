// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  // endereço público (Vercel): base das URLs absolutas de compartilhamento (og:image, og:url)
  site: "https://forjapage.vercel.app",
  integrations: [react()],
  // CSP com hash dos scripts que o Astro injeta (runtime das ilhas): nenhum script inline sem hash,
  // como no CSP estrito do app (Dia 56).
  security: { csp: true },
  vite: {
    plugins: [tailwindcss()],
  },
});

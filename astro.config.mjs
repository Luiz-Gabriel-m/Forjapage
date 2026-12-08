// @ts-check
import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

// https://astro.build/config
export default defineConfig({
  integrations: [react()],
  // CSP com hash dos scripts que o Astro injeta (runtime das ilhas): nenhum script inline sem hash,
  // como no CSP estrito do app (Dia 56).
  security: { csp: true },
  vite: {
    plugins: [tailwindcss()],
  },
});

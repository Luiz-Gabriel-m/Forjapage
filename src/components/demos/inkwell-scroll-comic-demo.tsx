import { InkwellScrollComic } from "@/components/ui/inkwell-scroll-comic"

/**
 * Demo do componente de referência, como veio do autor.
 * Não está em nenhuma página: carrega imagens e fontes de domínios externos
 * (kedhar-components.pages.dev, fonts.googleapis.com) e usa <style> e style="" no HTML,
 * o que a CSP com hash deste site bloqueia. Ver README › "Componente de referência".
 */
export default function Demo() {
  return <InkwellScrollComic height="min(100svh, 720px)" />
}

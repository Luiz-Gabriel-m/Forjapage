import "@testing-library/jest-dom/vitest";
import { afterEach, vi } from "vitest";
import { cleanup } from "@testing-library/react";

afterEach(() => cleanup());

/** jsdom não tem matchMedia: cada teste escolhe o movimento reduzido por aqui. */
export function definirMovimentoReduzido(reduzido: boolean) {
  vi.stubGlobal(
    "matchMedia",
    (q: string) =>
      ({
        matches: q.includes("prefers-reduced-motion") ? reduzido : false,
        media: q,
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as MediaQueryList,
  );
}
definirMovimentoReduzido(false);

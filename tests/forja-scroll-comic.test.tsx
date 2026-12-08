import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import {
  ForjaScrollComic,
  caracteresVisiveis,
  clamp,
  escalaDoZoom,
  etapaDaRolagem,
  hudInterpolado,
} from "@/components/ui/forja-scroll-comic";
import { ABERTURA, APP_URL, FECHAMENTO, PAINEIS } from "@/data/forja";
import { definirMovimentoReduzido } from "./setup";

describe("funções da rolagem", () => {
  it("clamp limita entre 0 e 1", () => {
    expect(clamp(-1)).toBe(0);
    expect(clamp(2)).toBe(1);
    expect(clamp(0.4)).toBe(0.4);
  });

  it("divide a rolagem em quadros + fechamento", () => {
    expect(etapaDaRolagem(0, 6)).toEqual({ index: 0, local: 0 });
    const meio = etapaDaRolagem(1.5 / 4, 3);
    expect(meio.index).toBe(1);
    expect(meio.local).toBeCloseTo(0.5);
    expect(etapaDaRolagem(1, 3).index).toBe(3); // fechamento
    expect(etapaDaRolagem(1.5, 3).index).toBe(3); // rolagem além do fim não estoura
    expect(etapaDaRolagem(-0.2, 3).index).toBe(0);
  });

  it("digita a legenda aos poucos e termina inteira", () => {
    const t = "Uma legenda de teste";
    expect(caracteresVisiveis(t, 0)).toBe(0);
    const metade = caracteresVisiveis(t, 0.35);
    expect(metade).toBeGreaterThan(0);
    expect(metade).toBeLessThan(t.length);
    expect(caracteresVisiveis(t, 0.65)).toBe(t.length);
    expect(caracteresVisiveis(t, 1)).toBe(t.length);
  });

  it("zoom do quadro vai de 1 a 1,08", () => {
    expect(escalaDoZoom(0)).toBe(1);
    expect(escalaDoZoom(0.5)).toBeCloseTo(1.04);
    expect(escalaDoZoom(2)).toBeCloseTo(1.08);
  });

  it("HUD sobe do quadro anterior para o atual", () => {
    const [a, b] = [PAINEIS[1].hud, PAINEIS[2].hud];
    expect(hudInterpolado(undefined, b, 0)).toEqual(b);
    expect(hudInterpolado(a, b, 0).xp).toBe(a.xp);
    expect(hudInterpolado(a, b, 1)).toEqual(b);
    const meio = hudInterpolado(a, b, 0.25);
    expect(meio.xp).toBeGreaterThan(a.xp);
    expect(meio.xp).toBeLessThan(b.xp);
    expect(meio.patente).toBe(a.patente); // a patente só vira na metade
  });
});

describe("<ForjaScrollComic />", () => {
  it("modo rolagem: abertura com h1, texto completo para leitor de tela e fechamento inerte", () => {
    definirMovimentoReduzido(false);
    render(<ForjaScrollComic panels={PAINEIS} intro={ABERTURA} closing={FECHAMENTO} skipTo="como-funciona" />);

    expect(screen.getByTestId("comic-rolagem")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: ABERTURA.titulo })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Pular a história" })).toHaveAttribute("href", "#como-funciona");

    // cada quadro aparece inteiro na lista para leitores de tela
    const lista = screen.getAllByRole("list").find((l) => l.className.includes("sr-only"))!;
    for (const p of PAINEIS) expect(within(lista).getByText(new RegExp(p.titulo))).toBeInTheDocument();

    // fechamento fora da ordem do Tab até o fim da rolagem
    expect(screen.getByTestId("comic-fechamento")).toHaveAttribute("inert");
  });

  it("movimento reduzido: quadros estáticos, legendas completas e CTA para o app", () => {
    definirMovimentoReduzido(true);
    render(<ForjaScrollComic panels={PAINEIS} intro={ABERTURA} closing={FECHAMENTO} />);

    expect(screen.getByTestId("comic-estatico")).toBeInTheDocument();
    expect(screen.queryByTestId("comic-rolagem")).toBeNull();
    for (const p of PAINEIS) expect(screen.getByText(p.caption)).toBeInTheDocument();

    const fechamento = screen.getByTestId("comic-fechamento");
    expect(fechamento).not.toHaveAttribute("inert");
    expect(within(fechamento).getByRole("link", { name: /Começar no FORJA/ })).toHaveAttribute("href", APP_URL);
  });
});

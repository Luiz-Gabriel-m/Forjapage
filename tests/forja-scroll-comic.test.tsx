import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import {
  ForjaScrollComic,
  caracteresVisiveis,
  clamp,
  enquadrar,
  escalaDoZoom,
  poseDoQuadro,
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

  it("câmera cobre o quadro e mira o ponto pedido sem mostrar borda", () => {
    // quadro 16:10 com imagem 16:10 no zoom 1: encaixe exato
    expect(enquadrar(1.6, 800, 500, 1, 0.5, 0.5)).toEqual({ x: 0, y: 0, w: 800, h: 500 });
    // zoom 2 mirando o centro: imagem dobra e o centro continua no centro
    const z2 = enquadrar(1.6, 800, 500, 2, 0.5, 0.5);
    expect(z2.w).toBe(1600);
    expect(z2.x + 0.5 * z2.w).toBeCloseTo(400);
    // mirar o canto não deixa sobrar fundo: a imagem encosta na borda
    const canto = enquadrar(1.6, 800, 500, 2, 0, 0);
    expect(canto.x).toBe(0);
    expect(canto.y).toBe(0);
    // celular (quadro alto): cobre a altura e corta dos lados
    const alto = enquadrar(1.6, 360, 640, 1, 0.5, 0.5);
    expect(alto.h).toBe(640);
    expect(alto.w).toBeGreaterThan(360);
  });

  it("poses: um quadro entra enquanto o anterior sai; o último inunda a tela", () => {
    const n = 3;
    // começo: 1º quadro inteiro, 2º ainda fora
    expect(poseDoQuadro(0, n, 0).saida).toBe(0);
    expect(poseDoQuadro(1, n, 0).entrada).toBe(0);
    // fim do 1º segmento: o 1º saindo e o 2º já crescendo
    const p = 0.95 / (n + 1);
    expect(poseDoQuadro(0, n, p).saida).toBeGreaterThan(0);
    expect(poseDoQuadro(1, n, p).entrada).toBeGreaterThan(0.5);
    // o último não sai: mergulha e o disco inunda no fechamento
    expect(poseDoQuadro(2, n, 1).saida).toBe(0);
    expect(poseDoQuadro(2, n, 1).inundacao).toBe(1);
    expect(poseDoQuadro(2, n, 2.5 / (n + 1)).inundacao).toBe(0);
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

import { describe, expect, it } from "vitest";
import {
  AREAS, APP_URL, DIFERENCIAIS, FECHAMENTO, INSTALAR_URL, LINKS_ACESSO, PAINEIS, PATENTES, PLANOS, TAMBEM_CONECTA, TOTAL_PATENTES,
} from "@/data/forja";
import { ICONES } from "@/components/landing/Icone";

describe("conteúdo da landing (src/data/forja.ts)", () => {
  it("CTA aponta para o app em HTTPS", () => {
    expect(APP_URL).toBe("https://3-131-118-23.sslip.io");
    expect(FECHAMENTO.ctaHref).toBe(APP_URL);
  });

  it("narrativa do FORJA, sem os textos genéricos do modelo", () => {
    const tudo = JSON.stringify({ PAINEIS, FECHAMENTO });
    expect(tudo).not.toMatch(/Kedhar|Client \d/i);
    // os 3 quadros conceituais: caos → sistema liga (armadura, XP) → patentes, competição e Boss
    expect(PAINEIS.map((p) => p.cena)).toEqual(["caos", "ativacao", "ascensao"]);
    expect(PAINEIS[0].caption).toMatch(/sistema/);
    expect(PAINEIS[1].caption).toMatch(/armadura digital/);
    expect(PAINEIS[1].caption).toMatch(/XP/);
    expect(PAINEIS[2].caption).toMatch(/Ferro/);
    expect(PAINEIS[2].caption).not.toMatch(/Patinha/);
    expect(PAINEIS[2].caption).toMatch(/Lenda da Forja/);
    expect(PAINEIS[2].caption).toMatch(/Satoshi/);
    // imagem conceitual, se houver, só local
    for (const p of PAINEIS) {
      if (p.imagem) expect(p.imagem).toMatch(/^\/quadros\/[\w-]+\.webp$/);
      if (p.imagemCelular) expect(p.imagemCelular).toMatch(/^\/quadros\/[\w-]+\.webp$/);
    }
  });

  it("HUD só sobe ao longo da história", () => {
    for (let i = 1; i < PAINEIS.length; i++) {
      expect(PAINEIS[i].hud.xp).toBeGreaterThanOrEqual(PAINEIS[i - 1].hud.xp);
      expect(PAINEIS[i].hud.ofensiva).toBeGreaterThanOrEqual(PAINEIS[i - 1].hud.ofensiva);
    }
  });

  it("escada de patentes igual ao catálogo do app (19, Ferro 0 → Lenda 35.000)", () => {
    expect(TOTAL_PATENTES).toBe(19);
    expect(PATENTES[0]).toMatchObject({ nome: "Ferro", xp: 0 });
    expect(PATENTES.at(-1)).toMatchObject({ nome: "Lenda da Forja", xp: 35000 });
    const xps = PATENTES.map((p) => p.xp);
    expect([...xps].sort((a, b) => a - b)).toEqual(xps);
  });

  it("12 áreas do app", () => {
    expect(AREAS.map((a) => a.nome)).toEqual([
      "Central", "Rotina", "Alarmes", "Dieta", "Treinos", "Produtos",
      "Evolução", "Financeiro", "Metas e Mapa 3D", "Estudo", "Ranking", "Perfil",
    ]);
  });

  it("diferenciais, links de acesso e planos", () => {
    expect(DIFERENCIAIS.map((d) => d.titulo)).toEqual(["WhatsApp cifrado", "IA Gemini", "Android e iPhone", "Segurança"]);
    expect(TAMBEM_CONECTA.find((i) => i.nome === "Open Finance")).toMatchObject({ status: "Simulado" });
    expect(INSTALAR_URL).toBe(`${APP_URL}/#/instalar`);
    for (const l of LINKS_ACESSO) expect(l.href.startsWith(APP_URL)).toBe(true);
    expect(PLANOS.map((p) => [p.nome, p.preco, p.disponivel])).toEqual([
      ["Grátis", "R$ 0", true],
      ["Pro", "R$ 19,90", false],
      ["Elite", "R$ 39,90", false],
    ]);
  });

  it("todo ícone citado nos dados existe no mapa da lucide-react", async () => {
    const dados = await import("@/data/forja");
    const nomes = JSON.stringify(dados).match(/"icone":"(\w+)"/g)!.map((m) => m.split('"')[3]);
    for (const n of nomes) expect(ICONES[n], n).toBeTypeOf("object");
  });
});

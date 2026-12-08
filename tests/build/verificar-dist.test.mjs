// Verificações do HTML gerado (rode depois do `npm run build`): node --test tests/build/
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const DIST = "dist";
const APP_URL = "https://3-131-118-23.sslip.io";
const SITE_URL = "https://forjapage.vercel.app"; // a própria landing (canonical, og:url)
const html = readFileSync(join(DIST, "index.html"), "utf8");

function arquivosTexto(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return arquivosTexto(p);
    return /\.(html|js|css|svg|json|txt|xml)$/.test(e.name) ? [p] : [];
  });
}
const todos = arquivosTexto(DIST).map((p) => [p, readFileSync(p, "utf8")]);

test("página em pt-BR com h1, título e descrição", () => {
  assert.match(html, /<html lang="pt-BR"/);
  assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
  assert.match(html, /<title>FORJA/);
  assert.match(html, /<meta name="description" content="[^"]{40,}"/);
});

test("seções obrigatórias presentes", () => {
  // as 6 seções pedidas, na ordem: quadrinhos, o que é, áreas, como funciona, diferenciais, acesso
  const ordem = ["comic-rolagem", "o-que-e", "areas", "como-funciona", "diferenciais", "acesso"].map((id) =>
    html.search(id === "comic-rolagem" ? /astro-island[^>]*ForjaScrollComic/ : new RegExp(`id="${id}"`)),
  );
  ordem.forEach((pos, i) => assert.ok(pos > 0 && (i === 0 || pos > ordem[i - 1]), `seção fora de ordem: ${i + 1}`));
  for (const id of ["planos", "seguranca"]) {
    assert.match(html, new RegExp(`id="${id}"`), id);
  }
  for (const t of ["Satoshi", "Lenda da Forja", "Ferro", "Open Finance", "Elite", "WhatsApp cifrado", "IA Gemini"]) {
    assert.ok(html.includes(t), t);
  }
  // nome antigo da 1ª patente: não aparece mais na página
  assert.ok(!html.includes("Patinha"), "Patinha");
  assert.ok(html.includes('href="https://3-131-118-23.sslip.io/#/instalar"'), "link de instalação");
});

test("CTAs apontam para o app; nenhum link externo além dele", () => {
  assert.ok((html.match(new RegExp(`href="${APP_URL}"`, "g")) ?? []).length >= 3);
  const externos = [...html.matchAll(/(?:href|src)="(https?:\/\/[^"]+)"/g)].map((m) => m[1]);
  assert.ok(externos.length > 0);
  for (const u of externos) assert.ok(u.startsWith(APP_URL) || u.startsWith(SITE_URL), `link externo inesperado: ${u}`);
});

test("assets locais citados existem em dist/", () => {
  const locais = [...html.matchAll(/(?:href|src)="(\/[^"#?]+)"/g)].map((m) => m[1]);
  assert.ok(locais.length > 0);
  for (const p of new Set(locais)) assert.ok(existsSync(join(DIST, p)), `falta ${p}`);
});

test("sem textos do modelo genérico", () => {
  assert.doesNotMatch(html, /Kedhar|Client [123]/i);
});

test("nenhum número de telefone no build", () => {
  // celular BR (+55 DD 9XXXX-XXXX em qualquer formatação) e sequências de 10+ dígitos
  // (?<![\d.]) evita casar coordenadas decimais de SVG. A mensagem cita só o arquivo, nunca o trecho.
  const telefone = /(?<![\d.])(?:\+?55[\s.-]?)?\(?\d{2}\)?[\s.-]?9\d{4}[\s.-]?\d{4}(?![\d.])/;
  const longo = /(?<![\d.])\d{10,}(?![\d.])/;
  for (const [p, t] of todos) {
    if (!p.endsWith(".html")) continue;
    const texto = t.replaceAll(/sha256-[A-Za-z0-9+/=]+/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "");
    assert.ok(!telefone.test(texto), `padrão de telefone em ${p}`);
    assert.ok(!longo.test(texto), `sequência de 10+ dígitos em ${p}`);
  }
});

test("nenhum atributo style no HTML do servidor (o CSP com hash bloquearia)", () => {
  assert.ok(!/\sstyle="/.test(html.replace(/<svg[\s\S]*?<\/svg>/g, "")), 'há style="" no HTML gerado');
});

test("número real do WhatsApp do .env do FORJA não aparece (se o .env estiver acessível)", (t) => {
  const envPath = process.env.FORJA_ENV ?? "../Forja/.env";
  if (!existsSync(envPath)) return t.skip(`sem ${envPath}`);
  const numeros = readFileSync(envPath, "utf8")
    .split(/\r?\n/)
    .filter((l) => /^WHATSAPP_(NUMERO|PHONE_NUMBER)\w*=/.test(l))
    .map((l) => l.split("=")[1].replace(/\D/g, ""))
    .filter((n) => n.length >= 8);
  for (const n of numeros) {
    // 8 últimos dígitos (com ou sem DDI/nono dígito), aceitando espaço, ponto ou hífen entre eles.
    // A mensagem de erro cita só o arquivo, nunca o número.
    const re = new RegExp(n.slice(-8).split("").join("[\\s.-]?"));
    for (const [p, txt] of todos) assert.ok(!re.test(txt), `número do .env encontrado em ${p}`);
  }
});

test("compartilhamento: imagem 1200×630 com endereço absoluto e o arquivo existe", () => {
  assert.match(html, new RegExp(`property="og:image" content="${SITE_URL}/og-forja\\.jpg"`));
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.ok(existsSync(join(DIST, "og-forja.jpg")));
});

test("pré-loader: no HTML, escondido por padrão e ligado só pelo script externo", () => {
  assert.match(html, /id="forja-preloader"[^>]*aria-hidden="true"/);
  const css = todos.filter(([p]) => p.endsWith(".css")).map(([, c]) => c).join("\n");
  // sem JavaScript a classe nunca entra, então o pré-loader nunca cobre a página
  assert.match(css, /\.forja-preloader\s*\{\s*display:\s*none/);
  const script = readFileSync(join(DIST, "tema-inicial.js"), "utf8");
  assert.match(script, /classList\.add\("forja-carregando"\)/);
  assert.match(script, /LIMITE_MS/, "precisa de um limite de segurança para sair mesmo sem o load");
});

test("scripts: só arquivo externo ou inline com hash no CSP", () => {
  const csp = html.match(/<meta http-equiv="content-security-policy" content="([^"]+)"/)?.[1];
  assert.ok(csp, "CSP ausente");
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>/g)];
  if (inline.length) assert.match(csp, /'sha256-/);
});

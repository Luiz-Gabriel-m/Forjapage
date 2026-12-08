// Capturas e checagens da landing num navegador headless (Edge/Chrome), sem dependências:
// fala com o navegador pelo protocolo DevTools (WebSocket nativo do Node).
//
// Uso: node scripts/capturas.mjs [url] [pasta-de-saida]
//   (antes: npm run build && npm run preview -- --port 4329 --host 127.0.0.1)
// Variável opcional: NAVEGADOR=caminho do executável (padrão: Edge do Windows).
//
// Para cada cenário (desktop/celular × Noite/Claro × movimento normal/reduzido) tira capturas em
// pontos da história, mede quadros por segundo e confere: erros no console, rolagem lateral e o CTA.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const URL_ALVO = process.argv[2] ?? "http://127.0.0.1:4329/";
const SAIDA = process.argv[3] ?? join(tmpdir(), "forja-landing-capturas");
const NAVEGADOR = process.env.NAVEGADOR ?? "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORTA = 9333;
const APP_URL = "https://3-131-118-23.sslip.io";

mkdirSync(SAIDA, { recursive: true });
const perfil = mkdtempSync(join(tmpdir(), "forja-edge-"));
const nav = spawn(NAVEGADOR, [
  "--headless=new",
  `--remote-debugging-port=${PORTA}`,
  `--user-data-dir=${perfil}`,
  "--no-first-run",
  "--disable-extensions",
  "about:blank",
]);

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function conectar() {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORTA}/json/new?about:blank`, { method: "PUT" });
      if (r.ok) return (await r.json()).webSocketDebuggerUrl;
    } catch {
      /* navegador ainda subindo */
    }
    await espera(250);
  }
  throw new Error("O navegador headless não respondeu na porta de depuração.");
}

const ws = new WebSocket(await conectar());
await new Promise((r) => ws.addEventListener("open", r, { once: true }));
let seq = 0;
const pendentes = new Map();
const erros = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pendentes.has(msg.id)) {
    pendentes.get(msg.id)(msg);
    pendentes.delete(msg.id);
  } else if (msg.method === "Runtime.exceptionThrown") {
    erros.push(msg.params.exceptionDetails.exception?.description ?? msg.params.exceptionDetails.text);
  } else if (msg.method === "Log.entryAdded" && msg.params.entry.level === "error") {
    erros.push(msg.params.entry.text);
  } else if (msg.method === "Runtime.consoleAPICalled" && msg.params.type === "error") {
    erros.push(msg.params.args.map((a) => a.value ?? a.description).join(" "));
  }
});
function cdp(method, params = {}) {
  const id = ++seq;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) =>
    pendentes.set(id, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result))),
  );
}
async function avaliar(expr) {
  const r = await cdp("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? "erro na página");
  return r.result.value;
}
async function capturar(nome) {
  const { data } = await cdp("Page.captureScreenshot", { format: "png" });
  const arquivo = join(SAIDA, `${nome}.png`);
  writeFileSync(arquivo, Buffer.from(data, "base64"));
  return arquivo;
}

await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Log.enable");

const CENARIOS = [
  { nome: "desktop-noite", w: 1366, h: 820, mobile: false, modo: "noite", reduzido: false },
  { nome: "desktop-claro", w: 1366, h: 820, mobile: false, modo: "claro", reduzido: false },
  { nome: "celular-noite", w: 390, h: 844, mobile: true, modo: "noite", reduzido: false },
  { nome: "celular-reduzido", w: 390, h: 844, mobile: true, modo: "noite", reduzido: true },
];

const relatorio = [];
let falhas = 0;
for (const c of CENARIOS) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: c.w, height: c.h, deviceScaleFactor: 1, mobile: c.mobile });
  await cdp("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: c.reduzido ? "reduce" : "no-preference" }],
  });
  // o modo vai pelo localStorage, como o app (forja_theme_mode)
  await cdp("Page.navigate", { url: URL_ALVO });
  await espera(1200);
  await avaliar(`localStorage.setItem("forja_theme_mode", ${JSON.stringify(c.modo)}); true`);
  await cdp("Page.reload", { ignoreCache: true });
  await espera(1800);

  // espera a hidratação: a altura da seção só entra depois de montar (CSP com hash, sem style do servidor)
  await avaliar(`new Promise((r) => {
    const t0 = performance.now();
    (function ver() {
      const s = document.querySelector('[data-testid=comic-rolagem]');
      if (!s || s.offsetHeight > innerHeight * 2 || performance.now() - t0 > 15000) return r(true);
      setTimeout(ver, 100);
    })();
  })`);
  const info = await avaliar(`(() => {
    const s = document.querySelector('[data-testid=comic-rolagem]');
    return {
      rolagem: !!s,
      estatico: !!document.querySelector('[data-testid=comic-estatico]'),
      percurso: s ? s.offsetHeight - innerHeight : 0,
      quadros: s ? s.querySelectorAll('article').length : 0,
      modo: document.documentElement.getAttribute('data-modo') ?? 'noite',
    };
  })()`);
  const linha = { cenario: c.nome, ...info, fps: [], capturas: [], quadroErrado: [] };
  // o pré-loader tem de ter saído sozinho (load + mínimo; limite de segurança de 6 s)
  linha.preloaderPreso = await avaliar(`document.documentElement.classList.contains('forja-carregando')`);

  // pontos em "segmentos" (quadros + fechamento): abertura, meio de cada quadro e o fechamento
  const segmentos = info.quadros + 1;
  const pontos = info.rolagem
    ? [0, ...Array.from({ length: info.quadros }, (_, i) => i + 0.6), info.quadros + 0.7]
    : [0, 0.25, 0.5, 0.75, 1];
  for (const p of pontos) {
    const y = info.rolagem
      ? Math.round((info.percurso * p) / segmentos)
      : `Math.round((document.documentElement.scrollHeight - innerHeight) * ${p})`;
    await avaliar(`scrollTo(0, ${y}); true`);
    await espera(info.rolagem ? 950 : 500);
    const fps = await avaliar(`new Promise((r) => { let f = 0; const t = performance.now();
      (function g() { f++; performance.now() - t < 700 ? requestAnimationFrame(g) : r(Math.round(f / 0.7)); })(); })`);
    linha.fps.push(fps);
    if (info.rolagem) {
      // confere se a rolagem chegou no quadro esperado (pega CSS/CSP que quebre a altura da seção)
      const esperado = Math.min(Math.floor(p), info.quadros);
      const atual = await avaliar(`(() => {
        if (!document.querySelector('[data-testid=comic-fechamento]').hasAttribute('inert')) return ${info.quadros};
        return [...document.querySelectorAll('[data-testid=comic-rolagem] article')].findIndex((a) => a.dataset.estado === 'ativo');
      })()`);
      if (atual !== esperado) linha.quadroErrado.push(`${p}: esperado ${esperado}, veio ${atual}`);
    }
    linha.capturas.push(await capturar(`${c.nome}-${String(p).replace(".", "_")}`));
  }

  // página inteira depois dos quadrinhos
  await avaliar(`document.getElementById('como-funciona').scrollIntoView(); true`);
  await espera(400);
  linha.capturas.push(await capturar(`${c.nome}-como-funciona`));
  for (const id of ["o-que-e", "areas", "diferenciais", "acesso"]) {
    await avaliar(`document.getElementById('${id}').scrollIntoView(); true`);
    await espera(300);
    linha.capturas.push(await capturar(`${c.nome}-${id}`));
  }

  linha.rolagemLateral = await avaliar(`document.documentElement.scrollWidth > innerWidth`);
  linha.ctas = await avaliar(`[...document.querySelectorAll('a[href="${APP_URL}"]')].length`);
  linha.fpsMinimo = Math.min(...linha.fps);
  if (linha.rolagemLateral || linha.ctas < 3 || linha.quadroErrado.length || linha.preloaderPreso) falhas++;
  relatorio.push(linha);
}

ws.close();
nav.kill();
await espera(500);
try {
  rmSync(perfil, { recursive: true, force: true });
} catch {
  /* o Edge às vezes segura o perfil por alguns segundos */
}

for (const l of relatorio) {
  console.log(
    `${l.cenario.padEnd(18)} modo=${l.modo.padEnd(5)} ${l.rolagem ? "rolagem " : "estático"} fps(min)=${l.fpsMinimo} ` +
      `lateral=${l.rolagemLateral ? "SIM" : "não"} CTAs=${l.ctas}` +
      (l.quadroErrado.length ? ` QUADRO ERRADO: ${l.quadroErrado.join("; ")}` : ""),
  );
}
console.log(`Capturas em: ${SAIDA}`);
if (erros.length) {
  console.log("Erros no console:\n- " + [...new Set(erros)].join("\n- "));
  falhas++;
}
process.exit(falhas ? 1 : 0);

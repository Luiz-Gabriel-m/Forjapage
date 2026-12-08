// Gera as 3 ilustrações dos quadros com a API do Gemini (prompts de docs/PROMPTS-IMAGENS.md).
// Uso: node scripts/gerar-imagens.mjs [nome-do-quadro]
// Chave: variável GEMINI_API_KEY ou, se ausente, a do .env do FORJA (FORJA_ENV ou ../Forja/.env).
// A chave só vai no cabeçalho da requisição: nunca é impressa nem gravada. Modelo: GEMINI_MODELO.
// Saída: public/quadros/<nome>.<ext>. Depois, preencha `imagem` em src/data/forja.ts.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

function chave() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const arquivo = process.env.FORJA_ENV ?? "../Forja/.env";
  if (!existsSync(arquivo)) throw new Error("Defina GEMINI_API_KEY (ou FORJA_ENV com o caminho do .env).");
  const m = readFileSync(arquivo, "utf8").match(/^GEMINI_API_KEY=(.*)$/m);
  if (!m || !m[1].trim()) throw new Error(`GEMINI_API_KEY vazia em ${arquivo}.`);
  return m[1].trim().replace(/^["']|["']$/g, "");
}
const MODELO = process.env.GEMINI_MODELO ?? "gemini-3.1-flash-image";
const SAIDA = "public/quadros";
mkdirSync(SAIDA, { recursive: true });
const BASE = `Black-and-white shonen manga panel, bold confident ink lines, heavy blacks, screentone halftone shading, dynamic speed lines, dramatic perspective, a single amber-orange spot color (#F59E0B) used sparingly for highlights. Original character (not from any existing manga or anime): a young adult with short messy dark hair and determined eyes, wearing a simple hoodie. Absolutely no text, no letters, no sound effects lettering, no speech balloons, no logos, no watermark. Wide 16:9 composition, subject centered.`;
const QUADROS = {
  "quadro-1-caos": `The character wakes up in a messy bedroom at dawn, hair wild, smashing a ringing alarm clock that shakes violently. Around them float chaotic symbols of a disorganized life: a skipped lunch plate, an empty water bottle, crumpled receipts, a delivery bag, a gym bag forgotten in the corner. Tilted dutch angle, stressed expression with sweat drops, swirling chaos lines. The amber color only on the alarm clock glow.`,
  "quadro-2-ativacao": `Power-up transformation scene: the character stands tall as a holographic HUD interface ignites around them, and sleek digital armor plates assemble over their body piece by piece, glowing at the seams. Floating checkmark icons for water, meal and workout orbit like energy orbs. Low angle hero shot, radial focus lines bursting from behind, intense determined face. Amber glow on the armor seams and the HUD rings.`,
  "quadro-3-ascensao": `Epic climax: the armored character leaps up a staircase made of glowing rank shields, each step bigger than the last, toward a colossal boss: a giant menacing golden coin-shaped titan with a glowing crack, floating above a ruined arena. The character's fist is charged with energy, ready to strike. Extreme dynamic angle, debris flying, explosive impact lines. Amber color on the energy fist, the boss's eyes and the top shield.`,
};
const so = process.argv[2];
for (const [nome, cena] of Object.entries(QUADROS)) {
  if (so && so !== nome) continue;
  const t = Date.now();
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODELO}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": chave(), "content-type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${BASE}\n\nScene: ${cena}` }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: "16:9" } },
    }),
  });
  const j = await r.json();
  if (!r.ok) {
    console.log(nome, "HTTP", r.status, j.error?.status, j.error?.message?.slice(0, 200));
    if (r.status === 429) console.log("  → sem cota de imagem nesta chave: ative o faturamento no Google AI Studio ou gere pelo app do Gemini.");
    continue;
  }
  const parte = j.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!parte) { console.log(nome, "sem imagem:", j.candidates?.[0]?.finishReason, JSON.stringify(j.promptFeedback ?? {}).slice(0, 150)); continue; }
  const ext = parte.inlineData.mimeType.split("/")[1];
  const buf = Buffer.from(parte.inlineData.data, "base64");
  writeFileSync(join(SAIDA, `${nome}.${ext}`), buf);
  console.log(nome, parte.inlineData.mimeType, Math.round(buf.length / 1024) + " KB", ((Date.now() - t) / 1000).toFixed(1) + " s");
}

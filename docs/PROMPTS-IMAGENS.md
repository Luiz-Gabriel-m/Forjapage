# Prompts das ilustrações (estilo mangá shonen)

As 3 imagens ficam **atrás** das cenas desenhadas em código de cada quadro da abertura.

**Como usar:**
1. Gere as imagens num gerador de imagem (Gemini, ChatGPT, Midjourney, Firefly…).
2. Salve em `public/quadros/` com os nomes abaixo.
3. Preencha `imagem` em `src/data/forja.ts`, por exemplo `imagem: "/quadros/quadro-1-caos.webp"`.

**Atalho com a API do Gemini:** `npm run imagens` gera as 3 imagens direto em `public/quadros/`.
- A chave vem de `GEMINI_API_KEY` ou do `.env` do FORJA e não é impressa nem gravada.
- Em 08/12/2026 a chave do FORJA respondeu 429 (sem cota de imagem) em todos os modelos de imagem, porque o plano gratuito do AI Studio não inclui geração de imagem.
- Com o faturamento ativo, o comando funciona. Sem ele, gere pelo app do Gemini com os prompts abaixo.

**Formato:** 16:10 horizontal (ex.: 1600×1000), WebP ou JPG, até ~300 KB cada. No celular a imagem é recortada pelo centro, então mantenha o personagem no meio.

**Regras para todas:**
- personagem **original**, sem personagens, símbolos ou logos de mangás e animes existentes;
- **sem texto** dentro da imagem (as legendas e as onomatopeias vêm do site);
- preto e branco com **um único tom âmbar** (#F59E0B) como cor especial, igual à página.

## Estilo base (cole no início de cada prompt)

```text
Black-and-white shonen manga panel, bold confident ink lines, heavy blacks, screentone halftone shading,
dynamic speed lines, dramatic perspective, a single amber-orange spot color (#F59E0B) used sparingly
for highlights. Original character: a young adult with short messy dark hair and determined eyes,
wearing a simple hoodie. No text, no letters, no speech balloons, no logos, no watermark.
Wide 16:10 composition, subject centered.
```

## Quadro 1: o caos do dia a dia
Arquivo: `public/quadros/quadro-1-caos.webp`

```text
[estilo base] The character wakes up in a messy bedroom at dawn, hair wild, smashing a ringing alarm clock
that shakes violently. Around them float chaotic symbols of a disorganized life: a skipped lunch plate,
an empty water bottle, crumpled receipts, a delivery bag, a gym bag forgotten in the corner. Tilted
dutch angle, stressed expression with sweat drops, swirling chaos lines. The amber color only on the
alarm clock glow.
```

## Quadro 2: o sistema liga e a armadura veste
Arquivo: `public/quadros/quadro-2-ativacao.webp`

```text
[estilo base] Power-up transformation scene: the character stands tall as a holographic HUD interface
ignites around them, and sleek digital armor plates assemble over their body piece by piece, glowing at
the seams. Floating checkmark icons for water, meal and workout orbit like energy orbs. Low angle hero
shot, radial focus lines bursting from behind, intense determined face. Amber glow on the armor seams
and the HUD rings.
```

## Quadro 3: da Patinha à Lenda e o Boss Satoshi
Arquivo: `public/quadros/quadro-3-ascensao.webp`

```text
[estilo base] Epic climax: the armored character leaps up a staircase made of glowing rank shields,
each step bigger than the last, toward a colossal boss: a giant menacing golden coin-shaped titan with a
glowing crack, floating above a ruined arena. The character's fist is charged with energy, ready to
strike. Extreme dynamic angle, debris flying, explosive impact lines. Amber color on the energy fist,
the boss's eyes and the top shield.
```

## Capas dos capítulos (opcional)
Se quiser também uma imagem para cada seção (cap. 2 a 6), o padrão é o mesmo: 16:10, centro livre e sem texto.

- **Cap. 2, "O que é":** o personagem segura o celular, e do celular sai um painel com ícones da vida (prato, haltere, cofrinho, livro).
- **Cap. 3, "O mapa":** visão aérea de um mapa de fantasia com 12 regiões, cada uma com um ícone.
- **Cap. 4, "As regras":** o personagem num pódio, com o placar de XP explodindo atrás.
- **Cap. 5, "Os poderes":** o personagem com balões de mensagem e um escudo de cadeado brilhando.
- **Cap. 6, "A sua vez":** o personagem estende a mão para o leitor, quebrando a quarta parede.

Para essas capas, me mande as imagens que eu preparo o espaço delas nas seções.

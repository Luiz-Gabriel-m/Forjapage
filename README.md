# FORJA: landing page (vitrine)

Página de apresentação do **FORJA**, o app de gestão pessoal que funciona como um jogo de vida real.
A história do app é contada em **quadrinhos por rolagem** (scrollytelling) e depois a página explica o que é o FORJA,
as 12 áreas, como o jogo funciona, os diferenciais e como começar.

- App: **https://3-131-118-23.sslip.io**
- Como instalar (Android, iPhone, computador): **https://3-131-118-23.sslip.io/#/instalar**

Site estático: não usa segredos, não chama a API e não guarda dados de ninguém.

## Ver rodando
```bash
npm install
npm run dev          # http://localhost:4321
```
Para ver o build de produção: `npm run build && npm run preview`.

## Deploy na Vercel
O projeto já está pronto. A Vercel detecta Astro, e o `vercel.json` fixa os comandos e os cabeçalhos.
1. Na Vercel: **Add New › Project › Import** este repositório.
2. Deixe tudo como veio: Framework **Astro**, Install `npm ci`, Build `npm run build`, Output `dist`.
3. **Deploy.** Não há variáveis de ambiente para configurar.

A Vercel publica em produção a branch padrão do repositório; as outras branches viram prévias.
O `vercel.json` acrescenta `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, COOP e
`frame-ancestors 'none'`, e põe cache de 1 ano nos arquivos com hash (`/_astro/*`). O CSP de scripts vem no `<meta>`
gerado pelo Astro, com o hash de cada script.

## As 6 seções
1. **Quadrinhos por rolagem** (`ForjaScrollComic`), em 3 quadros e um fechamento:
   1. o caos do dia a dia e a falta de um sistema;
   2. o jogador entra no FORJA, o sistema liga, a armadura digital veste e o XP começa (com combo e ofensiva);
   3. da Patinha (hoje Ferro) à Lenda da Forja, com ranking semanal e mensal e o Boss Satoshi;
   4. fechamento com o CTA para o app e o atalho para planos e instalação.
2. **O que é o FORJA:** o app como jogo de vida real.
3. **As 12 áreas:** Central, Rotina, Alarmes, Dieta, Treinos, Produtos, Evolução, Financeiro, Metas e Mapa 3D, Estudo, Ranking e Perfil.
4. **Como funciona:** XP, as 19 patentes, ofensiva e combo, missões, competições, Boss e loja só cosmética.
5. **Diferenciais:** WhatsApp cifrado, IA Gemini, Android e iPhone, segurança e o que mais conecta (Strava, e-mail e Open Finance simulado).
6. **Comece agora:** abrir o app, instalar no Android e no iPhone, planos Grátis, Pro e Elite e o CTA final.

### O quadrinho
- **Rolagem:**
  - a seção tem 130svh de rolagem por quadro com uma tela fixa dentro;
  - a legenda é digitada conforme você rola (voltar apaga);
  - o quadro ativo dá um **zoom** lento (1 → 1,08), sai "atravessando" (zoom para frente) e o próximo entra virando a página.
- **HUD:** XP, patente, ofensiva e combo sobem enquanto você lê.
- **Movimento reduzido:** com `prefers-reduced-motion`, vira uma sequência estática com as legendas inteiras, sem animação.

### Imagens conceituais dos quadros
Cada quadro aceita uma imagem local opcional, que fica atrás da cena e é escurecida para o texto ler bem.
1. Salve os arquivos em `public/quadros/` (por exemplo `quadro-1.webp`, até ~300 KB cada).
2. Preencha `imagem: "/quadros/quadro-1.webp"` no quadro correspondente em `src/data/forja.ts`.

Sem imagem, o quadro usa a cena ilustrada por código (SVG + ícones `lucide-react`). Use só arquivos locais: o teste
recusa caminho fora de `/quadros/` e o teste do build recusa links externos.

## Estilo mangá
A página inteira é um volume de mangá shonen:
- **Folhas e mesa:** cada seção é uma folha de papel (tinta preta, retícula, âmbar como cor especial) sobre a "mesa", que segue o Modo Noite ou Claro.
- **Capítulos:** cada folha tem tarja de capítulo, número de página e uma onomatopeia (TCHAN!, VUSH!, BAM!, ZAP!, BORA!). Os quadros da abertura também têm a sua (TRIIIM!, VRUUUM!, KABOOM!).
- **Virada de página:** cada seção entra girando na lombada conforme a rolagem. É só CSS (`animation-timeline`), sem JavaScript nem `style` inline. Em navegador sem suporte ou com movimento reduzido, a página aparece parada.
- **Fontes:** títulos e onomatopeias em Bangers (licença OFL), servida localmente.
- **Componentes:** `src/components/landing/MangaPagina.astro` (molde da página) e as classes `.forja-papel`, `.forja-folha`, `.forja-sfx` e `.forja-fala` em `global.css`.
- **Ilustrações:** os 3 frames em mangá (originais em `docs/frames/`, versões otimizadas em `public/quadros/`). Prompts em [`docs/PROMPTS-IMAGENS.md`](docs/PROMPTS-IMAGENS.md); `npm run imagens` gera novas com a API do Gemini, se a chave tiver cota.
- **Animação no estilo Inkwell** (ideias do `inkwell-scroll-comic.tsx`, com a identidade do FORJA):
  - **Câmera nos quadrinhos:** a câmera vive dentro de cada quadro (`camera` em `src/data/forja.ts`, com ponto mirado e zoom em frações da imagem) e se afasta ou aproxima conforme a rolagem, amortecida em `requestAnimationFrame`.
  - **Close-ups e trocas de quadro:** detalhes da mesma ilustração entram pela lateral. O quadro 2 nasce como close-up do rosto e cresce enquanto o 1 se inclina e sai, e o 3 sobe por baixo.
  - **Fechamento:** a câmera mergulha na moeda do Boss, que vira um disco âmbar e inunda a tela antes do convite final.
  - **Capas dos capítulos 2 a 6:** recortes dos frames que abrem como página, com a câmera recuando, um close-up entrando e a narração se digitando, tudo em CSS ligado à rolagem. A chamada final abre com o mesmo disco âmbar.
  - **CSP:** os estilos da câmera são escritos pelo JavaScript no cliente (CSSOM), que a CSP aceita.
  - **Minificador:** `animation-timeline` fica numa regra separada (`html .x`), porque o lightningcss funde a propriedade no atalho `animation` e o Chrome descarta a declaração inteira.
- **Compartilhamento:** `public/og-forja.jpg` (1200×630) com endereço absoluto em `og:image` e cartão grande no X/Twitter.

## Stack
- **Astro 7** (site estático) + **React 19** só onde há interação: quadrinhos e botão de tema (`client:load`). As outras seções são HTML puro.
- **TypeScript** estrito, alias `@/*` → `src/*`.
- **Tailwind CSS v4** (`@tailwindcss/vite`) com os tokens do FORJA em `src/styles/global.css`.
- **shadcn/ui** (`components.json`, `@/components/ui`, `@/lib/utils`) e ícones da **lucide-react**.
- Fontes do app servidas localmente (`@fontsource`: Inter, Rajdhani, JetBrains Mono).

### Por que Astro e não Vite puro
O Astro usa o Vite por baixo e roda os mesmos componentes React com TypeScript, Tailwind e shadcn. A diferença é que
ele entrega a página como HTML pronto e só carrega JavaScript nas partes interativas. Resultado: carrega mais rápido e
o Google lê o conteúdo, sem configuração extra na Vercel.

Os comandos clássicos `npx tailwindcss init -p` e `npx shadcn-ui@latest init` são do Tailwind v3 e do CLI antigo. No
Tailwind v4, a configuração fica no CSS (`@import "tailwindcss"` + `@theme`), e o CLI do shadcn agora se chama `shadcn`.

## Comandos
| Comando | O que faz |
|---|---|
| `npm run dev` | servidor local em `http://localhost:4321` |
| `npm run build` / `npm run preview` | gera `dist/` e serve o build |
| `npm run check` | checagem de tipos (`astro check`) |
| `npm test` | testes de unidade, conteúdo e componente (Vitest + Testing Library) |
| `npm run test:build` | confere o HTML gerado (rode depois do build) |
| `npm run verificar` | tudo em sequência: tipos → testes → build → testes do build |
| `npm run capturas` | capturas e checagens num Edge/Chrome headless |

`npm run capturas` precisa do `npm run preview -- --port 4329 --host 127.0.0.1` no ar. O padrão é o Edge do Windows;
para outro navegador, use a variável `NAVEGADOR` com o caminho do executável.

São 4 cenários: desktop Noite, desktop Claro, celular Noite e celular com movimento reduzido. Em cada ponto da história,
o script confere o quadro ativo, os quadros por segundo, a rolagem lateral, os CTAs e os erros no console.

## Estrutura
```
src/
  components/
    ui/                       componentes visuais reutilizáveis (padrão shadcn)
      button.tsx              gerado pelo CLI do shadcn
      forja-scroll-comic.tsx  quadrinhos por rolagem (HUD, legendas digitadas, zoom, cenas, fechamento)
    landing/                  as seções da página (Astro, sem JS no cliente), ThemeToggle e mapa de ícones
  data/forja.ts               todos os textos, números e links da página (fonte única, testada)
  layouts/Layout.astro        <head>: SEO, Open Graph, tema antes do desenho
  lib/utils.ts                cn(): junta classes resolvendo conflitos do Tailwind
  pages/index.astro           monta as 6 seções na ordem
  styles/global.css           tokens Noite/Claro, @theme do Tailwind, variáveis do shadcn
public/                       ícones do FORJA, linhas-velocidade.svg, tema-inicial.js (e quadros/, se houver)
tests/                        Vitest (unidade/componente/conteúdo) e tests/build (HTML gerado)
scripts/capturas.mjs          checagem visual headless, sem dependências
vercel.json                   comandos e cabeçalhos de segurança do deploy
```

## Como este projeto foi montado (passo a passo reproduzível)
```bash
npm create astro@latest -- --template minimal        # projeto Astro com TypeScript
npx astro add react tailwind --yes                   # React + Tailwind v4 (cria src/styles/global.css)
# tsconfig.json: "baseUrl": "." e "paths": { "@/*": ["./src/*"] }
npm i clsx tailwind-merge class-variance-authority lucide-react tw-animate-css
# components.json (aliases: components=@/components, ui=@/components/ui, utils=@/lib/utils) e src/lib/utils.ts com cn()
npx shadcn@latest add button --yes                   # confira o import de cn (veja abaixo)
npm i -D vitest jsdom @testing-library/react @testing-library/jest-dom @astrojs/check typescript @types/node
```
- O CLI atual do shadcn importa `cn` do pacote `cn` (do próprio shadcn). Aqui o padrão é `@/lib/utils`: depois de cada
  `shadcn add`, troque o import e não deixe o pacote `cn` nas dependências.
- Num projeto novo, `npx shadcn@latest init` cria o `components.json` e o `lib/utils.ts`. Aqui eles foram escritos à mão
  para o CLI não trocar o `global.css` pelo tema padrão dele.

## Por que manter `components/ui` organizado
- **Um lugar para cada peça visual:** botão, quadrinho e o que vier depois ficam em `@/components/ui`, que é o caminho
  onde o CLI do shadcn grava. Componentes novos chegam no mesmo padrão e não se espalham pelas seções.
- **Seções não reinventam estilo:** as seções em `components/landing/` só montam conteúdo com peças de `ui/` e tokens
  do tema. Mudar a cor de destaque ou o raio da borda é editar o `global.css`, não 12 arquivos.
- **Fácil de levar para outro lugar:** `ui/` depende só de `@/lib/utils` e dos tokens CSS. O `ForjaScrollComic` vai para
  o app ou para outra página copiando o arquivo e os dados.
- **Testável isolado:** a lógica (rolagem → quadro, digitação, zoom, HUD) fica em funções puras exportadas e testadas.

## Componente de referência: `inkwell-scroll-comic.tsx`
`src/components/ui/inkwell-scroll-comic.tsx` é o modelo de scrollytelling original (câmera dentro dos quadros, insets laterais, legendas digitadas, disco que inunda a tela), copiado sem alterações. A demo está em `src/components/demos/inkwell-scroll-comic-demo.tsx`.

Ele **não está em nenhuma página**, de propósito:
- **Imagens e fonte externas:** busca as imagens em `kedhar-components.pages.dev` e a fonte no Google Fonts. Este site só serve arquivos próprios, e um teste do build garante isso.
- **Choque com a CSP:** injeta um `<style>` e manda `style=""` no HTML. A CSP com hash deste site bloqueia os dois, como já aconteceu com os quadrinhos (ver Decisões).
- **Câmera presa às imagens:** a câmera foi calibrada para aquelas ilustrações (pontos focais e posição do disco em frações da imagem). Fotos de banco de imagens no lugar delas desalinham o efeito.
- **Conteúdo de outro autor:** os textos padrão são o portfólio de outra pessoa.

O `ForjaScrollComic` aplica as mesmas ideias com a identidade do FORJA. Para usar o Inkwell numa página, primeiro:
1. salve as imagens em `public/` e passe `assets="/quadros/"`;
2. sirva as fontes localmente;
3. mova o CSS para o `global.css`;
4. aplique os estilos só depois de montar (`client:only="react"`).

## Decisões
- **Tema:** Modo Noite por padrão e Claro pelo botão sol/lua. Fica salvo em `localStorage.forja_theme_mode` (a mesma
  chave do app) e é aplicado antes do primeiro desenho por `public/tema-inicial.js`, um arquivo externo, sem script inline.
- **Acessibilidade:**
  - a parte visual dos quadrinhos é decorativa (`aria-hidden`), e o texto de cada quadro vai numa lista `sr-only`;
  - atalho "Pular a história";
  - o fechamento fica `inert` até aparecer, o foco é visível e há um `h1` real na abertura.
- **CSP:** `security.csp` do Astro gera um `<meta>` com hash dos scripts que ele injeta. Por isso o HTML do servidor não
  pode ter `style=""`: estilos inline (altura da seção, zoom, faíscas) só entram depois de montar no cliente
  (`useMontado`), e um teste do build garante isso.
- **Dados reais:**
  - patentes, planos, combo e Boss conferidos no repositório do app (fontes citadas em `src/data/forja.ts`);
  - a 1ª patente hoje se chama Ferro (era Patinha), e a página diz isso;
  - Pro e Elite aparecem como "Assinatura abre em breve", porque a cobrança ainda não existe;
  - o Open Finance aparece como simulado;
  - o APK não tem link público, então os botões de instalação levam à tela de instalação do próprio app.
- **Sem número de telefone:** nenhum número aparece na página. Um teste procura padrões de telefone e, se o `.env` do app
  estiver em `../Forja/.env` (ou em `FORJA_ENV`), também o número do WhatsApp, citando só o arquivo, nunca o número.

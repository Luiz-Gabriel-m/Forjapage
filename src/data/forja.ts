/**
 * Conteúdo da landing page do FORJA: fonte única dos textos e números.
 * Números conferidos no repositório do app (branch forja-v2):
 * - patentes: database/schema.sql (tabela `patentes`, 19 faixas; Ferro substituiu a Patinha no Dia 61);
 * - planos: backend-java PlanoCatalogo (Grátis/Pro/Elite; assinatura paga ainda não aberta);
 * - Boss Satoshi: BossService (Lenda 35.000 XP + 7 Dias Perfeitos, 21.000 de vida, dano = XP ganho depois);
 * - combo: JogoRegras (x1 → x2, bônus 15/20/25/40 XP nos elos 2–5).
 * Nenhum número de telefone, chave ou dado pessoal entra aqui.
 */

export const APP_URL = "https://3-131-118-23.sslip.io";

export const INSTALAR_URL = `${APP_URL}/#/instalar`;

export type Cena = "caos" | "ativacao" | "ascensao";

export interface Hud {
  xp: number;
  patente: string;
  /** cor da insígnia (catálogo `patentes.cor`) */
  cor: string;
  ofensiva: number;
  combo: number;
}

export interface ComicPanel {
  id: string;
  fase: string;
  titulo: string;
  caption: string;
  balao?: string;
  /** Onomatopeia do quadro, no letreiro de mangá. */
  sfx?: string;
  cena: Cena;
  hud: Hud;
  /**
   * Ilustração do quadro (arquivo local em public/quadros/). Com imagem, ela é a arte do quadro;
   * sem imagem, o quadro usa a cena ilustrada por código. Originais em docs/frames/.
   */
  imagem?: string;
  /** Versão menor para o celular (até 639 px). */
  imagemCelular?: string;
  /** Recorte no celular, onde o quadro é alto e estreito (classe object-position do Tailwind). */
  imagemFoco?: string;
  /** Largura ÷ altura da ilustração (padrão 1,6 = 16:10). */
  imagemProporcao?: number;
  /**
   * Câmera dentro do quadro (estilo Inkwell): de onde parte e onde termina, em frações da imagem
   * (x, y = ponto mirado; z = zoom). `mergulho`: no último quadro, a câmera mergulha nesse ponto
   * e um disco âmbar inunda a tela e vira o fechamento.
   */
  camera?: { de: PontoDeCamera; para: PontoDeCamera; mergulho?: { x: number; y: number } };
  /** Câmera própria do celular (tela em pé mostra só ~40% da largura da ilustração). */
  cameraCelular?: { de: PontoDeCamera; para: PontoDeCamera; mergulho?: { x: number; y: number } };
  /** Como o quadro entra: abre como página, nasce de um close-up lateral ou sobe de baixo. */
  entrada?: "pagina" | "closeup" | "sobe";
  /** Close-up (detalhe da mesma ilustração) que desliza pela lateral durante a leitura. */
  closeup?: { x: number; y: number; z: number; lado: "esquerda" | "direita"; em: [number, number] };
}

export interface PontoDeCamera {
  x: number;
  y: number;
  z: number;
}

/** Os 3 quadros da história (base das 3 imagens conceituais). */
export const PAINEIS: ComicPanel[] = [
  {
    id: "caos",
    fase: "Quadro 1",
    titulo: "O caos do dia a dia",
    caption:
      "Alarme adiado quatro vezes, almoço pulado, treino para amanhã e um delivery no cartão que ninguém lembra de ter pedido. Tudo espalhado e nenhum placar. Faltava um sistema.",
    balao: "Preciso de um sistema.",
    sfx: "TRIIIM!",
    cena: "caos",
    imagem: "/quadros/quadro-1-caos-1440.webp",
    imagemCelular: "/quadros/quadro-1-caos-960.webp",
    imagemFoco: "object-[32%_50%]",
    entrada: "pagina",
    // começa no despertador e se afasta até mostrar o quarto
    camera: { de: { x: 0.23, y: 0.62, z: 1.55 }, para: { x: 0.45, y: 0.5, z: 1.03 } },
    closeup: { x: 0.44, y: 0.26, z: 2.6, lado: "direita", em: [0.3, 0.48] },
    hud: { xp: 0, patente: "Sem patente", cor: "#5b6172", ofensiva: 0, combo: 0 },
  },
  {
    id: "ativacao",
    fase: "Quadro 2",
    titulo: "O sistema liga",
    caption:
      "Você entra no FORJA e o painel acende: dieta, treino, rotina e dinheiro no mesmo lugar. A armadura digital veste, e cada água, refeição e treino marcado vira XP, com combo e ofensiva.",
    balao: "Isso contou? Contou.",
    sfx: "VRUUUM!",
    cena: "ativacao",
    imagem: "/quadros/quadro-2-ativacao-1440.webp",
    imagemCelular: "/quadros/quadro-2-ativacao-960.webp",
    imagemFoco: "object-[50%_50%]",
    entrada: "closeup",
    // nasce como close-up do rosto e cresce até o quadro inteiro
    camera: { de: { x: 0.5, y: 0.22, z: 2.0 }, para: { x: 0.5, y: 0.45, z: 1.02 } },
    hud: { xp: 640, patente: "Bronze II", cor: "#CD7F32", ofensiva: 7, combo: 2 },
  },
  {
    id: "ascensao",
    fase: "Quadro 3",
    titulo: "Do Ferro à Lenda",
    caption:
      "Ferro, Bronze, Prata, Ouro, Platina, Diamante, Veterano, Titã e Lenda da Forja, com ranking semanal e mensal no caminho. No topo, a arena do Boss Satoshi: 21.000 de vida, e cada XP vira dano.",
    balao: "Satoshi, sua vez.",
    sfx: "KABOOM!",
    cena: "ascensao",
    imagem: "/quadros/quadro-3-ascensao-1440.webp",
    imagemCelular: "/quadros/quadro-3-ascensao-960.webp",
    // no celular o recorte mira o Boss (a moeda gigante no alto, à direita)
    imagemFoco: "object-[66%_50%]",
    entrada: "sobe",
    // mergulha na moeda do Boss, que vira o disco âmbar do fechamento
    camera: { de: { x: 0.4, y: 0.5, z: 1.02 }, para: { x: 0.42, y: 0.45, z: 1.1 }, mergulho: { x: 0.7, y: 0.2 } },
    cameraCelular: { de: { x: 0.66, y: 0.45, z: 1.02 }, para: { x: 0.76, y: 0.35, z: 1.12 }, mergulho: { x: 0.7, y: 0.2 } },
    closeup: { x: 0.26, y: 0.36, z: 2.8, lado: "direita", em: [0.2, 0.38] },
    hud: { xp: 35000, patente: "Lenda da Forja", cor: "#F97316", ofensiva: 120, combo: 2 },
  },
];

export const ABERTURA = {
  titulo: "Sua rotina vira um jogo.",
  texto:
    "O FORJA junta dieta, treino, rotina, dinheiro e metas num painel só, e cada coisa cumprida vira XP. Role a página para jogar a primeira partida.",
};

export const FECHAMENTO = {
  titulo: "Seu dia é a fase 1.",
  texto:
    "Dieta, treino, rotina, dinheiro e metas no mesmo painel, somando pontos a cada coisa que você cumpre.",
  ctaLabel: "Começar no FORJA",
  ctaHref: APP_URL,
  secundarioLabel: "Ver planos e como instalar",
  secundarioHref: "#acesso",
};

/** Escada oficial (19 patentes), agrupada por família para a régua visual. */
export const PATENTES = [
  { nome: "Ferro", xp: 0, cor: "#A8B0BA", niveis: 1 },
  { nome: "Bronze", xp: 300, cor: "#CD7F32", niveis: 3 },
  { nome: "Prata", xp: 1500, cor: "#C0C7D1", niveis: 3 },
  { nome: "Ouro", xp: 3500, cor: "#F5C542", niveis: 3 },
  { nome: "Platina", xp: 6200, cor: "#9FE7F5", niveis: 3 },
  { nome: "Diamante", xp: 10000, cor: "#60A5FA", niveis: 3 },
  { nome: "Veterano", xp: 17500, cor: "#A78BFA", niveis: 1 },
  { nome: "Titã", xp: 24000, cor: "#EF4444", niveis: 1 },
  { nome: "Lenda da Forja", xp: 35000, cor: "#F97316", niveis: 1 },
] as const;

export const TOTAL_PATENTES = PATENTES.reduce((s, p) => s + p.niveis, 0);

export const MECANICAS = [
  {
    icone: "Zap",
    titulo: "XP por ação real",
    texto:
      "Marcar refeição, bater a água, treinar, usar o skincare e estudar dão XP. Cada coisa conta uma vez por dia, então não adianta marcar duas vezes.",
  },
  {
    icone: "Flame",
    titulo: "Ofensiva e combo",
    texto:
      "Dias ativos seguidos formam a ofensiva. No mesmo dia, cada tipo novo de ação é um elo: +15, +20, +25 e +40 XP, com o combo de x1 a x2.",
  },
  {
    icone: "Target",
    titulo: "Missões diárias e semanais",
    texto:
      "Alvos objetivos (água, refeições, treinos, foco) que você resgata por XP e fragmentos. Três missões resgatadas abrem o baú do período.",
  },
  {
    icone: "Trophy",
    titulo: "Competições da semana e do mês",
    texto:
      "Placar de segunda a domingo e do mês inteiro, só com XP de atividade. O pódio leva prêmios para o perfil e você é avisado quando alguém passa à frente.",
  },
  {
    icone: "Swords",
    titulo: "Boss Satoshi",
    texto:
      "O desafio final para quem chega a Lenda da Forja com sete Dias Perfeitos. 21.000 de vida, e o dano é o XP que você ganha depois de entrar na arena.",
  },
] as const;

export const AREAS = [
  { icone: "LayoutDashboard", nome: "Central", texto: "O dia inteiro numa tela: calorias, água, treino, alertas e o próximo alarme." },
  { icone: "CalendarClock", nome: "Rotina", texto: "Blocos do dia montados por entrevista com a IA, concluídos com um toque." },
  { icone: "AlarmClock", nome: "Alarmes", texto: "Acordar, dormir e blocos da Rotina, com som, notificação e app Relógio." },
  { icone: "Salad", nome: "Dieta", texto: "Cardápio, checklist das refeições e foto do prato com calorias e macros." },
  { icone: "Dumbbell", nome: "Treinos", texto: "Fichas com execução ilustrada, cargas com recorde e atividades do Strava." },
  { icone: "FlaskConical", nome: "Produtos", texto: "Skincare e suplementos por dose, com aviso aos 50% e 20% e link de compra." },
  { icone: "Activity", nome: "Evolução", texto: "Fotos e medidas lado a lado, com parecer comparando antes e agora." },
  { icone: "Wallet", nome: "Financeiro", texto: "Gastos por texto, áudio ou foto da nota, gráficos editáveis e orçamento." },
  { icone: "Map", nome: "Metas e Mapa 3D", texto: "Metas pela sua realidade, com missões e a trilha em 3D até o prazo." },
  { icone: "GraduationCap", nome: "Estudo", texto: "Matérias, prazos de trabalhos, cronômetro e modo foco que vale XP." },
  { icone: "Trophy", nome: "Ranking", texto: "Placar geral, semanal e mensal, jornada das patentes e a arena do Boss." },
  { icone: "UserRound", nome: "Perfil", texto: "Cartão de jogador, avatar, banners, tema, modo claro e segurança da conta." },
] as const;

/** Seção 2: o que é o FORJA. */
export const O_QUE_E = [
  {
    icone: "LayoutDashboard",
    titulo: "Um painel para a vida inteira",
    texto: "Dieta, treino, rotina, alarmes, skincare e suplementos, dinheiro, estudo e metas num lugar só, em vez de dez apps soltos.",
  },
  {
    icone: "Zap",
    titulo: "Um placar de verdade",
    texto: "Cada coisa cumprida no mundo real vira XP. O XP sobe a patente, entra no ranking e alimenta a luta contra o Boss.",
  },
  {
    icone: "Workflow",
    titulo: "Áreas que conversam",
    texto: "Mudou o treino, a dieta avisa. Comprou o hidratante, o estoque se repõe. Bateu a água, a Rotina marca sozinha.",
  },
] as const;

/** Seção 5: diferenciais. */
export const DIFERENCIAIS = [
  {
    icone: "MessageCircle",
    titulo: "WhatsApp cifrado",
    texto:
      "Mande \"gastei 32 no almoço\" ou a foto do prato e o FORJA registra. Cada conta conecta o próprio número por código; ele fica cifrado no banco e só aparece mascarado.",
  },
  {
    icone: "Sparkles",
    titulo: "IA Gemini",
    texto:
      "Lê fotos de comida, notas e da pele, monta dieta, treino e rotina e responde se vale a pena comprar. Toda sugestão espera a sua confirmação antes de mudar algo.",
  },
  {
    icone: "Smartphone",
    titulo: "Android e iPhone",
    texto:
      "Instala como app no iPhone (Safari) e no Android (Chrome, ou o APK com alarmes no app Relógio). Notificações e alarmes chegam com o app fechado.",
  },
  {
    icone: "ShieldCheck",
    titulo: "Segurança",
    texto:
      "Senha só como hash, verificação em duas etapas opcional, bloqueio contra tentativas repetidas e exportar ou apagar seus dados quando quiser.",
  },
] as const;

/** Integrações complementares (sem selo = em uso no app; Open Finance ainda simulado). */
export const TAMBEM_CONECTA = [
  { icone: "Bike", nome: "Strava", texto: "Corridas e pedaladas entram nos treinos e nas calorias do dia." },
  { icone: "Mail", nome: "E-mail", texto: "Recuperação de senha por link de uso único, válido por 30 minutos." },
  { icone: "Landmark", nome: "Open Finance", texto: "Estrutura pronta para ligar o banco. Hoje com extrato de exemplo.", status: "Simulado" },
] as const;

/** Seção 6: links de acesso (só endereços reais do app). */
export const LINKS_ACESSO = [
  { icone: "Flame", titulo: "Abrir o FORJA", texto: "Entre ou crie a conta grátis no navegador.", href: APP_URL },
  {
    icone: "Smartphone",
    titulo: "Instalar no Android",
    texto: "Chrome › ⋮ › Instalar app. O passo a passo completo, com o APK, fica na tela de instalação.",
    href: INSTALAR_URL,
  },
  {
    icone: "Apple",
    titulo: "Instalar no iPhone",
    texto: "Safari › Compartilhar › Adicionar à Tela de Início. Abra pelo ícone para receber notificações.",
    href: INSTALAR_URL,
  },
] as const;

export const PLANOS = [
  {
    nome: "Grátis",
    preco: "R$ 0",
    destaque: false,
    disponivel: true,
    vantagens: [
      "Todas as áreas: Dieta, Treinos, Produtos, Financeiro, Metas, Rotina e Alarmes",
      "IA: 20 pedidos a cada 5 minutos",
      "Patentes, ranking, competições e banners por patente",
    ],
  },
  {
    nome: "Pro",
    preco: "R$ 19,90",
    destaque: true,
    disponivel: false,
    vantagens: [
      "Tudo do Grátis",
      "IA: 60 pedidos a cada 5 minutos",
      "Banner Pro exclusivo e selo PRO no perfil e no ranking",
    ],
  },
  {
    nome: "Elite",
    preco: "R$ 39,90",
    destaque: false,
    disponivel: false,
    vantagens: [
      "Tudo do Pro",
      "IA: 150 pedidos a cada 5 minutos",
      "Banner Elite animado e selo ELITE no perfil e no ranking",
      "Suporte prioritário",
    ],
  },
] as const;

export const SEGURANCA = [
  { icone: "Lock", titulo: "Senha protegida", texto: "Senhas guardadas só como hash (BCrypt) e bloqueio depois de 5 tentativas erradas." },
  { icone: "ShieldCheck", titulo: "Verificação em duas etapas", texto: "Código do app autenticador ou do WhatsApp, quando você ativar." },
  { icone: "EyeOff", titulo: "Número escondido", texto: "Seu WhatsApp fica cifrado no banco e aparece mascarado (só os 4 últimos dígitos)." },
  { icone: "FileDown", titulo: "Seus dados são seus", texto: "Exporte tudo em JSON ou CSV ou apague a conta quando quiser." },
] as const;

import * as React from "react";
import {
  AlarmClockOff,
  Bitcoin,
  BookOpen,
  Check,
  ChevronDown,
  Droplet,
  Dumbbell,
  Flame,
  Sparkles,
  Swords,
  Trophy,
  Utensils,
  Zap,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PATENTES, type Cena, type ComicPanel, type Hud } from "@/data/forja";

/* ==========================================================================
   Funções puras (testadas em tests/forja-scroll-comic.test.tsx)
   ========================================================================== */

export function clamp(v: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, v));
}

/**
 * Converte o progresso da rolagem da seção (0–1) em quadro ativo + progresso local.
 * Há `count` quadros + 1 segmento de fechamento (índice === count).
 */
export function etapaDaRolagem(progresso: number, count: number) {
  const segmentos = count + 1;
  const pos = clamp(progresso) * segmentos;
  const index = Math.min(Math.floor(pos), count);
  const local = index === count ? clamp(pos - count) : pos - index;
  return { index, local };
}

/** Quantos caracteres da legenda aparecem: digitação entre 5% e 65% do quadro. */
export function caracteresVisiveis(texto: string, local: number, inicio = 0.05, fim = 0.65) {
  const t = clamp((local - inicio) / (fim - inicio));
  return Math.round(texto.length * t);
}

/** HUD interpolado entre o quadro anterior e o atual (contadores sobem com a rolagem). */
export function hudInterpolado(anterior: Hud | undefined, atual: Hud, t: number): Hud {
  if (!anterior) return atual;
  const k = clamp(t);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * k);
  const virou = k >= 0.5;
  return {
    xp: mix(anterior.xp, atual.xp),
    ofensiva: mix(anterior.ofensiva, atual.ofensiva),
    combo: virou ? atual.combo : anterior.combo,
    patente: virou ? atual.patente : anterior.patente,
    cor: virou ? atual.cor : anterior.cor,
  };
}

const formatoXp = new Intl.NumberFormat("pt-BR");

/** Rolagem por quadro (em svh). Com poucos quadros, cada um fica mais tempo na tela. */
export const ALTURA_SEGMENTO_SVH = 130;

/** Zoom do quadro ativo: aproxima de 1 até 1,08 enquanto se lê (efeito "câmera entrando"). */
export function escalaDoZoom(local: number) {
  return 1 + clamp(local) * 0.08;
}

/* ==========================================================================
   Hooks
   ========================================================================== */

function useMovimentoReduzido() {
  return React.useSyncExternalStore(
    (aviso) => {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      mq.addEventListener("change", aviso);
      return () => mq.removeEventListener("change", aviso);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

/**
 * true só no cliente, depois de hidratar. Estilos inline dependem disso: o CSP com hash (astro.config) não aceita
 * atributo style="" vindo do HTML do servidor, mas aceita estilo aplicado pelo JS (CSSOM).
 */
function useMontado() {
  return React.useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function useProgressoDaSecao(ref: React.RefObject<HTMLElement | null>, ativo: boolean) {
  const [progresso, setProgresso] = React.useState(0);
  React.useEffect(() => {
    if (!ativo) return;
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const percurso = r.height - window.innerHeight;
      const p = percurso > 0 ? clamp(-r.top / percurso) : 0;
      // arredonda para 0,2% e evita render a cada pixel
      setProgresso((prev) => (Math.abs(prev - p) < 0.002 ? prev : p));
    };
    const agendar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      cancelAnimationFrame(quadro);
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
    };
  }, [ref, ativo]);
  return progresso;
}

/* ==========================================================================
   Peças visuais
   ========================================================================== */

function Insignia({ cor, className, title }: { cor: string; className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 32 36" className={className} role={title ? "img" : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d="M16 1 30 6v11c0 9-6 15-14 18C8 32 2 26 2 17V6z" fill={cor} stroke="var(--forja-ink)" strokeWidth="2" />
      <path d="M16 7 24 10v7c0 5-3 9-8 11-5-2-8-6-8-11v-7z" fill="rgba(255,255,255,.28)" />
    </svg>
  );
}

function Chip({
  children,
  className,
  tom = "neutro",
  style,
}: {
  children: React.ReactNode;
  className?: string;
  tom?: "neutro" | "critico" | "ok" | "amber";
  style?: React.CSSProperties;
}) {
  return (
    <span
      style={style}
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border-2 border-ink px-2.5 py-1 font-data text-xs font-semibold shadow-[3px_3px_0_0_var(--forja-ink)] sm:text-[13px]",
        tom === "neutro" && "bg-elevated text-text",
        tom === "critico" && "bg-critical text-white",
        tom === "ok" && "bg-surface text-ok",
        tom === "amber" && "bg-amber text-on-amber",
        className,
      )}
    >
      {children}
    </span>
  );
}

function Faiscas({ quantas = 10 }: { quantas?: number }) {
  if (!useMontado()) return null;
  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: quantas }, (_, i) => {
        const ang = (i / quantas) * Math.PI * 2;
        return (
          <span
            key={i}
            className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-amber-hover"
            style={
              {
                "--dx": `${Math.cos(ang) * 90}px`,
                "--dy": `${Math.sin(ang) * 90 - 30}px`,
                animation: `forja-faisca 1.4s ${(i % 5) * 0.22}s ease-out infinite`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </span>
  );
}

function CenaCaos() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,var(--forja-critical-soft),transparent_60%)]" />
      <AlarmClockOff
        className="relative size-24 animate-[forja-treme_.35s_ease-in-out_infinite] text-critical drop-shadow-[4px_4px_0_var(--forja-ink)] sm:size-32"
        strokeWidth={1.6}
      />
      <Chip tom="critico" className="absolute left-[8%] top-[18%] -rotate-6">Soneca ×4</Chip>
      <Chip className="absolute right-[8%] top-[24%] rotate-3">Almoço: pulou</Chip>
      <Chip className="absolute bottom-[26%] left-[6%] rotate-2">Água: 0 ml</Chip>
      <Chip tom="critico" className="absolute bottom-[18%] right-[10%] -rotate-3">Delivery R$ 74,90</Chip>
      <Chip className="absolute right-[30%] top-[8%] -rotate-2 opacity-80">Treino: amanhã</Chip>
    </div>
  );
}

const ELOS = [
  { Icone: Droplet, nome: "Água" },
  { Icone: Utensils, nome: "Refeição" },
  { Icone: Dumbbell, nome: "Treino" },
  { Icone: BookOpen, nome: "Estudo" },
  { Icone: Sparkles, nome: "Skincare" },
];

/** Quadro 2: o jogador entra, o sistema liga, a armadura digital veste e o XP começa. */
function CenaAtivacao() {
  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,var(--forja-amber-soft),transparent_58%)]" />
      {/* anéis do HUD acendendo */}
      <svg viewBox="0 0 300 300" className="absolute size-72 sm:size-96" aria-hidden>
        <circle cx="150" cy="150" r="138" fill="none" stroke="var(--forja-amber)" strokeOpacity=".35" strokeWidth="2" strokeDasharray="4 10" />
        <circle cx="150" cy="150" r="112" fill="none" stroke="var(--forja-amber)" strokeWidth="5" strokeDasharray="420 300" strokeLinecap="round" transform="rotate(-90 150 150)" />
        <circle cx="150" cy="150" r="112" fill="none" stroke="var(--forja-line-strong)" strokeWidth="5" strokeDasharray="0 420 284 20" transform="rotate(-90 150 150)" />
      </svg>
      {/* a "armadura": escudo de patente com o martelo do FORJA */}
      <div className="relative grid place-items-center">
        <Faiscas />
        <svg viewBox="0 0 120 136" className="h-40 w-36 drop-shadow-[6px_6px_0_var(--forja-ink)] sm:h-48 sm:w-44" aria-hidden>
          <path d="M60 4 114 22v40c0 34-23 56-54 70C29 118 6 96 6 62V22z" fill="var(--forja-elevated)" stroke="var(--forja-ink)" strokeWidth="5" />
          <path d="M60 18 100 31v31c0 25-17 42-40 52C37 104 20 87 20 62V31z" fill="var(--forja-amber)" stroke="var(--forja-ink)" strokeWidth="3" />
          <path d="M38 52h44M38 66h44M38 80h30" stroke="var(--forja-ink)" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
        </svg>
        <img src="/forja-icone.svg" alt="" width={56} height={56} className="absolute top-[30%] size-12 rounded-xl border-2 border-ink sm:size-14" />
      </div>
      <div className="absolute left-[6%] top-[14%] flex flex-col gap-2 sm:left-auto sm:right-[10%]">
        <Chip tom="ok"><Check className="size-3.5" /> Água 500 ml</Chip>
        <Chip tom="ok"><Check className="size-3.5" /> Almoço: 640 kcal</Chip>
        <Chip tom="ok"><Check className="size-3.5" /> Treino de peito</Chip>
      </div>
      <div className="absolute bottom-[8%] left-1/2 flex -translate-x-1/2 items-center gap-1.5 sm:bottom-[12%]">
        {ELOS.map(({ Icone, nome }, i) => (
          <span
            key={nome}
            title={nome}
            className={cn(
              "grid size-9 place-items-center rounded-full border-2 border-ink sm:size-10",
              i < 3 ? "bg-amber text-on-amber shadow-[2px_2px_0_0_var(--forja-ink)]" : "bg-elevated text-faint",
            )}
          >
            <Icone className="size-4" />
          </span>
        ))}
        <Chip tom="amber" className="ml-2 rotate-3 text-sm"><Zap className="size-4" /> +XP · x2</Chip>
      </div>
    </div>
  );
}

/** Quadro 3: escada de patentes, competição e o Boss Satoshi. */
function CenaAscensao() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center gap-5 px-4">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_30%,var(--forja-critical-soft),transparent_55%)]" />
      <div className="relative flex w-full max-w-xl items-end justify-between gap-3">
        {/* escada: cada degrau mais alto */}
        <ol className="flex flex-1 items-end gap-1 sm:gap-1.5">
          {PATENTES.map((p, i) => (
            <li key={p.nome} className="flex flex-1 flex-col items-center justify-end gap-1">
              <Insignia cor={p.cor} className={i === PATENTES.length - 1 ? "h-9 w-8 sm:h-11 sm:w-10" : "h-5 w-4 sm:h-7 sm:w-6"} />
              <svg viewBox={`0 0 20 ${10 + i * 9}`} height={10 + i * 9} preserveAspectRatio="none" className="w-full" aria-hidden>
                <rect x="1" y="1" width="18" height={10 + i * 9} fill={p.cor} stroke="var(--forja-ink)" strokeWidth="2" />
              </svg>
            </li>
          ))}
        </ol>
        {/* Boss */}
        <div className="relative grid size-24 shrink-0 place-items-center rounded-full border-[3px] border-ink bg-critical shadow-[5px_5px_0_0_var(--forja-ink)] sm:size-32">
          <Bitcoin className="size-12 text-white sm:size-16" strokeWidth={1.8} />
          <Chip tom="amber" className="absolute -left-8 -top-2 -rotate-6">−1.240</Chip>
        </div>
      </div>
      <div className="relative grid w-full max-w-xl gap-3 sm:grid-cols-2">
        <div>
          <div className="flex justify-between font-data text-xs text-muted">
            <span className="flex items-center gap-1"><Swords className="size-3.5 text-amber" /> Satoshi</span>
            <span>14.870 / 21.000</span>
          </div>
          <div className="mt-1 h-3.5 overflow-hidden rounded-sm border-2 border-ink bg-elevated">
            <div className="h-full w-[71%] bg-critical" />
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-md border-2 border-ink bg-elevated px-3 py-1.5 font-data text-xs text-text shadow-[3px_3px_0_0_var(--forja-ink)]">
          <Trophy className="size-4 text-amber" /> Semana: 1º lugar · +2.340 XP
        </div>
      </div>
    </div>
  );
}

const CENAS: Record<Cena, () => React.ReactElement> = {
  caos: CenaCaos,
  ativacao: CenaAtivacao,
  ascensao: CenaAscensao,
};

/** Imagem conceitual opcional atrás da cena (arquivo local em public/), escurecida para o texto ler bem. */
/** Ilustração do quadro: ocupa o quadro inteiro; no celular, versão menor e recorte no personagem. */
function ImagemDoQuadro({ painel, style }: { painel: ComicPanel; style?: React.CSSProperties }) {
  if (!painel.imagem) return null;
  return (
    <picture className="absolute inset-0 block">
      {painel.imagemCelular ? <source media="(max-width: 639px)" srcSet={painel.imagemCelular} /> : null}
      <img
        src={painel.imagem}
        alt=""
        decoding="async"
        className={cn("h-full w-full origin-center object-cover will-change-transform sm:object-center", painel.imagemFoco)}
        style={style}
      />
    </picture>
  );
}

function HudBar({ hud, className }: { hud: Hud; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-3.5 gap-y-1 rounded-md border-2 border-ink bg-surface/95 px-3 py-1.5 font-data text-[13px] text-text shadow-[3px_3px_0_0_var(--forja-ink)] sm:gap-x-4 sm:text-sm",
        className,
      )}
    >
      <span className="flex items-center gap-1.5">
        <Insignia cor={hud.cor} className="h-5 w-4" />
        <span className="font-tactical text-sm font-bold sm:text-base">{hud.patente}</span>
      </span>
      <span className="flex items-center gap-1">
        <Zap className="size-3.5 text-amber" />
        <span className="tabular-nums">{formatoXp.format(hud.xp)}</span> XP
      </span>
      <span className="flex items-center gap-1">
        <Flame className="size-3.5 text-amber" />
        <span className="tabular-nums">{hud.ofensiva}</span>
        <span className="hidden sm:inline">dias</span>
      </span>
      <span className="flex items-center gap-1">combo x{hud.combo}</span>
    </div>
  );
}

function Legenda({ painel, visiveis, digitando }: { painel: ComicPanel; visiveis: number; digitando: boolean }) {
  const texto = painel.caption.slice(0, visiveis);
  return (
    <div className="forja-caption rounded-sm px-3 py-2.5 sm:px-4 sm:py-3">
      <p className="font-tactical text-xs font-bold tracking-wide opacity-80 sm:text-sm">
        {painel.fase} · {painel.titulo}
      </p>
      <p className="mt-1 grid text-sm font-medium leading-snug sm:text-[15px]">
        {/* fantasma: ocupa o espaço do texto inteiro, então a caixa não cresce durante a digitação */}
        {texto.length < painel.caption.length ? (
          <span className="invisible [grid-area:1/1]" aria-hidden>
            {painel.caption}
          </span>
        ) : null}
        <span className="[grid-area:1/1]">
          {texto}
          {digitando ? <span className="forja-cursor" /> : null}
        </span>
      </p>
    </div>
  );
}

/** Onomatopeia de mangá no canto do quadro; "estoura" quando o quadro fica ativo (CSS). */
function Onomatopeia({ texto }: { texto: string }) {
  return (
    <span
      aria-hidden
      className="forja-sfx forja-sfx-pop absolute right-3 top-3 z-20 text-[2.6rem] sm:bottom-8 sm:left-8 sm:right-auto sm:top-auto sm:text-[clamp(3rem,6.5vw,6rem)]"
    >
      {texto}
    </span>
  );
}

function Balao({ texto, visivel }: { texto: string; visivel: boolean }) {
  return (
    <p
      className={cn(
        "forja-balao w-fit px-4 py-2 font-tactical text-base font-bold transition-all duration-300 sm:text-lg [@media(max-height:740px)_and_(max-width:639px)]:hidden",
        visivel ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
      )}
    >
      {texto}
    </p>
  );
}

/* ==========================================================================
   Componente
   ========================================================================== */

export interface ForjaScrollComicProps {
  panels: ComicPanel[];
  /** abertura com o h1 da página, sobre o primeiro quadro até a rolagem começar */
  intro: { titulo: string; texto: string };
  closing: {
    titulo: string;
    texto: string;
    ctaLabel: string;
    ctaHref: string;
    secundarioLabel: string;
    secundarioHref: string;
  };
  /** id da seção seguinte, para o atalho "Pular a história" */
  skipTo?: string;
  className?: string;
}

function Fechamento({
  closing,
  ativo,
  estatico,
}: {
  closing: ForjaScrollComicProps["closing"];
  ativo: boolean;
  estatico?: boolean;
}) {
  return (
    <div
      inert={!ativo}
      data-testid="comic-fechamento"
      className={cn(
        "flex flex-col items-center justify-center text-center",
        estatico
          ? "relative py-24"
          : cn(
              "absolute inset-0 z-20 transition-[opacity,transform,visibility] duration-700",
              ativo ? "visible opacity-100" : "pointer-events-none invisible translate-y-6 opacity-0",
            ),
      )}
    >
      <div className="forja-speedlines absolute inset-0 opacity-60" aria-hidden />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_60%,var(--forja-amber-soft),transparent_65%)]"
        aria-hidden
      />
      <div className="relative mx-auto max-w-2xl px-6">
        <img src="/forja-icone.svg" alt="" width={72} height={72} className="mx-auto mb-6 size-16 rounded-2xl border-[3px] border-ink shadow-[5px_5px_0_0_var(--forja-ink)] sm:size-18" />
        <h2 className="forja-manga text-balance text-6xl leading-[0.9] text-text sm:text-7xl lg:text-8xl">{closing.titulo}</h2>
        <p className="mx-auto mt-5 max-w-lg text-base text-muted sm:text-lg">{closing.texto}</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button
            asChild
            size="lg"
            className="h-12 border-2 border-ink px-7 font-tactical text-lg font-bold shadow-[4px_4px_0_0_var(--forja-ink)] hover:bg-amber-hover"
          >
            <a href={closing.ctaHref} rel="noopener">
              <Flame className="size-5" />
              {closing.ctaLabel}
            </a>
          </Button>
          <Button asChild variant="ghost" size="lg" className="h-12 font-tactical text-lg text-muted hover:text-text">
            <a href={closing.secundarioHref}>
              {closing.secundarioLabel}
              <ChevronDown className="size-5" />
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Versão estática: movimento reduzido. Quadros em sequência, legendas completas. */
function Abertura({ intro, visivel, estatico }: { intro: ForjaScrollComicProps["intro"]; visivel: boolean; estatico?: boolean }) {
  return (
    <div
      className={cn(
        "flex flex-col justify-center",
        estatico
          ? "pt-10"
          : cn(
              "absolute inset-0 z-30 rounded-sm bg-canvas/90 px-6 transition-[opacity,visibility] duration-500 sm:px-12",
              visivel ? "visible opacity-100" : "pointer-events-none invisible opacity-0",
            ),
      )}
    >
      <h1 className="forja-manga max-w-3xl text-[3.2rem] leading-[0.9] text-text min-[400px]:text-6xl sm:text-8xl lg:text-9xl">
        {intro.titulo}
      </h1>
      <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{intro.texto}</p>
    </div>
  );
}

function ComicEstatico({ panels, closing, intro }: ForjaScrollComicProps) {
  return (
    <div data-testid="comic-estatico" className="mx-auto max-w-5xl space-y-14 px-4 py-16 sm:px-6">
      <Abertura intro={intro} visivel estatico />
      {panels.map((p) => {
        const CenaAtual = CENAS[p.cena];
        return (
          <article key={p.id} className="space-y-4">
            <HudBar hud={p.hud} className="w-fit" />
            <div className="forja-quadro forja-papel forja-halftone relative h-[22rem] overflow-hidden rounded-sm bg-surface sm:h-[26rem]">
              <ImagemDoQuadro painel={p} />
              {p.imagem ? null : <CenaAtual />}
              {p.sfx ? <Onomatopeia texto={p.sfx} /> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-end">
              <Legenda painel={p} visiveis={p.caption.length} digitando={false} />
              {p.balao ? <Balao texto={p.balao} visivel /> : null}
            </div>
          </article>
        );
      })}
      <Fechamento closing={closing} ativo estatico />
    </div>
  );
}

export function ForjaScrollComic({ panels, closing, intro, skipTo, className }: ForjaScrollComicProps) {
  const reduzido = useMovimentoReduzido();
  const montado = useMontado();
  const secaoRef = React.useRef<HTMLElement>(null);
  const progresso = useProgressoDaSecao(secaoRef, !reduzido);
  const { index, local } = etapaDaRolagem(progresso, panels.length);
  const noFechamento = index >= panels.length;
  const painelAtual = panels[Math.min(index, panels.length - 1)];
  const hud = noFechamento
    ? painelAtual.hud
    : hudInterpolado(panels[index - 1]?.hud, painelAtual.hud, local / 0.5);
  const naAbertura = index === 0 && local < 0.12;
  // no 1º quadro a digitação espera a abertura sair
  const visiveis = index === 0 ? caracteresVisiveis(painelAtual.caption, local, 0.15, 0.7) : caracteresVisiveis(painelAtual.caption, local);
  const digitando = visiveis < painelAtual.caption.length;

  const pular = skipTo ? (
    <a
      href={`#${skipTo}`}
      className="sr-only z-50 rounded-md bg-amber px-4 py-2 font-semibold text-on-amber focus:not-sr-only focus:absolute focus:left-4 focus:top-20"
    >
      Pular a história
    </a>
  ) : null;

  if (reduzido) {
    return (
      <section aria-label="A história do FORJA em quadrinhos" className={cn("relative", className)}>
        {pular}
        <ComicEstatico panels={panels} closing={closing} intro={intro} />
      </section>
    );
  }

  return (
    <section
      ref={secaoRef}
      aria-label="A história do FORJA em quadrinhos"
      data-testid="comic-rolagem"
      className={cn("relative", className)}
      style={montado ? { height: `${(panels.length + 1) * ALTURA_SEGMENTO_SVH + 40}svh` } : undefined}
    >
      {pular}

      {/* Texto completo para leitores de tela (a parte visual é decorativa) */}
      <ol className="sr-only">
        {panels.map((p) => (
          <li key={p.id}>
            {p.fase}, {p.titulo}. {p.caption} {p.balao ? `"${p.balao}"` : ""}
          </li>
        ))}
      </ol>

      <div className="sticky top-0 flex h-svh flex-col overflow-hidden pt-[4.25rem] sm:pt-[4.5rem]">
        <div className="relative mx-auto flex w-full max-w-6xl flex-1 flex-col gap-2 px-2.5 pb-3 sm:gap-3 sm:px-6 sm:pb-8">
          {/* HUD + trilho das fases */}
          <div
            aria-hidden
            className={cn(
              "flex items-center justify-between gap-3 transition-opacity duration-500",
              (noFechamento || naAbertura) && "opacity-0",
            )}
          >
            <HudBar hud={hud} />
            <ol className="hidden items-center gap-1.5 md:flex">
              {panels.map((p, i) => (
                <li
                  key={p.id}
                  className={cn(
                    "h-2 rounded-full border border-ink transition-all duration-500",
                    i < index ? "w-5 bg-amber" : i === index ? "w-9 bg-amber" : "w-5 bg-elevated",
                  )}
                />
              ))}
            </ol>
          </div>

          {/* Quadros */}
          <div className="relative flex-1">
            <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-500", noFechamento && "opacity-0")}>
              {panels.map((p, i) => {
                const estado = i < index ? "passado" : i === index ? "ativo" : "futuro";
                const CenaAtual = CENAS[p.cena];
                return (
                  <article
                    key={p.id}
                    data-estado={estado}
                    className={cn(
                      "forja-quadro forja-papel forja-halftone absolute inset-0 flex flex-col overflow-hidden rounded-sm bg-surface sm:block",
                      "transition-[clip-path,opacity,transform,visibility] duration-700 ease-[cubic-bezier(.7,0,.2,1)]",
                      estado === "ativo" && "z-10 opacity-100 [clip-path:inset(0_0_0_0)]",
                      estado === "passado" && "invisible z-0 scale-[1.18] opacity-0 [clip-path:inset(0_0_0_0)]",
                      estado === "futuro" && "z-20 opacity-100 [clip-path:inset(0_0_0_100%)]",
                    )}
                  >
                    {/* zoom só no cliente (estilo vindo do servidor seria bloqueado pelo CSP com hash) */}
                    <ImagemDoQuadro
                      painel={p}
                      style={montado && i === index ? { transform: `scale(${escalaDoZoom(local)})` } : undefined}
                    />
                    <div
                      className="relative min-h-0 flex-1 origin-center will-change-transform sm:absolute sm:inset-0 sm:pl-[38%]"
                      // zoom só no cliente (estilo vindo do servidor seria bloqueado pelo CSP com hash)
                      style={montado && i === index ? { transform: `scale(${escalaDoZoom(local)})` } : undefined}
                    >
                      {p.imagem ? null : <CenaAtual />}
                    </div>
                    <div className="relative z-10 flex shrink-0 flex-col-reverse gap-2 p-2.5 pt-0 sm:absolute sm:left-5 sm:top-5 sm:w-[34%] sm:min-w-72 sm:flex-col sm:gap-3 sm:p-0">
                      <Legenda
                        painel={p}
                        visiveis={i === index ? visiveis : p.caption.length}
                        digitando={i === index && digitando}
                      />
                      {p.balao ? <Balao texto={p.balao} visivel={i === index && !digitando} /> : null}
                    </div>
                    {p.sfx ? <Onomatopeia texto={p.sfx} /> : null}
                  </article>
                );
              })}
            </div>

            <Abertura intro={intro} visivel={naAbertura} />
            <Fechamento closing={closing} ativo={noFechamento} />
          </div>

          <p
            aria-hidden
            className={cn(
              "flex items-center justify-center gap-1 text-xs text-faint transition-opacity duration-500",
              index > 0 && "opacity-0",
            )}
          >
            Role para jogar <ChevronDown className="size-3.5 motion-safe:animate-bounce" />
          </p>
        </div>
      </div>
    </section>
  );
}

export default ForjaScrollComic;

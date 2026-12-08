import {
  Activity, AlarmClock, Apple, Bike, CalendarClock, Dumbbell, EyeOff, FileDown, Flame, FlaskConical, GraduationCap,
  Landmark, LayoutDashboard, Lock, Mail, MapIcon, MessageCircle, Salad, ShieldCheck, Smartphone, Sparkles,
  Swords, Target, Trophy, UserRound, Wallet, Workflow, Zap, type LucideIcon, type LucideProps,
} from "lucide-react";

/** Ícones usados pelos dados da landing (src/data/forja.ts), resolvidos pelo nome. */
export const ICONES: Record<string, LucideIcon> = {
  Activity, AlarmClock, Apple, Bike, CalendarClock, Dumbbell, EyeOff, FileDown, Flame, FlaskConical, GraduationCap,
  Landmark, LayoutDashboard, Lock, Mail, Map: MapIcon, MessageCircle, Salad, ShieldCheck, Smartphone, Sparkles,
  Swords, Target, Trophy, UserRound, Wallet, Workflow, Zap,
};

export default function Icone({ nome, ...props }: { nome: string } & LucideProps) {
  const C = ICONES[nome];
  if (!C) throw new Error(`Ícone sem mapeamento: ${nome}`);
  return <C aria-hidden {...props} />;
}

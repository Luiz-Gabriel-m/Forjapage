import * as React from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";

type Modo = "noite" | "claro";
const CHAVE = "forja_theme_mode"; // mesma chave do app FORJA

function lerModo(): Modo {
  return document.documentElement.getAttribute("data-modo") === "claro" ? "claro" : "noite";
}

export function aplicarModo(modo: Modo) {
  const html = document.documentElement;
  if (modo === "claro") html.setAttribute("data-modo", "claro");
  else html.removeAttribute("data-modo");
  const cor = modo === "claro" ? "#eef0f3" : "#0b0e14";
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", cor);
  try {
    localStorage.setItem(CHAVE, modo);
  } catch {
    /* navegação privada: vale só nesta página */
  }
}

export default function ThemeToggle() {
  const [modo, setModo] = React.useState<Modo>("noite");
  React.useEffect(() => setModo(lerModo()), []);

  const proximo: Modo = modo === "claro" ? "noite" : "claro";
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={proximo === "claro" ? "Usar o Modo Claro" : "Usar o Modo Noite"}
      title={proximo === "claro" ? "Modo Claro" : "Modo Noite"}
      className="size-10 text-muted hover:text-text"
      onClick={() => {
        aplicarModo(proximo);
        setModo(proximo);
      }}
    >
      {modo === "claro" ? <Moon className="size-5" /> : <Sun className="size-5" />}
    </Button>
  );
}

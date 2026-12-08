/* Aplica o modo salvo (mesma chave do app: forja_theme_mode = noite|claro) antes do primeiro desenho.
   Arquivo externo de propósito: nada de <script> inline (CSP estrito, regra do Dia 56). */
(function () {
  try {
    var modo = localStorage.getItem("forja_theme_mode");
    if (modo === "claro") document.documentElement.setAttribute("data-modo", "claro");
  } catch (e) {
    /* sem localStorage: fica o Modo Noite */
  }
})();

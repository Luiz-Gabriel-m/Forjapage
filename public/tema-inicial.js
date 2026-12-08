/* Roda no <head>, antes do primeiro desenho. Arquivo externo de propósito: nada de <script> inline
   (CSP estrito, regra do Dia 56).
   1. Aplica o modo salvo (mesma chave do app: forja_theme_mode = noite|claro).
   2. Liga o pré-loader. Ele só aparece com JavaScript (a classe vem daqui) e sempre sai:
      no "load" (com um mínimo para a animação não piscar) ou, no pior caso, no limite de segurança. */
(function () {
  var html = document.documentElement;
  try {
    var modo = localStorage.getItem("forja_theme_mode");
    if (modo === "claro") html.setAttribute("data-modo", "claro");
  } catch (e) {
    /* sem localStorage: fica o Modo Noite */
  }

  var MINIMO_MS = 900;
  var LIMITE_MS = 6000;
  var inicio = Date.now();
  var saiu = false;
  html.classList.add("forja-carregando");

  function sair() {
    if (saiu) return;
    saiu = true;
    html.classList.add("forja-pronto");
    setTimeout(function () {
      html.classList.remove("forja-carregando", "forja-pronto");
    }, 550);
  }

  window.addEventListener("load", function () {
    setTimeout(sair, Math.max(0, MINIMO_MS - (Date.now() - inicio)));
  });
  setTimeout(sair, LIMITE_MS);
})();

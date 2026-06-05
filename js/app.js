const EcoWattApp = (() => {
  const TEMA_CHAVE = "ecowatt:tema";
  const EXEMPLO_CHAVE = "ecowatt:exemploInicialCarregado";

  function aplicarTema(tema) {
    const escuro = tema === "dark";
    document.body.classList.toggle("dark-mode", escuro);
    document.querySelectorAll("[data-theme-toggle]").forEach((botao) => {
      botao.textContent = escuro ? "Modo claro" : "Modo escuro";
      botao.setAttribute("aria-pressed", String(escuro));
    });
  }

  function inicializarTema() {
    const temaSalvo = localStorage.getItem(TEMA_CHAVE) || "light";
    aplicarTema(temaSalvo);
    document.querySelectorAll("[data-theme-toggle]").forEach((botao) => {
      botao.addEventListener("click", () => {
        const novoTema = document.body.classList.contains("dark-mode") ? "light" : "dark";
        localStorage.setItem(TEMA_CHAVE, novoTema);
        aplicarTema(novoTema);
      });
    });
  }

  function carregarExemploInicial() {
    if (typeof EcoWattStorage === "undefined") return;
    const jaCarregado = localStorage.getItem(EXEMPLO_CHAVE) === "sim";
    if (!jaCarregado && EcoWattStorage.equipamentos().length === 0) {
      EcoWattStorage.carregarDadosExemplo();
      localStorage.setItem(EXEMPLO_CHAVE, "sim");
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    carregarExemploInicial();
    inicializarTema();
  });

  return {
    aplicarTema
  };
})();

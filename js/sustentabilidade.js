document.addEventListener("DOMContentLoaded", () => {
  const formMeta = document.getElementById("form-meta");
  const inputMeta = document.getElementById("metaReducao");
  const config = EcoWattStorage.configuracoes();
  inputMeta.value = config.metaReducao;
  atualizarPainel();

  formMeta.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const valor = Number(inputMeta.value);
    if (valor <= 0 || valor > 80) {
      mostrarMensagem("Informe uma meta entre 1% e 80%.", "danger");
      return;
    }
    EcoWattStorage.salvarConfiguracoes({ metaReducao: valor });
    EcoWattStorage.registrarHistorico("Meta", `Meta de redução alterada para ${valor}%.`);
    mostrarMensagem("Meta de redução atualizada.", "success");
    atualizarPainel();
  });
});

function atualizarPainel() {
  const equipamentos = EcoWattStorage.equipamentos();
  const resumo = EcoWattCalculos.resumo(equipamentos, EcoWattStorage.configuracoes().metaReducao);
  document.getElementById("potencial-kwh").textContent = EcoWattCalculos.formatarKwh(resumo.metaKwh);
  document.getElementById("potencial-reais").textContent = EcoWattCalculos.formatarMoeda(resumo.metaReais);
  document.getElementById("potencial-co2").textContent = EcoWattCalculos.formatarKg(resumo.co2Total * (resumo.metaReducao / 100));
  renderizarOrientacoes(equipamentos);
}

function renderizarOrientacoes(equipamentos) {
  const area = document.getElementById("orientacoes");
  const base = [
    "Planeje o uso de equipamentos de maior potência em períodos curtos e necessários.",
    "Priorize manutenção preventiva, limpeza de filtros e regulagem adequada de temperatura.",
    "Transforme a leitura da conta de energia em rotina mensal de educação ambiental familiar ou empresarial.",
    "Compare meses e registre ações realizadas para perceber quais hábitos geram redução real."
  ];
  const maiores = [...equipamentos].sort((a, b) => EcoWattCalculos.consumoMensal(b) - EcoWattCalculos.consumoMensal(a)).slice(0, 2);
  const personalizadas = maiores.map((item) => `Revise o uso de ${item.nome}, pois ele aparece entre os principais consumidores do cadastro.`);
  area.innerHTML = "";
  [...personalizadas, ...base].forEach((texto) => {
    const div = document.createElement("div");
    div.className = "tip-item";
    div.textContent = texto;
    area.appendChild(div);
  });
}

function mostrarMensagem(mensagem, tipo) {
  const area = document.getElementById("feedback-meta");
  area.className = `alert alert-${tipo}`;
  area.textContent = mensagem;
  area.classList.remove("d-none");
  setTimeout(() => area.classList.add("d-none"), 3000);
}

document.addEventListener("DOMContentLoaded", () => {
  const equipamentos = EcoWattStorage.equipamentos();
  const config = EcoWattStorage.configuracoes();
  const resumo = EcoWattCalculos.resumo(equipamentos, config.metaReducao);

  preencherTexto("consumo-total", EcoWattCalculos.formatarKwh(resumo.consumoTotal));
  preencherTexto("gasto-total", EcoWattCalculos.formatarMoeda(resumo.custoTotal));
  preencherTexto("co2-total", EcoWattCalculos.formatarKg(resumo.co2Total));
  preencherTexto("maior-consumo", resumo.maior ? resumo.maior.nome : "Sem dados");
  preencherTexto("qtd-equipamentos", String(resumo.quantidade));
  preencherTexto("meta-reducao", `${resumo.metaReducao}% (${EcoWattCalculos.formatarKwh(resumo.metaKwh)})`);

  renderizarGrafico("grafico-categoria", "fallback-categoria", resumo.porCategoria, "Consumo por categoria");
  renderizarGrafico("grafico-ambiente", "fallback-ambiente", resumo.porAmbiente, "Consumo por ambiente");
  renderizarRanking(equipamentos);
  renderizarAlertas(equipamentos, resumo);
  renderizarDicas();

  const botaoExemplo = document.querySelector("#carregar-exemplo");
  if (botaoExemplo) {
    botaoExemplo.addEventListener("click", () => {
      EcoWattStorage.carregarDadosExemplo();
      location.reload();
    });
  }

  const botaoSnapshot = document.querySelector("#registrar-snapshot");
  if (botaoSnapshot) {
    botaoSnapshot.addEventListener("click", () => {
      EcoWattStorage.salvarSnapshotMensal();
      alert("Snapshot mensal registrado no histórico.");
    });
  }
});

function preencherTexto(id, valor) {
  const elemento = document.getElementById(id);
  if (elemento) elemento.textContent = valor;
}

function renderizarGrafico(canvasId, fallbackId, dados, titulo) {
  const canvas = document.getElementById(canvasId);
  const fallback = document.getElementById(fallbackId);
  const labels = Object.keys(dados);
  const valores = Object.values(dados);

  if (!canvas || !window.Chart || labels.length === 0) {
    if (fallback) {
      fallback.style.display = "block";
      fallback.textContent = labels.length === 0
        ? "Cadastre equipamentos para visualizar este gráfico."
        : "Não foi possível carregar o gráfico. Dados: " + labels.map((label, i) => `${label}: ${EcoWattCalculos.formatarKwh(valores[i])}`).join("; ");
    }
    return;
  }

  new Chart(canvas, {
    type: "doughnut",
    data: {
      labels,
      datasets: [{
        data: valores,
        backgroundColor: ["#4f8fbf", "#8ab6d6", "#2f6690", "#d99a3e", "#9aaec1", "#6f9fca", "#b7c9d8"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: { display: true, text: titulo, color: document.body.classList.contains("dark-mode") ? "#e6edf3" : "#1f2937" },
        legend: {
          position: "bottom",
          labels: { color: document.body.classList.contains("dark-mode") ? "#e6edf3" : "#1f2937" }
        }
      }
    }
  });
}

function renderizarRanking(equipamentos) {
  const lista = document.getElementById("ranking-consumo");
  if (!lista) return;
  const ordenados = [...equipamentos].sort((a, b) => EcoWattCalculos.consumoMensal(b) - EcoWattCalculos.consumoMensal(a)).slice(0, 5);
  lista.innerHTML = ordenados.length ? "" : '<div class="empty-state">Nenhum equipamento cadastrado.</div>';
  ordenados.forEach((item, indice) => {
    const row = document.createElement("div");
    row.className = "d-flex justify-content-between align-items-center border-bottom py-2";
    row.innerHTML = `<span><strong>${indice + 1}. ${item.nome}</strong><br><small class="text-muted">${item.categoria} - ${item.ambiente}</small></span><span class="badge text-bg-light">${EcoWattCalculos.formatarKwh(EcoWattCalculos.consumoMensal(item))}</span>`;
    lista.appendChild(row);
  });
}

function renderizarAlertas(equipamentos, resumo) {
  const area = document.getElementById("alertas");
  if (!area) return;
  const alertas = [];
  equipamentos.forEach((item) => {
    const mensal = EcoWattCalculos.consumoMensal(item);
    if (item.horasDia > 12) alertas.push(`${item.nome} permanece ligado por muitas horas ao dia. Avalie timers, sensores ou desligamento manual.`);
    if (mensal > 120) alertas.push(`${item.nome} possui consumo mensal elevado (${EcoWattCalculos.formatarKwh(mensal)}). Verifique eficiência energética e hábitos de uso.`);
  });
  if (resumo.consumoTotal > 400) alertas.push("O consumo mensal total está alto. Defina prioridades de redução nos equipamentos do ranking.");
  area.innerHTML = alertas.length ? "" : '<div class="tip-item">Nenhum desperdício crítico identificado. Continue acompanhando os indicadores mensalmente.</div>';
  alertas.slice(0, 5).forEach((texto) => {
    const div = document.createElement("div");
    div.className = "alert-item";
    div.textContent = texto;
    area.appendChild(div);
  });
}

function renderizarDicas() {
  const dicas = [
    "Troque lâmpadas antigas por LED e aproveite iluminação natural sempre que possível.",
    "Evite abrir a geladeira repetidamente e mantenha borrachas de vedação em bom estado.",
    "Use ar-condicionado com temperatura moderada e portas fechadas.",
    "Desligue equipamentos em standby quando não estiverem em uso prolongado."
  ];
  const area = document.getElementById("dicas-rapidas");
  if (!area) return;
  area.innerHTML = "";
  dicas.forEach((dica) => {
    const div = document.createElement("div");
    div.className = "tip-item";
    div.textContent = dica;
    area.appendChild(div);
  });
}

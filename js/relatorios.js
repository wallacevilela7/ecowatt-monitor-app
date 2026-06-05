document.addEventListener("DOMContentLoaded", () => {
  const equipamentos = EcoWattStorage.equipamentos();
  const resumo = EcoWattCalculos.resumo(equipamentos, EcoWattStorage.configuracoes().metaReducao);
  renderizarRelatorioTextual(equipamentos, resumo);
  renderizarTabelaRanking(equipamentos);
  renderizarEvolucao();
  renderizarComparativo();

  const imprimir = document.getElementById("imprimir-relatorio");
  if (imprimir) imprimir.addEventListener("click", () => window.print());
});

function renderizarRelatorioTextual(equipamentos, resumo) {
  const area = document.getElementById("relatorio-textual");
  if (!area) return;
  if (!equipamentos.length) {
    area.textContent = "Ainda não há equipamentos cadastrados. Carregue dados de exemplo no dashboard ou cadastre equipamentos para gerar uma interpretação automática.";
    return;
  }
  const maior = resumo.maior;
  area.textContent = `O levantamento atual registra ${resumo.quantidade} equipamento(s), com consumo mensal estimado de ${EcoWattCalculos.formatarKwh(resumo.consumoTotal)} e gasto aproximado de ${EcoWattCalculos.formatarMoeda(resumo.custoTotal)}. A emissão indireta estimada é de ${EcoWattCalculos.formatarKg(resumo.co2Total)} de CO2 no mês, calculada por fator fixo configurável no JavaScript.

O equipamento de maior impacto é ${maior.nome}, responsável por ${EcoWattCalculos.formatarKwh(EcoWattCalculos.consumoMensal(maior))}. A priorização desse item no plano de redução tende a gerar melhores resultados ambientais e financeiros. Com a meta atual de ${resumo.metaReducao}%, a economia potencial mensal é de ${EcoWattCalculos.formatarKwh(resumo.metaKwh)} e ${EcoWattCalculos.formatarMoeda(resumo.metaReais)}.

Recomenda-se revisar hábitos de uso, substituir equipamentos ineficientes quando tecnicamente viável e acompanhar snapshots mensais para transformar o consumo de energia em indicador educativo de sustentabilidade.`;
}

function renderizarTabelaRanking(equipamentos) {
  const tbody = document.getElementById("ranking-gastos");
  if (!tbody) return;
  tbody.innerHTML = "";
  [...equipamentos].sort((a, b) => EcoWattCalculos.custoMensal(b) - EcoWattCalculos.custoMensal(a)).forEach((item, indice) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${indice + 1}</td>
      <td>${item.nome}</td>
      <td>${item.ambiente}</td>
      <td>${EcoWattCalculos.formatarKwh(EcoWattCalculos.consumoMensal(item))}</td>
      <td>${EcoWattCalculos.formatarMoeda(EcoWattCalculos.custoMensal(item))}</td>
      <td>${EcoWattCalculos.formatarKg(EcoWattCalculos.emissaoCO2(item))}</td>
    `;
    tbody.appendChild(tr);
  });
}

function renderizarEvolucao() {
  const canvas = document.getElementById("grafico-evolucao");
  const fallback = document.getElementById("fallback-evolucao");
  const snapshots = [...EcoWattStorage.snapshots()].reverse();
  if (!canvas || !window.Chart || snapshots.length === 0) {
    fallback.style.display = "block";
    fallback.textContent = snapshots.length ? "Chart.js indisponível. Evolução: " + snapshots.map((s) => `${s.mes}: ${EcoWattCalculos.formatarKwh(s.consumoTotal)}`).join("; ") : "Registre snapshots mensais para visualizar a evolução.";
    return;
  }
  new Chart(canvas, {
    type: "line",
    data: {
      labels: snapshots.map((item) => item.mes),
      datasets: [{
        label: "Consumo mensal (kWh)",
        data: snapshots.map((item) => item.consumoTotal),
        borderColor: "#4f8fbf",
        backgroundColor: "rgba(79, 143, 191, 0.16)",
        fill: true,
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: document.body.classList.contains("dark-mode") ? "#e6edf3" : "#1f2937" }
        }
      },
      scales: {
        x: {
          ticks: { color: document.body.classList.contains("dark-mode") ? "#a9b7c5" : "#1f2937" },
          grid: { color: document.body.classList.contains("dark-mode") ? "#2d4054" : "#d8e4ee" }
        },
        y: {
          ticks: { color: document.body.classList.contains("dark-mode") ? "#a9b7c5" : "#1f2937" },
          grid: { color: document.body.classList.contains("dark-mode") ? "#2d4054" : "#d8e4ee" }
        }
      }
    }
  });
}

function renderizarComparativo() {
  const area = document.getElementById("comparativo-meses");
  const snapshots = [...EcoWattStorage.snapshots()].reverse();
  if (!area) return;
  if (snapshots.length < 2) {
    area.textContent = "Registre pelo menos dois snapshots mensais para comparar meses.";
    return;
  }
  const anterior = snapshots[snapshots.length - 2];
  const atual = snapshots[snapshots.length - 1];
  const diferenca = atual.consumoTotal - anterior.consumoTotal;
  const direcao = diferenca <= 0 ? "redução" : "aumento";
  area.textContent = `Entre ${anterior.mes} e ${atual.mes}, houve ${direcao} de ${EcoWattCalculos.formatarKwh(Math.abs(diferenca))}. Esse indicador apoia a avaliação de hábitos e medidas de eficiência energética.`;
}

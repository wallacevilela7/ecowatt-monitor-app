document.addEventListener("DOMContentLoaded", () => {
  renderizarHistorico();
  renderizarSnapshots();
});

function formatarData(dataIso) {
  return new Date(dataIso).toLocaleString("pt-BR");
}

function renderizarHistorico() {
  const tbody = document.getElementById("tabela-historico");
  const vazio = document.getElementById("historico-vazio");
  const historico = EcoWattStorage.historico();
  tbody.innerHTML = "";
  vazio.classList.toggle("d-none", historico.length > 0);
  historico.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${formatarData(item.data)}</td><td>${item.acao}</td><td>${item.equipamento || "-"}</td><td>${item.descricao}</td>`;
    tbody.appendChild(tr);
  });
}

function renderizarSnapshots() {
  const tbody = document.getElementById("tabela-snapshots");
  const snapshots = EcoWattStorage.snapshots();
  tbody.innerHTML = "";
  snapshots.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td>${item.mes}</td><td>${EcoWattCalculos.formatarKwh(item.consumoTotal)}</td><td>${EcoWattCalculos.formatarMoeda(item.custoTotal)}</td><td>${EcoWattCalculos.formatarKg(item.co2Total)}</td><td>${item.quantidade}</td>`;
    tbody.appendChild(tr);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("form-equipamento");
  const cancelar = document.getElementById("cancelar-edicao");
  renderizarTabela();

  form.addEventListener("submit", (evento) => {
    evento.preventDefault();
    const dados = lerFormulario();
    const erros = validar(dados);
    if (erros.length) {
      mostrarFeedback(erros.join(" "), "danger");
      return;
    }

    const id = document.getElementById("equipamento-id").value;
    if (id) {
      EcoWattStorage.atualizarEquipamento(id, dados);
      mostrarFeedback("Equipamento atualizado com sucesso.", "success");
    } else {
      EcoWattStorage.adicionarEquipamento(dados);
      mostrarFeedback("Equipamento cadastrado com sucesso.", "success");
    }
    form.reset();
    document.getElementById("equipamento-id").value = "";
    cancelar.classList.add("d-none");
    renderizarTabela();
  });

  cancelar.addEventListener("click", () => {
    form.reset();
    document.getElementById("equipamento-id").value = "";
    cancelar.classList.add("d-none");
  });
});

function lerFormulario() {
  return {
    nome: document.getElementById("nome").value.trim(),
    potencia: Number(document.getElementById("potencia").value),
    horasDia: Number(document.getElementById("horasDia").value),
    diasMes: Number(document.getElementById("diasMes").value),
    categoria: document.getElementById("categoria").value,
    ambiente: document.getElementById("ambiente").value.trim(),
    tarifa: Number(document.getElementById("tarifa").value)
  };
}

function validar(dados) {
  const erros = [];
  if (!dados.nome) erros.push("Informe o nome.");
  if (!dados.categoria) erros.push("Selecione a categoria.");
  if (!dados.ambiente) erros.push("Informe o ambiente.");
  if (dados.potencia <= 0) erros.push("A potência deve ser maior que zero.");
  if (dados.horasDia <= 0 || dados.horasDia > 24) erros.push("As horas por dia devem estar entre 0 e 24.");
  if (dados.diasMes <= 0 || dados.diasMes > 31) erros.push("Os dias por mês devem estar entre 1 e 31.");
  if (dados.tarifa <= 0) erros.push("A tarifa deve ser maior que zero.");
  return erros;
}

function renderizarTabela() {
  const tbody = document.getElementById("tabela-equipamentos");
  const vazio = document.getElementById("equipamentos-vazio");
  const equipamentos = EcoWattStorage.equipamentos();
  tbody.innerHTML = "";
  vazio.classList.toggle("d-none", equipamentos.length > 0);

  equipamentos.forEach((item) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${item.nome}</td>
      <td>${item.categoria}</td>
      <td>${item.ambiente}</td>
      <td>${item.potencia} W</td>
      <td>${item.horasDia}</td>
      <td>${item.diasMes}</td>
      <td>${EcoWattCalculos.formatarKwh(EcoWattCalculos.consumoMensal(item))}</td>
      <td>${EcoWattCalculos.formatarMoeda(EcoWattCalculos.custoMensal(item))}</td>
      <td class="text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${item.id}">Editar</button>
        <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${item.id}">Excluir</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("button").forEach((botao) => {
    botao.addEventListener("click", () => {
      const id = botao.dataset.id;
      if (botao.dataset.acao === "editar") preencherFormulario(id);
      if (botao.dataset.acao === "excluir") excluir(id);
    });
  });
}

function preencherFormulario(id) {
  const item = EcoWattStorage.equipamentos().find((equipamento) => equipamento.id === id);
  if (!item) return;
  document.getElementById("equipamento-id").value = item.id;
  document.getElementById("nome").value = item.nome;
  document.getElementById("potencia").value = item.potencia;
  document.getElementById("horasDia").value = item.horasDia;
  document.getElementById("diasMes").value = item.diasMes;
  document.getElementById("categoria").value = item.categoria;
  document.getElementById("ambiente").value = item.ambiente;
  document.getElementById("tarifa").value = item.tarifa;
  document.getElementById("cancelar-edicao").classList.remove("d-none");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function excluir(id) {
  const item = EcoWattStorage.equipamentos().find((equipamento) => equipamento.id === id);
  if (!item) return;
  if (confirm(`Excluir ${item.nome}?`)) {
    EcoWattStorage.excluirEquipamento(id);
    mostrarFeedback("Equipamento excluído.", "warning");
    renderizarTabela();
  }
}

function mostrarFeedback(mensagem, tipo) {
  const area = document.getElementById("feedback");
  area.className = `alert alert-${tipo}`;
  area.textContent = mensagem;
  area.classList.remove("d-none");
  setTimeout(() => area.classList.add("d-none"), 3500);
}

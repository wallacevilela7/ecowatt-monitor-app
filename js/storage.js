const EcoWattStorage = (() => {
  const CHAVES = {
    equipamentos: "ecowatt:equipamentos",
    historico: "ecowatt:historico",
    snapshots: "ecowatt:snapshots",
    configuracoes: "ecowatt:configuracoes"
  };

  const configuracaoPadrao = {
    metaReducao: EcoWattCalculos.META_REDUCAO_PADRAO
  };

  function ler(chave, fallback) {
    try {
      const dados = localStorage.getItem(chave);
      return dados ? JSON.parse(dados) : fallback;
    } catch (erro) {
      console.warn("Falha ao ler dados locais:", erro);
      return fallback;
    }
  }

  function salvar(chave, valor) {
    localStorage.setItem(chave, JSON.stringify(valor));
  }

  function equipamentos() {
    return ler(CHAVES.equipamentos, []);
  }

  function salvarEquipamentos(lista) {
    salvar(CHAVES.equipamentos, lista);
  }

  function historico() {
    return ler(CHAVES.historico, []);
  }

  function registrarHistorico(acao, descricao, equipamento = null) {
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      data: new Date().toISOString(),
      acao,
      descricao,
      equipamento: equipamento ? equipamento.nome : ""
    };
    salvar(CHAVES.historico, [item, ...historico()].slice(0, 200));
  }

  function snapshots() {
    return ler(CHAVES.snapshots, []);
  }

  function salvarSnapshots(lista) {
    salvar(CHAVES.snapshots, lista);
  }

  function configuracoes() {
    return { ...configuracaoPadrao, ...ler(CHAVES.configuracoes, {}) };
  }

  function salvarConfiguracoes(config) {
    salvar(CHAVES.configuracoes, { ...configuracoes(), ...config });
  }

  function adicionarEquipamento(equipamento) {
    const novo = {
      ...equipamento,
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString()
    };
    salvarEquipamentos([...equipamentos(), novo]);
    registrarHistorico("Cadastro", `Equipamento ${novo.nome} cadastrado.`, novo);
    return novo;
  }

  function atualizarEquipamento(id, dados) {
    let atualizado = null;
    const lista = equipamentos().map((item) => {
      if (item.id !== id) return item;
      atualizado = { ...item, ...dados, atualizadoEm: new Date().toISOString() };
      return atualizado;
    });
    salvarEquipamentos(lista);
    if (atualizado) registrarHistorico("Edição", `Equipamento ${atualizado.nome} atualizado.`, atualizado);
    return atualizado;
  }

  function excluirEquipamento(id) {
    const lista = equipamentos();
    const removido = lista.find((item) => item.id === id);
    salvarEquipamentos(lista.filter((item) => item.id !== id));
    if (removido) registrarHistorico("Exclusão", `Equipamento ${removido.nome} excluído.`, removido);
  }

  function salvarSnapshotMensal(rotulo = null) {
    const lista = equipamentos();
    const resumo = EcoWattCalculos.resumo(lista, configuracoes().metaReducao);
    const data = new Date();
    const item = {
      id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
      mes: rotulo || `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`,
      data: data.toISOString(),
      consumoTotal: resumo.consumoTotal,
      custoTotal: resumo.custoTotal,
      co2Total: resumo.co2Total,
      quantidade: resumo.quantidade
    };
    salvarSnapshots([item, ...snapshots()].slice(0, 36));
    registrarHistorico("Snapshot", `Snapshot mensal ${item.mes} registrado.`);
    return item;
  }

  function carregarDadosExemplo() {
    const exemplos = [
      { nome: "Geladeira duplex", potencia: 150, horasDia: 24, diasMes: 30, categoria: "Refrigeração", ambiente: "Cozinha", tarifa: 0.82 },
      { nome: "Ar-condicionado 12000 BTU", potencia: 1200, horasDia: 6, diasMes: 22, categoria: "Climatização", ambiente: "Quarto", tarifa: 0.82 },
      { nome: "Chuveiro elétrico", potencia: 5500, horasDia: 0.8, diasMes: 30, categoria: "Aquecimento", ambiente: "Banheiro", tarifa: 0.82 },
      { nome: "Computador desktop", potencia: 300, horasDia: 7, diasMes: 24, categoria: "Informática", ambiente: "Escritório", tarifa: 0.82 },
      { nome: "Máquina de lavar", potencia: 500, horasDia: 1.2, diasMes: 12, categoria: "Lavanderia", ambiente: "Área de serviço", tarifa: 0.82 },
      { nome: "Iluminação LED sala", potencia: 60, horasDia: 5, diasMes: 30, categoria: "Iluminação", ambiente: "Sala", tarifa: 0.82 }
    ].map((item) => ({
      ...item,
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${item.nome}`,
      criadoEm: new Date().toISOString(),
      atualizadoEm: new Date().toISOString()
    }));

    salvarEquipamentos(exemplos);
    salvarConfiguracoes({ metaReducao: 12 });
    salvarSnapshots([
      { id: "ex-2026-01", mes: "2026-01", data: "2026-01-31T12:00:00.000Z", consumoTotal: 385, custoTotal: 315.7, co2Total: 31.45, quantidade: 5 },
      { id: "ex-2026-02", mes: "2026-02", data: "2026-02-28T12:00:00.000Z", consumoTotal: 362, custoTotal: 296.84, co2Total: 29.58, quantidade: 5 },
      { id: "ex-2026-03", mes: "2026-03", data: "2026-03-31T12:00:00.000Z", consumoTotal: 341, custoTotal: 279.62, co2Total: 27.86, quantidade: 6 },
      { id: "ex-2026-04", mes: "2026-04", data: "2026-04-30T12:00:00.000Z", consumoTotal: 327, custoTotal: 268.14, co2Total: 26.71, quantidade: 6 },
      { id: "ex-2026-05", mes: "2026-05", data: "2026-05-31T12:00:00.000Z", consumoTotal: 318, custoTotal: 260.76, co2Total: 25.98, quantidade: 6 }
    ]);
    registrarHistorico("Demonstração", "Dados de exemplo carregados para apresentação acadêmica.");
  }

  return {
    equipamentos,
    salvarEquipamentos,
    adicionarEquipamento,
    atualizarEquipamento,
    excluirEquipamento,
    historico,
    registrarHistorico,
    snapshots,
    salvarSnapshotMensal,
    configuracoes,
    salvarConfiguracoes,
    carregarDadosExemplo
  };
})();

const EcoWattCalculos = (() => {
  const FATOR_CO2_KG_POR_KWH = 0.0817;
  const META_REDUCAO_PADRAO = 10;

  function numero(valor) {
    const convertido = Number(valor);
    return Number.isFinite(convertido) ? convertido : 0;
  }

  function consumoDiario(equipamento) {
    return (numero(equipamento.potencia) * numero(equipamento.horasDia)) / 1000;
  }

  function consumoMensal(equipamento) {
    return (numero(equipamento.potencia) * numero(equipamento.horasDia) * numero(equipamento.diasMes)) / 1000;
  }

  function consumoAnual(equipamento) {
    return consumoMensal(equipamento) * 12;
  }

  function custoMensal(equipamento) {
    return consumoMensal(equipamento) * numero(equipamento.tarifa);
  }

  function custoAnual(equipamento) {
    return custoMensal(equipamento) * 12;
  }

  function emissaoCO2(equipamento) {
    return consumoMensal(equipamento) * FATOR_CO2_KG_POR_KWH;
  }

  function economiaPotencial(equipamento, percentual = META_REDUCAO_PADRAO) {
    const reducao = Math.max(0, numero(percentual)) / 100;
    return {
      kwh: consumoMensal(equipamento) * reducao,
      reais: custoMensal(equipamento) * reducao,
      co2: emissaoCO2(equipamento) * reducao
    };
  }

  function formatarKwh(valor) {
    return `${numero(valor).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kWh`;
  }

  function formatarMoeda(valor) {
    return numero(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function formatarKg(valor) {
    return `${numero(valor).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} kg`;
  }

  function agruparPor(equipamentos, campo) {
    return equipamentos.reduce((acc, item) => {
      const chave = item[campo] || "Não informado";
      acc[chave] = (acc[chave] || 0) + consumoMensal(item);
      return acc;
    }, {});
  }

  function resumo(equipamentos, metaReducao = META_REDUCAO_PADRAO) {
    const consumoTotal = equipamentos.reduce((total, item) => total + consumoMensal(item), 0);
    const custoTotal = equipamentos.reduce((total, item) => total + custoMensal(item), 0);
    const co2Total = equipamentos.reduce((total, item) => total + emissaoCO2(item), 0);
    const maior = [...equipamentos].sort((a, b) => consumoMensal(b) - consumoMensal(a))[0] || null;
    const reducao = Math.max(0, numero(metaReducao)) / 100;

    return {
      consumoTotal,
      custoTotal,
      co2Total,
      maior,
      quantidade: equipamentos.length,
      metaReducao,
      metaKwh: consumoTotal * reducao,
      metaReais: custoTotal * reducao,
      porCategoria: agruparPor(equipamentos, "categoria"),
      porAmbiente: agruparPor(equipamentos, "ambiente")
    };
  }

  return {
    FATOR_CO2_KG_POR_KWH,
    META_REDUCAO_PADRAO,
    consumoDiario,
    consumoMensal,
    consumoAnual,
    custoMensal,
    custoAnual,
    emissaoCO2,
    economiaPotencial,
    formatarKwh,
    formatarMoeda,
    formatarKg,
    agruparPor,
    resumo
  };
})();

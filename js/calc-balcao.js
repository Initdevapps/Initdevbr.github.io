'use strict';

(function () {
  const pedidosEl = document.getElementById('br-pedidos');
  const ticketEl = document.getElementById('br-ticket');
  const planoEl = document.getElementById('br-plano');
  const onlineEl = document.getElementById('br-online');
  const mensalEl = document.getElementById('br-mensal');

  const outMes = document.getElementById('br-out-mes');
  const outSub = document.getElementById('br-out-sub');
  const outAno = document.getElementById('br-out-ano');
  const outFat = document.getElementById('br-out-fat');
  const outTaxaEfetiva = document.getElementById('br-out-efetiva');
  const outPedidosGratis = document.getElementById('br-out-gratis');

  function brl(n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function calculate() {
    const pedidos = Math.max(0, parseInt(pedidosEl.value, 10) || 0);
    const ticket = Math.max(0, parseFloat(ticketEl.value) || 0);
    const taxaPlano = Math.max(0, parseFloat(planoEl.value) || 0);
    const taxaOnline = Math.max(0, parseFloat(onlineEl.value) || 0);
    const mensalidade = Math.max(0, parseFloat(mensalEl.value) || 0);

    const faturamento = pedidos * ticket;
    const comissao = faturamento * ((taxaPlano + taxaOnline) / 100);
    const perdaMes = comissao + (faturamento > 0 ? mensalidade : 0);
    const perdaAno = perdaMes * 12;
    const taxaEfetiva = faturamento > 0 ? (perdaMes / faturamento) * 100 : 0;
    const pedidosEquiv = ticket > 0 ? Math.round(perdaMes / ticket) : 0;

    outMes.textContent = brl(perdaMes) + ' / mês';
    outSub.textContent = 'Valor que fica em comissões + mensalidade todo mês no marketplace.';
    outAno.textContent = brl(perdaAno);
    outFat.textContent = brl(faturamento);
    outTaxaEfetiva.textContent = taxaEfetiva.toFixed(1).replace('.', ',') + '%';
    outPedidosGratis.textContent = pedidosEquiv + ' pedidos/mês';
  }

  [pedidosEl, ticketEl, planoEl, onlineEl, mensalEl].forEach(function (el) {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  calculate();
})();

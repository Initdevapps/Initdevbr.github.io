'use strict';

(function () {
  const qtdServEl = document.getElementById('cc-qtdserv');
  const valServEl = document.getElementById('cc-valserv');
  const pctServEl = document.getElementById('cc-pctserv');
  const valProdEl = document.getElementById('cc-valprod');
  const pctProdEl = document.getElementById('cc-pctprod');
  const taxaCardEl = document.getElementById('cc-taxacard');

  const outBarbeiro = document.getElementById('cc-out-barbeiro');
  const outSub = document.getElementById('cc-out-sub');
  const outBruto = document.getElementById('cc-out-bruto');
  const outCasa = document.getElementById('cc-out-casa');
  const outComServ = document.getElementById('cc-out-comserv');
  const outComProd = document.getElementById('cc-out-comprod');

  function brl(n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function calculate() {
    const qtdServ = Math.max(0, parseInt(qtdServEl.value, 10) || 0);
    const valServ = Math.max(0, parseFloat(valServEl.value) || 0);
    const pctServ = Math.max(0, Math.min(100, parseFloat(pctServEl.value) || 0));
    const valProd = Math.max(0, parseFloat(valProdEl.value) || 0);
    const pctProd = Math.max(0, Math.min(100, parseFloat(pctProdEl.value) || 0));
    const taxaCard = Math.max(0, Math.min(20, parseFloat(taxaCardEl.value) || 0));

    const totalServ = qtdServ * valServ;
    const bruto = totalServ + valProd;
    const descCard = bruto * (taxaCard / 100);
    const baseServ = totalServ * (1 - taxaCard / 100);
    const baseProd = valProd * (1 - taxaCard / 100);

    const comServ = baseServ * (pctServ / 100);
    const comProd = baseProd * (pctProd / 100);
    const totalBarbeiro = comServ + comProd;
    const totalCasa = bruto - descCard - totalBarbeiro;

    outBarbeiro.textContent = brl(totalBarbeiro);
    outSub.textContent = taxaCard > 0
      ? 'Já descontada a taxa de maquininha (' + taxaCard + '% = ' + brl(descCard) + ') proporcionalmente.'
      : 'Repasse líquido sem desconto de taxa de cartão.';
    outBruto.textContent = brl(bruto);
    outCasa.textContent = brl(totalCasa);
    outComServ.textContent = brl(comServ);
    outComProd.textContent = brl(comProd);
  }

  [qtdServEl, valServEl, pctServEl, valProdEl, pctProdEl, taxaCardEl].forEach(function (el) {
    el.addEventListener('input', calculate);
  });

  calculate();
})();

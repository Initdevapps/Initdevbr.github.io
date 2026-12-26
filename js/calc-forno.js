'use strict';

(function () {
  const ingEl = document.getElementById('ff-ingredientes');
  const embEl = document.getElementById('ff-embalagem');
  const gasEl = document.getElementById('ff-gas');
  const taxaEl = document.getElementById('ff-taxa');
  const margemEl = document.getElementById('ff-margem');
  const qtdDiaEl = document.getElementById('ff-qtddia');

  const outPreco = document.getElementById('ff-out-preco');
  const outSub = document.getElementById('ff-out-sub');
  const outCusto = document.getElementById('ff-out-custo');
  const outLucroUn = document.getElementById('ff-out-lucroun');
  const outLucroMes = document.getElementById('ff-out-lucromes');
  const outMarkup = document.getElementById('ff-out-markup');

  function brl(n) {
    return 'R$ ' + n.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function calculate() {
    const ing = Math.max(0, parseFloat(ingEl.value) || 0);
    const emb = Math.max(0, parseFloat(embEl.value) || 0);
    const gas = Math.max(0, parseFloat(gasEl.value) || 0);
    const taxaPct = Math.max(0, Math.min(40, parseFloat(taxaEl.value) || 0));
    const margemPct = Math.max(1, Math.min(80, parseFloat(margemEl.value) || 35));
    const qtdDia = Math.max(1, parseInt(qtdDiaEl.value, 10) || 1);

    const custoDireto = ing + emb + gas;
    const divisor = Math.max(0.1, 1 - (taxaPct + margemPct) / 100);
    const precoVenda = custoDireto / divisor;
    const taxaValor = precoVenda * (taxaPct / 100);
    const lucroUn = precoVenda - custoDireto - taxaValor;
    const lucroMes = lucroUn * qtdDia * 26;
    const markup = custoDireto > 0 ? precoVenda / custoDireto : 0;

    outPreco.textContent = brl(precoVenda);
    outSub.textContent = 'Cobre insumos, embalagem, gás/energia e taxa de ' + taxaPct + '%, mantendo ' + margemPct + '% de margem líquida.';
    outCusto.textContent = brl(custoDireto);
    outLucroUn.textContent = brl(lucroUn);
    outLucroMes.textContent = brl(lucroMes);
    outMarkup.textContent = markup.toFixed(2).replace('.', ',') + 'x';
  }

  [ingEl, embEl, gasEl, taxaEl, margemEl, qtdDiaEl].forEach(function (el) {
    el.addEventListener('input', calculate);
  });

  calculate();
})();

'use strict';

(function () {
  const matEl = document.getElementById('cp-material');
  const minEl = document.getElementById('cp-minutos');
  const horaEl = document.getElementById('cp-hora');
  const fixoEl = document.getElementById('cp-fixo');
  const margemEl = document.getElementById('cp-margem');
  const urgEl = document.getElementById('cp-urgencia');

  const outPreco = document.getElementById('cp-out-preco');
  const outSub = document.getElementById('cp-out-sub');
  const outCusto = document.getElementById('cp-out-custo');
  const outLucro = document.getElementById('cp-out-lucro');
  const outSinal = document.getElementById('cp-out-sinal');
  const outValorHora = document.getElementById('cp-out-hora');

  function brl(n) {
    return 'R$ ' + n.toFixed(2).replace('.', ',');
  }

  function calculate() {
    const mat = Math.max(0, parseFloat(matEl.value) || 0);
    const minutos = Math.max(1, parseFloat(minEl.value) || 0);
    const valorHora = Math.max(0, parseFloat(horaEl.value) || 0);
    const fixo = Math.max(0, parseFloat(fixoEl.value) || 0);
    const margem = Math.max(0, Math.min(200, parseFloat(margemEl.value) || 0));
    const urgPct = Math.max(0, parseFloat(urgEl.value) || 0);

    const maoDeObra = (minutos / 60) * valorHora;
    const custoTotal = mat + maoDeObra + fixo;
    const precoBase = custoTotal * (1 + margem / 100);
    const precoFinal = precoBase * (1 + urgPct / 100);
    const lucroLiquido = precoFinal - (mat + fixo);
    const ganhoHora = (lucroLiquido / minutos) * 60;
    const sinal = precoFinal * 0.5;

    outPreco.textContent = brl(precoFinal);
    outSub.textContent = urgPct > 0
      ? 'Inclui adicional de urgência de ' + urgPct + '% sobre o valor normal.'
      : 'Preço sugerido cobrindo aviamentos, sua hora de trabalho e margem.';
    outCusto.textContent = brl(custoTotal);
    outLucro.textContent = brl(lucroLiquido);
    outSinal.textContent = brl(sinal);
    outValorHora.textContent = brl(ganhoHora) + '/h';
  }

  [matEl, minEl, horaEl, fixoEl, margemEl, urgEl].forEach(function (el) {
    el.addEventListener('input', calculate);
    el.addEventListener('change', calculate);
  });

  calculate();
})();

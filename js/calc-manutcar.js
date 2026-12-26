'use strict';

(function () {
  const combustivelEl = document.getElementById('mc-combustivel');
  const consumoEl = document.getElementById('mc-consumo');
  const manutEl = document.getElementById('mc-manut');
  const fixoSemEl = document.getElementById('mc-fixo');
  const kmSemEl = document.getElementById('mc-km');
  const brutoSemEl = document.getElementById('mc-bruto');

  const outCustoKm = document.getElementById('mc-out-custokm');
  const outSub = document.getElementById('mc-out-sub');
  const outLucroSem = document.getElementById('mc-out-lucrosem');
  const outLucroMes = document.getElementById('mc-out-lucromes');
  const outGanhoKm = document.getElementById('mc-out-ganhokm');
  const outMargem = document.getElementById('mc-out-margem');
  const alertEl = document.getElementById('mc-alert');

  function brl(n) {
    return 'R$ ' + n.toFixed(2).replace('.', ',');
  }

  function calculate() {
    const precoLitro = Math.max(0, parseFloat(combustivelEl.value) || 0);
    const kmLitro = Math.max(1, parseFloat(consumoEl.value) || 1);
    const manutKm = Math.max(0, parseFloat(manutEl.value) || 0);
    const fixoSem = Math.max(0, parseFloat(fixoSemEl.value) || 0);
    const kmSem = Math.max(1, parseFloat(kmSemEl.value) || 1);
    const brutoSem = Math.max(0, parseFloat(brutoSemEl.value) || 0);

    const combKm = precoLitro / kmLitro;
    const fixoKm = fixoSem / kmSem;
    const custoTotalKm = combKm + manutKm + fixoKm;
    const custoTotalSem = custoTotalKm * kmSem;
    const lucroSem = brutoSem - custoTotalSem;
    const lucroMes = lucroSem * 4.33;
    const brutoKm = brutoSem / kmSem;
    const lucroKm = brutoKm - custoTotalKm;
    const margem = brutoSem > 0 ? (lucroSem / brutoSem) * 100 : 0;

    outCustoKm.textContent = brl(custoTotalKm) + ' / km';
    outSub.textContent = 'Combustível: ' + brl(combKm) + '/km · Manutenção: ' + brl(manutKm) + '/km · Fixos: ' + brl(fixoKm) + '/km';
    outLucroSem.textContent = brl(lucroSem);
    outLucroMes.textContent = brl(lucroMes);
    outGanhoKm.textContent = brl(lucroKm) + ' / km';
    outMargem.textContent = margem.toFixed(1).replace('.', ',') + '%';

    if (lucroKm < 0.5) {
      alertEl.textContent = 'Atenção: seu lucro líquido por km está abaixo de R$ 0,50. Corridas abaixo de ' + brl(custoTotalKm + 0.5) + '/km estão corroendo seu carro.';
    } else {
      alertEl.textContent = 'Meta saudável: aceite corridas acima de ' + brl(custoTotalKm * 1.5) + '/km para pagar o carro e sobrar lucro real.';
    }
  }

  [combustivelEl, consumoEl, manutEl, fixoSemEl, kmSemEl, brutoSemEl].forEach(function (el) {
    el.addEventListener('input', calculate);
  });

  calculate();
})();

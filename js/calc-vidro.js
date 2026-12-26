'use strict';

(function () {
  const barLenEl = document.getElementById('vf-bar-len');
  const kerfEl = document.getElementById('vf-kerf');
  const listEl = document.getElementById('vf-cuts-list');
  const addBtn = document.getElementById('vf-add-cut');
  const copyBtn = document.getElementById('vf-copy-plan');
  const statusEl = document.getElementById('vf-copy-status');

  const outBars = document.getElementById('vf-out-bars');
  const outSub = document.getElementById('vf-out-sub');
  const outEff = document.getElementById('vf-out-eff');
  const outWaste = document.getElementById('vf-out-waste');
  const outPieces = document.getElementById('vf-out-pieces');
  const outTotalM = document.getElementById('vf-out-totalm');
  const barsContainer = document.getElementById('vf-bars-visual');

  let lastPlanText = '';

  function createRow(lenVal, qtyVal) {
    const row = document.createElement('div');
    row.className = 'cut-item-row';

    const inputLen = document.createElement('input');
    inputLen.type = 'number';
    inputLen.className = 'calc-input';
    inputLen.min = '10';
    inputLen.max = '12000';
    inputLen.step = '1';
    inputLen.placeholder = 'Medida (mm)';
    inputLen.setAttribute('aria-label', 'Medida do corte em milímetros');
    inputLen.value = String(lenVal);

    const inputQty = document.createElement('input');
    inputQty.type = 'number';
    inputQty.className = 'calc-input';
    inputQty.min = '1';
    inputQty.max = '200';
    inputQty.step = '1';
    inputQty.placeholder = 'Qtd';
    inputQty.setAttribute('aria-label', 'Quantidade de peças');
    inputQty.value = String(qtyVal);

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn-icon';
    delBtn.textContent = '×';
    delBtn.setAttribute('aria-label', 'Remover corte');

    inputLen.addEventListener('input', calculate);
    inputQty.addEventListener('input', calculate);
    delBtn.addEventListener('click', function () {
      if (listEl.children.length > 1) {
        row.remove();
        calculate();
      }
    });

    row.appendChild(inputLen);
    row.appendChild(inputQty);
    row.appendChild(delBtn);
    listEl.appendChild(row);
  }

  function calculate() {
    const barLen = Math.max(500, parseFloat(barLenEl.value) || 6000);
    const kerf = Math.max(0, Math.min(20, parseFloat(kerfEl.value) || 0));

    const pieces = [];
    const rows = listEl.querySelectorAll('.cut-item-row');
    let ignored = 0;

    rows.forEach(function (row) {
      const inputs = row.querySelectorAll('input');
      const len = parseFloat(inputs[0].value) || 0;
      const qty = Math.min(200, Math.max(0, parseInt(inputs[1].value, 10) || 0));
      if (len > 0 && qty > 0) {
        if (len > barLen) {
          ignored += qty;
        } else {
          for (let i = 0; i < qty; i++) {
            pieces.push(len);
          }
        }
      }
    });

    pieces.sort(function (a, b) { return b - a; });

    const bars = [];
    pieces.forEach(function (len) {
      let placed = false;
      for (let i = 0; i < bars.length; i++) {
        const needed = bars[i].cuts.length > 0 ? len + kerf : len;
        if (bars[i].remaining >= needed) {
          bars[i].cuts.push(len);
          bars[i].used += needed;
          bars[i].remaining -= needed;
          placed = true;
          break;
        }
      }
      if (!placed) {
        bars.push({
          cuts: [len],
          used: len,
          remaining: barLen - len
        });
      }
    });

    const totalBars = bars.length;
    const totalUsedLen = pieces.reduce(function (acc, v) { return acc + v; }, 0);
    const totalStock = totalBars * barLen;
    const totalWaste = totalStock - totalUsedLen;
    const eff = totalStock > 0 ? ((totalUsedLen / totalStock) * 100) : 0;

    outBars.textContent = totalBars + (totalBars === 1 ? ' barra' : ' barras');
    outSub.textContent = ignored > 0
      ? ignored + ' corte(s) maior(es) que a barra de ' + barLen + ' mm foram ignorados.'
      : 'Otimizado por First-Fit Decreasing (barra ' + barLen + ' mm, serra ' + kerf + ' mm).';
    outEff.textContent = eff.toFixed(1).replace('.', ',') + '%';
    outWaste.textContent = (totalWaste / 1000).toFixed(2).replace('.', ',') + ' m';
    outPieces.textContent = String(pieces.length);
    outTotalM.textContent = (totalUsedLen / 1000).toFixed(2).replace('.', ',') + ' m';

    while (barsContainer.firstChild) {
      barsContainer.removeChild(barsContainer.firstChild);
    }

    const lines = ['PLANO DE CORTE (' + barLen + 'mm | serra ' + kerf + 'mm) - ' + totalBars + ' barra(s):'];

    bars.forEach(function (bar, idx) {
      const wrap = document.createElement('div');
      wrap.className = 'bar-item';

      const head = document.createElement('div');
      head.className = 'bar-item-head mono';
      const leftSpan = document.createElement('span');
      leftSpan.textContent = 'Barra #' + (idx + 1);
      const rightSpan = document.createElement('span');
      rightSpan.textContent = 'Sobra: ' + Math.round(bar.remaining) + ' mm';
      head.appendChild(leftSpan);
      head.appendChild(rightSpan);

      const track = document.createElement('div');
      track.className = 'bar-track';

      bar.cuts.forEach(function (cut) {
        const seg = document.createElement('div');
        seg.className = 'bar-seg';
        const pct = (cut / barLen) * 100;
        seg.style.width = pct.toFixed(2) + '%';
        if (pct >= 12) {
          seg.textContent = String(Math.round(cut));
        }
        track.appendChild(seg);
      });

      const cutsText = document.createElement('div');
      cutsText.className = 'bar-cuts-text mono';
      const joined = bar.cuts.map(function (c) { return Math.round(c) + 'mm'; }).join(' + ');
      cutsText.textContent = joined;

      wrap.appendChild(head);
      wrap.appendChild(track);
      wrap.appendChild(cutsText);
      barsContainer.appendChild(wrap);

      lines.push('Barra #' + (idx + 1) + ': ' + joined + ' | Sobra: ' + Math.round(bar.remaining) + 'mm');
    });

    lastPlanText = lines.join('\n');
  }

  addBtn.addEventListener('click', function () {
    createRow(1000, 2);
    calculate();
  });

  barLenEl.addEventListener('input', calculate);
  kerfEl.addEventListener('input', calculate);

  copyBtn.addEventListener('click', function () {
    if (!lastPlanText) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(lastPlanText).then(function () {
        statusEl.textContent = 'Plano de corte copiado! Cole no WhatsApp ou imprima.';
      }).catch(function () {
        statusEl.textContent = 'Não foi possível copiar automaticamente.';
      });
    }
  });

  createRow(2100, 4);
  createRow(1450, 4);
  createRow(980, 6);
  calculate();
})();

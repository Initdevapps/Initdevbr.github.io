'use strict';

(function () {
  const profEl = document.getElementById('of-prof');
  const clienteEl = document.getElementById('of-cliente');
  const servicoEl = document.getElementById('of-servico');
  const moEl = document.getElementById('of-mo');
  const pecasEl = document.getElementById('of-pecas');
  const descEl = document.getElementById('of-desc');
  const sinalEl = document.getElementById('of-sinal');
  const validadeEl = document.getElementById('of-validade');

  const outTotal = document.getElementById('of-out-total');
  const outSinalVal = document.getElementById('of-out-sinal');
  const previewEl = document.getElementById('of-preview');
  const copyBtn = document.getElementById('of-copy');
  const waBtn = document.getElementById('of-wa');
  const statusEl = document.getElementById('of-status');

  function brl(n) {
    return 'R$ ' + n.toFixed(2).replace('.', ',');
  }

  function buildMessage() {
    const prof = (profEl.value || 'Prestador de Serviços').trim();
    const cliente = (clienteEl.value || 'Cliente').trim();
    const servico = (servicoEl.value || 'Serviço técnico').trim();
    const mo = Math.max(0, parseFloat(moEl.value) || 0);
    const pecas = Math.max(0, parseFloat(pecasEl.value) || 0);
    const desc = Math.max(0, parseFloat(descEl.value) || 0);
    const sinalPct = Math.max(0, Math.min(100, parseFloat(sinalEl.value) || 0));
    const validade = Math.max(1, parseInt(validadeEl.value, 10) || 7);

    const subtotal = mo + pecas;
    const total = Math.max(0, subtotal - desc);
    const sinalVal = total * (sinalPct / 100);
    const restante = total - sinalVal;

    outTotal.textContent = brl(total);
    outSinalVal.textContent = sinalPct > 0
      ? 'Sinal (' + sinalPct + '%): ' + brl(sinalVal) + ' · Na entrega: ' + brl(restante)
      : 'Pagamento integral na conclusão do serviço.';

    const lines = [
      '*ORÇAMENTO DE SERVIÇO*',
      'Profissional: ' + prof,
      'Cliente: ' + cliente,
      '',
      '*Serviço:* ' + servico,
      '• Mão de obra: ' + brl(mo),
      '• Peças / Materiais: ' + brl(pecas)
    ];

    if (desc > 0) {
      lines.push('• Desconto: -' + brl(desc));
    }

    lines.push('');
    lines.push('*TOTAL: ' + brl(total) + '*');

    if (sinalPct > 0) {
      lines.push('Condição: ' + sinalPct + '% de sinal (' + brl(sinalVal) + ') + ' + brl(restante) + ' na conclusão.');
    }

    lines.push('Validade da proposta: ' + validade + ' dias.');
    lines.push('');
    lines.push('Posso confirmar o agendamento?');

    const text = lines.join('\n');
    previewEl.value = text;
    waBtn.href = 'https://wa.me/?text=' + encodeURIComponent(text);
  }

  [profEl, clienteEl, servicoEl, moEl, pecasEl, descEl, sinalEl, validadeEl].forEach(function (el) {
    el.addEventListener('input', buildMessage);
    el.addEventListener('change', buildMessage);
  });

  copyBtn.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(previewEl.value).then(function () {
        statusEl.textContent = 'Orçamento copiado! Agora é só colar no WhatsApp do cliente.';
      }).catch(function () {
        statusEl.textContent = 'Selecione o texto acima e copie manualmente.';
      });
    }
  });

  buildMessage();
})();

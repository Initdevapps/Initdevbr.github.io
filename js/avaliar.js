    (function () {
      const params = new URLSearchParams(window.location.search);
      const appParam = (params.get('app') || '').toLowerCase().trim();
      const appMap = {
        manutcar: 'ManutCar',
        cadeiraecaixa: 'Cadeira & Caixa',
        fornoefila: 'Forno & Fila',
        costuraeprazo: 'Costura & Prazo',
        balcaoerota: 'Balcão & Rota',
        orcaefecha: 'Orça & Fecha',
        vidroeferro: 'Vidro & Ferro'
      };
      const appSelect = document.getElementById('app');
      if (appMap[appParam]) {
        appSelect.value = appMap[appParam];
      }

      let rating = 5;
      const starBtns = document.querySelectorAll('.star-btn');
      const starLabel = document.getElementById('star-label');

      function updateStars(val) {
        rating = val;
        starBtns.forEach((btn) => {
          const v = Number(btn.getAttribute('data-val'));
          btn.classList.toggle('active', v <= rating);
        });
        starLabel.textContent = `${rating}/5`;
      }

      starBtns.forEach((btn) => {
        btn.addEventListener('click', () => updateStars(Number(btn.getAttribute('data-val'))));
      });
      updateStars(5);

      const form = document.getElementById('feedback-form');
      const statusEl = document.getElementById('status');
      const submitBtn = document.getElementById('submit-btn');
      const formCard = document.getElementById('form-card');
      const loadedAt = Date.now();

      function escapeHtml(str) {
        return String(str || '').replace(/[&<>"']/g, (m) => ({
          '&': '&amp;',
          '<': '&lt;',
          '>': '&gt;',
          '"': '&quot;',
          "'": '&#39;'
        }[m]));
      }

      function renderSuccess(nome, app) {
        formCard.innerHTML = `
          <div class="success-box">
            <h2 class="mono">[OK] Feedback recebido!</h2>
            <p>Muito obrigado, <strong>${escapeHtml(nome)}</strong>! Sua opinião faz muita diferença para continuarmos evoluindo o <strong>${escapeHtml(app)}</strong>.</p>
            <a href="index.html" class="btn-ghost">Voltar para &gt; init --dev</a>
          </div>
        `;
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const app = appSelect.value.trim();
        const texto = document.getElementById('mensagem').value.trim();
        const nome = document.getElementById('nome').value.trim();
        const negocio = document.getElementById('negocio').value.trim();
        const autoriza = document.getElementById('autoriza').checked;
        const honey = (document.getElementById('honey')?.value || '').trim();

        if (!app || !texto || !nome) return;

        if (honey || Date.now() - loadedAt < 2000) {
          renderSuccess(nome, app);
          return;
        }

        submitBtn.disabled = true;
        submitBtn.textContent = 'Enviando...';
        statusEl.className = 'status mono ok';
        statusEl.textContent = '[..] Enviando seu feedback...';

        const today = new Date().toISOString().slice(0, 10);
        const jsonPronto = JSON.stringify({
          nome,
          negocio,
          app,
          nota: rating,
          texto,
          data: today
        }, null, 2);

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12000);

        try {
          const res = await fetch('https://formsubmit.co/ajax/065ebb8a49b13b70edb234e2fe0938a0', {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
              'Accept': 'application/json'
            },
            body: JSON.stringify({
              _subject: `Novo feedback (${rating}★) - ${app} - ${nome}`,
              _template: 'table',
              _captcha: 'false',
              _honey: '',
              app,
              nota: `${rating}/5`,
              nome,
              negocio: negocio || '(não informado)',
              autoriza_publicacao: autoriza ? 'SIM' : 'NÃO',
              mensagem: texto,
              json_para_feedbacks_json: jsonPronto
            })
          });

          clearTimeout(timeout);
          if (!res.ok) throw new Error('Erro no envio');

          renderSuccess(nome, app);
        } catch (err) {
          clearTimeout(timeout);
          statusEl.className = 'status mono err';
          statusEl.textContent = '[ERRO] Não foi possível enviar agora. Tente novamente em instantes.';
          submitBtn.disabled = false;
          submitBtn.textContent = 'Tentar novamente';
        }
      });
    })();

// Metricool analytics
(function () {
  function loadScript(a) {
    var b = document.getElementsByTagName('head')[0];
    var c = document.createElement('script');
    c.type = 'text/javascript';
    c.src = 'https://tracker.metricool.com/resources/be.js';
    c.onreadystatechange = a;
    c.onload = a;
    b.appendChild(c);
  }
  loadScript(function () {
    if (window.beTracker && typeof window.beTracker.t === 'function') {
      window.beTracker.t({ hash: '5d07780074505924dbbef76d99741e5' });
    }
  });
})();

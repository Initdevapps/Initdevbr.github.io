    (function () {
      const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const links = document.querySelectorAll('.cmd-link[data-cmds]');

      if (!prefersReducedMotion) {
        links.forEach((link, idx) => {
          const textEl = link.querySelector('.cmd-text');
          const cmds = (link.getAttribute('data-cmds') || '').split('|').filter(Boolean);
          if (!textEl || !cmds.length) return;

          let cmdIndex = 0;
          let charIndex = 0;
          let deleting = false;
          let paused = false;

          textEl.textContent = '';

          function loop() {
            if (paused) {
              setTimeout(loop, 200);
              return;
            }

            const current = cmds[cmdIndex];

            if (!deleting) {
              charIndex += 1;
              textEl.textContent = current.slice(0, charIndex);

              if (charIndex >= current.length) {
                deleting = true;
                setTimeout(loop, 2400);
                return;
              }
              setTimeout(loop, 45 + Math.random() * 45);
            } else {
              charIndex -= 1;
              textEl.textContent = current.slice(0, charIndex);

              if (charIndex <= 0) {
                deleting = false;
                cmdIndex = (cmdIndex + 1) % cmds.length;
                setTimeout(loop, 400);
                return;
              }
              setTimeout(loop, 24);
            }
          }

          link.addEventListener('mouseenter', () => {
            paused = true;
            textEl.textContent = cmds[0];
          });

          link.addEventListener('mouseleave', () => {
            cmdIndex = 0;
            charIndex = cmds[0].length;
            deleting = true;
            paused = false;
          });

          setTimeout(loop, idx * 450);
        });
      }

      /* Interactive "Crie seu app!" Terminal */
      const modal = document.getElementById('builder-modal');
      const body = document.getElementById('builder-body');
      const openBtn = document.getElementById('open-builder');
      const closeBtn = document.getElementById('close-builder');

      const state = { ramo: '', dor: '', controle: '', nome: '' };
      let genTimers = [];

      function clearGenTimers() {
        genTimers.forEach((id) => clearTimeout(id));
        genTimers = [];
      }

      const RAMOS = [
        'Eletricista / Técnico',
        'Pet Shop / Banho e Tosa',
        'Personal / Aulas',
        'Marcenaria / Reformas',
        'Jardinagem / Limpeza',
        'Fotografia / Eventos'
      ];

      const DORES = [
        'Agenda e horários',
        'Orçamentos e pedidos',
        'Controle de caixa',
        'Prazos e entregas',
        'Todos os itens acima'
      ];

      const CONTROLES = [
        'Caderno / papel',
        'WhatsApp',
        'Planilha',
        'De cabeça',
        'Um pouco de tudo'
      ];

      function openModal() {
        clearGenTimers();
        state.ramo = '';
        state.dor = '';
        state.controle = '';
        state.nome = '';
        modal.classList.add('open');
        document.body.style.overflow = 'hidden';
        renderStep1();
        closeBtn.focus();
      }

      function closeModal() {
        clearGenTimers();
        modal.classList.remove('open');
        document.body.style.overflow = '';
        openBtn.focus();
      }

      function renderHistory() {
        const lines = [];
        if (state.ramo) lines.push(`<div>$ ramo: <strong>${escapeHtml(state.ramo)}</strong></div>`);
        if (state.dor) lines.push(`<div>$ prioridade: <strong>${escapeHtml(state.dor)}</strong></div>`);
        if (state.controle) lines.push(`<div>$ controle_atual: <strong>${escapeHtml(state.controle)}</strong></div>`);
        if (state.nome) lines.push(`<div>$ negocio: <strong>${escapeHtml(state.nome)}</strong></div>`);
        return lines.length ? `<div class="term-history mono">${lines.join('')}</div>` : '';
      }

      function escapeHtml(str) {
        return str.replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
      }

      function renderStep1() {
        body.innerHTML = `
          <span class="term-step-label mono">// PASSO 1 DE 4</span>
          <div class="term-question">Qual é o seu ramo ou trabalho?</div>
          <div class="term-options">
            ${RAMOS.map((r) => `<button type="button" class="term-opt" data-ramo="${r}">${r}</button>`).join('')}
          </div>
          <div class="term-custom-row">
            <input type="text" class="term-input" id="custom-ramo" placeholder="Outro ramo? Digite aqui (ex: Fotógrafo)" maxlength="60" />
            <button type="button" class="btn btn-primary" id="custom-ramo-btn">Continuar</button>
          </div>
        `;
        body.querySelectorAll('[data-ramo]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.ramo = btn.getAttribute('data-ramo');
            renderStep2();
          });
        });
        const input = document.getElementById('custom-ramo');
        const go = () => {
          const val = (input.value || '').trim();
          if (!val) {
            input.focus();
            return;
          }
          state.ramo = val;
          renderStep2();
        };
        document.getElementById('custom-ramo-btn').addEventListener('click', go);
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      }

      function renderStep2() {
        body.innerHTML = `
          ${renderHistory()}
          <span class="term-step-label mono">// PASSO 2 DE 4</span>
          <div class="term-question">O que mais toma seu tempo hoje?</div>
          <div class="term-options">
            ${DORES.map((d) => `<button type="button" class="term-opt" data-dor="${d}">${d}</button>`).join('')}
          </div>
          <div class="term-actions">
            <button type="button" class="btn btn-ghost" id="back-step1">← Voltar</button>
          </div>
        `;
        body.querySelectorAll('[data-dor]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.dor = btn.getAttribute('data-dor');
            renderStep3();
          });
        });
        document.getElementById('back-step1').addEventListener('click', () => {
          state.dor = '';
          renderStep1();
        });
      }

      function renderStep3() {
        body.innerHTML = `
          ${renderHistory()}
          <span class="term-step-label mono">// PASSO 3 DE 4</span>
          <div class="term-question">Como você controla isso hoje?</div>
          <div class="term-options">
            ${CONTROLES.map((c) => `<button type="button" class="term-opt" data-ctrl="${c}">${c}</button>`).join('')}
          </div>
          <div class="term-actions">
            <button type="button" class="btn btn-ghost" id="back-step2">← Voltar</button>
          </div>
        `;
        body.querySelectorAll('[data-ctrl]').forEach((btn) => {
          btn.addEventListener('click', () => {
            state.controle = btn.getAttribute('data-ctrl');
            renderStep4();
          });
        });
        document.getElementById('back-step2').addEventListener('click', () => {
          state.controle = '';
          renderStep2();
        });
      }

      function renderStep4() {
        body.innerHTML = `
          ${renderHistory()}
          <span class="term-step-label mono">// PASSO 4 DE 4 (OPCIONAL)</span>
          <div class="term-question">Qual o nome do seu negócio ou o seu nome?</div>
          <div class="term-custom-row">
            <input type="text" class="term-input" id="biz-name" placeholder="Ex: Elétrica Silva, Pet da Ana..." maxlength="40" />
            <button type="button" class="btn btn-primary" id="biz-go">Gerar app!</button>
          </div>
          <div class="term-actions">
            <button type="button" class="btn btn-ghost" id="back-step3">← Voltar</button>
            <button type="button" class="btn btn-ghost" id="biz-skip">Pular esta etapa</button>
          </div>
        `;
        const input = document.getElementById('biz-name');
        input.focus();
        const go = () => {
          state.nome = (input.value || '').trim();
          renderGenerating();
        };
        document.getElementById('biz-go').addEventListener('click', go);
        document.getElementById('back-step3').addEventListener('click', () => {
          state.nome = '';
          renderStep3();
        });
        document.getElementById('biz-skip').addEventListener('click', () => {
          state.nome = '';
          renderGenerating();
        });
        input.addEventListener('keydown', (e) => { if (e.key === 'Enter') go(); });
      }

      function buildBlueprint() {
        const baseName = state.nome || state.ramo;
        const slug = baseName
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'meu-negocio';

        const screensByDor = {
          'Agenda e horários': [
            'Agenda do dia em 1 toque (sem conflito de horário)',
            'Cadastro rápido de clientes com histórico de atendimentos',
            'Lembrete pronto para enviar no WhatsApp do cliente',
            'Resumo simples do que entrou no caixa hoje'
          ],
          'Orçamentos e pedidos': [
            'Gerador de orçamento rápido direto do celular',
            'Lista de pedidos abertos, aprovados e concluídos',
            'Cadastro de serviços/produtos com preço salvo',
            'Controle de sinais recebidos e valores a cobrar'
          ],
          'Controle de caixa': [
            'Lançamento de entrada e saída em menos de 5 segundos',
            'Saldo real do dia, da semana e do mês na tela inicial',
            'Alertas de contas a receber e clientes pendentes',
            'Separação clara entre dinheiro pessoal e do negócio'
          ],
          'Prazos e entregas': [
            'Fila visual do que vence hoje, amanhã e na semana',
            'Status de cada pedido (na fila, em produção, pronto)',
            'Histórico do cliente com observações de cada entrega',
            'Fechamento rápido do dia sem perder nenhum prazo'
          ],
          'Todos os itens acima': [
            'Agenda do dia e fila de prazos na mesma tela inicial',
            'Orçamentos e pedidos registrados em poucos toques',
            'Controle de caixa simples (entradas, saídas e a receber)',
            'Histórico completo de clientes sem depender de papel ou WhatsApp'
          ]
        };

        const screens = screensByDor[state.dor] || screensByDor['Controle de caixa'];
        const dorTexto = state.dor === 'Todos os itens acima'
          ? 'agenda, pedidos, prazos e caixa em um só lugar'
          : `"${state.dor.toLowerCase()}"`;
        const pitch = `Segundo levantamentos do Sebrae, a falta de controle simples no dia a dia está entre os maiores gargalos de autônomos e MEIs. Quem trabalha com ${state.ramo} e ainda depende de ${state.controle.toLowerCase()} acaba perdendo tempo e dinheiro em retrabalho. Um PWA leve da > init --dev resolve ${dorTexto} direto no seu celular, sem mensalidade pesada e sem complicação.`;

        return { slug, screens, pitch };
      }

      function renderGenerating() {
        clearGenTimers();
        body.innerHTML = `
          ${renderHistory()}
          <div class="term-log mono" id="gen-log">
            <div>[1/4] analisando rotina de ${escapeHtml(state.ramo)}...</div>
          </div>
          <div class="term-progress"><div class="term-progress-bar" id="gen-bar"></div></div>
        `;
        const log = document.getElementById('gen-log');
        const bar = document.getElementById('gen-bar');
        genTimers.push(setTimeout(() => { bar.style.width = '25%'; }, 60));
        genTimers.push(setTimeout(() => {
          log.innerHTML += `<div>[2/4] montando telas essenciais para ${escapeHtml(state.dor.toLowerCase())}...</div>`;
          bar.style.width = '55%';
        }, 780));
        genTimers.push(setTimeout(() => {
          log.innerHTML += `<div>[3/4] gerando interface mobile leve (PWA)...</div>`;
          bar.style.width = '82%';
        }, 1620));
        genTimers.push(setTimeout(() => {
          log.innerHTML += `<div>[4/4] preparando prévia interativa... [OK]</div>`;
          bar.style.width = '100%';
        }, 2400));
        genTimers.push(setTimeout(renderResult, 3100));
      }

      function buildPreviewTabs() {
        const raw = `${state.ramo} ${state.nome}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const ramo = escapeHtml(state.ramo);

        const profiles = [
          {
            match: /churras|espeto|espetinho|lanch|hamburg|pizza|acai|pastel|salgado|doce|bolo|cafe|restaur|bar|comida|bebida|padaria|sorvet/,
            tabs: [
              {
                label: 'Pedidos',
                html: `
                  <div class="phone-kpi"><span>Fila do balcão</span><strong class="mono">6 pedidos</strong></div>
                  <div class="phone-item"><span>#18 • 4 un. + acomp.</span><span class="phone-pill mono">Preparando</span></div>
                  <div class="phone-item"><span>#19 • Combo completo</span><span class="phone-pill mono">Pronto</span></div>
                  <div class="phone-item"><span>#20 • Retirada balcão</span><span class="phone-pill mono">Na fila</span></div>
                `
              },
              {
                label: 'Cardápio',
                html: `
                  <div class="phone-kpi"><span>Itens ativos</span><strong class="mono">14 itens</strong></div>
                  <div class="phone-item"><span>Mais pedido da noite</span><span class="phone-pill mono">R$ 24,00</span></div>
                  <div class="phone-item"><span>Combo família</span><span class="phone-pill mono">R$ 58,00</span></div>
                  <div class="phone-item"><span>Bebidas • Estoque OK</span><span class="phone-pill mono">18 un.</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Vendas de hoje</span><strong class="mono">R$ 890,00</strong></div>
                  <div class="phone-item"><span>Pix / Cartão</span><span class="phone-pill mono">+ R$ 710</span></div>
                  <div class="phone-item"><span>Dinheiro no caixa</span><span class="phone-pill mono">+ R$ 180</span></div>
                  <div class="phone-item"><span>Insumos do dia</span><span class="phone-pill mono">- R$ 240</span></div>
                `
              }
            ]
          },
          {
            match: /personal|aula|professor|ingles|musica|pilates|yoga|treino|academia|reforco|instrutor/,
            tabs: [
              {
                label: 'Agenda',
                html: `
                  <div class="phone-kpi"><span>Aulas de hoje</span><strong class="mono">6 alunos</strong></div>
                  <div class="phone-item"><span>07:00 • Lucas (Treino A)</span><span class="phone-pill mono">Confirmado</span></div>
                  <div class="phone-item"><span>08:30 • Carla (Avaliação)</span><span class="phone-pill mono">Em breve</span></div>
                  <div class="phone-item"><span>18:00 • Bruno (Renovação)</span><span class="phone-pill mono">Lembrar</span></div>
                `
              },
              {
                label: 'Alunos',
                html: `
                  <div class="phone-kpi"><span>Alunos ativos</span><strong class="mono">22 ativos</strong></div>
                  <div class="phone-item"><span>Lucas M. • Plano 3x/sem</span><span class="phone-pill mono">Em dia</span></div>
                  <div class="phone-item"><span>Carla S. • Vence dia 20</span><span class="phone-pill mono">Cobrar</span></div>
                  <div class="phone-item"><span>+ Novo aluno / ficha</span><span class="phone-pill mono">+ Add</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Recebido no mês</span><strong class="mono">R$ 4.850</strong></div>
                  <div class="phone-item"><span>Mensalidades pagas</span><span class="phone-pill mono">19 / 22</span></div>
                  <div class="phone-item"><span>A receber esta semana</span><span class="phone-pill mono">R$ 720</span></div>
                  <div class="phone-item"><span>Avulsos / avaliações</span><span class="phone-pill mono">+ R$ 350</span></div>
                `
              }
            ]
          },
          {
            match: /eletric|tecnico|encanad|ar condic|climatiz|manutenc|reparo|instalac|refriger/,
            tabs: [
              {
                label: 'Chamados',
                html: `
                  <div class="phone-kpi"><span>Serviços de hoje</span><strong class="mono">4 visitas</strong></div>
                  <div class="phone-item"><span>09:30 • Troca disjuntor</span><span class="phone-pill mono">Confirmado</span></div>
                  <div class="phone-item"><span>14:00 • Visita técnica</span><span class="phone-pill mono">Em rota</span></div>
                  <div class="phone-item"><span>16:30 • Instalação padrão</span><span class="phone-pill mono">Agendado</span></div>
                `
              },
              {
                label: 'Orçamentos',
                html: `
                  <div class="phone-kpi"><span>Orçamentos abertos</span><strong class="mono">3 ativos</strong></div>
                  <div class="phone-item"><span>Apto 302 • Quadro novo</span><span class="phone-pill mono">Aprovado</span></div>
                  <div class="phone-item"><span>Loja Centro • Revisão</span><span class="phone-pill mono">Aguardando</span></div>
                  <div class="phone-item"><span>+ Gerar orçamento Pix</span><span class="phone-pill mono">+ Novo</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Saldo do dia</span><strong class="mono">R$ 680,00</strong></div>
                  <div class="phone-item"><span>Mão de obra recebida</span><span class="phone-pill mono">+ R$ 520</span></div>
                  <div class="phone-item"><span>A receber na entrega</span><span class="phone-pill mono">R$ 260</span></div>
                  <div class="phone-item"><span>Materiais / peças</span><span class="phone-pill mono">- R$ 110</span></div>
                `
              }
            ]
          },
          {
            match: /pet|banho|tosa|cachorr|gato|veterin|dog/,
            tabs: [
              {
                label: 'Banho',
                html: `
                  <div class="phone-kpi"><span>Agenda pet hoje</span><strong class="mono">8 pets</strong></div>
                  <div class="phone-item"><span>09:00 • Thor (Banho+Tosa)</span><span class="phone-pill mono">Pronto</span></div>
                  <div class="phone-item"><span>10:30 • Mel (Banho)</span><span class="phone-pill mono">No banho</span></div>
                  <div class="phone-item"><span>14:00 • Bob (Tosa hig.)</span><span class="phone-pill mono">Agendado</span></div>
                `
              },
              {
                label: 'Pacotes',
                html: `
                  <div class="phone-kpi"><span>Pacotes mensais</span><strong class="mono">16 ativos</strong></div>
                  <div class="phone-item"><span>Thor • 3/4 banhos usados</span><span class="phone-pill mono">Renovar</span></div>
                  <div class="phone-item"><span>Avisar tutor no WhatsApp</span><span class="phone-pill mono">1 toque</span></div>
                  <div class="phone-item"><span>+ Cadastrar novo pet</span><span class="phone-pill mono">+ Add</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Caixa do dia</span><strong class="mono">R$ 740,00</strong></div>
                  <div class="phone-item"><span>Banhos e tosas</span><span class="phone-pill mono">+ R$ 560</span></div>
                  <div class="phone-item"><span>Ração / acessórios</span><span class="phone-pill mono">+ R$ 180</span></div>
                  <div class="phone-item"><span>Pacotes a receber</span><span class="phone-pill mono">R$ 240</span></div>
                `
              }
            ]
          },
          {
            match: /marcen|reform|pedreir|pintor|gesso|obra|moveis|serralh|vidrac/,
            tabs: [
              {
                label: 'Obras',
                html: `
                  <div class="phone-kpi"><span>Projetos ativos</span><strong class="mono">3 obras</strong></div>
                  <div class="phone-item"><span>Armário cozinha • Silva</span><span class="phone-pill mono">Em corte</span></div>
                  <div class="phone-item"><span>Medição Apto 402 • 15h</span><span class="phone-pill mono">Hoje</span></div>
                  <div class="phone-item"><span>Instalação painel • Sex</span><span class="phone-pill mono">No prazo</span></div>
                `
              },
              {
                label: 'Orçamentos',
                html: `
                  <div class="phone-kpi"><span>Propostas enviadas</span><strong class="mono">5 abertas</strong></div>
                  <div class="phone-item"><span>Closet casal • R$ 4.200</span><span class="phone-pill mono">Sinal 50%</span></div>
                  <div class="phone-item"><span>Reforma sala • R$ 1.850</span><span class="phone-pill mono">Aprovar</span></div>
                  <div class="phone-item"><span>+ Novo orçamento</span><span class="phone-pill mono">+ Criar</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Saldo projetos</span><strong class="mono">R$ 3.450</strong></div>
                  <div class="phone-item"><span>Sinais recebidos</span><span class="phone-pill mono">+ R$ 2.100</span></div>
                  <div class="phone-item"><span>Saldo na entrega</span><span class="phone-pill mono">R$ 2.100</span></div>
                  <div class="phone-item"><span>Material comprado</span><span class="phone-pill mono">- R$ 980</span></div>
                `
              }
            ]
          },
          {
            match: /jardin|limpez|diarist|faxin|piscin|dedetiz/,
            tabs: [
              {
                label: 'Visitas',
                html: `
                  <div class="phone-kpi"><span>Roteiro de hoje</span><strong class="mono">3 locais</strong></div>
                  <div class="phone-item"><span>08:30 • Casa Jardins</span><span class="phone-pill mono">Concluído</span></div>
                  <div class="phone-item"><span>13:30 • Condomínio Sul</span><span class="phone-pill mono">Em aberto</span></div>
                  <div class="phone-item"><span>Amanhã • Retorno 15d</span><span class="phone-pill mono">Confirmar</span></div>
                `
              },
              {
                label: 'Clientes',
                html: `
                  <div class="phone-kpi"><span>Fixos e avulsos</span><strong class="mono">19 clientes</strong></div>
                  <div class="phone-item"><span>Dona Helena • Quinzenal</span><span class="phone-pill mono">Fixo</span></div>
                  <div class="phone-item"><span>Cond. Sul • Mensal</span><span class="phone-pill mono">Contrato</span></div>
                  <div class="phone-item"><span>+ Agendar retorno</span><span class="phone-pill mono">+ Add</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Semana atual</span><strong class="mono">R$ 1.320</strong></div>
                  <div class="phone-item"><span>Recebido via Pix</span><span class="phone-pill mono">+ R$ 1.050</span></div>
                  <div class="phone-item"><span>A receber hoje</span><span class="phone-pill mono">R$ 270</span></div>
                  <div class="phone-item"><span>Produtos / combustível</span><span class="phone-pill mono">- R$ 140</span></div>
                `
              }
            ]
          },
          {
            match: /foto|video|evento|casament|buffet|dj|decorac|film/,
            tabs: [
              {
                label: 'Eventos',
                html: `
                  <div class="phone-kpi"><span>Próximos eventos</span><strong class="mono">4 datas</strong></div>
                  <div class="phone-item"><span>Sáb 19h • 15 anos Júlia</span><span class="phone-pill mono">Confirmado</span></div>
                  <div class="phone-item"><span>Dom 10h • Ensaio família</span><span class="phone-pill mono">Sinal OK</span></div>
                  <div class="phone-item"><span>Próx. Sáb • Casamento</span><span class="phone-pill mono">Checklist</span></div>
                `
              },
              {
                label: 'Entregas',
                html: `
                  <div class="phone-kpi"><span>Prazos de entrega</span><strong class="mono">3 galerias</strong></div>
                  <div class="phone-item"><span>Ensaio Marina • 100%</span><span class="phone-pill mono">Enviar link</span></div>
                  <div class="phone-item"><span>Casamento Pedro • 70%</span><span class="phone-pill mono">Em edição</span></div>
                  <div class="phone-item"><span>Álbum impresso • Dia 24</span><span class="phone-pill mono">No prazo</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Mês atual</span><strong class="mono">R$ 5.400</strong></div>
                  <div class="phone-item"><span>Sinais recebidos</span><span class="phone-pill mono">+ R$ 2.800</span></div>
                  <div class="phone-item"><span>Saldo na entrega</span><span class="phone-pill mono">R$ 2.600</span></div>
                  <div class="phone-item"><span>Custos de produção</span><span class="phone-pill mono">- R$ 450</span></div>
                `
              }
            ]
          },
          {
            match: /psicolog|dentist|fisio|nutri|clinic|terap|massag|saude|medic|podolog/,
            tabs: [
              {
                label: 'Agenda',
                html: `
                  <div class="phone-kpi"><span>Consultas de hoje</span><strong class="mono">7 horários</strong></div>
                  <div class="phone-item"><span>09:00 • Fernanda R.</span><span class="phone-pill mono">Confirmada</span></div>
                  <div class="phone-item"><span>10:30 • Marcos V.</span><span class="phone-pill mono">1ª sessão</span></div>
                  <div class="phone-item"><span>14:00 • Lembrete Whats</span><span class="phone-pill mono">Enviar</span></div>
                `
              },
              {
                label: 'Pacientes',
                html: `
                  <div class="phone-kpi"><span>Prontuário rápido</span><strong class="mono">34 ativos</strong></div>
                  <div class="phone-item"><span>Fernanda • Retorno sem.</span><span class="phone-pill mono">Em dia</span></div>
                  <div class="phone-item"><span>Histórico de sessões</span><span class="phone-pill mono">1 toque</span></div>
                  <div class="phone-item"><span>+ Novo paciente</span><span class="phone-pill mono">+ Add</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Recebido hoje</span><strong class="mono">R$ 980,00</strong></div>
                  <div class="phone-item"><span>Sessões particulares</span><span class="phone-pill mono">+ R$ 840</span></div>
                  <div class="phone-item"><span>Pacotes pendentes</span><span class="phone-pill mono">R$ 320</span></div>
                  <div class="phone-item"><span>Recibo pronto</span><span class="phone-pill mono">Gerar</span></div>
                `
              }
            ]
          },
          {
            match: /oficina|mecan|funilar|lava|jato|moto|auto|borrach/,
            tabs: [
              {
                label: 'Pátio',
                html: `
                  <div class="phone-kpi"><span>Veículos no pátio</span><strong class="mono">5 OS</strong></div>
                  <div class="phone-item"><span>Onix • Revisão + Freio</span><span class="phone-pill mono">Em serviço</span></div>
                  <div class="phone-item"><span>HB20 • Higienização</span><span class="phone-pill mono">Pronto</span></div>
                  <div class="phone-item"><span>CG 160 • Troca óleo</span><span class="phone-pill mono">Aguardando</span></div>
                `
              },
              {
                label: 'Orçamentos',
                html: `
                  <div class="phone-kpi"><span>Aprovação rápida</span><strong class="mono">2 abertos</strong></div>
                  <div class="phone-item"><span>Enviar OS no WhatsApp</span><span class="phone-pill mono">1 toque</span></div>
                  <div class="phone-item"><span>Histórico por placa</span><span class="phone-pill mono">Salvo</span></div>
                  <div class="phone-item"><span>+ Nova ordem (OS)</span><span class="phone-pill mono">+ Abrir</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Faturamento hoje</span><strong class="mono">R$ 1.240</strong></div>
                  <div class="phone-item"><span>Serviços finalizados</span><span class="phone-pill mono">+ R$ 960</span></div>
                  <div class="phone-item"><span>A receber na retirada</span><span class="phone-pill mono">R$ 280</span></div>
                  <div class="phone-item"><span>Peças / insumos</span><span class="phone-pill mono">- R$ 310</span></div>
                `
              }
            ]
          },
          {
            match: /loja|roupa|brecho|acessor|venda|sacoleir|cosmet|perfum|calca|tenis/,
            tabs: [
              {
                label: 'Vendas',
                html: `
                  <div class="phone-kpi"><span>Vendas de hoje</span><strong class="mono">9 pedidos</strong></div>
                  <div class="phone-item"><span>#42 • Juliana (Pix)</span><span class="phone-pill mono">Pago</span></div>
                  <div class="phone-item"><span>#43 • Entrega motoboy</span><span class="phone-pill mono">Separado</span></div>
                  <div class="phone-item"><span>#44 • Fiado / parcela</span><span class="phone-pill mono">Dia 25</span></div>
                `
              },
              {
                label: 'Estoque',
                html: `
                  <div class="phone-kpi"><span>Produtos ativos</span><strong class="mono">64 itens</strong></div>
                  <div class="phone-item"><span>Alerta: 3 itens acabando</span><span class="phone-pill mono">Repor</span></div>
                  <div class="phone-item"><span>Catálogo p/ WhatsApp</span><span class="phone-pill mono">Pronto</span></div>
                  <div class="phone-item"><span>+ Cadastrar produto</span><span class="phone-pill mono">+ Add</span></div>
                `
              },
              {
                label: 'Caixa',
                html: `
                  <div class="phone-kpi"><span>Caixa do dia</span><strong class="mono">R$ 1.180</strong></div>
                  <div class="phone-item"><span>Recebido à vista</span><span class="phone-pill mono">+ R$ 890</span></div>
                  <div class="phone-item"><span>Parcelas a receber</span><span class="phone-pill mono">R$ 540</span></div>
                  <div class="phone-item"><span>Reposição estoque</span><span class="phone-pill mono">- R$ 320</span></div>
                `
              }
            ]
          }
        ];

        const matched = profiles.find((p) => p.match.test(raw));
        if (matched) return matched.tabs;

        return [
          {
            label: 'Hoje',
            html: `
              <div class="phone-kpi"><span>Rotina • ${ramo}</span><strong class="mono">4 ativos</strong></div>
              <div class="phone-item"><span>09:30 • Atendimento #104</span><span class="phone-pill mono">Confirmado</span></div>
              <div class="phone-item"><span>14:00 • Serviço / Entrega #105</span><span class="phone-pill mono">No prazo</span></div>
              <div class="phone-item"><span>16:30 • Orçamento pendente</span><span class="phone-pill mono">Aprovar</span></div>
            `
          },
          {
            label: 'Clientes',
            html: `
              <div class="phone-kpi"><span>Base • ${ramo}</span><strong class="mono">38 salvos</strong></div>
              <div class="phone-item"><span>Carlos M. • Último: ontem</span><span class="phone-pill mono">WhatsApp</span></div>
              <div class="phone-item"><span>Ana Paula • Retorno em 7d</span><span class="phone-pill mono">VIP</span></div>
              <div class="phone-item"><span>+ Novo cliente em 1 toque</span><span class="phone-pill mono">+ Add</span></div>
            `
          },
          {
            label: 'Caixa',
            html: `
              <div class="phone-kpi"><span>Saldo do dia</span><strong class="mono">R$ 640,00</strong></div>
              <div class="phone-item"><span>Recebido via Pix</span><span class="phone-pill mono">+ R$ 480</span></div>
              <div class="phone-item"><span>A receber hoje</span><span class="phone-pill mono">R$ 160</span></div>
              <div class="phone-item"><span>Custos do dia</span><span class="phone-pill mono">- R$ 75</span></div>
            `
          }
        ];
      }

      function renderResult() {
        const bp = buildBlueprint();
        const tabs = buildPreviewTabs();
        const appTitle = state.nome ? escapeHtml(state.nome) : escapeHtml(bp.slug);
        body.innerHTML = `
          ${renderHistory()}
          <div class="phone-wrap">
            <div class="phone-frame" aria-label="Prévia interativa do aplicativo">
              <div class="phone-notch"></div>
              <div class="phone-topbar mono">
                <span class="phone-appname">&gt; ${appTitle}</span>
                <span class="phone-live">● PWA</span>
              </div>
              <div class="phone-screen" id="phone-screen">${tabs[0].html}</div>
              <div class="phone-tabs">
                ${tabs.map((t, i) => `<button type="button" class="phone-tab mono${i === 0 ? ' active' : ''}" data-tab="${i}">${t.label}</button>`).join('')}
              </div>
            </div>
          </div>
          <div class="result-box">
            <h4 class="mono">$ ./${escapeHtml(bp.slug)} --telas-principais</h4>
            <ul class="result-screens">
              ${bp.screens.map((s) => `<li>${escapeHtml(s)}</li>`).join('')}
            </ul>
          </div>
          <div class="result-box">
            <h4 class="mono">// por que isso muda o seu jogo</h4>
            <p class="result-pitch">${escapeHtml(bp.pitch).replace('&gt; init --dev', '<span class="brand-inline mono">&gt; init --dev</span>')}</p>
          </div>
          <form class="send-form" id="idea-form">
            <input type="text" name="_honey" id="idea-honey" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0;pointer-events:none;" />
            <input type="text" class="term-input" id="idea-contact" placeholder="Seu WhatsApp ou e-mail (para te avisarmos quando sair)" required />
            <div class="send-status mono" id="send-status"></div>
            <div class="term-actions">
              <button type="submit" class="btn btn-primary" id="send-btn">Enviar essa ideia para a &gt; init --dev</button>
              <button type="button" class="btn btn-ghost" id="restart-btn">Fazer outro</button>
            </div>
          </form>
        `;

        const screenEl = document.getElementById('phone-screen');
        body.querySelectorAll('.phone-tab').forEach((tabBtn) => {
          tabBtn.addEventListener('click', () => {
            const idx = Number(tabBtn.getAttribute('data-tab'));
            body.querySelectorAll('.phone-tab').forEach((b) => b.classList.remove('active'));
            tabBtn.classList.add('active');
            screenEl.innerHTML = tabs[idx].html;
          });
        });

        document.getElementById('restart-btn').addEventListener('click', openModal);

        document.getElementById('idea-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const contact = (document.getElementById('idea-contact').value || '').trim();
          const honey = (document.getElementById('idea-honey')?.value || '').trim();
          const statusEl = document.getElementById('send-status');
          const sendBtn = document.getElementById('send-btn');

          if (honey) {
            statusEl.className = 'send-status mono ok';
            statusEl.textContent = '[OK] Ideia enviada com sucesso para contato@initdevbr.com.br! Obrigado.';
            sendBtn.disabled = true;
            sendBtn.textContent = 'Enviado ✓';
            return;
          }

          sendBtn.disabled = true;
          sendBtn.textContent = 'Enviando...';
          statusEl.className = 'send-status mono ok';
          statusEl.textContent = '[..] Enviando sua ideia direto para contato@initdevbr.com.br...';

          const controller = new AbortController();
          const reqTimeout = setTimeout(() => controller.abort(), 12000);

          try {
            const res = await fetch('https://formsubmit.co/ajax/065ebb8a49b13b70edb234e2fe0938a0', {
              method: 'POST',
              signal: controller.signal,
              headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
              },
              body: JSON.stringify({
                _subject: `Nova ideia de PWA: ${state.nome || state.ramo}`,
                _template: 'table',
                _captcha: 'false',
                _honey: '',
                nome_negocio: state.nome || '(não informado)',
                ramo: state.ramo,
                maior_dor: state.dor,
                controle_atual: state.controle,
                contato_interessado: contact,
                telas_sugeridas: bp.screens.join(' | ')
              })
            });

            clearTimeout(reqTimeout);
            if (!res.ok) throw new Error('Falha no envio');
            statusEl.className = 'send-status mono ok';
            statusEl.textContent = '[OK] Ideia enviada com sucesso para contato@initdevbr.com.br! Obrigado.';
            sendBtn.textContent = 'Enviado ✓';
          } catch (err) {
            clearTimeout(reqTimeout);
            statusEl.className = 'send-status mono err';
            statusEl.textContent = '[ERRO] Não foi possível enviar agora. Tente novamente em instantes.';
            sendBtn.disabled = false;
            sendBtn.textContent = 'Tentar novamente';
          }
        });
      }

      openBtn.addEventListener('click', openModal);
      closeBtn.addEventListener('click', closeModal);
      modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
      });
    })();

    (function () {
      const yearEl = document.getElementById('copy-year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();

      const container = document.getElementById('feedbacks-container');
      const cta = document.getElementById('feedbacks-cta');
      if (!container) return;

      function esc(str) {
        return String(str || '')
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function renderEmpty() {
        container.innerHTML = `
          <div class="feedback-empty">
            <p>Já está usando o ManutCar, Cadeira &amp; Caixa, Forno &amp; Fila, Costura &amp; Prazo, Balcão &amp; Rota, Orça &amp; Fecha ou Vidro &amp; Ferro? Conte como tem sido na prática — os melhores relatos aparecem aqui.</p>
            <a href="avaliar.html" class="btn btn-primary btn-sm">Enviar meu feedback</a>
          </div>
        `;
      }

      fetch('feedbacks.json', { cache: 'no-cache' })
        .then((res) => (res.ok ? res.json() : []))
        .then((items) => {
          if (!Array.isArray(items) || items.length === 0) {
            renderEmpty();
            return;
          }

          container.innerHTML = `<div class="feedback-grid">${items.map((item) => {
            const nota = Math.max(1, Math.min(5, Number(item.nota) || 5));
            const stars = '★'.repeat(nota) + '☆'.repeat(5 - nota);
            return `
              <article class="feedback-card">
                <div>
                  <div class="feedback-top">
                    <span class="feedback-stars" aria-label="${nota} de 5 estrelas">${stars}</span>
                    ${item.app ? `<span class="feedback-app mono">${esc(item.app)}</span>` : ''}
                  </div>
                  <p class="feedback-text" style="margin-top:14px;">“${esc(item.texto)}”</p>
                </div>
                <div class="feedback-author">
                  <strong>${esc(item.nome)}</strong>
                  ${item.negocio ? `<span>${esc(item.negocio)}</span>` : ''}
                </div>
              </article>
            `;
          }).join('')}</div>`;
          if (cta) cta.style.display = 'flex';
        })
        .catch(renderEmpty);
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

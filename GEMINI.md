# GEMINI — Guardião do Site (`initdevbr.com.br`)

## Contexto
- Site institucional e portfólio oficial da **`> init --dev`** (GitHub Pages: `initdevbr.github.io` → `https://initdevbr.com.br`).
- Stack: HTML5 + CSS puro + JS vanilla (zero build, zero dependências externas além de Google Fonts).

## Guardião de Escopo / Anti-Delírio
- **Faça apenas o que foi pedido**: não redesenhe layout, paleta (`#080b0e` / `#00ff41`), fontes ou o modal `> Crie seu app!` sem solicitação explícita.
- **Zero dependências / zero build**: manter arquivos estáticos puros.
- **PT-BR acentuado em UTF-8** em toda string visível ao usuário.

## Checklist Obrigatório ao Adicionar um Novo App
Sempre que um novo PWA entrar no portfólio, preferir o script automatizado `.\adicionar-app.ps1 -JsonPath "..\<App>\marketing\site-card.json"` (ou atualizar manualmente **todos** os pontos abaixo no mesmo commit):

1. **`index.html`**:
   - `<meta name="description" ...>` → incluir o nome do novo app na lista.
   - `<meta property="og:description" ...>` → incluir o nome do novo app na lista.
   - **Hero `.terminal-strip`** → atualizar `<code>N PWAs ativos no portfólio</code>` para o total exato `N`.
   - **Título da seção `#apps`** → atualizar `<h2><Extenso> ferramentas, <extenso> rotinas reais</h2>` para o total exato `N`.
   - **Grid `.grid-2`** → adicionar `<article class="card">` numerado (`0N // CATEGORIA`), ícone SVG `18×18`, `<h3>`, descrição curta, 3 `<li>` em `.features` e link `.cmd-link` com `href`, `data-cmds` e `aria-label`.
   - **Estado vazio de feedbacks (`renderEmpty()`)** → incluir o nome do novo app na frase.
2. **`avaliar.html`**:
   - Adicionar `<option value="Nome do App">Nome do App — Descrição curta</option>` no `<select id="app">`.
   - Adicionar `<slug>: 'Nome do App'` no objeto `appMap` do `<script>`.
3. **`termos.html`**:
   - Incluir o nome do novo app na cláusula **1. Aceitação**.
   - Atualizar a data em `Última atualização: DD de <mês> de AAAA`.

## Auditoria Obrigatória Antes de Concluir
Rodar no PowerShell para confirmar que o número de `<article class="card">` bate com o texto da hero e do título do portfólio:

```powershell
$cards = (Select-String -Path index.html -Pattern '<article class="card">').Count
Write-Host "Total de cards em index.html: $cards"
Select-String -Path index.html -Pattern 'PWAs ativos no portfólio|ferramentas, .* rotinas reais'
```

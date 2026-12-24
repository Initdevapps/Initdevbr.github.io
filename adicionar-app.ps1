<#
.SYNOPSIS
    Adiciona um novo PWA ao portfólio initdevbr.com.br a partir do arquivo marketing/site-card.json do app.

.EXAMPLE
    .\adicionar-app.ps1 -JsonPath "..\MeuNovoApp\marketing\site-card.json"
    .\adicionar-app.ps1 -JsonPath "..\MeuNovoApp\marketing\site-card.json" -DryRun
#>
param(
    [Parameter(Mandatory = $true)]
    [string]$JsonPath,

    [switch]$DryRun
)

$ErrorActionPreference = 'Stop'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Escape-Html([string]$text) {
    if ($null -eq $text) { return '' }
    return $text.Replace('&', '&amp;').Replace('<', '&lt;').Replace('>', '&gt;').Replace('"', '&quot;')
}

function Escape-JsSingle([string]$text) {
    if ($null -eq $text) { return '' }
    return $text.Replace('\', '\\').Replace("'", "\'")
}

function Get-NumeroExtenso([int]$n) {
    $mapa = @{
        1 = 'uma'; 2 = 'duas'; 3 = 'três'; 4 = 'quatro'; 5 = 'cinco';
        6 = 'seis'; 7 = 'sete'; 8 = 'oito'; 9 = 'nove'; 10 = 'dez';
        11 = 'onze'; 12 = 'doze'; 13 = 'treze'; 14 = 'quatorze'; 15 = 'quinze';
        16 = 'dezesseis'; 17 = 'dezessete'; 18 = 'dezoito'; 19 = 'dezenove'; 20 = 'vinte'
    }
    if ($mapa.ContainsKey($n)) { return $mapa[$n] }
    return "$n"
}

function Get-MesPtBr([int]$m) {
    $meses = @('', 'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro')
    return $meses[$m]
}

if (-not (Test-Path -LiteralPath $JsonPath)) {
    throw "Arquivo não encontrado: $JsonPath"
}

$resolvedJson = (Resolve-Path -LiteralPath $JsonPath).Path
$app = [System.IO.File]::ReadAllText($resolvedJson, $utf8NoBom) | ConvertFrom-Json

foreach ($campo in @('slug', 'nome', 'url', 'tag', 'descricao', 'features', 'cmds', 'avaliar_label')) {
    if (-not $app.$campo) {
        throw "Campo obrigatório ausente em site-card.json: $campo"
    }
}

$root = $PSScriptRoot
$indexPath = Join-Path $root 'index.html'
$avaliarPath = Join-Path $root 'avaliar.html'
$termosPath = Join-Path $root 'termos.html'

$indexHtml = [System.IO.File]::ReadAllText($indexPath, $utf8NoBom)
$avaliarHtml = [System.IO.File]::ReadAllText($avaliarPath, $utf8NoBom)
$termosHtml = [System.IO.File]::ReadAllText($termosPath, $utf8NoBom)

if ($indexHtml -match [regex]::Escape($app.url)) {
    throw "A URL '$($app.url)' já existe em index.html. Abortando para evitar duplicidade."
}

$cardsAtuais = ([regex]::Matches($indexHtml, '<article class="card">')).Count
$novoTotal = $cardsAtuais + 1
$numPad = $novoTotal.ToString('00')
$extensoLow = Get-NumeroExtenso $novoTotal
$extensoCap = $extensoLow.Substring(0, 1).ToUpper() + $extensoLow.Substring(1)

$nomeHtml = Escape-Html $app.nome
$tagHtml = Escape-Html ($app.tag.ToUpper())
$descHtml = Escape-Html $app.descricao
$avaliarLabelHtml = Escape-Html $app.avaliar_label
$cmdsJoined = Escape-Html ($app.cmds -join '|')
$cmdFirst = Escape-Html $app.cmds[0]

$iconeSvg = if ($app.icone_svg) {
    $app.icone_svg
} else {
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M3 9h18"/></svg>'
}

$featuresHtml = ($app.features | ForEach-Object { "                <li>$(Escape-Html $_)</li>" }) -join "`r`n"

$novoCard = @"

          <article class="card">
            <div>
              <div class="card-top">
                <span class="card-tag mono">$numPad // $tagHtml</span>
                <span class="card-icon" aria-hidden="true">
                  $iconeSvg
                </span>
              </div>
              <h3>$nomeHtml</h3>
              <p>
                $descHtml
              </p>
              <ul class="features">
$featuresHtml
              </ul>
            </div>
            <a href="$($app.url)" target="_blank" rel="noopener noreferrer" class="cmd-link mono" data-cmds="$cmdsJoined" aria-label="Abrir $nomeHtml">
              <span class="cmd-prompt">
                <span class="cmd-prefix">`$</span>
                <span class="cmd-text">$cmdFirst</span><span class="cmd-cursor" aria-hidden="true"></span>
              </span>
              <span class="cmd-enter">ENTER ↵</span>
            </a>
          </article>
"@

# 1. Atualizar index.html
# 1a. meta description e og:description
$indexHtml = [regex]::Replace(
    $indexHtml,
    '(<meta (?:name="description"|property="og:description") content="[^"]+) e ([^."]+)\."',
    ('$1, $2 e ' + $nomeHtml + '."')
)

# 1b. Hero terminal strip
$indexHtml = [regex]::Replace(
    $indexHtml,
    '<code>\d+ PWAs ativos no portfólio</code>',
    "<code>$novoTotal PWAs ativos no portfólio</code>"
)

# 1c. Título da seção #apps
$indexHtml = [regex]::Replace(
    $indexHtml,
    '<h2>[^<]+ ferramentas, [^<]+ rotinas reais</h2>',
    "<h2>$extensoCap ferramentas, $extensoLow rotinas reais</h2>"
)

# 1d. Inserir novo card antes do builder-banner
$marker = "        </div>`r`n`r`n        <div class=`"builder-banner`">"
if ($indexHtml.Contains($marker)) {
    $indexHtml = $indexHtml.Replace($marker, "$novoCard`r`n$marker")
} else {
    $markerLf = "        </div>`n`n        <div class=`"builder-banner`">"
    if (-not $indexHtml.Contains($markerLf)) {
        throw "Marcador do grid de cards (.builder-banner) não encontrado em index.html."
    }
    $indexHtml = $indexHtml.Replace($markerLf, "$novoCard`n$markerLf")
}

# 1e. Estado vazio de feedbacks
$indexHtml = [regex]::Replace(
    $indexHtml,
    '(Já está usando o [^?]+) ou ([^?]+)\?',
    ('$1, $2 ou ' + $nomeHtml + '?')
)

# 2. Atualizar avaliar.html
$optionMarker = '            <option value="Outro / Site">Outro</option>'
$novaOption = "            <option value=`"$($app.nome)`">$avaliarLabelHtml</option>"
if (-not $avaliarHtml.Contains($optionMarker)) {
    throw "Marcador <option value='Outro / Site'> não encontrado em avaliar.html."
}
$avaliarHtml = $avaliarHtml.Replace($optionMarker, "$novaOption`r`n$optionMarker")

$slugClean = $app.slug.ToLower().Trim()
$nomeJs = Escape-JsSingle $app.nome
$avaliarHtml = [regex]::Replace(
    $avaliarHtml,
    "(const appMap = \{[\s\S]*?'[^']+')(\r?\n\s*\};)",
    ('$1,' + "`r`n        " + $slugClean + ": '" + $nomeJs + "'" + '$2')
)

# 3. Atualizar termos.html
$hoje = Get-Date
$dataPtBr = "$($hoje.Day) de $(Get-MesPtBr $hoje.Month) de $($hoje.Year)"
$termosHtml = [regex]::Replace(
    $termosHtml,
    'Última atualização: [^<]+',
    "Última atualização: $dataPtBr"
)
$termosHtml = $termosHtml.Replace(
    ' e integrações oficiais de publicação',
    ", $nomeHtml e integrações oficiais de publicação"
)

if ($DryRun) {
    Write-Host "[DRY-RUN] App '$($app.nome)' preparado como card #$numPad (total: $novoTotal PWAs). Nenhum arquivo foi alterado." -ForegroundColor Yellow
    exit 0
}

[System.IO.File]::WriteAllText($indexPath, $indexHtml, $utf8NoBom)
[System.IO.File]::WriteAllText($avaliarPath, $avaliarHtml, $utf8NoBom)
[System.IO.File]::WriteAllText($termosPath, $termosHtml, $utf8NoBom)

# Auditoria final
$cardsDepois = ([regex]::Matches($indexHtml, '<article class="card">')).Count
Write-Host "[OK] App '$($app.nome)' adicionado com sucesso!" -ForegroundColor Green
Write-Host "Total de cards em index.html: $cardsDepois" -ForegroundColor Cyan
Select-String -Path $indexPath -Pattern 'PWAs ativos no portfólio|ferramentas, .* rotinas reais' | ForEach-Object {
    Write-Host "  $($_.Line.Trim())"
}

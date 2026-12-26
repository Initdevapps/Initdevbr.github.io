# Script completo de validação, envio e smoke check — Site Oficial (> init --dev)
# Publica no GitHub Pages (initdevbr.github.io -> https://initdevbr.com.br)
param(
  [string]$Mensagem = "feat(security): adiciona pagina Seguranca & Privacidade, extrai JS inline e endurece CSP"
)

$ErrorActionPreference = "Continue"
Set-Location $PSScriptRoot

$agora = [DateTime]::UtcNow.AddHours(-3)
$data = $agora.ToString("dd/MM/yy")
$hora = $agora.ToString("HH:mm")
$erros = New-Object System.Collections.Generic.List[string]

function Registrar-Erro([string]$etapa, [string]$detalhe) {
  $msg = "[$etapa] $detalhe"
  $erros.Add($msg)
  Write-Host "  FALHA (pulando etapa): $msg" -ForegroundColor Red
}

# 1/5 Auditoria de Portfólio (contagem de cards vs hero em index.html)
Write-Host "1/5 Auditando cards do portfólio em index.html..." -ForegroundColor Cyan
try {
  $indexRaw = Get-Content -Raw -Encoding UTF8 "index.html"
  $cards = ([regex]::Matches($indexRaw, '<article class="card">')).Count
  if ($cards -eq 0) {
    Registrar-Erro "1/5 Auditoria" "Nenhum <article class=`"card`"> encontrado em index.html"
  } elseif ($indexRaw -notmatch "$cards PWAs ativos no portf") {
    Registrar-Erro "1/5 Auditoria" "Total de cards ($cards) não bate com o texto 'N PWAs ativos no portfólio' em index.html"
  } else {
    Write-Host "  Portfólio OK ($cards PWAs ativos conferidos)" -ForegroundColor Green
  }
} catch {
  Registrar-Erro "1/5 Auditoria" $_.Exception.Message
}

# 2/5 Validação de arquivos críticos e feedbacks.json
Write-Host "2/5 Validando arquivos críticos e feedbacks.json..." -ForegroundColor Cyan
try {
  $obrigatorios = @("index.html", "avaliar.html", "seguranca.html", "privacidade.html", "termos.html", "js/main.js", "js/avaliar.js", "CNAME", "favicon.svg", "og-image.jpg", "feedbacks.json")
  $faltando = $obrigatorios | Where-Object { -not (Test-Path $_) }
  if ($faltando.Count -gt 0) {
    Registrar-Erro "2/5 Arquivos" ("Arquivos ausentes: " + ($faltando -join ", "))
  } else {
    $null = Get-Content -Raw -Encoding UTF8 "feedbacks.json" | ConvertFrom-Json
    node --check "js/main.js"
    if ($LASTEXITCODE -ne 0) { throw "Erro de sintaxe em js/main.js" }
    node --check "js/avaliar.js"
    if ($LASTEXITCODE -ne 0) { throw "Erro de sintaxe em js/avaliar.js" }
    Write-Host "  Arquivos críticos OK | feedbacks.json e JS válidos" -ForegroundColor Green
  }
} catch {
  Registrar-Erro "2/5 Arquivos/JSON" $_.Exception.Message
}

# 3/5 Commit no Git
Write-Host "3/5 Versionando no Git (git add -A + commit)..." -ForegroundColor Cyan
try {
  git add -A
  if ($LASTEXITCODE -ne 0) {
    Registrar-Erro "3/5 Git Add" "git add -A retornou exit code $LASTEXITCODE"
  } else {
    git diff --cached --quiet
    if ($LASTEXITCODE -ne 0) {
      git commit -m "$Mensagem - Antigravity - $data - $hora"
      if ($LASTEXITCODE -ne 0) {
        Registrar-Erro "3/5 Git Commit" "git commit retornou exit code $LASTEXITCODE"
      } else {
        Write-Host "  Commit criado com sucesso." -ForegroundColor Green
      }
    } else {
      Write-Host "  Nenhuma alteração nova para commit." -ForegroundColor Yellow
    }
  }
} catch {
  Registrar-Erro "3/5 Git Commit" $_.Exception.Message
}

# 4/5 Push para o GitHub Pages
Write-Host "4/5 Enviando para o GitHub Pages (git push)..." -ForegroundColor Cyan
try {
  git push
  if ($LASTEXITCODE -ne 0) {
    Registrar-Erro "4/5 Git Push" "git push retornou exit code $LASTEXITCODE"
  } else {
    Write-Host "  Push concluído com sucesso." -ForegroundColor Green
  }
} catch {
  Registrar-Erro "4/5 Git Push" $_.Exception.Message
}

# 5/5 Smoke Check HTTP em https://initdevbr.com.br
Write-Host "5/5 Verificando disponibilidade de https://initdevbr.com.br..." -ForegroundColor Cyan
try {
  $resp = Invoke-WebRequest -Uri "https://initdevbr.com.br" -UseBasicParsing -TimeoutSec 15
  if ($resp.StatusCode -ge 200 -and $resp.StatusCode -lt 400) {
    Write-Host "  Smoke Check initdevbr.com.br -> HTTP $($resp.StatusCode) OK" -ForegroundColor Green
  } else {
    Registrar-Erro "5/5 Smoke Check" "initdevbr.com.br retornou HTTP $($resp.StatusCode)"
  }
} catch {
  Registrar-Erro "5/5 Smoke Check" $_.Exception.Message
}

# Resumo Final
Write-Host ""
Write-Host "================ RESUMO FINAL ================" -ForegroundColor Cyan
if ($erros.Count -gt 0) {
  Write-Host "Concluído com $($erros.Count) erro(s):" -ForegroundColor Red
  foreach ($e in $erros) {
    Write-Host "  - $e" -ForegroundColor Red
  }
  exit 1
} else {
  Write-Host "Envio do site initdevbr.com.br concluído sem erros!" -ForegroundColor Green
  exit 0
}

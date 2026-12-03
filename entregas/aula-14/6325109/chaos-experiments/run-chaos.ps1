# Executa os 3 experimentos de Chaos da Aula 14 e grava os resultados reais em chaos-results.txt
# Uso: powershell -File run-chaos.ps1   (Docker Desktop precisa estar rodando)
$ErrorActionPreference = 'Continue'
Set-Location $PSScriptRoot
$compose = @('compose', '-f', 'docker-compose.chaos.yml')
$log = Join-Path $PSScriptRoot 'chaos-results.txt'
$script:lines = @()

function Say($t) { $script:lines += $t; Write-Host $t }
function Code($url) {
  $c = curl.exe -s -o NUL -m 2 -w '%{http_code}' $url 2>$null
  if (-not $c -or $c -eq '000') { return '000' } else { return $c }
}
function Now { Get-Date -Format 'HH:mm:ss.fff' }
function WaitUp($url, $timeoutSec = 180) {
  $sw = [Diagnostics.Stopwatch]::StartNew()
  while ($sw.Elapsed.TotalSeconds -lt $timeoutSec) {
    if ((Code $url) -eq '200') { return $true }
    Start-Sleep -Milliseconds 500
  }
  return $false
}

Say "# Chaos Experiments - TechNova ($(Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))"
Say ''
Say '## Setup'
docker @compose down -v 2>&1 | Out-Null
docker @compose up -d --build 2>&1 | Select-Object -Last 6 | ForEach-Object { Say "  $_" }
[void](WaitUp 'http://localhost:3000/health')
[void](WaitUp 'http://localhost:3001/health')
Say "  API /health: $(curl.exe -s http://localhost:3000/health)"
Say "  Notifications /health: $(curl.exe -s http://localhost:3001/health)"

# ---------- Experimento 1: container kill + recovery ----------
Say ''
Say '## Experimento 1 - Container Kill + Recovery (hipotese: < 30 s)'
$cid = (docker @compose ps -q technova-notifications)
Say "  Hora da falha: $(Now)"
docker kill $cid 2>&1 | Out-Null
$sw = [Diagnostics.Stopwatch]::StartNew()
$down = $false
$autoRecovered = $false
# Fase A: observa por 30 s se a restart policy (unless-stopped) recupera sozinha
while ($sw.Elapsed.TotalSeconds -lt 30) {
  $c = Code 'http://localhost:3001/health'
  if ($c -ne '200') { $down = $true }
  if ($down -and $c -eq '200') { $autoRecovered = $true; break }
  Start-Sleep -Milliseconds 250
}
$rto1 = [math]::Round($sw.Elapsed.TotalSeconds, 1)
$state = docker inspect --format '{{.State.Status}} (exit code {{.State.ExitCode}}, restarting={{.State.Restarting}})' $cid
Say "  Estado do container apos ${rto1}s: $state"
Say "  Recuperacao automatica pela restart policy: $(if ($autoRecovered) { 'Sim, em ' + $rto1 + ' s' } else { 'Nao' })"
Say "  Hipotese validada (< 30 s, automatico)? $(if ($autoRecovered -and $rto1 -lt 30) { 'Sim' } else { 'Nao' })"
if (-not $autoRecovered) {
  # Fase B: recuperacao manual, para medir o RTO real sem automacao
  $swManual = [Diagnostics.Stopwatch]::StartNew()
  Say "  Acao manual (docker compose up -d technova-notifications) as $(Now)"
  docker @compose up -d technova-notifications 2>&1 | Out-Null
  [void](WaitUp 'http://localhost:3001/health' 60)
  $rtoManual = [math]::Round($swManual.Elapsed.TotalSeconds, 1)
  Say "  Hora da recuperacao manual: $(Now)"
  Say "  RTO manual (da acao ate 200): $rtoManual s | RTO total desde a falha: $([math]::Round($rto1 + $rtoManual, 1)) s"
}

# ---------- Experimento 2: degradacao graceful ----------
Say ''
Say '## Experimento 2 - Degradacao Graceful (notifications parado)'
docker @compose stop technova-notifications 2>&1 | Out-Null
$bodyFile = Join-Path $env:TEMP 'chaos-order.json'
[IO.File]::WriteAllText($bodyFile, '{"product":"Teste Resilience","quantity":1}')
$resp = curl.exe -s -m 15 -w "`n%{http_code}" -X POST http://localhost:3000/orders -H "Content-Type: application/json" -d "@$bodyFile"
$parts = $resp -split "`n"
$status = $parts[-1]
$json = ($parts[0..($parts.Count - 2)] -join "`n")
Say "  Resposta: $json"
Say "  Status code retornado: $status"
$obj = $json | ConvertFrom-Json
Say "  API respondeu durante a falha? $(if ($status -eq '201') { 'Sim' } else { 'Nao' })"
Say "  Campo notificationSent: $($obj.notificationSent)"
Say "  Pedido foi criado? $(if ($obj.id) { 'Sim (id ' + $obj.id + ')' } else { 'Nao' })"
docker @compose start technova-notifications 2>&1 | Out-Null
[void](WaitUp 'http://localhost:3001/health')

# ---------- Experimento 3: full system kill ----------
Say ''
Say '## Experimento 3 - Full System Kill + Recovery (hipotese: < 60 s)'
$kill = Now
Say "  Hora do kill: $kill"
docker @compose kill 2>&1 | Out-Null
docker @compose up -d 2>&1 | Out-Null
$sw = [Diagnostics.Stopwatch]::StartNew()
$apiUp = $null
$notifUp = $null
while ($sw.Elapsed.TotalSeconds -lt 180) {
  $a = Code 'http://localhost:3000/health'
  $n = Code 'http://localhost:3001/health'
  Say "  $(Now) | API: $a | Notifications: $n"
  if ($a -eq '200' -and -not $apiUp) { $apiUp = [math]::Round($sw.Elapsed.TotalSeconds, 1) }
  if ($n -eq '200' -and -not $notifUp) { $notifUp = [math]::Round($sw.Elapsed.TotalSeconds, 1) }
  if ($a -eq '200' -and $n -eq '200') { break }
  Start-Sleep -Seconds 2
}
$rto3 = [math]::Round($sw.Elapsed.TotalSeconds, 1)
Say "  Hora recovery completo: $(Now)"
Say "  RTO total: $rto3 s"
$first = if ($apiUp -and $notifUp) { if ($apiUp -le $notifUp) { 'technova-api' } else { 'technova-notifications' } } else { 'indefinido' }
Say "  Primeiro servico a responder 200: $first (api=${apiUp}s, notifications=${notifUp}s)"
Say "  Hipotese validada (< 60 s)? $(if ($rto3 -lt 60) { 'Sim' } else { 'Nao' })"

Say ''
Say '## Teardown'
docker @compose down 2>&1 | Out-Null
Say '  docker compose down executado'

$script:lines | Out-File $log -Encoding utf8

# Start Super Admin API (:8002) if needed, then Next.js (:3002).
$ErrorActionPreference = "Stop"
$root = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$apiScript = Join-Path $root "backend\scripts\run-api-dev.ps1"
$frontend = Join-Path $root "frontend"

function Test-ApiListening {
  try {
    $r = Invoke-WebRequest -Uri "http://127.0.0.1:8002/health" -UseBasicParsing -TimeoutSec 2
    return $r.StatusCode -eq 200
  } catch {
    return $false
  }
}

if (-not (Test-ApiListening)) {
  Write-Host "Super Admin API not running on :8002 — starting in a new window..."
  Start-Process powershell -ArgumentList @(
    "-NoExit",
    "-NoProfile",
    "-ExecutionPolicy", "Bypass",
    "-File", $apiScript
  ) | Out-Null

  $deadline = (Get-Date).AddMinutes(2)
  Write-Host "Waiting for API (Mongo startup can take ~30s)..."
  while ((Get-Date) -lt $deadline) {
    Start-Sleep -Seconds 2
    if (Test-ApiListening) {
      Write-Host "API ready: http://127.0.0.1:8002/health"
      break
    }
  }
  if (-not (Test-ApiListening)) {
    Write-Warning "API did not respond on :8002 yet. Keep the API window open, then refresh the browser."
  }
} else {
  Write-Host "API already running on :8002"
}

Set-Location $frontend
npm run dev
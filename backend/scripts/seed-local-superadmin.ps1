# Seed local MongoDB for Super Admin console + demo colleges (no Atlas required).
# Run from repo:  cd e:\Super-admin-erp\backend; .\scripts\seed-local-superadmin.ps1

$ErrorActionPreference = "Stop"
$erp = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\ERPSYSTEM\backend")).Path
$sa = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$env:PYTHONPATH = "$erp;$sa"
Set-Location $sa

if (-not (Get-Command py -ErrorAction SilentlyContinue)) {
  throw "Python launcher 'py' not found on PATH."
}

function Invoke-SeedStep([string]$Label, [string]$ScriptPath, [string[]]$ExtraArgs = @()) {
  Write-Host ""
  Write-Host "==> $Label" -ForegroundColor Cyan
  & py -3 (Join-Path $erp $ScriptPath) @ExtraArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Step failed: $Label"
  }
}

Write-Host "Using MONGODB_URL from $sa\.env and ERP scripts under $erp"
Write-Host "Ensure mongod is running on 127.0.0.1:27017"

Invoke-SeedStep "Platform roles" "scripts\bootstrap_platform_roles.py"
Invoke-SeedStep "Subscription plans" "scripts\bootstrap_subscription_plans.py"
Invoke-SeedStep "Platform services catalog" "scripts\bootstrap_platform_services.py"
Invoke-SeedStep "Super Admin operator" "scripts\bootstrap_platform_operator.py"
Invoke-SeedStep "Demo college (quick profile)" "scripts\seed_demo_college.py" @("--reset", "--profile", "quick")

Write-Host ""
Write-Host "--- Local Super Admin ready ---" -ForegroundColor Green
Write-Host "Login:  http://localhost:3002/login"
Write-Host "Email:  vasanth@bench.in  (or PLATFORM_BOOTSTRAP_EMAIL)"
Write-Host "Pass:   Vasanth@1119  (or PLATFORM_BOOTSTRAP_PASSWORD)"
Write-Host "Demo college: ghit-demo — admin@ghit-demo.edu / DemoCollege123!"
Write-Host "Start API: .\scripts\run-api-dev.ps1"
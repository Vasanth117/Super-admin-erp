# Super Admin API on :8002 with reload for both this repo and ERPSYSTEM/backend.
$erp = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\ERPSYSTEM\backend")).Path
$sa = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$env:PYTHONPATH = "$erp;$sa"
Set-Location $sa
# Only watch app code — do not use --reload-exclude with globs here; PowerShell expands
# "tests/*" into one argument per file and uvicorn then fails to start.
py -m uvicorn superadmin_api.main:app --host 0.0.0.0 --port 8002 --reload `
  --reload-dir "$sa\superadmin_api" `
  --reload-dir "$erp\app"
# Super Admin API on :8002 with reload for both this repo and ERPSYSTEM/backend.
$erp = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\ERPSYSTEM\backend")).Path
$sa = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$env:PYTHONPATH = "$erp;$sa"
Set-Location $sa
py -m uvicorn superadmin_api.main:app --host 0.0.0.0 --port 8002 --reload `
  --reload-dir "$sa\superadmin_api" `
  --reload-dir "$erp\app"
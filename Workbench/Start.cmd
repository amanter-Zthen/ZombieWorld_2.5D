@echo off
setlocal
cd /d "%~dp0.."
if not defined CITY_NODE set "CITY_NODE=node.exe"
powershell.exe -NoLogo -NoProfile -NonInteractive -Command "$ErrorActionPreference='Stop'; $url='http://127.0.0.1:47631/'; $listener=Get-NetTCPConnection -State Listen -LocalPort 47631 -ErrorAction SilentlyContinue; if(-not $listener){$p=Start-Process -FilePath $env:CITY_NODE -WorkingDirectory (Get-Location).Path -ArgumentList '--no-warnings','Workbench\server.cjs' -WindowStyle Hidden -PassThru}; for($i=0;$i -lt 40;$i++){try{$r=Invoke-RestMethod -Uri ($url+'api/status') -TimeoutSec 1; if($r.last.schema -eq 'city-audit/1'){Start-Process -FilePath $url; exit 0}}catch{};if($p -and $p.HasExited){break};Start-Sleep -Milliseconds 180};throw 'City workbench did not respond. Check Node 24 and port 47631.'"
if errorlevel 1 pause

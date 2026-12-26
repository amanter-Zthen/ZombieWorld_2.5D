@echo off
setlocal
cd /d "%~dp0.." || exit /b 1
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -NonInteractive -Command ^
  "$ErrorActionPreference='Stop'; $node=$env:CITY_NODE;" ^
  "if (!$node -or $node -eq 'node.exe') { $node=(Get-Command -Name node.exe -CommandType Application -ErrorAction SilentlyContinue).Source };" ^
  "if (!$node -and (Test-Path -LiteralPath 'WorkspaceData\Arena.node.path' -PathType Leaf)) { $node=(Get-Content -LiteralPath 'WorkspaceData\Arena.node.path' -Raw -Encoding UTF8).Trim() };" ^
  "if ($node -notmatch '^[a-z]:[\\/]' -or [IO.Path]::GetFileName($node) -ne 'node.exe') { throw 'Install Node.js 24 or set CITY_NODE to its full node.exe path.' };" ^
  "$exe=Get-Item -LiteralPath $node; if ($exe.PSIsContainer -or $exe.VersionInfo.ProductName -ne 'Node.js') { throw 'A Node.js executable is required.' };" ^
  "& $exe.FullName --no-warnings 'Arena\desktop.cjs'; exit $LASTEXITCODE"
if errorlevel 1 (
  pause
  exit /b 1
)

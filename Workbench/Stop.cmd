@echo off
setlocal
cd /d "%~dp0.."
if not defined CITY_NODE set "CITY_NODE=node.exe"
if not exist "WorkspaceData\session.json" exit /b 0
"%CITY_NODE%" --no-warnings "Workbench\server.cjs" stop
if errorlevel 1 pause

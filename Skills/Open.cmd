@echo off
setlocal
cd /d "%~dp0.."
if not defined CITY_NODE set "CITY_NODE=node.exe"
"%CITY_NODE%" --no-warnings Kinetics\desktop.cjs
if errorlevel 1 pause

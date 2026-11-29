@echo off
setlocal
cd /d "%~dp0"
if "%~1"=="" (
  node "%~dp0src\main.mjs" start
) else (
  node "%~dp0src\main.mjs" %*
)
if errorlevel 1 if "%~1"=="" pause

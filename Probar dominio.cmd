@echo off
setlocal
cd /d "%~dp0"
set "storeNode=node"
where node >nul 2>nul
if errorlevel 1 if exist "C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe" set "storeNode=C:\Program Files\WindowsApps\OpenAI.CodexPrimaryRuntime.v26-1221-1159-0_26.1221.1159.0_x64__3k8sg7r9htsxt\dependencies\node\bin\node.exe"
if "%storeNode%"=="node" if errorlevel 1 (
  for /d %%D in ("%ProgramFiles%\WindowsApps\OpenAI.CodexPrimaryRuntime.*") do if exist "%%~fD\dependencies\node\bin\node.exe" set "storeNode=%%~fD\dependencies\node\bin\node.exe"
)
"%storeNode%" dominio-local.cjs
if errorlevel 1 pause


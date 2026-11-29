@echo off
setlocal
title PowerLab Hub - Local Website
cd /d "%~dp0"

rem Prefer the user's Node.js installation.
set "HUB_NODE="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined HUB_NODE set "HUB_NODE=%%N"
if not defined HUB_NODE if exist "%ProgramFiles%\nodejs\node.exe" set "HUB_NODE=%ProgramFiles%\nodejs\node.exe"
if not defined HUB_NODE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "HUB_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"

rem Use the existing Codex runtime on this computer when Node.js is not installed.
if not defined HUB_NODE if exist "%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe" set "HUB_NODE=%USERPROFILE%\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe"
if not defined HUB_NODE (
  for /d %%R in ("%LOCALAPPDATA%\OpenAI\Codex\runtimes\cua_node\*") do (
    if not defined HUB_NODE if exist "%%~fR\bin\node.exe" set "HUB_NODE=%%~fR\bin\node.exe"
  )
)

if not defined HUB_NODE (
  echo Node.js was not found. Install Node.js, then double-click this file again.
  echo https://nodejs.org/
  pause
  exit /b 1
)

rem Put Node on PATH for tools spawned by Vite as well.
for %%N in ("%HUB_NODE%") do set "PATH=%%~dpN;%PATH%"

if not exist "node_modules\vite\bin\vite.js" (
  echo Project dependencies are missing.
  echo Open a terminal in this folder and run: pnpm install
  pause
  exit /b 1
)

echo Starting PowerLab Hub. Your browser will open automatically.
echo If it does not open, use the Local URL printed below.
echo Keep this window open while using the website.
echo Close this window or press Ctrl+C to stop the local server.
echo.
"%HUB_NODE%" "node_modules\vite\bin\vite.js" --host 127.0.0.1 --open
if errorlevel 1 (
  echo.
  echo The local server could not start. Check the error above.
  pause
  exit /b 1
)

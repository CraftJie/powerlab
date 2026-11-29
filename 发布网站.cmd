@echo off
setlocal
title PowerLab Hub - Publish to GitHub Pages
cd /d "%~dp0"

set "REPO_URL=https://github.com/CraftJie/powerlab.git"
set "SITE_URL=https://craftjie.github.io/powerlab/"
set "VITE_BASE=/powerlab/"

rem ---- locate Node.js ----
set "HUB_NODE="
for /f "delims=" %%N in ('where node.exe 2^>nul') do if not defined HUB_NODE set "HUB_NODE=%%N"
if not defined HUB_NODE if exist "%ProgramFiles%\nodejs\node.exe" set "HUB_NODE=%ProgramFiles%\nodejs\node.exe"
if not defined HUB_NODE if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" set "HUB_NODE=%LOCALAPPDATA%\Programs\nodejs\node.exe"

if not defined HUB_NODE (
  echo Node.js was not found. Install it from https://nodejs.org/
  pause
  exit /b 1
)
for %%N in ("%HUB_NODE%") do set "PATH=%%~dpN;%PATH%"

if not exist "node_modules\vite\bin\vite.js" (
  echo Dependencies are missing. Run pnpm install in this folder first.
  pause
  exit /b 1
)

echo ============================================
echo  Building site (base = %VITE_BASE%)
echo ============================================
"%HUB_NODE%" "node_modules\vite\bin\vite.js" build
if errorlevel 1 goto fail

"%HUB_NODE%" "scripts\postbuild.mjs"
if errorlevel 1 goto fail

echo.
echo ============================================
echo  Publishing dist to the gh-pages branch
echo ============================================
pushd dist
if exist ".git" rmdir /s /q ".git"
git init -b gh-pages >nul 2>&1
git add -A
git -c user.name="PowerLab" -c user.email="powerlab@local" commit -m "deploy: publish site" >nul 2>&1
git push -f "%REPO_URL%" gh-pages
if errorlevel 1 (
  popd
  goto fail
)
popd

echo.
echo Done. Site: %SITE_URL%
echo Pages rebuilds automatically and takes about a minute.
pause
exit /b 0

:fail
echo.
echo Publish failed. Check the messages above.
echo If authentication failed, run: gh auth setup-git
pause
exit /b 1

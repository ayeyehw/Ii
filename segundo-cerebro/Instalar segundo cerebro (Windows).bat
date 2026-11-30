@echo off
chcp 65001 >nul
title Segundo cerebro - instalar o actualizar
echo.
echo  === Segundo cerebro de Alejandro ===
echo.
where git >nul 2>nul
if errorlevel 1 (
  echo  Falta instalar Git. Se abrira la pagina de descarga.
  echo  Instala con las opciones por defecto y vuelve a abrir este archivo.
  start https://git-scm.com/download/win
  pause
  exit /b
)
set "DEST=%USERPROFILE%\Documents\SegundoCerebro"
set "RAMA=claude/beautiful-keller-5784yg"
if exist "%DEST%\.git" (
  echo  Ya estaba instalado. Actualizando...
  cd /d "%DEST%"
  git pull --no-rebase
  goto fin
)
echo  Descargando solo la carpeta del segundo cerebro (puede pedir que inicies sesion en GitHub)...
git clone --filter=blob:none --no-checkout --branch %RAMA% https://github.com/ayeyehw/Ii.git "%DEST%"
if errorlevel 1 ( echo  No se pudo descargar. Revisa tu conexion o tu inicio de sesion en GitHub. & pause & exit /b )
cd /d "%DEST%"
git sparse-checkout set --no-cone /segundo-cerebro/
git checkout %RAMA%
git config user.name "Alejandro Sanchez"
git config user.email "alejandrosanchezcanoh@gmail.com"
git config pull.rebase false
:fin
echo.
echo  Listo. En Obsidian: "Abrir carpeta como boveda" y elige:
echo     %DEST%\segundo-cerebro
echo.
explorer "%DEST%\segundo-cerebro"
pause

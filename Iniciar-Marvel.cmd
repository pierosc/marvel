@echo off
setlocal
cd /d "%~dp0"
echo Iniciando Marvel Atlas en Docker...
docker compose up -d --build
if errorlevel 1 (
  echo.
  echo No fue posible iniciar el contenedor. Comprueba que Docker Desktop este abierto y en modo Linux.
  pause
  exit /b 1
)
echo.
echo Marvel Atlas: http://localhost:8080
start "" "http://localhost:8080"
endlocal

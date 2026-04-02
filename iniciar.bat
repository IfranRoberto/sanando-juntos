@echo off
chcp 65001 >nul
title Sanando Juntos

echo.
echo =============================================
echo   Sanando Juntos - Iniciando servidores
echo =============================================
echo.

cd /d "%~dp0"

echo [1/5] Verificando Docker...
docker ps >nul 2>&1
if errorlevel 1 (
    echo   ERROR: Docker no esta corriendo
    echo   Abre Docker Desktop y espera a que este listo
    pause
    exit
)

echo [2/5] Verificando contenedores...
docker ps --format "{{.Names}}" | findstr "sanando-postgres" >nul
if errorlevel 1 (
    echo   Creando contenedores...
    docker-compose up -d postgres redis
)

echo [3/5] Esperando base de datos (15 segundos)...
timeout /t 15 /nobreak > nul

echo [4/5] Verificando servicios...
docker ps --format "{{.Names}}" | findstr "sanando-postgres" >nul
if errorlevel 1 (
    echo   ERROR: PostgreSQL no respondio
    pause
    exit
)

echo [5/5] Iniciando servidores...
echo.

echo   Abriendo terminal Backend...
start "Backend Sanando" cmd /k "title Backend && cd backend && npm run dev"

timeout /t 3 /nobreak > nul

echo   Abriendo terminal Frontend...
start "Frontend Sanando" cmd /k "title Frontend && cd frontend && npm run dev"

echo.
echo =============================================
echo   Servidores iniciados
echo.
echo   Espera ~10 segundos y abre:
echo   http://localhost:3000
echo.
echo   Presiona cualquier tecla para abrir el navegador
echo =============================================
pause >nul

start http://localhost:3000

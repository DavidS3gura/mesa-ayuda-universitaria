@echo off

echo ==============================
echo Iniciando Mesa de Ayuda
echo ==============================

cd /d C:\Users\David_s3gura\Downloads\V2-MesaTickets

echo.
echo Iniciando base de datos...
docker compose up -d

echo.
echo Iniciando servidor...
npm run dev

pause
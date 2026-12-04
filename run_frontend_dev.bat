@echo off
title DeepGuard AI — React Frontend Dev Server
cd /d "%~dp0DeepGuard_AI-main\frontend" 2>nul || cd /d "%~dp0frontend"
echo ========================================================
echo DeepGuard AI — React Vite Frontend
echo ========================================================
echo.
echo Opening browser at http://localhost:3000 ...
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:3000"
npm run dev
pause

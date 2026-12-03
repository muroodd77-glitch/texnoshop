@echo off
cd /d "%~dp0"
set "PATH=C:\Users\user\.gemini\antigravity\tools\node22\node-v22.12.0-win-x64;%PATH%"
echo Starting StyleShop development server...
npm run dev

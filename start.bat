@echo off
cd /d "%~dp0"
echo TechShop: launching http://127.0.0.1:8000/ ...
start "" "http://127.0.0.1:8000/"
where python >nul 2>nul
if %errorlevel%==0 (
    python -m http.server 8000
) else (
    py -m http.server 8000
)
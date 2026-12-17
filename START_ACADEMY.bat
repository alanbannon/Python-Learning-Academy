@echo off
cd /d "%~dp0"
where python >nul 2>nul
if not errorlevel 1 goto usepython
where py >nul 2>nul
if not errorlevel 1 goto usepy
echo Python was not found. Install Python 3.11 or newer, then try again.
pause
exit /b 1
:usepython
python app.py --enable-editor
if errorlevel 1 pause
exit /b
:usepy
py -3 app.py --enable-editor
if errorlevel 1 pause

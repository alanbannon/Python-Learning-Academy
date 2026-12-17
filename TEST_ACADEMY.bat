@echo off
cd /d "%~dp0"
echo Python Learning Academy - automated regression tests
echo Project: %CD%
where python >nul 2>nul
if not errorlevel 1 goto python
where py >nul 2>nul
if not errorlevel 1 goto py
echo Python not found. Install Python 3.11 or newer.
pause
exit /b 1
:python
python -m unittest discover -s tests -v
goto done
:py
py -3 -m unittest discover -s tests -v
:done
set "RESULT=%ERRORLEVEL%"
echo Test exit code: %RESULT%
pause
exit /b %RESULT%

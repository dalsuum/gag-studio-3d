@echo off
setlocal
title Gag Studio - Local Web App
pushd "%~dp0" || exit /b 1
if not exist "server.py" goto incomplete
if not exist "web\index.html" goto incomplete
py -3 -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 goto py
python -c "import sys;sys.exit(sys.version_info < (3,8))" >nul 2>&1
if not errorlevel 1 goto python
echo Python 3.8 or newer is required for localhost.
echo Install Python 3 from https://www.python.org/downloads/windows/ and run this file again.
echo Offline.html also works without a local server.
goto failed
:py
py -3 -B "server.py" --open --next-free
goto result
:python
python -B "server.py" --open --next-free
:result
if errorlevel 1 goto failed
popd
exit /b 0
:incomplete
echo Please extract the complete ZIP folder before starting the web app.
:failed
pause
popd
exit /b 1

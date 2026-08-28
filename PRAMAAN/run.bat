@echo off
REM PRAMAAN — start a local server and open the app.
REM Nothing is installed, compiled or downloaded. Python only.

cd /d "%~dp0"

where python >nul 2>nul
if %errorlevel%==0 (
  echo Serving PRAMAAN on http://localhost:8777
  start "" http://localhost:8777
  python -m http.server 8777
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  echo Serving PRAMAAN on http://localhost:8777
  start "" http://localhost:8777
  py -m http.server 8777
  goto :eof
)

echo Python was not found. Opening index.html directly instead.
echo (Everything works from the file path too - the app has no server dependency.)
start "" index.html

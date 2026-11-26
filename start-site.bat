@echo off
setlocal
cd /d "%~dp0"

echo [1/3] Ensuring WSL services (MariaDB, Apache) are running...
wsl -d Ubuntu-22.04 -u root -- bash -lc "for s in mariadb apache2; do if ! service $s status >/dev/null 2>&1; then service $s start >/dev/null 2>&1; fi; done"

echo [2/3] Checking port 4321...
netstat -ano | findstr /C:":4321 " | findstr /C:"LISTENING" >nul
if not errorlevel 1 (
  echo Astro dev server is already listening on port 4321; not starting a second one.
  goto :check
)

echo [3/3] Starting Astro dev server (log: dev-server.log)...
start "Astro Dev Server" /MIN cmd /c "npx astro dev --host 0.0.0.0 > dev-server.log 2>&1"

:check
curl -s -o nul -w "Site status: %%{http_code}\n" http://localhost:4321/
echo Site: http://localhost:4321/
echo WP admin: http://localhost:8080/wp-admin/
echo Astro log: %~dp0dev-server.log
endlocal

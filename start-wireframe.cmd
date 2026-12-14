@echo off
setlocal
cd /d "%~dp0"

set "NODE_EXE=node"
where node >nul 2>&1
if errorlevel 1 (
  if exist "C:\Program Files\Adobe\Adobe Creative Cloud Experience\libs\node.exe" (
    set "NODE_EXE=C:\Program Files\Adobe\Adobe Creative Cloud Experience\libs\node.exe"
  ) else if exist "C:\Program Files\Adobe\Adobe Photoshop 2025\node.exe" (
    set "NODE_EXE=C:\Program Files\Adobe\Adobe Photoshop 2025\node.exe"
  )
)

if not exist ".next\BUILD_ID" (
  echo Building Noura Interactive Website Wireframe...
  "%NODE_EXE%" "node_modules\next\dist\bin\next" build
)

echo Starting Noura Interactive Website Wireframe on http://localhost:3050 ...
"%NODE_EXE%" "node_modules\next\dist\bin\next" start -p 3050

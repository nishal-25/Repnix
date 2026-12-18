@SETLOCAL
@IF NOT DEFINED NODE_PATH (
  @SET "NODE_PATH=C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules\vite\bin\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules\vite\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\node_modules"
) ELSE (
  @SET "NODE_PATH=C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules\vite\bin\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules\vite\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vite@7.3.8_@types+node@24.7_2209aebe3fc1fbce2f0cc0905ffd0f9c\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\node_modules;%NODE_PATH%"
)
@IF EXIST "%~dp0\node.exe" (
  "%~dp0\node.exe"  "%~dp0\..\vite\bin\vite.js" %*
) ELSE (
  @SET PATHEXT=%PATHEXT:;.JS;=;%
  node  "%~dp0\..\vite\bin\vite.js" %*
)

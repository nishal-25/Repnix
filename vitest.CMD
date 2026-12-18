@SETLOCAL
@IF NOT DEFINED NODE_PATH (
  @SET "NODE_PATH=C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vitest@4.1.12_@types+node@2_29f59292b9abc14caade28e2dfbd15f8\node_modules\vitest\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vitest@4.1.12_@types+node@2_29f59292b9abc14caade28e2dfbd15f8\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\node_modules"
) ELSE (
  @SET "NODE_PATH=C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vitest@4.1.12_@types+node@2_29f59292b9abc14caade28e2dfbd15f8\node_modules\vitest\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\vitest@4.1.12_@types+node@2_29f59292b9abc14caade28e2dfbd15f8\node_modules;C:\Users\LENOVO\Documents\Software\Gym\repday-web-project-vscode\node_modules\.pnpm\node_modules;%NODE_PATH%"
)
@IF EXIST "%~dp0\node.exe" (
  "%~dp0\node.exe"  "%~dp0\..\vitest\vitest.mjs" %*
) ELSE (
  @SET PATHEXT=%PATHEXT:;.JS;=;%
  node  "%~dp0\..\vitest\vitest.mjs" %*
)

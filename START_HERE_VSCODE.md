# Run Repday in VS Code (Windows)

Repday is a web app. You edit the project in VS Code and use it in a web browser; this project bundle does not include an Android app.

## 1. Extract and open the project

Extract this ZIP to a new folder, for example `C:\Users\LENOVO\Documents\Software\Gym\repday-web-project`. In VS Code, choose **File → Open Folder** and select that extracted folder—the one containing `package.json`.

## 2. Install project packages

In VS Code choose **Terminal → New Terminal**. Make sure the terminal is in the folder containing `package.json`, then run:

```powershell
pnpm.cmd install
```

## 3. Start Repday

Run:

```powershell
pnpm.cmd exec vite --host 127.0.0.1 --port 5173 --strictPort
```

Keep the terminal open while using the app. In Chrome or another browser, open `http://127.0.0.1:5173/`.

To stop the local app, return to the terminal and press **Ctrl+C**. The workout log is saved in that browser on that computer.

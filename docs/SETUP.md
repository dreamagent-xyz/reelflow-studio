# Setup guide

Choose [Windows](setup/WINDOWS.md), [macOS](setup/MACOS.md), [Ubuntu](setup/UBUNTU.md) or [Kali Linux](setup/KALI.md).

## Requirements

- Node.js **24+**, with npm; the service uses built-in SQLite.
- Git, FFmpeg and FFprobe.
- A graphical desktop, internet access and your own Instagram account.
- Playwright Chromium or a compatible installed Chrome/Edge browser.

```bash
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install chromium
npm run doctor
npm run check
npm test
npm run build
npm start
```

Open http://127.0.0.1:4317/, choose Settings → Log in with Instagram, and complete login/OTP directly in the dedicated browser. No credentials are entered into the dashboard.

## Background launch and shutdown

After building, `npm run launch` starts the service in the background and opens the dashboard. Logs go to `local-data/server.log`. Windows also provides `Start-Reelflow.cmd`; macOS/Linux provide `sh Start-Reelflow.sh`.

`npm start` runs in the foreground; Ctrl+C stops that foreground service. For a background instance, first confirm no upload is active, then use your OS process manager to stop the specific Node process running this project's `local/server.mjs`. Do not stop unrelated Node applications. Closing the dashboard does not stop its background service.

## Optional configuration

PowerShell:

```powershell
$env:REELFLOW_PORT = '4320'
$env:REELFLOW_DATA_DIR = 'D:\ReelflowPrivateData'
npm start
```

macOS/Linux:

```bash
REELFLOW_PORT=4320 REELFLOW_DATA_DIR="$HOME/.local/share/reelflow" npm start
```

Export `FFMPEG_PATH` / `FFPROBE_PATH` for nonstandard executable locations, or `REELFLOW_BROWSER_PATH` for a custom browser executable. Custom data directories should be private and outside Git. `.env.example` documents the variables but is not automatically loaded.

The live application was tested on Windows. Other OS guides are installation paths, not claims of successful live publishing tests on those systems.

Sources: [Node.js](https://nodejs.org/en/download), [Playwright requirements](https://playwright.dev/docs/intro#system-requirements), [browser dependencies](https://playwright.dev/docs/browsers), [FFmpeg](https://ffmpeg.org/download.html).

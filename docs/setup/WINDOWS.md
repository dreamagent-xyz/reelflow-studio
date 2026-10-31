# Windows setup

## 1. Install prerequisites

Install Node.js 24+ from [nodejs.org](https://nodejs.org/en/download), Git from [git-scm.com](https://git-scm.com/downloads/win), and an FFmpeg build linked by [FFmpeg](https://ffmpeg.org/download.html#build-windows). Add the directory containing **both** `ffmpeg.exe` and `ffprobe.exe` to PATH. Reopen PowerShell.

```powershell
node --version
npm --version
git --version
ffmpeg -version
ffprobe -version
```

## 2. Install and run

```powershell
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install chromium
npm run doctor
npm run build
npm start
```

Open http://127.0.0.1:4317/. Once built, double-click `Start-Reelflow.cmd` for background startup.

## 3. Connect Instagram

Choose Settings → Log in with Instagram. Finish login and OTP in the dedicated browser, then Check connection. Standard Chrome/Edge locations are recognized; otherwise Playwright Chromium is used. Your ordinary browser login is separate.

## Troubleshooting

- Node/npm missing: reopen your terminal after installation and verify PATH.
- FFmpeg missing: export `FFMPEG_PATH` and `FFPROBE_PATH`, or correct PATH.
- PowerShell blocks `npm.ps1`: use `npm.cmd` and `npx.cmd`; changing execution policy is unnecessary.
- Port occupied: open the existing instance or use a different `REELFLOW_PORT`.
- Missed schedules: check sleep/power state, local service, Instagram login and Activity log.

The local workflow and real Instagram publication were tested on Windows. Future Instagram/browser changes may require maintenance.

# macOS setup

This installation path is documented but has not been live-tested on macOS here. Check [Playwright's current OS requirements](https://playwright.dev/docs/intro#system-requirements).

## 1. Install tools

Install Node.js 24+ from [nodejs.org](https://nodejs.org/en/download), Git and FFmpeg/FFprobe from trusted sources. If [Homebrew](https://brew.sh/) is already installed:

```bash
brew install node@24 ffmpeg git
```

Follow Homebrew's printed PATH instructions for `node@24`, then verify:

```bash
node --version
npm --version
ffmpeg -version
ffprobe -version
```

## 2. Install and run

```bash
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install chromium
npm run doctor
npm run build
npm start
```

Open http://127.0.0.1:4317/. Later, use `npm run launch` or `sh Start-Reelflow.sh`. The launcher uses macOS `open`. Standard Chrome/Edge application locations are recognized; Chromium is the fallback. Use `REELFLOW_BROWSER_PATH` for a nonstandard installation.

## 3. Connect and schedule

Complete Instagram login/OTP directly in the dedicated browser. Keep the Mac awake, service running and browser logged in for schedules. Closing the dashboard does not stop a background service.

For missing browser binaries, rerun `npx playwright install chromium`. Check Activity log and [troubleshooting](../TROUBLESHOOTING.md) for upload errors.

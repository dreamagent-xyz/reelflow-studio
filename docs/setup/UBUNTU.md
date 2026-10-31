# Ubuntu setup

Use a desktop release in [Playwright's current requirements](https://playwright.dev/docs/intro#system-requirements). CI source checks are separate from live Instagram testing, which was not performed on Ubuntu here.

## 1. Install tools

```bash
sudo apt update
sudo apt install -y git ffmpeg
```

Install Node.js **24+** using the official [Node.js guidance](https://nodejs.org/en/download). Ubuntu's default `nodejs` package may be older; check `node --version`.

## 2. Install the project and browser dependencies

```bash
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install --with-deps chromium
npm run doctor
npm run build
npm start
```

Playwright's dependency step may request elevated permissions for OS packages. Do not run the application as root.

## 3. Open and connect

Open http://127.0.0.1:4317/. Log in and complete OTP in the dedicated browser. For background startup, run `npm run launch` or `sh Start-Reelflow.sh`; the launcher uses `xdg-open` and prints the URL if unavailable.

A graphical desktop is required for this visible browser workflow. An SSH terminal alone is insufficient. Do not disable Chromium's sandbox to work around launch errors; repair dependencies or use a supported desktop environment.

Keep the computer awake, service running and browser logged in for schedules. Read [troubleshooting](../TROUBLESHOOTING.md) for session locks and uncertain uploads.

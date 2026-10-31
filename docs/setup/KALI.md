# Kali Linux setup

**Community installation path.** Kali is Debian-based but is not an officially listed Playwright target. These steps have not been executed or live-tested on Kali. For predictable Linux support, prefer a desktop distribution listed in [Playwright's requirements](https://playwright.dev/docs/intro#system-requirements).

## 1. Prepare a normal desktop user

Use a non-root desktop session:

```bash
sudo apt update
sudo apt install -y git ffmpeg
```

Install Node.js **24+** using [Node.js guidance](https://nodejs.org/en/download). Confirm `node`, `npm`, `ffmpeg` and `ffprobe` are available.

## 2. Install Reelflow

```bash
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install chromium
npm run doctor
npm run build
npm start
```

If Chromium reports missing libraries, consult [Playwright's dependency instructions](https://playwright.dev/docs/browsers#install-system-dependencies). Its installer may not recognize Kali. Do not blindly force Ubuntu packages onto a rolling Kali system; use a supported desktop distribution if dependency resolution remains unreliable.

## 3. Connect Instagram

Open http://127.0.0.1:4317/. Complete login/OTP in the dedicated browser. `npm run launch` or `sh Start-Reelflow.sh` opens the dashboard through `xdg-open`.

Do not run as root or disable the browser sandbox. This is a creator workflow tool, not a security-testing tool. Normal platform restrictions and account challenges still apply.

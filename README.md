<p align="center"><img src="docs/assets/banner.svg" alt="Reelflow Studio — Create. Plan. Publish." width="100%"></p>

<p align="center">
<a href="https://github.com/vikrant-project/reelflow-studio/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/vikrant-project/reelflow-studio/actions/workflows/ci.yml/badge.svg"></a>
<img alt="Node.js 24+" src="https://img.shields.io/badge/Node.js-24%2B-43853d?style=flat-square">
<img alt="React + TypeScript" src="https://img.shields.io/badge/React-TypeScript-8371c9?style=flat-square">
<img alt="Local first" src="https://img.shields.io/badge/storage-local--first-b7a3dd?style=flat-square">
<img alt="Instagram API keys not required" src="https://img.shields.io/badge/Instagram_API_keys-not_required-82aa93?style=flat-square">
</p>

# Reelflow Studio

**Your videos. Your words. Your publishing rhythm.** A local workspace for Instagram reels with batch imports, content planning, automatic video preparation and browser publishing.

Reelflow brings a React dashboard, a local Node.js service, SQLite storage, FFmpeg conversion and a dedicated Playwright browser together. Sign in and complete OTP directly on Instagram. No Instagram developer account, Meta app or Instagram API key is required.

[Quick start](#quick-start) · [Setup by OS](docs/SETUP.md) · [Imports](docs/IMPORTS.md) · [Architecture](docs/ARCHITECTURE.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [Security](SECURITY.md)

## Inside your studio

- **Video library:** batch-upload and preview MP4, MOV and WebM source files.
- **Reel editor:** manage titles, captions, hashtags and internal short messages.
- **Bulk workflows:** review Excel/CSV rows or pair `morning.mp4` with `morning.txt` before saving.
- **Calendar and queue:** schedule locally, see IST calendar times and track publication history.
- **Compatible media:** normalize source video to portrait H.264/AAC MP4 before uploading.
- **Explicit controls:** **Review only** stops before sharing; **Publish now** completes the post.
- **Careful recovery:** Share is scoped to the reel composer; uncertain submissions are held for verification instead of automatically retried.
- **A clean finish:** confirmed sharing automatically dismisses Instagram's success screen.

> Scheduling runs on **your computer**. Keep the service running, the computer awake and the dedicated Instagram browser logged in. It cannot publish while your computer is off. Instagram UI changes and account checks can require attention or maintenance.

## Preview

![Reelflow dashboard with synthetic demonstration drafts](docs/assets/studio-demo.png)

*A disconnected demonstration workspace with synthetic drafts. No real account session, private media or development database is included in this repository.*

## Quick start

Install [Node.js 24+](https://nodejs.org/en/download), Git, [FFmpeg and FFprobe](https://ffmpeg.org/download.html), and a working desktop environment.

```bash
git clone https://github.com/vikrant-project/reelflow-studio.git
cd reelflow-studio
npm ci
npx playwright install chromium
npm run doctor
npm run build
npm start
```

Open **http://127.0.0.1:4317/**. In Settings, select **Log in with Instagram**, finish login/OTP in the dedicated browser and select **Check connection**. Your normal browser's Instagram login is separate.

After building once, use `npm run launch` for background startup. Windows users can double-click `Start-Reelflow.cmd`; macOS/Linux users can run `sh Start-Reelflow.sh`.

### Setup by operating system

| Platform | Guide | Verification scope |
|---|---|---|
| Windows | [Windows setup](docs/setup/WINDOWS.md) | Application and live publishing workflow tested locally |
| macOS | [macOS setup](docs/setup/MACOS.md) | Documented; not live-tested on macOS here |
| Ubuntu | [Ubuntu setup](docs/setup/UBUNTU.md) | Documented; CI checks are separate from live publishing |
| Kali Linux | [Kali setup](docs/setup/KALI.md) | Community installation path; not live-tested here |

Check [Playwright's current system requirements](https://playwright.dev/docs/intro#system-requirements). Kali is not an officially listed target. Interactive login requires a graphical desktop session; an SSH terminal alone is insufficient.

## From idea to Instagram

```mermaid
flowchart LR
  A[Videos + words] --> B{Import}
  B --> C[Video library]
  B --> D[Excel / CSV review]
  B --> E[Matching TXT files]
  C --> F[Drafts]
  D --> F
  E --> F
  F --> G{Choose a path}
  G --> H[Review only]
  G --> I[Publish now]
  G --> J[Local schedule]
  H --> I
  J --> I
  I --> K[Compatible MP4]
  K --> L[Instagram browser]
  L --> M{Sharing confirmed?}
  M -->|Yes| N[Published + close success screen]
  M -->|Uncertain| O[Hold for verification]
```

![Video normalization chart](docs/assets/video-pipeline.svg)

## Bring your plan

Download the Excel template in **Bulk import**, or use [examples/reels.csv](examples/reels.csv).

| Column | Purpose |
|---|---|
| `filename` | Exact filename of a source video already uploaded to the library |
| `title` | Internal reel title |
| `caption` | Instagram caption |
| `tags` | Hashtags appended to the caption |
| `message` | Internal hook, reminder or planning note |
| `scheduled_at` | Optional ISO timestamp with timezone |

Use an explicit timezone, for example `2027-01-15T18:30:00+05:30`. Dates without a timezone use the computer's timezone. The editor uses device time; the calendar displays IST.

For paired imports, select a video and a TXT file with the same basename:

```text
morning.mp4
morning.txt
```

```text
Title: Small moments, big energy
Caption: A little inspiration for your morning.
Message: Review the cover before publishing
Tags: #morning #creativeprocess #reels
```

**Title and message stay internal.** Caption and hashtags are entered in Instagram. Read the [complete import guide](docs/IMPORTS.md).

## Workflow comparison

This is a capability comparison, **not a performance benchmark** or a claim about other commercial products.

![Workflow capability comparison chart](docs/assets/workflow-comparison.svg)

| Capability | Manual Instagram website | Reelflow Studio | Official publishing API |
|---|---|---|---|
| Planning workspace | Use a separate tool | Included | Build or integrate one |
| Excel/CSV and TXT pairing | Manual transfer | Included | Build import handling |
| API credentials | Not needed | Not needed | Developer setup and permissions |
| Login/OTP | On Instagram | On Instagram in a dedicated browser | Authorization/token workflow |
| Video preparation | Prepare files separately | Automatic compatible MP4 | Prepare compatible files in your integration |
| Scheduling | Depends on account/UI features | Local 30-second queue checks | Implement a scheduler/integration |
| Works while your computer is off | Depends on the platform feature used | No | Depends on where your integration runs |
| Maintenance | Instagram manages its UI | Browser UI changes may need repairs | API versions and permissions need maintenance |

See [Meta's publishing documentation](https://developers.facebook.com/docs/instagram-platform/content-publishing/) for official API requirements. Reelflow is independent and is not affiliated with or endorsed by Instagram or Meta.

## Architecture

| Layer | Technology | Responsibility |
|---|---|---|
| Interface | React, TypeScript, Vite | Dashboard, editor, calendar, imports |
| Local service | Node.js 24+, built-in HTTP | Validation, assets, queue, history |
| Records | Built-in SQLite | Drafts and metadata |
| Files | Local filesystem | Source and normalized videos |
| Media preparation | FFmpeg / FFprobe | Inspect and normalize video |
| Publishing | Playwright + dedicated browser | Instagram UI and confirmation |

[Architecture diagrams and state transitions →](docs/ARCHITECTURE.md)

## Development and verification

```bash
npm run check        # TypeScript
npm test             # Regression tests; does not publish to Instagram
npm run build        # Production frontend
npm start            # Local service and built interface
```

For interface development, run `npm start` in one terminal and `npm run dev` in another. Vite serves on **4318**, forwarding service requests to **4317**.

The publishing regression suite covers review-only behavior, composer-only sharing, missing composers, uncertain submissions, success cleanup and preservation of a confirmed Published result after cleanup errors. A live Windows test verified upload, captions/hashtags, scheduling and publication.

GitHub Actions runs source checks on Windows, macOS and Ubuntu without logging in or posting. A green CI result is **not** live cross-platform publishing certification. See [verification scope](docs/TESTING.md).

## Storage and privacy

Runtime data is created in ignored `local-data/`: SQLite database, source videos, normalized copies, logs and a dedicated browser profile. **Treat the browser profile like a saved login.** Do not commit, share or expose it.

Back up runtime data privately while the service is stopped. Closing the dashboard alone does not stop the background scheduler. The service is single-user and loopback-only; do not expose it publicly. Read [SECURITY.md](SECURITY.md).

[.env.example](.env.example) lists optional process variables. The app does not automatically load `.env` files. No API secrets are required.

## Current limits

- Source uploads: **95 MB each**; MP4, MOV or WebM.
- Spreadsheets: **5 MB**, up to **500 rows** per import.
- Local caption validation: **2,200 characters** including hashtags; up to **30 hashtag markers**. Instagram may impose additional rules.
- Video normalization: **1080 × 1920**, **30 fps**, **H.264/yuv420p**, **AAC 48 kHz stereo**. The converter checks a 3-second to 15-minute source duration range; Instagram still determines acceptance.
- One browser upload at a time; queue checks every **30 seconds**.
- History does not continuously synchronize later deletions or edits made directly on Instagram.
- OTP, CAPTCHA and account/security challenges require user attention. The app does not bypass them.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) and the issue templates. Submit sanitized logs and reproducible steps, never credentials or session files.

## Topics and hashtags

`instagram` · `reels` · `content-scheduler` · `local-first` · `browser-automation` · `playwright` · `react` · `typescript` · `ffmpeg` · `sqlite` · `excel` · `creator-tools`

**Share the project:** #ReelflowStudio #LocalFirst #CreatorTools #ReelsWorkflow #OpenSource #React #TypeScript

## License

Original project code is available under the [MIT License](LICENSE). Dependencies retain their own licenses. Use accounts and media you are authorized to manage, and review applicable platform terms.

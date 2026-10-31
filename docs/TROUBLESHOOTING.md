# Troubleshooting

| Symptom | Meaning / next step |
|---|---|
| Browser stops at caption screen | **Review only** intentionally stops before sharing. Select **Publish now**. |
| “Your reel has been shared” remains visible | Sharing succeeded. Current code dismisses it automatically; never retry publication just to close a window. |
| Login works but dashboard says disconnected | Use the dedicated browser opened from Settings, return to Instagram home, then Check connection. Other browser sessions are separate. |
| File rejected | Check FFmpeg/FFprobe, readable source video and Activity log. Files are converted before upload; Instagram still decides acceptance. |
| Browser executable missing | Run `npx playwright install chromium`, or export `REELFLOW_BROWSER_PATH`. |
| FFmpeg cannot start | Install FFmpeg/FFprobe on PATH, or export both explicit executable paths. Run `npm run doctor`. |
| Browser profile locked | Close the specific Reelflow browser and avoid two services using the same data directory. Do not delete an active browser profile. |
| Scheduled post missed | Keep service running, computer awake and session logged in. Check Activity log and account challenges. |
| Uncertain processing after Share | Check Instagram before retrying. Use verification controls only after establishing whether the post exists. |
| Deleted Instagram post still says Published | Dashboard history is not continuous synchronization with remote changes. |
| Instagram upload layout changed | Stop blind retries; submit sanitized reproduction steps. Browser automation may need an update. |
| npm blocked by PowerShell | Try `npm.cmd` / `npx.cmd` after confirming Node installation. |
| Linux browser opener unavailable | Open the printed URL manually; minimal systems may lack `xdg-open`. |

Never include passwords, OTPs, cookies, tokens, databases, private videos or browser profiles in an issue. Provide sanitized screenshots and relevant Activity log messages.

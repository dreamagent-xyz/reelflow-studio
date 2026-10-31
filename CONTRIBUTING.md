# Contributing

1. Open an issue describing a concrete problem or improvement.
2. Fork and create a focused branch.
3. Install with `npm ci`.
4. Make a bounded change and add tests for meaningful behavior.
5. Run `npm run check`, `npm test` and `npm run build`.
6. Describe behavior, verification and limitations in your pull request.

For UI development, run the service with `npm start` and Vite with `npm run dev` separately. Use synthetic data and your own account. Keep runtime data ignored.

Sharing must stay scoped to the actual caption dialog. Never automatically retry uncertain submissions or downgrade confirmed Published results because cleanup failed.

Do not add credential harvesting, CAPTCHA solving, security/anti-detection bypasses or unsolicited mass messaging. Never commit credentials, browser profiles, databases or private media.

State which operating systems were actually tested. Use the security policy for sensitive reports.

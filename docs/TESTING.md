# Verification scope

```bash
npm run check
npm test
npm run build
```

The seven publishing regression tests use controlled browser doubles. They prove specific application decisions, not the availability of every Instagram UI. Coverage includes review-only behavior, composer-scoped sharing, missing composers, uncertain submissions, success cleanup and preservation of confirmed publication.

CI runs source checks on Windows, macOS and Ubuntu without logging in, opening Instagram or publishing content. A green workflow is not live cross-platform publishing certification.

## Live development verification

An authorized Windows account was used to check uploads/streaming, draft CRUD, spreadsheet review, video/TXT metadata, session detection, FFmpeg normalization, real scheduling and publication from a prepared review. Instagram's confirmation and published caption/hashtags were independently checked.

Private account identifiers, sessions, databases, development screenshots and media are excluded from the public repository. The README preview uses disconnected synthetic demonstration data.

## Manual installation smoke test

1. Run doctor, type checks, tests and build.
2. Start the service; open the dashboard.
3. Connect your own browser session and complete challenges.
4. Upload a video you own, then create a draft.
5. Select Review only; verify caption preparation and persistent review message.
6. When ready to post publicly, select Publish now and verify Instagram confirmation plus dashboard status.
7. Test a future schedule with the service running and computer awake.
8. Inspect uncertain/failure states without blindly retrying.

Use an appropriate test account and clearly identified test media. Never present test-double results as proof of real Instagram availability.

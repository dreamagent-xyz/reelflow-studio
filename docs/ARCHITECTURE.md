# Architecture

Reelflow is a single-user local application. A React dashboard talks to a loopback-only Node HTTP service, which owns the database, files and one dedicated browser session.

```mermaid
flowchart TB
 UI[React + TypeScript dashboard] --> HTTP[Node.js local service]
 HTTP --> DB[(SQLite records)]
 HTTP --> FS[Private local media]
 HTTP --> Q[30-second queue]
 Q --> LOCK[Single upload reservation]
 HTTP --> LOCK
 LOCK --> FF[FFprobe + FFmpeg]
 FF --> PW[Playwright browser]
 PW --> IG[Instagram website]
 IG --> CONF{Sharing confirmed?}
 CONF -->|Yes| DONE[Persist Published + dismiss Done]
 CONF -->|Uncertain| HOLD[Manual verification]
```

## Storage

The SQLite `records` table stores JSON payloads for reels, assets and activity. Media lives in `local-data/videos`, browser session data in `local-data/browser-profile`, and records in `local-data/studio.sqlite`. Generated compatible MP4 copies are cached beside sources.

## State transitions

```mermaid
stateDiagram-v2
 [*] --> Draft
 Draft --> Scheduled: future time + attached source
 Draft --> Processing: Publish now
 Scheduled --> Processing: due queue tick
 Draft --> Processing: Review only
 Processing --> Draft: review ready, no sharing
 Processing --> Published: Instagram confirmation
 Processing --> Failed: failure before sharing
 Processing --> Pending: share attempted, confirmation uncertain
 Pending --> Published: user verifies it exists
 Pending --> Draft: user verifies it was not posted
```

Pending is represented by a processing record with an explanation, not a distinct database status. It is never automatically resubmitted. Interrupted uploads found after restart also require verification.

## Final Share sequence

```mermaid
sequenceDiagram
 actor Creator
 participant UI as Dashboard
 participant S as Local service
 participant B as Dedicated browser
 Creator->>UI: Publish now
 UI->>S: Request publish
 S->>S: Reserve one upload slot
 S->>B: Prepare or reuse matching reviewed composer
 B->>B: Fill caption and blur editing
 B->>B: Find Share inside caption dialog only
 B->>B: Click Share once
 alt Sharing confirmed
   B->>B: Dismiss Done or return home
   B-->>S: Published
   S-->>UI: Persisted result
 else Confirmation uncertain
   B-->>S: Pending verification
   S-->>UI: Hold; no automatic retry
 end
```

Cleanup errors never downgrade a confirmed publication to a retryable failure. Caption editing is blurred without Escape, which can close the composer.

## Boundaries

This is not a cloud scheduler, multi-user service or official API client. Do not expose its local HTTP service publicly. Login and account challenges remain on Instagram. Publication history does not continuously synchronize later remote edits/deletions.

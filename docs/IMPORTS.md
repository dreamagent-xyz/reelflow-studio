# Imports and metadata

## Spreadsheet workflow

1. Upload source videos to Content library.
2. Download the Excel template from Bulk import, or use `examples/reels.csv`.
3. Fill `filename`, `title`, `caption`, `tags`, `message` and optional `scheduled_at`.
4. Import `.xlsx`, `.xls` or `.csv`.
5. Review rows, correct metadata and recheck video matching. Only valid rows are saved.

The first worksheet is read. Filenames match case-insensitively; use unique filenames to avoid ambiguity. Spreadsheets are limited to 5 MB and 500 rows. Invalid date text may stop import so it can be corrected in the source file.

## Video + TXT workflow

Select videos and their matching TXT files together. Pairs share a basename: `morning.mov` + `morning.txt`.

```text
Title: An idea worth sharing
Description: First caption line.
Second caption line.
Short_message: Internal editing reminder
Hashtags: #creative #reels
```

Supported labels: `Title`, `Caption`/`Description`, `Message`/`Short_message`, and `Tags`/`Hashtags`. Lines continue the current field. Unlabelled text becomes the caption.

JSON objects with `title`, `caption` or `description`, `tags` and `message` are supported too; use string values. Title and message stay internal. Caption and tags become the Instagram caption. Internal messages are not direct messages and are not sent to anyone.

## Scheduling and limits

Use a future ISO timestamp with timezone, such as `2027-01-15T18:30:00+05:30`. A schedule requires a source video. Overdue scheduled records are picked up after the local service resumes, provided the browser session is ready.

- MP4, MOV or WebM; 95 MB per source file.
- Title: 180 characters.
- Caption plus tags: 2,200 characters; up to 30 hashtag markers in local validation.
- FFmpeg converts sources to compatible MP4; Instagram still determines account/content/media acceptance.

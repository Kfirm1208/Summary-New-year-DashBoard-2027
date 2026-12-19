# Party Registration Dashboard

A single-page dashboard showing who has registered for the party. The interface is in Thai. It reads a published Google Sheets CSV and has no build step and no dependencies.

## Features

- Total number of registrants, how many attached a payment slip, and the latest registration time
- Searchable list of names, newest first
- Activities suggested by guests (the section is hidden when there are none)
- Refreshes every 60 seconds and when you return to the tab
- Light and dark theme, following the system setting

## Files

| File | Contents |
| --- | --- |
| `src/index.html` | Page structure |
| `src/style.css` | Styles and theme colors |
| `src/script.js` | Loads the CSV and renders the page |

## Run locally

Open `src/index.html` in a browser, or serve the folder:

```sh
python -m http.server 8000 --directory src
```

Then visit <http://localhost:8000>.

To deploy, upload the contents of `src` to any static host, or set `src` as the publish directory.

## Configuration

Both settings are at the top of `src/script.js`:

- `CSV_URL`: the link from Google Sheets **File > Share > Publish to web**, for the public tab, in CSV format (ends with `output=csv`)
- `REFRESH_MS`: refresh interval in milliseconds

## Sheet format

The first row is treated as a header and skipped.

| Column | Value |
| --- | --- |
| A | Registration time, `dd/MM/yyyy, HH:mm:ss` (Thai time) |
| B | Name (rows without a name are ignored) |
| C | `1` if a payment slip is attached |
| D | Suggested activity (optional) |

## Privacy

Anyone who has the CSV link can read everything in the published tab. Keep phone numbers, slip files and other private data out of it.

# This Day, But — podcast site

Static website for the three "This Day, But —" podcasts (TDBS, TDBB, TDBW).
Plain HTML/CSS/JS — no build step, no framework.

## Structure

```
.
├── index.html              Homepage — links to all 3 shows
├── show.html                Per-show template, switched via ?id=tdbs|tdbb|tdbw
├── css/style.css            All styling, design tokens
├── js/common.js              Shared rendering helpers
├── data/
│   ├── tdbs.json             Episode metadata for "This Day, But Stranger"
│   ├── tdbb.json              "                 ... But Better"
│   └── tdbw.json               "                ... But Wrong"
├── public/audio/{show}/      Audio files (NOT committed — see below)
└── scripts/
    └── publish-episode.js     Called by the pipeline after each episode finishes
```

## Audio hosting

Audio files are **not** stored in this repo (see `.gitignore`). Binary mp3s
bloat git history fast. Instead:

- Audio is uploaded to object storage (recommended: Cloudflare R2, S3-compatible,
  generous free tier)
- `data/{show}.json` entries store the public URL to the file, not a local path
- The `public/audio/{show}/` folders exist locally only as a staging area before
  upload, kept empty in git via `.gitkeep`

## Publishing a new episode

After the pipeline (`agent.js` / `agent-better.js` / `agent-wrong.js`) finishes
mixing an episode, call:

```
node scripts/publish-episode.js --show tdbs --date 2026-06-22 --title "..." --teaser "..." --audio /path/to/mixed.mp3 [--tone dystopian] [--duration 24:10]
```

This script (see TODOs inside) is responsible for:
1. Uploading the mp3 to object storage and getting back a public URL
2. Prepending the new episode entry to `data/{show}.json`
3. Committing and pushing the change so the live site picks it up

## Hosting the site itself

Any static host works. Recommended: GitHub Pages, Netlify, or Cloudflare Pages —
all auto-deploy on push to the main branch.

### GitHub Pages quick setup
1. Push this repo to GitHub
2. Repo Settings → Pages → Source: `main` branch, `/ (root)`
3. Site goes live at `https://<username>.github.io/<repo>/`

## Local preview

```
python3 -m http.server 8000
```
then open `http://localhost:8000`

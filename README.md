# Medicaid IT Teams backgrounds

Make a Microsoft Teams background for Medicaid IT: pick a design, your team, colours and layout, preview it in a mock Teams call, and download a PNG (HD 1920×1080 or 4K).

Everything is drawn as SVG in the browser and turned into a PNG on your device. No backend, no tracking, nothing uploaded.

**Live:** https://sujithsadineni.github.io/medicaid-teams-backgrounds/

## What you can change

- **Design:** three families (Default, Constellation, Neural Network). Gold Constellation is the default.
- **Your team:** one of 15 systems, or "All of Medicaid IT". Every team's star looks the same; your team's name shows under the title.
- **Team name and side line:** name size (75–175%), gap under the title (0–80px) and colour (purple, white, gold, sky blue or custom) for the name and the line beside the title.
- **Layout:** team name on/off, department name above or below the title, or hidden.
- **Background:** five colour themes or a custom colour, glow on/off (off by default), which system names show.
- **Preview:** speaker view or a Teams gallery (the speaker ring moves between tiles), with your name card. Motion stops if your device asks for reduced motion.

Every setting is kept in the link, so a link opens exactly what you saw.

## Develop

```bash
npm i
npm run dev        # http://localhost:5173/medicaid-teams-backgrounds/
npm run build      # dist/
```

- `src/designs/*.ts`: each design is a pure function that returns an SVG string. `shared.ts` holds the common frame, title block and options.
- `src/config/`: the 15 systems and the colour themes.
- `?render=1` shows only the 1920×1080 background (for screenshots).

## Versions

The site serves three versions side by side, each with a v1 · v2 · v3 switcher in the header:

| Version | Source | URL |
|---|---|---|
| v1 | git tag `v1` (before the manager review) | `/v1/` |
| v2 | git tag `v2` (manager review, b936fb6) | `/v2/` |
| v3 | the working tree on `main` (upcoming edits) | `/v3/` |

The plain link redirects to `LIVE` (v2 by default) and keeps any settings in the URL. `npm run build:versions` builds all three into `dist/`; v1 and v2 are built from their tags in temporary worktrees, so their code never changes. The switcher (`scripts/version-switch.js`) is added to each build's `index.html`, not to the app code.

When v3 is approved: `git tag v3`, add `v4` to the `versions` list in the switcher and the build loop, and build with `LIVE=v3`.

## Deploy

GitHub Pages serves the `gh-pages` branch, which holds the built `dist/` folder:

```bash
LIVE=v2 npm run build:versions && cd dist && git init -q -b gh-pages && git add -A && git commit -qm "Deploy" \
  && git -c credential.helper= -c 'credential.helper=!gh auth git-credential' push -f https://github.com/sujithsadineni/medicaid-teams-backgrounds.git gh-pages \
  && rm -rf .git && cd ..
```

## Notes

Unofficial staff tool. The NC Great Seal and NCDHHS names belong to the State of North Carolina; check with your lead or DHHS Communications before using these backgrounds outside internal meetings. Fonts: Inter (SIL Open Font License 1.1).

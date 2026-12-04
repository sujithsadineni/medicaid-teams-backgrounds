# Medicaid IT Teams backgrounds

Pick a project and one of four designs, preview it in a mock Teams tile, and download a PNG (HD or 4K).
Everything is drawn as SVG in the browser and rasterised client-side. No backend.

Spec and design history: `../medicaid-teams-backgrounds-kit/CLAUDE.md`. The Python generators there are the frozen geometry reference.

```bash
npm i
npm run dev        # http://localhost:5173/medicaid-teams-backgrounds/
npm run build      # dist/
```

- `src/designs/*.ts`: one pure `(opts) => svg body` per design; `shared.ts` holds positions, edges, helpers and the frame.
- `src/config/projects.ts`: the 15 systems plus "All of Medicaid IT".
- `?design=star-stream&project=pcdu` deep-links; add `&render=1` for a bare 1920×1080 render (screenshots/CI).

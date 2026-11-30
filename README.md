# luckhurst-stile

Proposed designs for a stile over the barbed-wire fence into New Luckhurst Wood beside the oak, so Juliet can cross safely from either side instead of crawling under the wire.

The site has one page per design (a 2D measured drawing and two interactive 3D models) and a page of site photos. Each page has its own URL, with a side nav to move between them.

| Route | Shows |
|---|---|
| `/` | Overview with a card per design |
| `/designs/1` | Two-step stile drawing |
| `/designs/2` | Strapped-to-the-oak 3D model |
| `/designs/3` | Simple two-post 3D model |
| `/photos/1` – `/photos/3` | Site photos |

## Running it

Needs Node 24.

```bash
npm install
npm run dev
```

`npm run build` type-checks and writes the static site to `dist/`. Pushing to `main` publishes it to GitHub Pages through `.github/workflows/publish.yml`.

The 3D models are standalone pages in `public/designs/` and load Three.js from a CDN, so they also open on their own.

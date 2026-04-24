# Sorting analyser

Full-stack **sorting algorithm visualiser**: a **Node.js** API produces step-by-step **traces** (comparisons, swaps, writes); an **Angular** UI plays them back on a bar chart with metrics.

**Algorithms:** bubble, selection, insertion, merge, quick (Lomuto), heap.

**Interview / architecture notes:** [docs/INTERVIEW_PREP.md](docs/INTERVIEW_PREP.md).

For your portfolio, add a screenshot or GIF as `docs/screenshot.png` and embed it here: `![Demo](docs/screenshot.png)`.

## Prerequisites

- **Node.js** 20+ (CI uses 22)

## Quick start

Terminal 1 — API (port **3000**):

```bash
npm ci --prefix server
npm run dev --prefix server
```

Terminal 2 — Angular dev server (port **4200**, proxies `/api` → `3000`):

```bash
npm ci --prefix client
npm start --prefix client
```

Open **http://localhost:4200**. Click **Generate trace**, then **Play** or step through.

### Port 3000 already in use (`EADDRINUSE`)

Something else (often a previous run of this API) is bound to **3000**. Either stop it:

```bash
lsof -i :3000
kill <PID>
```

Or run the API on another port and point the Angular proxy at it (`client/proxy.conf.json` → `"target": "http://localhost:3001"`):

```bash
PORT=3001 npm run dev --prefix server
```

### One-command dev (optional)

From the repo root after `npm ci`:

```bash
npm run dev
```

This runs the API and the client together via `concurrently`.

## Production build

```bash
npm run build --prefix server   # output: server/dist
npm run build --prefix client   # output: client/dist/client
node server/dist/index.js       # serve API on PORT (default 3000)
```

Serve the Angular `dist/client` files as static assets. Point `client/src/environments/environment.prod.ts` `apiBase` at your API if it is not on the same origin (see comment in that file).

## API

See [API.md](API.md) for `POST /api/sort` request/response shapes and step types.

## Tests

```bash
npm test --prefix server
```

Client unit tests (Karma) — run locally if you have Chrome:

```bash
npm test --prefix client
```

## Project layout

| Path | Role |
|------|------|
| [`client/`](client/) | Angular app, visualiser UI, dev proxy |
| [`server/`](server/) | Express API, instrumented sorts, trace types |
| [`API.md`](API.md) | HTTP contract |

## License

[MIT](LICENSE)

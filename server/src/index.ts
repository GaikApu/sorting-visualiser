import cors from 'cors';
import express from 'express';
import { sortRouter } from './routes/sort.routes.js';

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(cors({ origin: true }));
app.use(express.json({ limit: '1mb' }));

/** Browsers open `/` by default; the UI lives on the Angular dev server (port 4200). */
app.get('/', (_req, res) => {
  res.json({
    service: 'sorting-analyser-api',
    ui: 'Run the Angular app (e.g. http://localhost:4200) for the visualiser.',
    health: 'GET /health',
    sort: 'POST /api/sort',
  });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api', sortRouter);

const server = app.listen(PORT, () => {
  console.log(`Sorting analyser API listening on http://localhost:${PORT}`);
});

server.on('error', (err: NodeJS.ErrnoException) => {
  if (err.code === 'EADDRINUSE') {
    console.error(
      `Port ${PORT} is already in use (e.g. another API instance). Options:`,
    );
    console.error(
      `  • Stop the other process:  lsof -i :${PORT}   then kill that PID`,
    );
    console.error(
      `  • Use another port:        PORT=3001 npm run dev`,
    );
    console.error(
      `    (If you change PORT, set client/proxy.conf.json "target" to match.)`,
    );
  } else {
    console.error(err);
  }
  process.exit(1);
});

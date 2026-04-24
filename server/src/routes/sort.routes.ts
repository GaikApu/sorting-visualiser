import { Router } from 'express';
import { buildRandomArray } from '../sorts/random-array.js';
import { isSortAlgorithm, runSort } from '../sorts/index.js';
import type { SortTraceResponse } from '../types/trace.js';

export const sortRouter = Router();

const MIN_SIZE = 2;
const MAX_SIZE = 200;
const MAX_STEPS = 100_000;

sortRouter.post('/sort', (req, res) => {
  const body = req.body as {
    algorithm?: string;
    size?: unknown;
    seed?: unknown;
    array?: unknown;
  };

  if (!body.algorithm || !isSortAlgorithm(body.algorithm)) {
    res.status(400).json({ error: 'Invalid or missing algorithm' });
    return;
  }

  let values: number[];

  if (Array.isArray(body.array)) {
    if (!body.array.every((x) => typeof x === 'number' && Number.isFinite(x))) {
      res.status(400).json({ error: 'array must contain only finite numbers' });
      return;
    }
    values = body.array.map((x) => x as number);
    if (values.length < MIN_SIZE || values.length > MAX_SIZE) {
      res.status(400).json({
        error: `array length must be between ${MIN_SIZE} and ${MAX_SIZE}`,
      });
      return;
    }
  } else {
    const size = Number(body.size);
    const seed = Number(body.seed);
    if (!Number.isInteger(size) || size < MIN_SIZE || size > MAX_SIZE) {
      res.status(400).json({
        error: `size must be an integer from ${MIN_SIZE} to ${MAX_SIZE}`,
      });
      return;
    }
    if (!Number.isInteger(seed)) {
      res.status(400).json({ error: 'seed must be an integer' });
      return;
    }
    values = buildRandomArray(size, seed);
  }

  let trace: SortTraceResponse;
  try {
    trace = runSort(body.algorithm, values);
  } catch (e) {
    res.status(500).json({ error: 'Sort failed', detail: String(e) });
    return;
  }

  if (trace.steps.length > MAX_STEPS) {
    res.status(413).json({
      error: 'Trace too large; use a smaller array or a different algorithm',
      stepCount: trace.steps.length,
    });
    return;
  }

  res.json(trace);
});

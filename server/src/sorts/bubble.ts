import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - 1 - i; j++) {
      if (t.compare(j, j + 1) > 0) t.swap(j, j + 1);
    }
  }
  t.done();
  return t;
}

export function bubbleSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'bubble' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

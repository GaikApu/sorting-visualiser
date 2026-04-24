import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  const n = arr.length;
  for (let i = 1; i < n; i++) {
    let j = i;
    while (j > 0 && t.compare(j - 1, j) > 0) {
      t.swap(j - 1, j);
      j--;
    }
  }
  t.done();
  return t;
}

export function insertionSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'insertion' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

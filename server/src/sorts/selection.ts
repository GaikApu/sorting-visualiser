import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  const n = arr.length;
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    for (let j = i + 1; j < n; j++) {
      if (t.compare(j, minIdx) < 0) minIdx = j;
    }
    if (minIdx !== i) t.swap(i, minIdx);
  }
  t.done();
  return t;
}

export function selectionSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'selection' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

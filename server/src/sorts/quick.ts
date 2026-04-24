import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function partition(t: TraceCollector, lo: number, hi: number): number {
  const pivot = hi;
  t.partitionHighlight(pivot, [lo, hi]);
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (t.compare(j, pivot) <= 0) {
      i++;
      t.swap(i, j);
    }
  }
  t.swap(i + 1, pivot);
  return i + 1;
}

function quickRange(t: TraceCollector, lo: number, hi: number): void {
  if (lo >= hi) return;
  const p = partition(t, lo, hi);
  quickRange(t, lo, p - 1);
  quickRange(t, p + 1, hi);
}

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  if (arr.length > 1) {
    quickRange(t, 0, arr.length - 1);
  }
  t.done();
  return t;
}

export function quickSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'quick' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

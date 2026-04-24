import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function siftDown(t: TraceCollector, n: number, i: number): void {
  for (;;) {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n && t.compare(l, largest) > 0) largest = l;
    if (r < n && t.compare(r, largest) > 0) largest = r;
    if (largest === i) break;
    t.swap(i, largest);
    i = largest;
  }
}

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  const n = arr.length;
  if (n <= 1) {
    t.done();
    return t;
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(t, n, i);
  }
  for (let i = n - 1; i > 0; i--) {
    t.swap(0, i);
    siftDown(t, i, 0);
  }
  t.done();
  return t;
}

export function heapSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'heap' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { TraceCollector } from './trace-collector.js';

function merge(
  t: TraceCollector,
  aux: number[],
  lo: number,
  mid: number,
  hi: number,
): void {
  for (let k = lo; k <= hi; k++) aux[k] = t.arr[k];
  let i = lo;
  let j = mid + 1;
  for (let k = lo; k <= hi; k++) {
    if (i > mid) {
      t.write(k, aux[j++]);
    } else if (j > hi) {
      t.write(k, aux[i++]);
    } else if (t.mergeCompare(i, j, aux[i], aux[j]) <= 0) {
      t.write(k, aux[i++]);
    } else {
      t.write(k, aux[j++]);
    }
  }
}

function sortRange(t: TraceCollector, aux: number[], lo: number, hi: number): void {
  if (hi <= lo) return;
  const mid = lo + ((hi - lo) >> 1);
  sortRange(t, aux, lo, mid);
  sortRange(t, aux, mid + 1, hi);
  merge(t, aux, lo, mid, hi);
}

function run(initial: number[]): TraceCollector {
  const arr = [...initial];
  const t = new TraceCollector(arr);
  const aux = [...arr];
  if (arr.length > 1) {
    sortRange(t, aux, 0, arr.length - 1);
  }
  t.done();
  return t;
}

export function mergeSort(initial: number[]): SortTraceResponse {
  const t = run(initial);
  return {
    algorithm: 'merge' as SortAlgorithm,
    initialArray: [...initial],
    steps: t.steps,
    metrics: {
      comparisons: t.comparisons,
      swaps: t.swaps,
      writes: t.writes,
    },
  };
}

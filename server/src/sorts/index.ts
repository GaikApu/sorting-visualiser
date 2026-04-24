import type { SortAlgorithm, SortTraceResponse } from '../types/trace.js';
import { SORT_ALGORITHMS } from '../types/trace.js';
import { bubbleSort } from './bubble.js';
import { heapSort } from './heap.js';
import { insertionSort } from './insertion.js';
import { mergeSort } from './merge.js';
import { quickSort } from './quick.js';
import { selectionSort } from './selection.js';

const runners: Record<SortAlgorithm, (arr: number[]) => SortTraceResponse> = {
  bubble: bubbleSort,
  selection: selectionSort,
  insertion: insertionSort,
  merge: mergeSort,
  quick: quickSort,
  heap: heapSort,
};

export function isSortAlgorithm(s: string): s is SortAlgorithm {
  return (SORT_ALGORITHMS as readonly string[]).includes(s);
}

export function runSort(algorithm: SortAlgorithm, array: number[]): SortTraceResponse {
  if (array.length === 0) {
    return {
      algorithm,
      initialArray: [],
      steps: [],
      metrics: { comparisons: 0, swaps: 0, writes: 0 },
    };
  }
  return runners[algorithm](array);
}

export { SORT_ALGORITHMS };

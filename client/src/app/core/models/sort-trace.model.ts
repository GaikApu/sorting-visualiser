export const SORT_ALGORITHMS = [
  'bubble',
  'selection',
  'insertion',
  'merge',
  'quick',
  'heap',
] as const;

export type SortAlgorithm = (typeof SORT_ALGORITHMS)[number];

export type TraceStepType = 'compare' | 'swap' | 'write' | 'partition' | 'done';

export interface TraceStep {
  type: TraceStepType;
  indices?: number[];
  array: number[];
  comparisons: number;
  swaps: number;
  writes: number;
}

export interface SortTraceResponse {
  algorithm: SortAlgorithm;
  initialArray: number[];
  steps: TraceStep[];
  metrics: {
    comparisons: number;
    swaps: number;
    writes: number;
  };
}

export type SortRequest =
  | { algorithm: SortAlgorithm; size: number; seed: number }
  | { algorithm: SortAlgorithm; array: number[] };

import type { TraceStep, TraceStepType } from '../types/trace.js';

export class TraceCollector {
  comparisons = 0;
  swaps = 0;
  writes = 0;
  readonly steps: TraceStep[] = [];

  constructor(public readonly arr: number[]) {}

  private snapshot(): number[] {
    return [...this.arr];
  }

  /** Compare two values (e.g. from an auxiliary array) and record highlighted indices. */
  mergeCompare(idxA: number, idxB: number, va: number, vb: number): number {
    this.comparisons++;
    this.push('compare', [idxA, idxB]);
    return va - vb;
  }

  private push(type: TraceStepType, indices?: number[]): void {
    this.steps.push({
      type,
      indices,
      array: this.snapshot(),
      comparisons: this.comparisons,
      swaps: this.swaps,
      writes: this.writes,
    });
  }

  /** Record comparison and return ordering: negative if a[i] < a[j], zero if equal, positive if greater. */
  compare(i: number, j: number): number {
    this.comparisons++;
    const d = this.arr[i] - this.arr[j];
    this.push('compare', [i, j]);
    return d;
  }

  swap(i: number, j: number): void {
    if (i === j) return;
    const t = this.arr[i];
    this.arr[i] = this.arr[j];
    this.arr[j] = t;
    this.swaps++;
    this.push('swap', [i, j]);
  }

  write(i: number, value: number): void {
    if (this.arr[i] === value) return;
    this.arr[i] = value;
    this.writes++;
    this.push('write', [i]);
  }

  partitionHighlight(pivotIndex: number, range?: [number, number]): void {
    const indices =
      range !== undefined ? [pivotIndex, range[0], range[1]] : [pivotIndex];
    this.push('partition', indices);
  }

  done(): void {
    this.push('done');
  }
}

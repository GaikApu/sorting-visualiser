import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  SORT_ALGORITHMS,
  type SortAlgorithm,
  type SortTraceResponse,
  type TraceStep,
} from '../../core/models/sort-trace.model';
import { SortApiService } from '../../core/services/sort-api.service';

const ALGORITHM_INFO: Record<
  SortAlgorithm,
  { label: string; complexity: string }
> = {
  bubble: { label: 'Bubble sort', complexity: 'O(n²) comparisons' },
  selection: { label: 'Selection sort', complexity: 'O(n²)' },
  insertion: { label: 'Insertion sort', complexity: 'O(n²) worst, O(n) best' },
  merge: { label: 'Merge sort', complexity: 'O(n log n), stable' },
  quick: { label: 'Quick sort (Lomuto)', complexity: 'O(n log n) average' },
  heap: { label: 'Heap sort', complexity: 'O(n log n), in-place' },
};

@Component({
  selector: 'app-visualiser',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './visualiser.component.html',
  styleUrl: './visualiser.component.scss',
})
export class VisualiserComponent implements OnDestroy {
  private readonly api = inject(SortApiService);

  readonly algorithms = SORT_ALGORITHMS;
  readonly algorithmInfo = ALGORITHM_INFO;

  algorithm: SortAlgorithm = 'merge';
  size = 30;
  seed = 42;
  speedMs = 40;

  loading = false;
  error: string | null = null;

  trace: Pick<SortTraceResponse, 'initialArray' | 'steps' | 'metrics'> | null =
    null;
  /** -1 = initial array before first step */
  stepIndex = -1;
  playing = false;
  private playTimer: ReturnType<typeof setInterval> | null = null;

  ngOnDestroy(): void {
    this.stopPlayback();
  }

  randomSeed(): void {
    this.seed = Math.floor(Math.random() * 1_000_000_000);
  }

  generate(): void {
    this.stopPlayback();
    this.error = null;
    this.loading = true;
    this.trace = null;
    this.stepIndex = -1;

    this.api
      .runSort({
        algorithm: this.algorithm,
        size: Math.round(this.size),
        seed: Math.round(this.seed),
      })
      .subscribe({
        next: (res) => {
          this.loading = false;
          this.trace = {
            initialArray: res.initialArray,
            steps: res.steps,
            metrics: res.metrics,
          };
          this.stepIndex = -1;
        },
        error: (err: HttpErrorResponse) => {
          this.loading = false;
          const body = err.error as { error?: string } | undefined;
          const msg = body?.error ?? err.message ?? 'Request failed';
          this.error = typeof msg === 'string' ? msg : JSON.stringify(err.error);
        },
      });
  }

  get currentStep(): TraceStep | null {
    if (!this.trace || this.stepIndex < 0) return null;
    return this.trace.steps[this.stepIndex] ?? null;
  }

  get displayArray(): number[] {
    if (!this.trace) return [];
    if (this.stepIndex < 0) return this.trace.initialArray;
    const s = this.trace.steps[this.stepIndex];
    return s?.array ?? this.trace.initialArray;
  }

  get maxValue(): number {
    const a = this.displayArray;
    return a.length ? Math.max(...a) : 1;
  }

  get displayMetrics(): { comparisons: number; swaps: number; writes: number } {
    if (this.currentStep) {
      return {
        comparisons: this.currentStep.comparisons,
        swaps: this.currentStep.swaps,
        writes: this.currentStep.writes,
      };
    }
    return { comparisons: 0, swaps: 0, writes: 0 };
  }

  get atEnd(): boolean {
    if (!this.trace) return true;
    return this.stepIndex >= this.trace.steps.length - 1;
  }

  barState(i: number): 'default' | 'compare' | 'swap' | 'write' | 'partition' | 'sorted' {
    if (!this.trace) return 'default';
    const last = this.trace.steps[this.trace.steps.length - 1];
    if (last?.type === 'done' && this.stepIndex >= this.trace.steps.length - 1) {
      return 'sorted';
    }
    const step = this.currentStep;
    if (!step || !step.indices?.includes(i)) return 'default';
    switch (step.type) {
      case 'compare':
        return 'compare';
      case 'swap':
        return 'swap';
      case 'write':
        return 'write';
      case 'partition':
        return 'partition';
      case 'done':
        return 'sorted';
      default:
        return 'default';
    }
  }

  stepBack(): void {
    if (!this.trace || this.stepIndex < -1) return;
    this.stepIndex--;
  }

  stepForward(): void {
    if (!this.trace || this.atEnd) return;
    this.stepIndex++;
  }

  firstStep(): void {
    if (!this.trace) return;
    this.stepIndex = -1;
  }

  lastStep(): void {
    if (!this.trace) return;
    this.stepIndex = this.trace.steps.length - 1;
  }

  togglePlay(): void {
    if (this.playing) {
      this.stopPlayback();
      return;
    }
    if (!this.trace || this.trace.steps.length === 0) return;
    this.playing = true;
    this.playTimer = setInterval(() => {
      if (this.atEnd) {
        this.stopPlayback();
        return;
      }
      this.stepForward();
    }, Math.max(5, this.speedMs));
  }

  stopPlayback(): void {
    this.playing = false;
    if (this.playTimer) {
      clearInterval(this.playTimer);
      this.playTimer = null;
    }
  }
}

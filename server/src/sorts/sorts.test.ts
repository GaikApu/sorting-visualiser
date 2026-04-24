import assert from 'node:assert/strict';
import test from 'node:test';
import { bubbleSort } from './bubble.js';
import { runSort } from './index.js';
import { mergeSort } from './merge.js';

test('bubbleSort sorts and ends with done step', () => {
  const trace = bubbleSort([3, 1, 2]);
  const last = trace.steps[trace.steps.length - 1];
  assert.equal(last?.type, 'done');
  assert.deepEqual(last?.array, [1, 2, 3]);
  assert.ok(trace.metrics.comparisons > 0);
});

test('mergeSort produces sorted array', () => {
  const trace = mergeSort([4, 1, 3, 2]);
  const last = trace.steps[trace.steps.length - 1];
  assert.deepEqual(last?.array, [1, 2, 3, 4]);
});

test('runSort dispatches all algorithms', () => {
  const arr = [2, 1];
  for (const alg of [
    'bubble',
    'selection',
    'insertion',
    'merge',
    'quick',
    'heap',
  ] as const) {
    const t = runSort(alg, arr);
    const last = t.steps[t.steps.length - 1];
    assert.deepEqual(last?.array, [1, 2], alg);
  }
});

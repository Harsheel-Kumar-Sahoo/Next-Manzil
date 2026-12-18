// Job: tests for moveItem. Imports list; exports nothing.
import { describe, expect, it } from 'vitest';
import { moveItem } from './list';

describe('moveItem', () => {
  it('moves an item up and down', () => {
    expect(moveItem(['a', 'b', 'c'], 1, -1)).toEqual(['b', 'a', 'c']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'c', 'b']);
  });
  it('keeps the order at the ends', () => {
    expect(moveItem(['a', 'b'], 0, -1)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], 1, 1)).toEqual(['a', 'b']);
  });
  it('handles an empty list', () => {
    expect(moveItem([], 0, 1)).toEqual([]);
  });
});
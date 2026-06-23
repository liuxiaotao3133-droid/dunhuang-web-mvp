import { describe, expect, test } from 'vitest';

function hoverTileDisplaySize(baseSize: number, hovered: boolean): number {
  return hovered ? Math.round(baseSize * 1.08 * 100) / 100 : baseSize;
}

describe('board hover state', () => {
  test('restores tile display size after pointer out', () => {
    const baseSize = 30;
    const hoveredSize = hoverTileDisplaySize(baseSize, true);
    const restoredSize = hoverTileDisplaySize(baseSize, false);

    expect(hoveredSize).toBeGreaterThan(baseSize);
    expect(restoredSize).toBe(baseSize);
  });

  test('restores special tile display size after pointer out', () => {
    const baseSize = 32;
    const hoveredSize = hoverTileDisplaySize(baseSize, true);
    const restoredSize = hoverTileDisplaySize(baseSize, false);

    expect(hoveredSize).toBeGreaterThan(baseSize);
    expect(restoredSize).toBe(baseSize);
  });
});

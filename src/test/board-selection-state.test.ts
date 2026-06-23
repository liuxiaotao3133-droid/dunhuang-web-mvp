import { describe, expect, test } from 'vitest';

function selectionOverlaySpec(tileSize: number) {
  return {
    ringRadius: 22,
    cornerSize: 44,
    pulseDurationMs: 420,
    color: 0xffd27a,
    fitsTile: 44 <= tileSize + 10
  };
}

describe('棋子选中状态', () => {
  test('选中态使用金色描边和呼吸光圈', () => {
    const spec = selectionOverlaySpec(35);
    expect(spec.color).toBe(0xffd27a);
    expect(spec.ringRadius).toBe(22);
    expect(spec.cornerSize).toBe(44);
    expect(spec.pulseDurationMs).toBe(420);
  });
});

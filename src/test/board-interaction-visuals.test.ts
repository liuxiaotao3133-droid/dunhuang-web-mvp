import { describe, expect, test } from 'vitest';
import { adjacentTilePoints, createInvalidFeedbackSpec, createSelectionOverlaySpec } from '../game/ui/BoardInteractionVisuals';

describe('棋盘交互反馈视觉规则', () => {
  test('选中态尺寸随棋子格子缩放', () => {
    expect(createSelectionOverlaySpec(40)).toMatchObject({
      ringRadius: 22,
      cornerSize: 34,
      pulseDurationMs: 420,
      color: 0xffd27a
    });
  });

  test('相邻提示只返回棋盘内上下左右位置', () => {
    expect(adjacentTilePoints(0, 0, 7, 7)).toEqual([
      { row: 1, col: 0 },
      { row: 0, col: 1 }
    ]);
    expect(adjacentTilePoints(3, 3, 7, 7)).toHaveLength(4);
  });

  test('无效反馈使用红色提示和短抖动', () => {
    expect(createInvalidFeedbackSpec()).toEqual({
      shakeOffset: 6,
      durationMs: 42,
      hintColor: '#ff8a6a',
      restoreColor: '#ffd27a'
    });
  });
});

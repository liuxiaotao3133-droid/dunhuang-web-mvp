import { describe, expect, test } from 'vitest';
import { createPageBackdropVisualState, createTextStyleToken } from '../game/ui/PageBackdropVisuals';

describe('PageBackdropVisuals', () => {
  test('登录页保留更完整背景并使用轻遮罩', () => {
    const visual = createPageBackdropVisualState('login');

    expect(visual.baseOverlayAlpha).toBeLessThan(0.2);
    expect(visual.contentOverlayAlpha).toBeGreaterThan(0.35);
  });

  test('战斗页强化棋盘区域压暗以保证棋子可读性', () => {
    const visual = createPageBackdropVisualState('battle');

    expect(visual.baseOverlayAlpha).toBeGreaterThan(0.2);
    expect(visual.focusPanelAlpha).toBeGreaterThanOrEqual(0.36);
  });

  test('标题文字样式统一使用金色描边规范', () => {
    expect(createTextStyleToken('title')).toMatchObject({
      color: '#ffd27a',
      stroke: '#4a2514',
      strokeThickness: 3
    });
    expect(createTextStyleToken('body')).toMatchObject({ color: '#fff4c7' });
  });
});

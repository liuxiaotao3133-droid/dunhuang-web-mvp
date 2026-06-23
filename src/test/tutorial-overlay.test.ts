import { describe, expect, test } from 'vitest';
import { createTutorialOverlayLayout, hasTutorialTextButtonGap, wrapTutorialMessage } from '../game/ui/TutorialOverlay';

describe('tutorial overlay layout', () => {
  test('keeps long tutorial text away from confirm button', () => {
    const layout = createTutorialOverlayLayout('Boss正在佛怒蓄力：尽快通过三消、特殊棋或技能削减Break，Break归零可打断并眩晕Boss。');

    expect(layout.panelHeight).toBeGreaterThanOrEqual(190);
    expect(hasTutorialTextButtonGap(layout)).toBe(true);
  });

  test('wraps Chinese tutorial text before it reaches the panel edge', () => {
    const wrapped = wrapTutorialMessage('新手提示：点击两个上下左右相邻的棋子交换，形成三个及以上同色即可攻击敌人。', 12);

    const lines = wrapped.split('\n');
    expect(lines.length).toBeGreaterThan(1);
    expect(lines.every(line => line.length <= 12)).toBe(true);
  });
});

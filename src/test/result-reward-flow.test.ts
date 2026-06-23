import { describe, expect, test } from 'vitest';
import { createBuildChoiceLayout, shouldShowVictoryPromptBeforeBuildChoice } from '../game/ui/ResultRewardFlow';

describe('ResultRewardFlow', () => {
  test('胜利且有Build奖励时先显示胜利提示再显示词条选择', () => {
    expect(shouldShowVictoryPromptBeforeBuildChoice('Victory', true)).toBe(true);
    expect(shouldShowVictoryPromptBeforeBuildChoice('Defeat', true)).toBe(false);
    expect(shouldShowVictoryPromptBeforeBuildChoice('Victory', false)).toBe(false);
  });

  test('词条卡片区域不预留卡内按钮，确认按钮固定显示在屏幕底部', () => {
    const layout = createBuildChoiceLayout(3);

    expect(layout.cardButtonVisible).toBe(false);
    expect(layout.confirmButtonY).toBeGreaterThan(layout.cards[2].y + layout.cardHeight / 2);
    expect(layout.confirmButtonY).toBeLessThanOrEqual(860);
  });
});

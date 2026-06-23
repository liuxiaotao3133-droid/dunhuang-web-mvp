import { describe, expect, test } from 'vitest';
import { createResultRewardVisualState, getRarityRewardBadge } from '../game/ui/ResultPageVisuals';

describe('ResultPageVisuals', () => {
  test('胜利结算奖励区使用金色高亮表现', () => {
    expect(createResultRewardVisualState('Victory')).toEqual({
      title: '胜利奖励',
      badge: '赏',
      accentColor: 0xffd27a,
      glowColor: 0xf6b73c,
      dimmed: false
    });
  });

  test('失败结算奖励区使用压暗表现', () => {
    expect(createResultRewardVisualState('Defeat')).toEqual({
      title: '本局结算',
      badge: '败',
      accentColor: 0x8f3a24,
      glowColor: 0x4a1a18,
      dimmed: true
    });
  });

  test('Build稀有度徽章文案和颜色区分', () => {
    expect(getRarityRewardBadge('legendary')).toEqual({ label: '传说', color: 0xffd27a });
    expect(getRarityRewardBadge('epic')).toEqual({ label: '史诗', color: 0xb778ff });
    expect(getRarityRewardBadge('rare')).toEqual({ label: '稀有', color: 0x69a7ff });
    expect(getRarityRewardBadge('common')).toEqual({ label: '普通', color: 0xf5e7c8 });
  });
});

import { describe, expect, test } from 'vitest';
import { createHeroCardVisualState, getHeroRoleLabel } from '../game/ui/HeroPageVisuals';

describe('HeroPageVisuals', () => {
  test('火系英雄使用朱砂金色神将卡表现', () => {
    expect(createHeroCardVisualState('fire')).toEqual({
      elementLabel: '火',
      titleColor: '#ffd27a',
      accentColor: 0xd95a2b,
      glowColor: 0xff7a3d,
      sealText: '炎'
    });
  });

  test('业系英雄使用紫焰幽冥神将卡表现', () => {
    expect(createHeroCardVisualState('karma')).toEqual({
      elementLabel: '业',
      titleColor: '#e6d4ff',
      accentColor: 0x8a55c7,
      glowColor: 0xb17cff,
      sealText: '冥'
    });
  });

  test('英雄定位转换成可读标签', () => {
    expect(getHeroRoleLabel(['single_core_dps', 'chase'])).toBe('主C · 追击');
    expect(getHeroRoleLabel(['heal', 'shield', 'team_defense'])).toBe('治疗 · 护盾 · 团防');
    expect(getHeroRoleLabel([])).toBe('神将');
  });
});

import { describe, expect, test } from 'vitest';
import { skillButtonViewState } from '../game/ui/SkillButtonPresenter';

describe('技能按钮刷新状态', () => {
  test('技能释放后能量归零时按钮应变为非高亮', () => {
    const beforeCast = skillButtonViewState(100);
    const afterCast = skillButtonViewState(0);

    expect(beforeCast.glow).toBe(true);
    expect(beforeCast.alpha).toBe(1);
    expect(afterCast.glow).toBe(false);
    expect(afterCast.alpha).toBeLessThan(1);
  });

  test('任意英雄能量满后都应进入高亮状态', () => {
    const energies = [100, 120, 999];
    expect(energies.every(energy => skillButtonViewState(energy).glow)).toBe(true);
  });
});

import { describe, expect, test } from 'vitest';
import { applyCampfireChoice } from '../game/systems/CampfireSystem';
import { createInitialSave } from '../game/systems/SaveSystem';

describe('CampfireSystem', () => {
  test('恢复选择会把已有队伍血量按最大生命50%恢复且不超过上限', () => {
    const save = createInitialSave();
    save.run.teamHp = {
      hero_sunwukong: 400,
      hero_yangjian: 1140
    };

    const result = applyCampfireChoice(save, 'heal');

    expect(result.ok).toBe(true);
    expect(save.run.teamHp.hero_sunwukong).toBe(720);
    expect(save.run.teamHp.hero_yangjian).toBe(800);
  });

  test('强化选择会写入当前局强化并推进节点', () => {
    const save = createInitialSave();

    const result = applyCampfireChoice(save, 'atk');

    expect(result.ok).toBe(true);
    expect(save.run.campfireBuffs).toContain('atk_10');
    expect(result.save.run.currentNodeIndex).toBe(1);
  });
});

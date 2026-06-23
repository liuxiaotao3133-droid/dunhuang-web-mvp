import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { applyRunBuffsToParty } from '../game/systems/CampfireSystem';
import { createInitialSave } from '../game/systems/SaveSystem';

describe('Run buffs', () => {
  test('篝火攻击强化会提高全队攻击', () => {
    const save = createInitialSave();
    save.run.campfireBuffs = ['atk_10'];
    const party = [createUnit('hero_a', '英雄A', { hp: 10000, atk: 1000, def: 100 })];

    applyRunBuffsToParty(party, save);

    expect(party[0].atk).toBe(1100);
  });

  test('篝火生命强化会提高最大生命并按比例提高当前生命', () => {
    const save = createInitialSave();
    save.run.campfireBuffs = ['hp_10'];
    const party = [createUnit('hero_a', '英雄A', { hp: 10000, atk: 1000, def: 100 })];
    party[0].hp = 5000;

    applyRunBuffsToParty(party, save);

    expect(party[0].maxHp).toBe(11000);
    expect(party[0].hp).toBe(5500);
  });

  test('已有队伍血量存档会覆盖战斗初始血量', () => {
    const save = createInitialSave();
    save.run.teamHp.hero_a = 3000;
    const party = [createUnit('hero_a', '英雄A', { hp: 10000, atk: 1000, def: 100 })];

    applyRunBuffsToParty(party, save);

    expect(party[0].hp).toBe(3000);
  });
});

import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { createInitialSave, savePartyHpToRun } from '../game/systems/SaveSystem';

describe('Team HP save', () => {
  test('战斗结束会把存活队伍血量写入当前局存档', () => {
    const save = createInitialSave();
    const party = [
      createUnit('hero_a', '英雄A', { hp: 10000, atk: 100, def: 100 }),
      createUnit('hero_b', '英雄B', { hp: 8000, atk: 100, def: 100 })
    ];
    party[0].hp = 4500;
    party[1].hp = 0;
    party[1].alive = false;

    savePartyHpToRun(save, party);

    expect(save.run.teamHp).toEqual({ hero_a: 4500, hero_b: 0 });
  });
});

import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { createInitialSave } from '../game/systems/SaveSystem';
import { applyMatchBuildEffects, getBuildDamageMultiplier, buildArchetypeHint } from '../game/systems/BuildSystem';

describe('Build effects', () => {
  test('业火余烬按重复次数和递减规则提高火元素伤害倍率', () => {
    const save = createInitialSave();
    save.run.builds = ['build_common_001', 'build_common_001'];

    const multiplier = getBuildDamageMultiplier(save, { element: 'fire', totalRemoved: 3, comboCount: 1 });

    expect(multiplier).toBeCloseTo(1.085);
  });

  test('月桂新芽在消除木棋时治疗全队', () => {
    const save = createInitialSave();
    save.run.builds = ['build_common_003'];
    const party = [
      createUnit('hero_a', '英雄A', { hp: 10000, atk: 100, def: 100 }),
      createUnit('hero_b', '英雄B', { hp: 8000, atk: 100, def: 100 })
    ];
    party[0].hp = 5000;
    party[1].hp = 4000;

    const result = applyMatchBuildEffects(save, { element: 'wood', totalRemoved: 3, comboCount: 1 }, party, []);

    expect(result.logs).toContain('月桂新芽：全队回复');
    expect(party[0].hp).toBe(5100);
    expect(party[1].hp).toBe(4080);
  });

  test('连珠小成在2连锁以上给全体英雄回能', () => {
    const save = createInitialSave();
    save.run.builds = ['build_common_006', 'build_common_006'];
    const party = [createUnit('hero_a', '英雄A', { hp: 10000, atk: 100, def: 100 })];

    applyMatchBuildEffects(save, { element: 'fire', totalRemoved: 6, comboCount: 2 }, party, []);

    expect(party[0].energy).toBe(5);
  });

  test('万象归墟在4连锁时全队回能并削减所有敌人Break', () => {
    const save = createInitialSave();
    save.run.builds = ['build_legendary_001'];
    const party = [createUnit('hero_a', '英雄A', { hp: 10000, atk: 100, def: 100 })];
    const enemies = [createUnit('enemy_a', '敌人A', { hp: 10000, atk: 100, def: 100 })];
    enemies[0].breakValue = 50;

    applyMatchBuildEffects(save, { element: 'fire', totalRemoved: 12, comboCount: 4 }, party, enemies);

    expect(party[0].energy).toBe(20);
    expect(enemies[0].breakValue).toBe(25);
  });

  test('Build选择会根据当前已有词条提示适配流派', () => {
    const save = createInitialSave();
    save.run.builds = ['build_common_001', 'build_common_006'];

    expect(buildArchetypeHint(save, 'build_epic_002')).toBe('推荐：与你当前连消流派适配');
    expect(buildArchetypeHint(save, 'build_common_001')).toBe('推荐：与你当前火系流派适配');
  });
});

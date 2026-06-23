import { describe, expect, test } from 'vitest';
import enemies from '../game/config/enemies.json';
import { calculateDamage, createUnit, dealDamage } from '../game/systems/BattleSystem';

describe('balance tuning after enemy attack feedback is visible', () => {
  test('uses scaled defense constant suitable for one-tenth numbers', () => {
    expect(calculateDamage({ atk: 76, multiplier: 1, defenderDef: 8 })).toBe(73);
    expect(calculateDamage({ atk: 76, multiplier: 1, defenderDef: 45 })).toBe(62);
  });

  test('enemy attack values are raised to make enemy turns visible but not lethal', () => {
    const expected = {
      enemy_quicksand_demon: 75,
      enemy_mural_wraith: 72,
      enemy_corrupted_monk: 60,
      enemy_grotto_guard: 62,
      elite_quicksand_colossus: 95,
      elite_mural_enchantress: 110,
      elite_mofo_afterimage: 105,
      boss_yehuo_mofo: 140
    };

    for (const [enemyId, atk] of Object.entries(expected)) {
      expect(enemies.enemyBaseStats[enemyId as keyof typeof enemies.enemyBaseStats].atk).toBe(atk);
    }
  });

  test('first normal enemy hit removes a readable amount of hero hp', () => {
    const attacker = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });
    const defender = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const damage = dealDamage(attacker, defender, 1);

    expect(damage).toBe(63);
    expect(defender.hp).toBe(657);
  });
});

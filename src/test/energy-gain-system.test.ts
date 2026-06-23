import { describe, expect, test } from 'vitest';
import { applyMatchDamage, comboDamageMultiplier, createUnit, dealDamage, gainPartyEnergyFromMatch } from '../game/systems/BattleSystem';

describe('Energy gain system', () => {
  test('普通消除会给全体存活英雄增加能量', () => {
    const party = [
      createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 }),
      createUnit('hero_yangjian', '杨戬', { hp: 800, atk: 70, def: 38 }),
      createUnit('hero_change', '嫦娥', { hp: 760, atk: 56, def: 40 })
    ];

    const gained = gainPartyEnergyFromMatch(party, 3);

    expect(gained).toBe(6);
    expect(party.map(unit => unit.energy)).toEqual([6, 6, 6]);
  });

  test('造成伤害时攻击方获得能量，受击方按实际扣血获得能量', () => {
    const attacker = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 65, def: 8 });
    const defender = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const damage = dealDamage(attacker, defender, 1);

    expect(damage).toBeGreaterThan(0);
    expect(attacker.energy).toBe(Math.floor(damage * 0.1));
    expect(defender.hp).toBeLessThan(720);
    expect(defender.energy).toBeGreaterThan(0);
  });

  test('玩家回合普通消除会实际扣除敌人生命值', () => {
    const attacker = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
    const defender = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });

    const damage = applyMatchDamage(attacker, defender, 3, 1, comboDamageMultiplier(1));

    expect(damage).toBeGreaterThan(0);
    expect(defender.hp).toBe(550 - damage);
    expect(defender.alive).toBe(true);
  });
});

import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { applyStatus, processTurnEndStatuses, effectiveDef, canAct } from '../game/systems/StatusSystem';

describe('Status system', () => {
  test('灼烧在回合结束造成伤害并减少持续回合', () => {
    const target = createUnit('enemy_a', '敌人A', { hp: 9000, atk: 500, def: 100 });
    applyStatus(target, { id: 'burn', turns: 2, value: 200 });

    const result = processTurnEndStatuses([target]);

    expect(result.logs[0]).toContain('灼烧');
    expect(target.hp).toBe(8800);
    expect(target.statuses.find(status => status.id === 'burn')?.turns).toBe(1);
  });

  test('持续回血在回合结束恢复生命并过期', () => {
    const hero = createUnit('hero_change', '嫦娥', { hp: 10000, atk: 800, def: 550 });
    hero.hp = 4000;
    applyStatus(hero, { id: 'regen', turns: 1, value: 0.05 });

    processTurnEndStatuses([hero]);

    expect(hero.hp).toBe(4500);
    expect(hero.statuses.some(status => status.id === 'regen')).toBe(false);
  });

  test('破甲会降低有效防御且持续回合会递减', () => {
    const enemy = createUnit('enemy_a', '敌人A', { hp: 9000, atk: 500, def: 100 });
    applyStatus(enemy, { id: 'armor_break', turns: 2, value: 20 });

    expect(effectiveDef(enemy)).toBe(80);
    processTurnEndStatuses([enemy]);

    expect(enemy.statuses.find(status => status.id === 'armor_break')?.turns).toBe(1);
  });

  test('眩晕单位不能行动并会在回合结束后过期', () => {
    const enemy = createUnit('enemy_a', '敌人A', { hp: 9000, atk: 500, def: 100 });
    applyStatus(enemy, { id: 'stun', turns: 1 });

    expect(canAct(enemy)).toBe(false);
    processTurnEndStatuses([enemy]);

    expect(canAct(enemy)).toBe(true);
  });

  test('生命上限降低会降低最大生命，过期后按比例恢复', () => {
    const enemy = createUnit('enemy_a', '敌人A', { hp: 10000, atk: 500, def: 100 });
    applyStatus(enemy, { id: 'max_hp_down', turns: 1, value: 0.1 });

    expect(enemy.maxHp).toBe(9000);
    expect(enemy.hp).toBe(9000);
    processTurnEndStatuses([enemy]);

    expect(enemy.maxHp).toBe(10000);
    expect(enemy.hp).toBe(10000);
  });
});

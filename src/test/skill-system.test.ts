import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { castActiveSkill } from '../game/systems/SkillSystem';

describe('SkillSystem', () => {
  test('能量满时孙悟空主动技能消耗100能量并眩晕全体敌人', () => {
    const hero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
    hero.energy = 100;
    const enemies = [
      createUnit('enemy_a', '敌人A', { hp: 500, atk: 50, def: 10 }),
      createUnit('enemy_b', '敌人B', { hp: 500, atk: 50, def: 10 })
    ];

    const result = castActiveSkill(hero, [hero], enemies, 'skill_sunwukong_active_001');

    expect(result.success).toBe(true);
    expect(hero.energy).toBe(0);
    expect(enemies.every(enemy => enemy.statuses.some(status => status.id === 'stun' && status.turns === 1))).toBe(true);
  });

  test('能量不足时主动技能释放失败且不改变能量', () => {
    const hero = createUnit('hero_nezha', '哪吒', { hp: 680, atk: 74, def: 32 });
    hero.energy = 99;
    const enemy = createUnit('enemy_a', '敌人A', { hp: 500, atk: 50, def: 10 });

    const result = castActiveSkill(hero, [hero], [enemy], 'skill_nezha_active_001');

    expect(result.success).toBe(false);
    expect(result.reason).toBe('not_enough_energy');
    expect(hero.energy).toBe(99);
    expect(enemy.hp).toBe(500);
  });
});

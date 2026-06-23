import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { castActiveSkill } from '../game/systems/SkillSystem';

const skills = [
  { heroId: 'hero_sunwukong', heroName: '孙悟空', skillId: 'skill_sunwukong_active_001', stats: { hp: 720, atk: 76, def: 36 } },
  { heroId: 'hero_yangjian', heroName: '杨戬', skillId: 'skill_yangjian_active_001', stats: { hp: 800, atk: 70, def: 38 } },
  { heroId: 'hero_nezha', heroName: '哪吒', skillId: 'skill_nezha_active_001', stats: { hp: 680, atk: 74, def: 32 } },
  { heroId: 'hero_change', heroName: '嫦娥', skillId: 'skill_change_active_001', stats: { hp: 760, atk: 56, def: 40 } },
  { heroId: 'hero_yanwang', heroName: '阎王', skillId: 'skill_yanwang_active_001', stats: { hp: 900, atk: 60, def: 48 } }
];

describe('五英雄主动技能', () => {
  test.each(skills)('$heroName 主动技能可释放并消耗能量', ({ heroId, heroName, skillId, stats }) => {
    const hero = createUnit(heroId, heroName, stats);
    hero.energy = 100;
    const ally = createUnit('hero_ally', '队友', { hp: 1000, atk: 80, def: 50 });
    ally.hp = 500;
    const enemies = [
      createUnit('enemy_a', '敌人A', { hp: 900, atk: 50, def: 10 }),
      createUnit('enemy_b', '敌人B', { hp: 900, atk: 50, def: 10 })
    ];

    const result = castActiveSkill(hero, [hero, ally], enemies, skillId);

    expect(result.success).toBe(true);
    expect(hero.energy).toBe(0);
  });

  test('嫦娥月桂回春会治疗当前生命最低的队友', () => {
    const change = createUnit('hero_change', '嫦娥', { hp: 760, atk: 56, def: 40 });
    change.energy = 100;
    const ally = createUnit('hero_ally', '受伤队友', { hp: 1000, atk: 80, def: 50 });
    ally.hp = 400;
    const enemy = createUnit('enemy_a', '敌人A', { hp: 900, atk: 50, def: 10 });

    const result = castActiveSkill(change, [change, ally], [enemy], 'skill_change_active_001');

    expect(result.success).toBe(true);
    expect(ally.hp).toBe(500);
    expect(ally.shield).toBe(152);
    expect(ally.statuses.some(status => status.id === 'regen')).toBe(true);
  });

  test('阎王生死簿会命中2个敌人并施加生命上限降低', () => {
    const hero = createUnit('hero_yanwang', '阎王', { hp: 900, atk: 60, def: 48 });
    hero.energy = 100;
    const enemies = [
      createUnit('enemy_a', '敌人A', { hp: 900, atk: 50, def: 10 }),
      createUnit('enemy_b', '敌人B', { hp: 900, atk: 50, def: 10 }),
      createUnit('enemy_c', '敌人C', { hp: 900, atk: 50, def: 10 })
    ];

    const result = castActiveSkill(hero, [hero], enemies, 'skill_yanwang_active_001');
    const affected = enemies.filter(enemy => enemy.statuses.some(status => status.id === 'max_hp_down'));

    expect(result.success).toBe(true);
    expect(affected).toHaveLength(2);
  });
});

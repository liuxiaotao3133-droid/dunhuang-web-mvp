import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { castActiveSkill, shouldPlayEnemySkillAnimation, shouldPlaySupportSkillAnimation, supportSkillAnimationTargetId } from '../game/systems/SkillSystem';

describe('技能目标与动画判定', () => {
  test('伤害型技能会产生敌方伤害并需要播放敌方攻击动画', () => {
    const nezha = createUnit('hero_nezha', '哪吒', { hp: 680, atk: 74, def: 32 });
    nezha.energy = 100;
    const enemy = createUnit('enemy_a', '敌人A', { hp: 500, atk: 50, def: 10 });

    const result = castActiveSkill(nezha, [nezha], [enemy], 'skill_nezha_active_001');

    expect(result.success).toBe(true);
    expect(result.damages.length).toBeGreaterThan(0);
    expect(enemy.hp).toBeLessThan(500);
    expect(shouldPlayEnemySkillAnimation(result)).toBe(true);
  });

  test('友方治疗技能不播放攻击敌方动画', () => {
    const change = createUnit('hero_change', '嫦娥', { hp: 760, atk: 56, def: 40 });
    change.energy = 100;
    const ally = createUnit('hero_ally', '队友', { hp: 800, atk: 60, def: 30 });
    ally.hp = 400;
    const enemy = createUnit('enemy_a', '敌人A', { hp: 500, atk: 50, def: 10 });

    const result = castActiveSkill(change, [change, ally], [enemy], 'skill_change_active_001');

    expect(result.success).toBe(true);
    expect(result.damages).toHaveLength(0);
    expect(enemy.hp).toBe(500);
    expect(ally.hp).toBeGreaterThan(400);
    expect(shouldPlayEnemySkillAnimation(result)).toBe(false);
    expect(shouldPlaySupportSkillAnimation(result)).toBe(true);
    expect(supportSkillAnimationTargetId(result)).toBe('hero_ally');
  });
});

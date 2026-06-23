import { describe, expect, test } from 'vitest';
import { createUnit, dealDamage, gainPartyEnergyFromMatch } from '../game/systems/BattleSystem';
import { castActiveSkill } from '../game/systems/SkillSystem';
import { skillButtonViewState } from '../game/ui/SkillButtonPresenter';

describe('英雄死亡规则', () => {
  test('死亡英雄不会通过消除获得能量', () => {
    const aliveHero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
    const deadHero = createUnit('hero_yangjian', '杨戬', { hp: 800, atk: 70, def: 38 });
    deadHero.hp = 0;
    deadHero.alive = false;
    deadHero.energy = 40;

    gainPartyEnergyFromMatch([aliveHero, deadHero], 3);

    expect(aliveHero.energy).toBe(6);
    expect(deadHero.energy).toBe(40);
  });

  test('死亡英雄受击后不会获得能量', () => {
    const enemy = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });
    const hero = createUnit('hero_yangjian', '杨戬', { hp: 1, atk: 70, def: 38 });

    dealDamage(enemy, hero, 1);

    expect(hero.alive).toBe(false);
    expect(hero.energy).toBe(0);
  });

  test('死亡英雄不能释放主动技能，技能按钮不高亮', () => {
    const hero = createUnit('hero_nezha', '哪吒', { hp: 680, atk: 74, def: 32 });
    const enemy = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });
    hero.hp = 0;
    hero.alive = false;
    hero.energy = 100;

    const result = castActiveSkill(hero, [hero], [enemy], 'skill_nezha_active_001');

    expect(result.success).toBe(false);
    expect(result.reason).toBe('caster_dead');
    expect(hero.energy).toBe(100);
    expect(enemy.hp).toBe(550);
    expect(skillButtonViewState(hero.energy, hero.alive).glow).toBe(false);
  });
});

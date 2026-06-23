import { describe, expect, test } from 'vitest';
import { createUnit, progressEnemyTurns } from '../game/systems/BattleSystem';

function enemy(id: string, hp = 5000, atk = 500, def = 100) {
  return createUnit(id, id, { hp, atk, def });
}

describe('Enemy action system', () => {
  test('敌人每个敌人回合都会触发技能并攻击', () => {
    const e = enemy('enemy_quicksand_demon', 550, 65, 8);
    const hero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const first = progressEnemyTurns([e], [hero]);
    expect(first.actions[0].type).toBe('debuff');
    expect(first.actions[1].type).toBe('attack');
    expect(hero.statuses.some(status => status.id === 'delay_action')).toBe(true);
    expect(hero.hp).toBeLessThan(720);
    expect(e.actionCountdown).toBe(1);
  });

  test('妖化僧侣技能会治疗生命百分比最低的敌人', () => {
    const monk = enemy('enemy_corrupted_monk', 700, 50, 15);
    monk.actionCountdown = 1;
    const ally = enemy('enemy_quicksand_demon', 550, 65, 8);
    ally.hp = 100;
    const hero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const result = progressEnemyTurns([monk, ally], [hero]);
    expect(result.actions[0].type).toBe('heal');
    expect(ally.hp).toBe(166);
  });

  test('石窟守卫技能会给自己加护盾并执行攻击', () => {
    const guard = enemy('enemy_grotto_guard', 900, 50, 25);
    guard.actionCountdown = 1;
    const hero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const result = progressEnemyTurns([guard], [hero]);
    expect(result.actions[0].type).toBe('shield');
    expect(result.actions[1].type).toBe('attack');
    expect(guard.shield).toBe(135);
    expect(hero.hp).toBeLessThan(720);
  });

  test('受到敌方攻击时我方英雄扣血并获得受击能量', () => {
    const e = enemy('enemy_quicksand_demon', 550, 65, 8);
    e.actionCountdown = 1;
    const hero = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });

    const result = progressEnemyTurns([e], [hero]);
    expect(result.actions.some(action => action.type === 'attack')).toBe(true);
    expect(hero.hp).toBeLessThan(720);
    expect(hero.energy).toBeGreaterThan(0);
  });

  test('敌人普通攻击会在存活前排英雄中随机选择目标', () => {
    const e = enemy('enemy_quicksand_demon', 550, 65, 8);
    const sunwukong = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
    const yangjian = createUnit('hero_yangjian', '杨戬', { hp: 800, atk: 70, def: 38 });
    const yanwang = createUnit('hero_yanwang', '阎王', { hp: 900, atk: 60, def: 48 });

    const firstResult = progressEnemyTurns([e], [sunwukong, yangjian, yanwang], () => 0.1);
    const firstAttack = firstResult.actions.find(action => action.type === 'attack');
    expect(firstAttack?.targetId).toBe('hero_yangjian');

    yangjian.hp = 800;
    const secondResult = progressEnemyTurns([e], [sunwukong, yangjian, yanwang], () => 0.9);
    const secondAttack = secondResult.actions.find(action => action.type === 'attack');
    expect(secondAttack?.targetId).toBe('hero_yanwang');
    expect(sunwukong.hp).toBe(720);
  });

  test('前排全部死亡后，敌人普通攻击才会攻击后排英雄', () => {
    const e = enemy('enemy_quicksand_demon', 550, 65, 8);
    const sunwukong = createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
    const yangjian = createUnit('hero_yangjian', '杨戬', { hp: 800, atk: 70, def: 38 });
    const yanwang = createUnit('hero_yanwang', '阎王', { hp: 900, atk: 60, def: 48 });
    yangjian.alive = false;
    yangjian.hp = 0;
    yanwang.alive = false;
    yanwang.hp = 0;

    const result = progressEnemyTurns([e], [sunwukong, yangjian, yanwang]);
    const attack = result.actions.find(action => action.type === 'attack');
    expect(attack?.targetId).toBe('hero_sunwukong');
    expect(sunwukong.hp).toBeLessThan(720);
  });
});

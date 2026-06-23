import { describe, expect, test } from 'vitest';
import { createUnit } from '../game/systems/BattleSystem';
import { createBossState, progressBossTurn, selectBossSubMechanic } from '../game/systems/BossSystem';

describe('BossSystem', () => {
  test('每次Boss战从副机制池中固定选择一个副机制', () => {
    expect(selectBossSubMechanic(0).mechanicId).toBe('boss_sub_burn_enhance');
    expect(selectBossSubMechanic(3).mechanicId).toBe('boss_sub_blocker_spawn');
    expect(selectBossSubMechanic(4).mechanicId).toBe('boss_sub_burn_enhance');
  });

  test('业火魔佛普通回合每回合都会攻击，且第4回合进入佛怒蓄力，第5回合造成全体伤害', () => {
    const boss = createUnit('boss_yehuo_mofo', '业火魔佛', { hp: 4000, atk: 110, def: 45 });
    const party = [
      createUnit('hero_yangjian', '杨戬', { hp: 1000, atk: 100, def: 50 }),
      createUnit('hero_sunwukong', '孙悟空', { hp: 1000, atk: 100, def: 50 })
    ];
    const state = createBossState('boss_sub_burn_enhance');

    const first = progressBossTurn(boss, party, state);
    expect(first.actions[0].type).toBe('attack');
    expect(party[0].hp).toBeLessThan(1000);
    progressBossTurn(boss, party, state);
    progressBossTurn(boss, party, state);
    const charge = progressBossTurn(boss, party, state);
    expect(charge.action).toBe('charge_started');
    expect(state.charging).toBe(true);

    const execute = progressBossTurn(boss, party, state);
    expect(execute.action).toBe('charge_executed');
    expect(execute.damages).toHaveLength(2);
    expect(party[0].hp).toBeLessThan(1000);
    expect(party[1].hp).toBeLessThan(1000);
  });

  test('Boss普通攻击会在存活前排英雄中随机选择目标', () => {
    const boss = createUnit('boss_yehuo_mofo', '业火魔佛', { hp: 4000, atk: 110, def: 45 });
    const party = [
      createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 }),
      createUnit('hero_yangjian', '杨戬', { hp: 800, atk: 70, def: 38 }),
      createUnit('hero_yanwang', '阎王', { hp: 900, atk: 60, def: 48 })
    ];
    const state = createBossState('boss_sub_burn_enhance');

    const firstResult = progressBossTurn(boss, party, state, () => 0.1);
    expect(firstResult.actions[0].targetId).toBe('hero_yangjian');

    party[1].hp = 800;
    state.turn = 0;
    const secondResult = progressBossTurn(boss, party, state, () => 0.9);
    expect(secondResult.actions[0].targetId).toBe('hero_yanwang');
    expect(party[0].hp).toBe(720);
  });

  test('佛怒蓄力期间Boss Break归零会取消技能并眩晕1回合', () => {
    const boss = createUnit('boss_yehuo_mofo', '业火魔佛', { hp: 4000, atk: 110, def: 45 });
    const party = [createUnit('hero_a', '英雄A', { hp: 1000, atk: 100, def: 50 })];
    const state = createBossState('boss_sub_burn_enhance');

    progressBossTurn(boss, party, state);
    progressBossTurn(boss, party, state);
    progressBossTurn(boss, party, state);
    progressBossTurn(boss, party, state);
    const hpBeforeInterrupt = party[0].hp;
    state.breakValue = 0;

    const interrupted = progressBossTurn(boss, party, state);
    expect(interrupted.action).toBe('charge_interrupted');
    expect(state.charging).toBe(false);
    expect(boss.statuses.some(status => status.id === 'stun' && status.turns === 1)).toBe(true);
    expect(party[0].hp).toBe(hpBeforeInterrupt);
  });
});

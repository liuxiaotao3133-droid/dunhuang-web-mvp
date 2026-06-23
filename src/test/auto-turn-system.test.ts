import { describe, expect, test } from 'vitest';
import { createUnit, progressPlayerActionTurn } from '../game/systems/BattleSystem';
import { createBossState } from '../game/systems/BossSystem';

function hero() {
  return createUnit('hero_sunwukong', '孙悟空', { hp: 720, atk: 76, def: 36 });
}

describe('Auto turn progression', () => {
  test('玩家有效行动后会触发普通敌人行动', () => {
    const e = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });
    e.actionCountdown = 2;
    const party = [hero()];

    const result = progressPlayerActionTurn([e], party);

    expect(e.actionCountdown).toBe(1);
    expect(result.logs.some(log => log.includes('流沙妖'))).toBe(true);
    expect(party[0].hp).toBeLessThan(720);
  });

  test('玩家有效行动后会触发倒计时归零的敌人行动', () => {
    const e = createUnit('enemy_quicksand_demon', '流沙妖', { hp: 550, atk: 75, def: 8 });
    e.actionCountdown = 1;
    const party = [hero()];

    const result = progressPlayerActionTurn([e], party);

    expect(result.logs.some(log => log.includes('流沙妖'))).toBe(true);
    expect(party[0].statuses.some(status => status.id === 'delay_action')).toBe(true);
  });

  test('Boss战玩家有效行动后会推进Boss状态机', () => {
    const boss = createUnit('boss_yehuo_mofo', '业火魔佛', { hp: 4000, atk: 140, def: 45 });
    const bossState = createBossState('boss_sub_burn_spread');
    bossState.turn = 3;
    const party = [hero()];

    const result = progressPlayerActionTurn([boss], party, bossState);

    expect(bossState.charging).toBe(true);
    expect(result.logs.some(log => log.includes('佛怒蓄力'))).toBe(true);
  });
});

import { describe, expect, test } from 'vitest';
import heroes from '../game/config/heroes.json';
import enemies from '../game/config/enemies.json';

describe('first chapter balance scale down', () => {
  test('scales hero hp atk and def to one tenth of previous values', () => {
    const expected = {
      hero_sunwukong: { hp: 720, atk: 76, def: 36 },
      hero_yangjian: { hp: 800, atk: 70, def: 38 },
      hero_nezha: { hp: 680, atk: 74, def: 32 },
      hero_change: { hp: 760, atk: 56, def: 40 },
      hero_yanwang: { hp: 900, atk: 60, def: 48 }
    };

    for (const hero of heroes.heroes) {
      expect(hero.stats).toMatchObject(expected[hero.id as keyof typeof expected]);
    }
  });

  test('recomputes Yanwang passive values from scaled hp', () => {
    const yanwang = heroes.heroes.find(hero => hero.id === 'hero_yanwang');

    expect(yanwang?.computedBattleStartStats).toEqual({
      hpAfterPassive: 1035,
      openingShield: 207
    });
  });

  test('scales enemy hp atk and def to one tenth of previous values', () => {
    const expected = {
      enemy_quicksand_demon: { hp: 550, atk: 75, def: 8 },
      enemy_mural_wraith: { hp: 650, atk: 72, def: 12 },
      enemy_corrupted_monk: { hp: 700, atk: 60, def: 15 },
      enemy_grotto_guard: { hp: 900, atk: 62, def: 25 },
      elite_quicksand_colossus: { hp: 1350, atk: 95, def: 37.5 },
      elite_mural_enchantress: { hp: 975, atk: 110, def: 18 },
      elite_mofo_afterimage: { hp: 1200, atk: 105, def: 30 },
      boss_yehuo_mofo: { hp: 4000, atk: 140, def: 45 }
    };

    for (const [enemyId, stats] of Object.entries(expected)) {
      expect(enemies.enemyBaseStats[enemyId as keyof typeof enemies.enemyBaseStats]).toMatchObject(stats);
    }
  });
});

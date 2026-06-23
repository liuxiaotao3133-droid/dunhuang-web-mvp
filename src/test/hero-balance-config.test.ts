import { describe, expect, test } from 'vitest';
import heroes from '../game/config/heroes.json';

const expectedStats = {
  hero_sunwukong: { hp: 720, atk: 76, def: 36 },
  hero_yangjian: { hp: 800, atk: 70, def: 38 },
  hero_nezha: { hp: 680, atk: 74, def: 32 },
  hero_change: { hp: 760, atk: 56, def: 40 },
  hero_yanwang: { hp: 900, atk: 60, def: 48 }
};

describe('hero balance config', () => {
  test('uses lowered first-chapter starting stats to leave room for roguelike growth', () => {
    for (const hero of heroes.heroes) {
      expect(hero.stats).toMatchObject(expectedStats[hero.id as keyof typeof expectedStats]);
    }
  });

  test('recomputes Yanwang passive battle-start hp and shield from lowered base hp', () => {
    const yanwang = heroes.heroes.find(hero => hero.id === 'hero_yanwang');

    expect(yanwang?.computedBattleStartStats).toEqual({
      hpAfterPassive: 1035,
      openingShield: 207
    });
  });
});

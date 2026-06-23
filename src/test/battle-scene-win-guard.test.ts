import { describe, expect, it } from 'vitest';
import { shouldEnterVictoryResult } from '../game/systems/BattleSystem';
import type { RuntimeUnit } from '../game/types/GameTypes';

function unit(id: string, hp: number, alive: boolean): RuntimeUnit {
  return { id, name: id, maxHp: 100, hp, atk: 10, def: 0, energy: 0, shield: 0, alive, statuses: [] };
}

describe('battle victory guard', () => {
  it('does not enter victory while any enemy is still alive', () => {
    const enemies = [unit('enemy_a', 0, false), unit('enemy_b', 100, true)];

    expect(shouldEnterVictoryResult(enemies)).toBe(false);
  });

  it('enters victory only after all enemies are defeated', () => {
    const enemies = [unit('enemy_a', 0, false), unit('enemy_b', 0, false)];

    expect(shouldEnterVictoryResult(enemies)).toBe(true);
  });
});

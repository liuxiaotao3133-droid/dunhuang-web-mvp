import { describe, expect, test } from 'vitest';
import { BATTLE_LAYOUT } from '../game/ui/BattleLayout';
import { createTileVisualState } from '../game/ui/BoardAnimation';

describe('tile asset fit', () => {
  test('normal and special tile visuals leave spacing inside board cells', () => {
    const normal = createTileVisualState('fire');
    const special = createTileVisualState('fire', 'element_orb');

    expect(normal.displaySize).toBeLessThanOrEqual(BATTLE_LAYOUT.boardSize - 5);
    expect(special.displaySize).toBeLessThanOrEqual(BATTLE_LAYOUT.boardSize - 3);
  });

  test('hovered tile visuals still do not overlap adjacent cells', () => {
    const normal = createTileVisualState('water');
    const special = createTileVisualState('water', 'god_orb');

    expect(normal.displaySize * 1.08).toBeLessThan(BATTLE_LAYOUT.boardSize);
    expect(special.displaySize * 1.08).toBeLessThanOrEqual(BATTLE_LAYOUT.boardSize);
  });
});

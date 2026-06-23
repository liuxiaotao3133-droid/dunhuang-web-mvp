import { describe, expect, it } from 'vitest';
import { canPlayerAct, completeEnemyTurn, consumePlayerAction, createBattleTurnState, turnHudText } from '../game/systems/TurnSystem';

describe('单次消除回合规则', () => {
  it('每回合玩家只有1次消除行动，行动后进入敌人回合', () => {
    const state = createBattleTurnState('battle');

    expect(state.actionsRemaining).toBe(1);
    expect(turnHudText(state)).toBe('回合 1/25 · 行动 1/1 · 30s');

    const result = consumePlayerAction(state);

    expect(result.shouldProgressEnemyTurn).toBe(true);
    expect(state.phase).toBe('enemy');
    expect(state.actionsRemaining).toBe(0);
    expect(canPlayerAct(state)).toBe(false);

    completeEnemyTurn(state);
    expect(state.phase).toBe('player');
    expect(state.actionsRemaining).toBe(1);
    expect(state.round).toBe(2);
  });
});

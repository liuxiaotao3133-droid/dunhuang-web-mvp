import { describe, expect, it } from 'vitest';
import { completeEnemyTurn, createBattleTurnState, consumePlayerAction, expireTurnTimer, shouldFailByRoundLimit, turnHudText } from '../game/systems/TurnSystem';

describe('Battle turn flow UI contract', () => {
  it('回合HUD显示回合、行动次数和倒计时', () => {
    const state = createBattleTurnState('boss');

    expect(turnHudText(state)).toBe('回合 1/30 · 行动 1/1 · 30s');
  });

  it('首个有效消除行动会推进敌人回合', () => {
    const state = createBattleTurnState('elite');

    expect(consumePlayerAction(state).shouldProgressEnemyTurn).toBe(true);
    expect(turnHudText(state)).toBe('敌人回合 · 1/28');
    completeEnemyTurn(state);
    expect(turnHudText(state)).toBe('回合 2/28 · 行动 1/1 · 30s');
  });

  it('倒计时结束会重置行动次数并进入下一回合', () => {
    const state = createBattleTurnState('battle');
    state.secondsRemaining = 0;

    expireTurnTimer(state);

    expect(turnHudText(state)).toBe('敌人回合 · 1/25');
    completeEnemyTurn(state);
    expect(state.round).toBe(2);
    expect(state.actionsRemaining).toBe(1);
  });

  it('普通关超过第25回合仍未击败敌人则失败', () => {
    const state = createBattleTurnState('battle');
    state.round = 26;

    expect(shouldFailByRoundLimit(state, false)).toBe(true);
  });
});

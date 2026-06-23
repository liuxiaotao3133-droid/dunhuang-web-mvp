import { describe, expect, it } from 'vitest';
import { ENEMY_TURN_TRANSITION_MS, canPlayerAct, completeEnemyTurn, createBattleTurnState, consumePlayerAction, expireTurnTimer, maxRoundsForNodeType, shouldFailByRoundLimit } from '../game/systems/TurnSystem';

describe('TurnSystem', () => {
  it('普通关最高25回合，精英+3回合，Boss+5回合', () => {
    expect(maxRoundsForNodeType('battle')).toBe(25);
    expect(maxRoundsForNodeType('elite')).toBe(28);
    expect(maxRoundsForNodeType('boss')).toBe(30);
  });

  it('每回合玩家可进行一次消除行动，行动后结束玩家回合', () => {
    const state = createBattleTurnState('battle');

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

  it('30秒倒计时结束后直接进入下一回合', () => {
    const state = createBattleTurnState('battle');
    state.actionsRemaining = 1;

    const result = expireTurnTimer(state);

    expect(result.shouldProgressEnemyTurn).toBe(true);
    expect(state.phase).toBe('enemy');
    expect(state.actionsRemaining).toBe(0);

    completeEnemyTurn(state);
    expect(state.actionsRemaining).toBe(1);
    expect(state.round).toBe(2);
  });

  it('达到回合上限且敌人未被击败时判定失败', () => {
    const state = createBattleTurnState('battle');
    state.round = 26;

    expect(shouldFailByRoundLimit(state, false)).toBe(true);
    expect(shouldFailByRoundLimit(state, true)).toBe(false);
  });

  it('敌人回合过渡持续0.5秒', () => {
    expect(ENEMY_TURN_TRANSITION_MS).toBe(500);
  });
});

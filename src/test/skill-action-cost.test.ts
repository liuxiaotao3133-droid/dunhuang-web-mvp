import { describe, expect, test } from 'vitest';
import { createBattleTurnState } from '../game/systems/TurnSystem';
import { shouldSkillConsumeTurnAction } from '../game/systems/SkillSystem';

describe('技能行动次数规则', () => {
  test('行动前释放技能不消耗本回合消除行动次数', () => {
    const state = createBattleTurnState('battle');

    expect(shouldSkillConsumeTurnAction(state)).toBe(false);
    expect(state.actionsRemaining).toBe(1);
  });
});

import { describe, expect, it } from 'vitest';
import { SHOW_MANUAL_TURN_CONTROLS } from '../game/ui/BattlePlayabilityConfig';

describe('BattleScene playability cleanup', () => {
  it('keeps normal play controls focused on player actions instead of manual turn advancement', () => {
    expect(SHOW_MANUAL_TURN_CONTROLS).toBe(false);
  });
});

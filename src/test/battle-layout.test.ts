import { describe, expect, it } from 'vitest';
import { BATTLE_AREAS, BATTLE_LAYOUT, battleBoardStartX, battleBoardStartY, battleProgressText, buildTipText, enemySlotX, partySlotX, shouldShowBattleAreaDebugOverlay } from '../game/ui/BattleLayout';

describe('Battle layout spec', () => {
  it('uses the requested vertical area order', () => {
    expect(BATTLE_AREAS.levelInfo.y).toBeLessThan(BATTLE_AREAS.combat.y);
    expect(BATTLE_AREAS.combat.y + BATTLE_AREAS.combat.height).toBeLessThan(BATTLE_AREAS.board.y);
    expect(BATTLE_AREAS.board.y + BATTLE_AREAS.board.height).toBeLessThan(BATTLE_AREAS.skills.y);
    expect(BATTLE_AREAS.skills.y + BATTLE_AREAS.skills.height).toBeLessThan(BATTLE_AREAS.systemButtons.y);
  });

  it('keeps enemy and hero slots inside the enlarged combat display area with enemy above hero', () => {
    expect(BATTLE_AREAS.combat.height).toBeGreaterThanOrEqual(270);
    expect(BATTLE_LAYOUT.enemySlotY).toBeGreaterThan(BATTLE_AREAS.combat.y);
    expect(BATTLE_LAYOUT.enemySlotY).toBeLessThan(BATTLE_LAYOUT.partyAreaY);
    expect(BATTLE_LAYOUT.partyAreaY).toBeLessThan(BATTLE_AREAS.combat.y + BATTLE_AREAS.combat.height);
  });

  it('hides red schematic area frames and labels in playable builds', () => {
    expect(shouldShowBattleAreaDebugOverlay()).toBe(false);
  });

  it('places the turn HUD below the hero area and keeps the board below the turn HUD without overlap', () => {
    expect(BATTLE_LAYOUT.turnHudY).toBeGreaterThanOrEqual(BATTLE_LAYOUT.partyAreaY + 54);
    expect(battleBoardStartX(215, BATTLE_LAYOUT.boardSize)).toBe(95);
    expect(battleBoardStartY(BATTLE_LAYOUT.boardY, BATTLE_LAYOUT.boardSize)).toBeGreaterThanOrEqual(BATTLE_LAYOUT.turnHudY + 40);
  });

  it('spreads enemy and party slots horizontally', () => {
    expect(enemySlotX(0, 3)).toBe(123);
    expect(enemySlotX(1, 3)).toBe(215);
    expect(enemySlotX(2, 3)).toBe(307);
    expect(partySlotX(0)).toBe(43);
    expect(partySlotX(4)).toBe(387);
  });

  it('formats battle progress and build tip text', () => {
    expect(battleProgressText(2, 5)).toBe('战斗进度：2/5');
    expect(buildTipText(0)).toContain('Build提示');
    expect(buildTipText(3)).toContain('已获得 3 个Build');
  });

  it('places the compact three-line battle log between board hint and skill buttons without overlap', () => {
    expect(BATTLE_LAYOUT.battleLogHeight).toBe(58);
    expect(BATTLE_LAYOUT.hintY).toBe(708);
    expect(BATTLE_LAYOUT.battleLogY).toBe(750);
    expect(BATTLE_LAYOUT.battleLogY).toBeGreaterThan(BATTLE_LAYOUT.hintY);
    expect(BATTLE_LAYOUT.battleLogY - BATTLE_LAYOUT.battleLogHeight / 2).toBeGreaterThanOrEqual(BATTLE_LAYOUT.hintY + 5);
    expect(BATTLE_LAYOUT.skillY - 34).toBeGreaterThanOrEqual(BATTLE_LAYOUT.battleLogY + BATTLE_LAYOUT.battleLogHeight / 2 + 5);
  });

  it('keeps turn HUD and board inside the combat-to-board visual band', () => {
    expect(BATTLE_LAYOUT.turnHudY).toBeGreaterThan(BATTLE_LAYOUT.partyAreaY);
    expect(BATTLE_LAYOUT.boardY).toBe(535);
    expect(BATTLE_LAYOUT.boardSize).toBe(40);
    expect(BATTLE_LAYOUT.boardY).toBeGreaterThan(BATTLE_LAYOUT.turnHudY);
    expect(battleBoardStartY(BATTLE_LAYOUT.boardY, BATTLE_LAYOUT.boardSize)).toBeGreaterThan(BATTLE_LAYOUT.turnHudY);
  });
});

import { describe, expect, test } from 'vitest';
import { getNextTutorialFlag, markTutorialFlag, shouldShowTutorial } from '../game/systems/TutorialSystem';
import type { GameSave } from '../game/types/GameTypes';

function createSave(): GameSave {
  return {
    meta: { version: '1.0', updatedAt: 'test' },
    profile: {
      scrolls: 0,
      clearedChapters: [],
      unlockedHeroes: [],
      unlockedBuilds: [],
      tutorialFlags: {}
    },
    run: {
      active: true,
      chapterId: 'chapter_01',
      currentNodeIndex: 0,
      route: [],
      teamHp: {},
      builds: [],
      foyuan: 0,
      scrollsEarned: 0,
      campfireBuffs: []
    }
  };
}

describe('TutorialSystem', () => {
  test('does not show boss charge tutorial before boss is charging', () => {
    const save = createSave();

    expect(shouldShowTutorial(save, 'boss_charge_break', { isBossCharging: false })).toBe(false);
    expect(shouldShowTutorial(save, 'boss_charge_break', { isBossCharging: true })).toBe(true);
  });

  test('marks tutorial flags as shown', () => {
    const save = createSave();

    markTutorialFlag(save, 'first_match');

    expect(shouldShowTutorial(save, 'first_match')).toBe(false);
  });

  test('only allows one tutorial dialog at a time in priority order', () => {
    const save = createSave();

    expect(getNextTutorialFlag(save, ['first_match', 'skill_ready'])).toBe('first_match');
    markTutorialFlag(save, 'first_match');
    expect(getNextTutorialFlag(save, ['first_match', 'skill_ready'])).toBe('skill_ready');
  });
});

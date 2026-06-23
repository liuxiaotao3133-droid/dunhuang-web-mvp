import type { GameSave } from '../types/GameTypes';

export type TutorialFlag = 'first_match' | 'skill_ready' | 'boss_charge_break';

export interface TutorialContext {
  isBossCharging?: boolean;
}

export function shouldShowTutorial(save: GameSave, flag: TutorialFlag, context: TutorialContext = {}): boolean {
  if (save.profile.tutorialFlags[flag]) return false;
  if (flag === 'boss_charge_break') return context.isBossCharging === true;
  return true;
}

export function markTutorialFlag(save: GameSave, flag: TutorialFlag): GameSave {
  save.profile.tutorialFlags[flag] = true;
  return save;
}

export function getNextTutorialFlag(save: GameSave, flags: TutorialFlag[], context: TutorialContext = {}): TutorialFlag | undefined {
  return flags.find(flag => shouldShowTutorial(save, flag, context));
}

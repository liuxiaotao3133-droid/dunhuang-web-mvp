import { createInitialSave } from './SaveSystem';
import type { GameSave } from '../types/GameTypes';

function resetRunToInactive(save: GameSave): GameSave {
  const fresh = createInitialSave();
  return {
    ...save,
    run: {
      ...fresh.run,
      active: false,
      chapterId: save.run.chapterId
    }
  };
}

export function completeChapterRun(save: GameSave): GameSave {
  const clearedChapters = save.profile.clearedChapters.includes(save.run.chapterId)
    ? save.profile.clearedChapters
    : [...save.profile.clearedChapters, save.run.chapterId];

  return resetRunToInactive({
    ...save,
    profile: {
      ...save.profile,
      scrolls: save.profile.scrolls + save.run.scrollsEarned,
      clearedChapters
    }
  });
}

export function finishFailedRun(save: GameSave): GameSave {
  return resetRunToInactive({
    ...save,
    profile: {
      ...save.profile,
      scrolls: save.profile.scrolls + save.run.scrollsEarned
    }
  });
}

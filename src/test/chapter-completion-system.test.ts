import { describe, expect, it } from 'vitest';
import { createInitialSave } from '../game/systems/SaveSystem';
import { completeChapterRun, finishFailedRun } from '../game/systems/ChapterCompletionSystem';

describe('ChapterCompletionSystem', () => {
  it('moves boss clear scrolls into profile and marks chapter cleared', () => {
    const save = createInitialSave();
    save.run.chapterId = 'chapter_01';
    save.run.scrollsEarned = 150;
    save.profile.scrolls = 20;
    save.run.currentNodeIndex = 11;
    save.run.foyuan = 500;
    save.run.builds = ['build_common_001'];

    const result = completeChapterRun(save);

    expect(result.profile.scrolls).toBe(170);
    expect(result.profile.clearedChapters).toEqual(['chapter_01']);
    expect(result.run.active).toBe(false);
    expect(result.run.scrollsEarned).toBe(0);
    expect(result.run.builds).toEqual([]);
    expect(result.run.currentNodeIndex).toBe(0);
  });

  it('does not duplicate cleared chapter on repeated completion', () => {
    const save = createInitialSave();
    save.run.chapterId = 'chapter_01';
    save.profile.clearedChapters = ['chapter_01'];
    save.run.scrollsEarned = 150;

    const result = completeChapterRun(save);

    expect(result.profile.clearedChapters).toEqual(['chapter_01']);
  });

  it('keeps earned scrolls after failure and resets current run', () => {
    const save = createInitialSave();
    save.profile.scrolls = 40;
    save.run.scrollsEarned = 25;
    save.run.currentNodeIndex = 6;
    save.run.builds = ['build_common_001'];

    const result = finishFailedRun(save);

    expect(result.profile.scrolls).toBe(65);
    expect(result.run.active).toBe(false);
    expect(result.run.currentNodeIndex).toBe(0);
    expect(result.run.scrollsEarned).toBe(0);
    expect(result.run.builds).toEqual([]);
  });
});

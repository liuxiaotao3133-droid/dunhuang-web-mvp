import { describe, expect, it } from 'vitest';
import { createInitialSave } from '../game/systems/SaveSystem';
import { createMapNodeViewModels, resetCurrentRun } from '../game/systems/RunControlSystem';

describe('RunControlSystem', () => {
  it('resets the current run while keeping profile progress', () => {
    const save = createInitialSave();
    save.profile.scrolls = 300;
    save.profile.clearedChapters = ['chapter_01'];
    save.profile.tutorialFlags.first_match = true;
    save.run.currentNodeIndex = 5;
    save.run.foyuan = 200;
    save.run.scrollsEarned = 50;
    save.run.builds = ['build_common_001'];
    save.run.teamHp.hero_sunwukong = 5000;

    const reset = resetCurrentRun(save);

    expect(reset.profile).toEqual(save.profile);
    expect(reset.run.currentNodeIndex).toBe(0);
    expect(reset.run.foyuan).toBe(0);
    expect(reset.run.scrollsEarned).toBe(0);
    expect(reset.run.builds).toEqual([]);
    expect(reset.run.teamHp).toEqual({});
  });

  it('creates map node view models with done current and locked states', () => {
    const save = createInitialSave();
    save.run.currentNodeIndex = 2;

    const nodes = createMapNodeViewModels(save);

    expect(nodes[0]).toMatchObject({ index: 0, state: 'done', prefix: '✓' });
    expect(nodes[2]).toMatchObject({ index: 2, state: 'current', prefix: '▶' });
    expect(nodes[3]).toMatchObject({ index: 3, state: 'locked', prefix: '·' });
  });
});

import { describe, expect, test } from 'vitest';
import buildsConfig from '../game/config/builds.json';
import { addBuildToRun, getBuildChoices } from '../game/systems/BuildSystem';
import { createInitialSave } from '../game/systems/SaveSystem';

describe('BuildSystem', () => {
  test('按稀有度池生成三选一Build且只包含允许稀有度', () => {
    const choices = getBuildChoices(buildsConfig.builds, ['common', 'rare'], 3, 1);

    expect(choices).toHaveLength(3);
    expect(choices.every(build => ['common', 'rare'].includes(build.rarity))).toBe(true);
    expect(new Set(choices.map(build => build.id)).size).toBe(3);
  });

  test('获得Build后写入当前局并允许重复获得', () => {
    const save = createInitialSave();

    addBuildToRun(save, 'build_common_001');
    addBuildToRun(save, 'build_common_001');

    expect(save.run.builds).toEqual(['build_common_001', 'build_common_001']);
  });
});

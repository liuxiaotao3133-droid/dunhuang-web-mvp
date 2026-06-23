import { describe, expect, test } from 'vitest';
import buildsConfig from '../game/config/builds.json';
import { applyEventOption } from '../game/systems/EventSystem';
import { createInitialSave } from '../game/systems/SaveSystem';

describe('EventSystem', () => {
  test('获得货币事件会写入佛缘或残卷', () => {
    const save = createInitialSave();

    const result = applyEventOption(save, {
      result: { type: 'gain_currency', currency: 'foyuan', amount: 100 }
    }, buildsConfig.builds, 1);

    expect(result.nextScene).toBe('MapScene');
    expect(save.run.foyuan).toBe(100);
  });

  test('随机Build事件会写入当前局Build', () => {
    const save = createInitialSave();

    const result = applyEventOption(save, {
      result: { type: 'gain_random_build', rarityPool: ['common'], count: 1 }
    }, buildsConfig.builds, 1);

    expect(result.nextScene).toBe('MapScene');
    expect(save.run.builds).toHaveLength(1);
    expect(buildsConfig.builds.find(build => build.id === save.run.builds[0])?.rarity).toBe('common');
  });

  test('隐藏精英事件会设置跳转到战斗并覆盖当前节点为隐藏精英', () => {
    const save = createInitialSave();

    const result = applyEventOption(save, {
      result: { type: 'start_hidden_elite', battleId: 'hidden_elite_01' }
    }, buildsConfig.builds, 1);

    expect(result.nextScene).toBe('BattleScene');
    expect(save.run.route[save.run.currentNodeIndex]).toBe('hidden_elite_01');
  });
});

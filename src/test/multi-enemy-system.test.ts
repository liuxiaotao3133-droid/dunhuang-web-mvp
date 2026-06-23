import { describe, expect, test } from 'vitest';
import enemiesConfig from '../game/config/enemies.json';
import { createEnemiesForBattle, firstAliveEnemy, allEnemiesDefeated } from '../game/systems/BattleSystem';

describe('Multi enemy battle support', () => {
  test('按战斗配置创建多名敌人并保留站位', () => {
    const battle = (enemiesConfig.battles as any[]).find(item => item.battleId === 'battle_05');

    const enemies = createEnemiesForBattle(battle, enemiesConfig.enemyBaseStats as any);

    expect(enemies).toHaveLength(3);
    expect(enemies.map(enemy => enemy.id)).toEqual([
      'enemy_quicksand_demon',
      'enemy_corrupted_monk',
      'enemy_grotto_guard'
    ]);
    expect(enemies.map(enemy => enemy.position)).toEqual(['left', 'center', 'right']);
  });

  test('默认目标选择最左侧存活敌人，全部击败后判定胜利', () => {
    const battle = (enemiesConfig.battles as any[]).find(item => item.battleId === 'battle_03');
    const enemies = createEnemiesForBattle(battle, enemiesConfig.enemyBaseStats as any);

    expect(firstAliveEnemy(enemies)?.id).toBe('enemy_quicksand_demon');

    enemies[0].alive = false;
    enemies[0].hp = 0;
    expect(firstAliveEnemy(enemies)?.id).toBe('enemy_corrupted_monk');

    enemies[1].alive = false;
    enemies[1].hp = 0;
    expect(allEnemiesDefeated(enemies)).toBe(true);
  });
});

import { describe, expect, test } from 'vitest';
import { calculateDamage, comboDamageMultiplier, gainEnergyFromDamage } from '../game/systems/BattleSystem';
import { Match3System } from '../game/systems/Match3System';
import { createInitialSave, advanceNode } from '../game/systems/SaveSystem';

describe('BattleSystem', () => {
  test('按最终公式计算防御减伤后的伤害', () => {
    expect(calculateDamage({ atk: 76, multiplier: 1, comboMultiplier: 1, buildMultiplier: 1, statusMultiplier: 1, randomFactor: 1, defenderDef: 8 })).toBe(73);
  });

  test('按伤害量10%向下取整获得能量且击杀立即满能量', () => {
    expect(gainEnergyFromDamage(73, false)).toBe(7);
    expect(gainEnergyFromDamage(1, true)).toBe(100);
  });

  test('连消次数越高，伤害奖励越高', () => {
    expect(comboDamageMultiplier(1)).toBe(1);
    expect(comboDamageMultiplier(2)).toBe(1.2);
    expect(comboDamageMultiplier(3)).toBe(1.5);
    expect(comboDamageMultiplier(5)).toBe(1.5);
  });
});

describe('Match3System', () => {
  test('创建7x7棋盘且开局无自动三消', () => {
    const board = new Match3System(7, 7, ['fire', 'water', 'wood', 'metal', 'karma'], 123).createBoard();
    expect(board).toHaveLength(7);
    expect(board[0]).toHaveLength(7);
    expect(Match3System.findMatches(board)).toHaveLength(0);
  });

  test('只允许相邻棋子交换，非相邻交换失败且棋盘不变', () => {
    const system = new Match3System(3, 3, ['fire', 'water', 'wood', 'metal', 'karma'], 1);
    const board = system.createBoard();
    const before = board.map(row => row.map(tile => tile.element));

    expect(Match3System.swap(board, { row: 0, col: 0 }, { row: 2, col: 2 })).toBe(false);
    expect(board.map(row => row.map(tile => tile.element))).toEqual(before);
  });

  test('交换相邻棋子后产生三消并结算掉落补棋', () => {
    const board = Match3System.fromElements([
      ['fire', 'water', 'fire'],
      ['fire', 'water', 'wood'],
      ['metal', 'fire', 'wood']
    ]);

    expect(Match3System.swap(board, { row: 2, col: 0 }, { row: 2, col: 1 })).toBe(true);
    const result = Match3System.resolve(board, ['fire', 'water', 'wood', 'metal', 'karma'], 7);

    expect(result.steps[0].removed).toBe(3);
    expect(board.flat().every(tile => tile.element)).toBe(true);
    expect(board.flat().every(tile => tile.row >= 0 && tile.col >= 0)).toBe(true);
  });
});

describe('SaveSystem', () => {
  test('创建默认存档并推进节点', () => {
    const save = createInitialSave();
    expect(save.meta.version).toBe('0.1.0');
    expect(save.run.currentNodeIndex).toBe(0);
    const next = advanceNode(save);
    expect(next.run.currentNodeIndex).toBe(1);
  });
});

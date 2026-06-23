import { describe, expect, test } from 'vitest';
import { Match3System } from '../game/systems/Match3System';

const elements = ['fire', 'water', 'wood', 'metal', 'karma'] as const;

describe('Match3System special tiles', () => {
  test('四消生成元素珠并保留在棋盘上', () => {
    const board = Match3System.fromElements([
      ['fire', 'fire', 'fire', 'fire'],
      ['water', 'wood', 'metal', 'karma'],
      ['wood', 'metal', 'karma', 'water'],
      ['metal', 'karma', 'water', 'wood']
    ]);

    const result = Match3System.resolve(board, [...elements], 7);

    expect(result.specialTilesCreated).toContainEqual(expect.objectContaining({ type: 'element_orb', element: 'fire' }));
    expect(board.flat().some(tile => tile.specialType === 'element_orb' && tile.element === 'fire')).toBe(true);
  });

  test('五消生成神珠并保留在棋盘上', () => {
    const board = Match3System.fromElements([
      ['water', 'water', 'water', 'water', 'water'],
      ['fire', 'wood', 'metal', 'karma', 'fire'],
      ['wood', 'metal', 'karma', 'fire', 'wood'],
      ['metal', 'karma', 'fire', 'wood', 'metal'],
      ['karma', 'fire', 'wood', 'metal', 'karma']
    ]);

    const result = Match3System.resolve(board, [...elements], 9);

    expect(result.specialTilesCreated).toContainEqual(expect.objectContaining({ type: 'god_orb', element: 'water' }));
    expect(board.flat().some(tile => tile.specialType === 'god_orb')).toBe(true);
  });

  test('T形或L形消除生成范围爆破珠', () => {
    const board = Match3System.fromElements([
      ['wood', 'fire', 'water'],
      ['fire', 'fire', 'fire'],
      ['metal', 'fire', 'karma']
    ]);

    const result = Match3System.resolve(board, [...elements], 13);

    expect(result.specialTilesCreated).toContainEqual(expect.objectContaining({ type: 'blast_orb', element: 'fire', row: 1, col: 1 }));
    expect(board.flat().some(tile => tile.specialType === 'blast_orb')).toBe(true);
  });

  test('点击元素珠触发同元素全局消除', () => {
    const board = Match3System.fromElements([
      ['fire', 'water', 'fire'],
      ['wood', 'fire', 'metal'],
      ['karma', 'wood', 'fire']
    ]);
    board[0][0].specialType = 'element_orb';

    const result = Match3System.activateSpecialTile(board, { row: 0, col: 0 }, [...elements], 11);

    expect(result.removed).toBe(4);
    expect(board.flat().every(tile => tile.element)).toBe(true);
  });

  test('点击范围爆破珠触发九宫格范围消除', () => {
    const board = Match3System.fromElements([
      ['fire', 'water', 'wood'],
      ['metal', 'karma', 'fire'],
      ['water', 'wood', 'metal']
    ]);
    board[1][1].specialType = 'blast_orb';

    const result = Match3System.activateSpecialTile(board, { row: 1, col: 1 }, [...elements], 17);

    expect(result.removed).toBe(9);
    expect(result.type).toBe('blast_orb');
  });
});

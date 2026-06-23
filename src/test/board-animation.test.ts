import { describe, expect, test } from 'vitest';
import { collectMatchedTilePoints, createClearAnimationPlan, createClearFeedbackPlan, createDropFillAnimationPlan, createSpecialBurstAnimationPlan, createSwapAnimationPlan, createTileVisualState } from '../game/ui/BoardAnimation';
import { Match3System } from '../game/systems/Match3System';

describe('board animation planning', () => {
  test('creates concise swap animation plan', () => {
    const plan = createSwapAnimationPlan({ row: 0, col: 0, x: 10, y: 10 }, { row: 0, col: 1, x: 52, y: 10 });

    expect(plan.duration).toBeLessThanOrEqual(160);
    expect(plan.yoyo).toBe(false);
  });

  test('collects matched tiles before board resolves', () => {
    const board = Match3System.fromElements([
      ['fire', 'fire', 'fire'],
      ['water', 'wood', 'metal'],
      ['karma', 'water', 'wood']
    ] as any);

    const points = collectMatchedTilePoints(board, 100, 200, 42);

    expect(points).toHaveLength(3);
    expect(points[0]).toMatchObject({ row: 0, col: 0, x: 100, y: 200 });
  });

  test('creates visible clear and special burst plans', () => {
    expect(createClearAnimationPlan([{ row: 0, col: 0, x: 10, y: 10 }])).toMatchObject({ scaleTo: 1.35, alphaTo: 0.15 });
    expect(createSpecialBurstAnimationPlan(10, 10, 0xff0000)).toMatchObject({ radius: 74, color: 0xff0000 });
  });

  test('creates readable board tile visual states', () => {
    expect(createTileVisualState('fire')).toMatchObject({ displaySize: 30, tint: undefined, shadowColor: 0xd95a2b, label: '火' });
    expect(createTileVisualState('karma', 'god_orb')).toMatchObject({ displaySize: 32, ringColor: 0xfff4c7, label: '业' });
  });

  test('creates clear feedback plan centered on matched tiles', () => {
    const plan = createClearFeedbackPlan([
      { row: 0, col: 0, x: 100, y: 200 },
      { row: 0, col: 1, x: 142, y: 200 },
      { row: 0, col: 2, x: 184, y: 200 }
    ], 2, 6, 0xd95a2b);

    expect(plan.center).toEqual({ x: 142, y: 200 });
    expect(plan.comboText).toBe('Combo 2');
    expect(plan.removedText).toBe('+6');
    expect(plan.sparkCount).toBe(3);
    expect(plan.color).toBe(0xd95a2b);
  });

  test('creates drop fill animation plan for removed tiles', () => {
    const plan = createDropFillAnimationPlan([
      { row: 2, col: 1, x: 142, y: 284 },
      { row: 4, col: 1, x: 142, y: 368 }
    ], 6, 3, 100, 200, 42);

    expect(plan.moves).toContainEqual({ key: '3:1', toKey: '4:1', toX: 142, toY: 368, fallRows: 1 });
    expect(plan.moves).toContainEqual({ key: '1:1', toKey: '3:1', toX: 142, toY: 326, fallRows: 2 });
    expect(plan.spawns).toEqual([
      { col: 1, row: 0, fromX: 142, fromY: 116, toX: 142, toY: 200 },
      { col: 1, row: 1, fromX: 142, fromY: 158, toX: 142, toY: 242 }
    ]);
    expect(plan.duration).toBeGreaterThan(250);
  });
});

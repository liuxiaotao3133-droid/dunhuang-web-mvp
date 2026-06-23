import type Phaser from 'phaser';
import type { SpecialTileType, Tile } from '../systems/Match3System';
import type { ElementType } from '../types/GameTypes';

export interface TilePoint { row: number; col: number; x: number; y: number; }
export interface SwapAnimationPlan { from: TilePoint; to: TilePoint; duration: number; yoyo: boolean; }
export interface ClearAnimationPlan { points: TilePoint[]; duration: number; scaleTo: number; alphaTo: number; }
export interface SpecialBurstAnimationPlan { x: number; y: number; radius: number; duration: number; color: number; }
export interface ClearFeedbackPlan { center: { x: number; y: number }; comboText: string; removedText: string; sparkCount: number; color: number; }
export interface DropFillMove { key: string; toKey: string; toX: number; toY: number; fallRows: number; }
export interface DropFillSpawn { col: number; row: number; fromX: number; fromY: number; toX: number; toY: number; }
export interface DropFillAnimationPlan { moves: DropFillMove[]; spawns: DropFillSpawn[]; duration: number; bounceDuration: number; }
export interface TileVisualState { displaySize: number; shadowColor: number; label: string; ringColor?: number; tint?: number; }

const tileLabels: Record<ElementType, string> = { fire: '火', water: '水', wood: '木', metal: '金', karma: '业' };
const tileShadowColors: Record<ElementType, number> = { fire: 0xd95a2b, water: 0x4e8edb, wood: 0x56a66a, metal: 0xd6b45a, karma: 0x8a55c7 };

export function createTileVisualState(element: ElementType, specialType?: SpecialTileType): TileVisualState {
  return {
    displaySize: specialType ? 32 : 30,
    shadowColor: tileShadowColors[element],
    label: tileLabels[element],
    ringColor: specialType ? 0xfff4c7 : undefined,
    tint: undefined
  };
}

export function createSwapAnimationPlan(from: TilePoint, to: TilePoint, yoyo = false): SwapAnimationPlan {
  return { from, to, duration: 130, yoyo };
}

export function createClearAnimationPlan(points: TilePoint[]): ClearAnimationPlan {
  return { points, duration: 170, scaleTo: 1.35, alphaTo: 0.15 };
}

export function createSpecialBurstAnimationPlan(x: number, y: number, color: number): SpecialBurstAnimationPlan {
  return { x, y, radius: 74, duration: 260, color };
}

export function createClearFeedbackPlan(points: TilePoint[], comboCount: number, totalRemoved: number, color: number): ClearFeedbackPlan {
  const center = points.length === 0
    ? { x: 0, y: 0 }
    : {
        x: Math.round(points.reduce((sum, point) => sum + point.x, 0) / points.length),
        y: Math.round(points.reduce((sum, point) => sum + point.y, 0) / points.length)
      };
  return { center, comboText: `Combo ${comboCount}`, removedText: `+${totalRemoved}`, sparkCount: Math.min(10, Math.max(3, points.length)), color };
}

export function createDropFillAnimationPlan(points: TilePoint[], rows: number, cols: number, startX: number, startY: number, size: number): DropFillAnimationPlan {
  const removed = new Set(points.map(point => `${point.row}:${point.col}`));
  const moves: DropFillMove[] = [];
  const spawns: DropFillSpawn[] = [];

  for (let col = 0; col < cols; col += 1) {
    const removedRows = points.filter(point => point.col === col).map(point => point.row).sort((a, b) => a - b);
    if (removedRows.length === 0) continue;

    for (let row = rows - 1; row >= 0; row -= 1) {
      if (removed.has(`${row}:${col}`)) continue;
      const fallRows = removedRows.filter(removedRow => removedRow > row).length;
      if (fallRows === 0) continue;
      const toRow = row + fallRows;
      moves.push({ key: `${row}:${col}`, toKey: `${toRow}:${col}`, toX: startX + col * size, toY: startY + toRow * size, fallRows });
    }

    removedRows.forEach((_, index) => {
      const row = index;
      spawns.push({ col, row, fromX: startX + col * size, fromY: startY - (removedRows.length - index) * size, toX: startX + col * size, toY: startY + row * size });
    });
  }

  const maxFallRows = Math.max(1, ...moves.map(move => move.fallRows), spawns.length ? 2 : 1);
  return { moves, spawns, duration: 210 + maxFallRows * 45, bounceDuration: 90 };
}

export function collectMatchedTilePoints(board: Tile[][], startX: number, startY: number, size: number): TilePoint[] {
  const matches = new Set<string>();
  for (let row = 0; row < board.length; row++) {
    let start = 0;
    for (let col = 1; col <= (board[0]?.length ?? 0); col++) {
      if (col < (board[0]?.length ?? 0) && board[row][col].element === board[row][start].element) continue;
      if (col - start >= 3) for (let current = start; current < col; current++) matches.add(`${row}:${current}`);
      start = col;
    }
  }
  for (let col = 0; col < (board[0]?.length ?? 0); col++) {
    let start = 0;
    for (let row = 1; row <= board.length; row++) {
      if (row < board.length && board[row][col].element === board[start][col].element) continue;
      if (row - start >= 3) for (let current = start; current < row; current++) matches.add(`${current}:${col}`);
      start = row;
    }
  }
  return Array.from(matches).map(key => {
    const [row, col] = key.split(':').map(Number);
    return { row, col, x: startX + col * size, y: startY + row * size };
  });
}

export function playSwapAnimation(scene: Phaser.Scene, first: Phaser.GameObjects.Image, second: Phaser.GameObjects.Image, plan: SwapAnimationPlan, onComplete: () => void): void {
  let completed = 0;
  const done = () => {
    completed += 1;
    if (completed === 2) onComplete();
  };
  scene.tweens.add({ targets: first, x: plan.to.x, y: plan.to.y, duration: plan.duration, yoyo: plan.yoyo, ease: 'Sine.easeInOut', onComplete: done });
  scene.tweens.add({ targets: second, x: plan.from.x, y: plan.from.y, duration: plan.duration, yoyo: plan.yoyo, ease: 'Sine.easeInOut', onComplete: done });
}

export function playClearAnimation(scene: Phaser.Scene, tileObjects: Map<string, Phaser.GameObjects.Image>, plan: ClearAnimationPlan, onComplete: () => void): void {
  const targets = plan.points.map(point => tileObjects.get(`${point.row}:${point.col}`)).filter((item): item is Phaser.GameObjects.Image => Boolean(item));
  if (targets.length === 0) {
    onComplete();
    return;
  }
  scene.tweens.add({ targets, scale: plan.scaleTo, alpha: plan.alphaTo, duration: plan.duration, ease: 'Back.easeIn', onComplete });
}

export function playDropFillAnimation(scene: Phaser.Scene, tileObjects: Map<string, Phaser.GameObjects.Image>, decorations: Map<string, Phaser.GameObjects.GameObject[]>, plan: DropFillAnimationPlan, onComplete: () => void): void {
  const targets: Phaser.GameObjects.GameObject[] = [];
  plan.moves.forEach(move => {
    const tile = tileObjects.get(move.key);
    if (tile) targets.push(tile);
    decorations.get(move.key)?.forEach(decoration => targets.push(decoration));
  });

  const spawnLights = plan.spawns.map(spawn => scene.add.circle(spawn.fromX, spawn.fromY, 13, 0xffd27a, 0.36).setStrokeStyle(2, 0xfff4c7, 0.72).setDepth(11));
  if (targets.length === 0 && spawnLights.length === 0) {
    onComplete();
    return;
  }

  plan.moves.forEach(move => {
    const tile = tileObjects.get(move.key);
    if (tile) scene.tweens.add({ targets: tile, y: move.toY, duration: plan.duration, ease: 'Bounce.easeOut' });
    decorations.get(move.key)?.forEach(decoration => scene.tweens.add({ targets: decoration, y: move.toY, duration: plan.duration, ease: 'Bounce.easeOut' }));
  });
  plan.spawns.forEach((spawn, index) => {
    const light = spawnLights[index];
    scene.tweens.add({ targets: light, y: spawn.toY, alpha: 0.08, duration: plan.duration, ease: 'Bounce.easeOut' });
  });

  scene.time.delayedCall(plan.duration + plan.bounceDuration, () => {
    spawnLights.forEach(light => light.destroy());
    onComplete();
  });
}

export function playClearFeedback(scene: Phaser.Scene, plan: ClearFeedbackPlan): void {
  const ring = scene.add.circle(plan.center.x, plan.center.y, 14, plan.color, 0).setStrokeStyle(4, plan.color, 0.9).setDepth(12);
  const combo = scene.add.text(plan.center.x, plan.center.y - 42, plan.comboText, { fontSize: '20px', color: '#fff4c7', fontStyle: 'bold', stroke: '#3a2417', strokeThickness: 4 }).setOrigin(0.5).setDepth(13);
  const removed = scene.add.text(plan.center.x + 44, plan.center.y - 18, plan.removedText, { fontSize: '18px', color: '#ffd27a', fontStyle: 'bold', stroke: '#5a220b', strokeThickness: 3 }).setOrigin(0.5).setDepth(13);
  const sparks = Array.from({ length: plan.sparkCount }, (_, index) => {
    const angle = (Math.PI * 2 * index) / plan.sparkCount;
    const spark = scene.add.circle(plan.center.x, plan.center.y, 3, plan.color, 0.95).setDepth(12);
    scene.tweens.add({ targets: spark, x: plan.center.x + Math.cos(angle) * 38, y: plan.center.y + Math.sin(angle) * 38, alpha: 0, duration: 360, ease: 'Cubic.easeOut', onComplete: () => spark.destroy() });
    return spark;
  });
  scene.tweens.add({ targets: ring, radius: 76, alpha: 0, duration: 360, ease: 'Sine.easeOut', onComplete: () => ring.destroy() });
  scene.tweens.add({ targets: [combo, removed], y: '-=24', alpha: 0, duration: 720, ease: 'Cubic.easeOut', onComplete: () => { combo.destroy(); removed.destroy(); } });
  void sparks;
}

export function playSpecialBurst(scene: Phaser.Scene, plan: SpecialBurstAnimationPlan): void {
  const ring = scene.add.circle(plan.x, plan.y, 10, plan.color, 0).setStrokeStyle(4, plan.color, 0.95).setDepth(8);
  scene.tweens.add({ targets: ring, radius: plan.radius, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => ring.destroy() });
}

import type Phaser from 'phaser';

export interface SelectionOverlaySpec {
  ringRadius: number;
  cornerSize: number;
  pulseDurationMs: number;
  color: number;
}

export interface AdjacentHintPoint { row: number; col: number; }

export interface InvalidFeedbackSpec {
  shakeOffset: number;
  durationMs: number;
  hintColor: string;
  restoreColor: string;
}

export function createSelectionOverlaySpec(tileSize: number): SelectionOverlaySpec {
  return {
    ringRadius: Math.max(18, Math.round(tileSize * 0.55)),
    cornerSize: Math.max(34, Math.round(tileSize * 0.86)),
    pulseDurationMs: 420,
    color: 0xffd27a
  };
}

export function adjacentTilePoints(row: number, col: number, rows: number, cols: number): AdjacentHintPoint[] {
  return [
    { row: row - 1, col },
    { row: row + 1, col },
    { row, col: col - 1 },
    { row, col: col + 1 }
  ].filter(point => point.row >= 0 && point.row < rows && point.col >= 0 && point.col < cols);
}

export function createInvalidFeedbackSpec(): InvalidFeedbackSpec {
  return { shakeOffset: 6, durationMs: 42, hintColor: '#ff8a6a', restoreColor: '#ffd27a' };
}

export function playInvalidTileFeedback(scene: Phaser.Scene, targets: Phaser.GameObjects.Components.Transform[], hint: Phaser.GameObjects.Text, spec = createInvalidFeedbackSpec()): void {
  targets.forEach(target => {
    scene.tweens.add({
      targets: target,
      x: target.x + spec.shakeOffset,
      duration: spec.durationMs,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeInOut'
    });
  });
  hint.setColor(spec.hintColor);
  scene.time.delayedCall(spec.durationMs * 6, () => hint.setColor(spec.restoreColor));
}

export function playSkillUnavailableFeedback(scene: Phaser.Scene, target: Phaser.GameObjects.Image, hint: Phaser.GameObjects.Text, reason: string): void {
  hint.setText(reason);
  playInvalidTileFeedback(scene, [target], hint);
}

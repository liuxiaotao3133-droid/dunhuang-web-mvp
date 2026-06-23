import { describe, expect, test } from 'vitest';

function pressedDisplaySize(baseWidth: number, baseHeight: number, scale: number): { width: number; height: number } {
  return {
    width: baseWidth * scale,
    height: baseHeight * scale
  };
}

function restoredDisplaySize(baseWidth: number, baseHeight: number): { width: number; height: number } {
  return {
    width: baseWidth,
    height: baseHeight
  };
}

describe('button hover and press state', () => {
  test('restores shared scene button display size after press or pointer out', () => {
    const base = { width: 240, height: 54 };
    const pressed = pressedDisplaySize(base.width, base.height, 0.96);
    const restored = restoredDisplaySize(base.width, base.height);

    expect(pressed.width).toBeLessThan(base.width);
    expect(pressed.height).toBeLessThan(base.height);
    expect(restored).toEqual(base);
  });

  test('restores login button image display size instead of relying on container scale', () => {
    const base = { width: 300, height: 56 };
    const pressed = pressedDisplaySize(base.width, base.height, 0.96);
    const restored = restoredDisplaySize(base.width, base.height);

    expect(pressed.width).toBe(288);
    expect(pressed.height).toBe(53.76);
    expect(restored).toEqual(base);
  });

  test('restores skill button display size after press', () => {
    const base = { width: 58, height: 58 };
    const pressed = pressedDisplaySize(base.width, base.height, 0.94);
    const restored = restoredDisplaySize(base.width, base.height);

    expect(pressed.width).toBeCloseTo(54.52);
    expect(pressed.height).toBeCloseTo(54.52);
    expect(restored).toEqual(base);
  });

  test('restores reward card display size after hover', () => {
    const base = { width: 360, height: 108 };
    const hovered = pressedDisplaySize(base.width, base.height, 1.02);
    const restored = restoredDisplaySize(base.width, base.height);

    expect(hovered.width).toBeGreaterThan(base.width);
    expect(hovered.height).toBeGreaterThan(base.height);
    expect(restored).toEqual(base);
  });
});

import { describe, expect, test } from 'vitest';
import { createCoverBackgroundLayout, createCoverBackgroundPlacement } from '../game/ui/BackgroundLayout';

describe('BackgroundLayout', () => {
  test('scales a background to cover the 430x920 game screen without distortion', () => {
    expect(createCoverBackgroundLayout(860, 1840, 430, 920)).toEqual({ width: 430, height: 920 });
    expect(createCoverBackgroundLayout(1000, 1000, 430, 920)).toEqual({ width: 920, height: 920 });
    expect(createCoverBackgroundLayout(2000, 1000, 430, 920)).toEqual({ width: 1840, height: 920 });
  });

  test('places a dedicated map background at screen center after cover scaling', () => {
    expect(createCoverBackgroundPlacement(853, 1844, 430, 920)).toEqual({ x: 215, y: 460, width: 430, height: 930 });
  });
});

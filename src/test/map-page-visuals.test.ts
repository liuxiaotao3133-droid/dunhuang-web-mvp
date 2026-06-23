import { describe, expect, test } from 'vitest';
import { createMapNodeVisualState, createMapRouteLineVisualState, createMapPageBackdropVisualState } from '../game/ui/MapPageVisuals';

describe('MapPageVisuals', () => {
  test('当前节点使用高亮金色行军图状态', () => {
    expect(createMapNodeVisualState('current')).toEqual({
      badge: '此行',
      badgeColor: 0xffd27a,
      borderColor: 0xffd27a,
      glowAlpha: 0.46,
      scale: 1.12,
      textAlpha: 1
    });
  });

  test('已完成节点使用朱砂盖章状态', () => {
    expect(createMapNodeVisualState('completed')).toEqual({
      badge: '已破',
      badgeColor: 0xd95a2b,
      borderColor: 0x8a4a2a,
      glowAlpha: 0.08,
      scale: 0.96,
      textAlpha: 0.72
    });
  });

  test('路线连接根据节点进度区分已通行和未通行', () => {
    expect(createMapRouteLineVisualState(true)).toEqual({ color: 0xffd27a, alpha: 0.92, width: 5 });
    expect(createMapRouteLineVisualState(false)).toEqual({ color: 0x8a6a3a, alpha: 0.52, width: 3 });
  });

  test('关卡背景使用局部遮罩保证路线和节点可读', () => {
    expect(createMapPageBackdropVisualState()).toEqual({
      baseOverlayAlpha: 0.12,
      routePanelAlpha: 0.48,
      routePanelStrokeAlpha: 0.72,
      innerPanelAlpha: 0.24,
      titlePlateAlpha: 0.5
    });
  });
});

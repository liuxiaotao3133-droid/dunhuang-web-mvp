import type Phaser from 'phaser';

export type PageBackdropKind = 'login' | 'lobby' | 'battle' | 'panel';

export interface PageBackdropVisualState {
  baseOverlayAlpha: number;
  contentOverlayAlpha: number;
  focusPanelAlpha: number;
}

export function createPageBackdropVisualState(kind: PageBackdropKind): PageBackdropVisualState {
  if (kind === 'login') {
    return { baseOverlayAlpha: 0.14, contentOverlayAlpha: 0.42, focusPanelAlpha: 0.18 };
  }
  if (kind === 'battle') {
    return { baseOverlayAlpha: 0.26, contentOverlayAlpha: 0.34, focusPanelAlpha: 0.38 };
  }
  if (kind === 'lobby') {
    return { baseOverlayAlpha: 0.2, contentOverlayAlpha: 0.3, focusPanelAlpha: 0.24 };
  }
  return { baseOverlayAlpha: 0.24, contentOverlayAlpha: 0.36, focusPanelAlpha: 0.3 };
}

export type TextStyleToken = 'title' | 'subtitle' | 'body' | 'hint';

export function createTextStyleToken(token: TextStyleToken): Phaser.Types.GameObjects.Text.TextStyle {
  if (token === 'title') {
    return { fontSize: '27px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 3 };
  }
  if (token === 'subtitle') {
    return { fontSize: '14px', color: '#fff4c7', stroke: '#4a2514', strokeThickness: 2 };
  }
  if (token === 'hint') {
    return { fontSize: '12px', color: '#ecd7ad' };
  }
  return { fontSize: '16px', color: '#fff4c7' };
}

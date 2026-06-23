export interface MapNodeVisualState {
  badge: string;
  badgeColor: number;
  borderColor: number;
  glowAlpha: number;
  scale: number;
  textAlpha: number;
}

export interface MapRouteLineVisualState {
  color: number;
  alpha: number;
  width: number;
}

export interface MapPageBackdropVisualState {
  baseOverlayAlpha: number;
  routePanelAlpha: number;
  routePanelStrokeAlpha: number;
  innerPanelAlpha: number;
  titlePlateAlpha: number;
}

export function createMapNodeVisualState(state: string): MapNodeVisualState {
  if (state === 'current') {
    return {
      badge: '此行',
      badgeColor: 0xffd27a,
      borderColor: 0xffd27a,
      glowAlpha: 0.46,
      scale: 1.12,
      textAlpha: 1
    };
  }

  if (state === 'completed' || state === 'done') {
    return {
      badge: '已破',
      badgeColor: 0xd95a2b,
      borderColor: 0x8a4a2a,
      glowAlpha: 0.08,
      scale: 0.96,
      textAlpha: 0.72
    };
  }

  return {
    badge: '未至',
    badgeColor: 0x8a6a3a,
    borderColor: 0x6a5130,
    glowAlpha: 0.04,
    scale: 0.92,
    textAlpha: 0.5
  };
}

export function createMapRouteLineVisualState(isPassed: boolean): MapRouteLineVisualState {
  return isPassed
    ? { color: 0xffd27a, alpha: 0.92, width: 5 }
    : { color: 0x8a6a3a, alpha: 0.52, width: 3 };
}

export function createMapPageBackdropVisualState(): MapPageBackdropVisualState {
  return {
    baseOverlayAlpha: 0.12,
    routePanelAlpha: 0.48,
    routePanelStrokeAlpha: 0.72,
    innerPanelAlpha: 0.24,
    titlePlateAlpha: 0.5
  };
}

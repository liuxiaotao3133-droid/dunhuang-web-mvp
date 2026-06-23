export type LayoutMode = 'mobile' | 'desktop';

export interface ViewportSpec {
  width: number;
  height: number;
  centerX: number;
  centerY: number;
  mode: LayoutMode;
}

export const MOBILE_BASE_WIDTH = 430;
export const MOBILE_BASE_HEIGHT = 920;
export const DESKTOP_MIN_WIDTH = 900;
export const DESKTOP_MIN_ASPECT = 1.2;

export function getLayoutMode(width: number, height: number): LayoutMode {
  return width >= DESKTOP_MIN_WIDTH && width / height >= DESKTOP_MIN_ASPECT ? 'desktop' : 'mobile';
}

export function createViewportSpec(width: number, height: number): ViewportSpec {
  return {
    width,
    height,
    centerX: width / 2,
    centerY: height / 2,
    mode: getLayoutMode(width, height)
  };
}

export function createSceneViewport(scene: { scale: { width: number; height: number } }): ViewportSpec {
  return createViewportSpec(scene.scale.width, scene.scale.height);
}

export function createMobileContentCameraScroll(viewport: ViewportSpec): { scrollX: number; scrollY: number } {
  if (viewport.mode === 'mobile') return { scrollX: 0, scrollY: 0 };
  return {
    scrollX: MOBILE_BASE_WIDTH / 2 - viewport.centerX,
    scrollY: MOBILE_BASE_HEIGHT / 2 - viewport.centerY
  };
}

export function mobileToViewportX(x: number, viewport: ViewportSpec): number {
  if (viewport.mode === 'mobile') return x;
  return viewport.centerX + (x - MOBILE_BASE_WIDTH / 2);
}

export function mobileToViewportY(y: number, viewport: ViewportSpec): number {
  if (viewport.mode === 'mobile') return y;
  return viewport.centerY + (y - MOBILE_BASE_HEIGHT / 2);
}

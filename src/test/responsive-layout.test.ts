import { describe, expect, test } from 'vitest';
import { createMobileContentCameraScroll, createViewportSpec, getLayoutMode, mobileToViewportX, mobileToViewportY } from '../game/ui/ResponsiveLayout';

describe('ResponsiveLayout', () => {
  test('宽屏浏览器使用 desktop 布局模式', () => {
    expect(getLayoutMode(1366, 768)).toBe('desktop');
    expect(getLayoutMode(1280, 720)).toBe('desktop');
  });

  test('窄屏或竖屏继续使用 mobile 布局模式', () => {
    expect(getLayoutMode(430, 920)).toBe('mobile');
    expect(getLayoutMode(844, 390)).toBe('mobile');
    expect(getLayoutMode(900, 900)).toBe('mobile');
  });

  test('桌面模式下可把移动端坐标居中映射到全屏画布', () => {
    const viewport = createViewportSpec(1366, 768);
    expect(viewport).toEqual({ width: 1366, height: 768, centerX: 683, centerY: 384, mode: 'desktop' });
    expect(mobileToViewportX(215, viewport)).toBe(683);
    expect(mobileToViewportY(460, viewport)).toBe(384);
    expect(mobileToViewportX(95, viewport)).toBe(563);
    expect(mobileToViewportY(540, viewport)).toBe(464);
  });

  test('桌面模式下可用相机滚动把现有移动端内容居中到全屏画布', () => {
    expect(createMobileContentCameraScroll(createViewportSpec(1366, 768))).toEqual({ scrollX: -468, scrollY: 76 });
    expect(createMobileContentCameraScroll(createViewportSpec(430, 920))).toEqual({ scrollX: 0, scrollY: 0 });
  });
});

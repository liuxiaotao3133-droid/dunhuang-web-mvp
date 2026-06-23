import { describe, expect, it } from 'vitest';
import { LOGIN_BACKDROP_KEY, MAP_ACTION_BUTTON_Y, MAP_BACK_BUTTON_Y, MAP_CURRENT_LABEL_X } from '../game/ui/AcceptanceUILayout';
import { getSceneBackdropAssetKey } from '../game/ui/UIAssets';

describe('Acceptance UI fixes', () => {
  it('uses a preloaded login backdrop instead of missing debug placeholder texture', () => {
    expect(LOGIN_BACKDROP_KEY).toBe(getSceneBackdropAssetKey('login'));
    expect(LOGIN_BACKDROP_KEY).not.toBe('v39_login_bg');
  });

  it('places map action buttons below the route list and inside the 920px canvas safe area', () => {
    const buttonHalfHeight = 27;
    const bottomSafeY = 900;
    const routeListBottomY = 126 + 11 * 50 + 19;

    expect(MAP_ACTION_BUTTON_Y - buttonHalfHeight).toBeGreaterThan(routeListBottomY);
    expect(MAP_ACTION_BUTTON_Y + buttonHalfHeight).toBeLessThan(MAP_BACK_BUTTON_Y - buttonHalfHeight);
    expect(MAP_BACK_BUTTON_Y + buttonHalfHeight).toBeLessThanOrEqual(bottomSafeY);
  });

  it('keeps current map label away from the right edge', () => {
    expect(MAP_CURRENT_LABEL_X).toBeLessThanOrEqual(330);
  });
});

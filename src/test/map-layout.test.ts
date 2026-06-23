import { describe, expect, test } from 'vitest';
import { MAP_ROUTE_LIST_OFFSET_Y, MAP_ROUTE_NODE_START_Y, MAP_ROUTE_PANEL_CENTER_Y } from '../game/ui/MapLayout';

describe('MapLayout', () => {
  test('地图列表区域整体下移 30 像素', () => {
    expect(MAP_ROUTE_LIST_OFFSET_Y).toBe(30);
    expect(MAP_ROUTE_NODE_START_Y).toBe(156);
    expect(MAP_ROUTE_PANEL_CENTER_Y).toBe(418);
  });
});

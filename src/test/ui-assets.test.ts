import { describe, expect, it } from 'vitest';
import { GLOBAL_BACKGROUND_ASSET_KEY, MAP_BACKGROUND_ASSET_KEY, UI_ASSETS, barFillWidth, getButtonAssetKey, getSceneBackdropAssetKey, getLobbyNavAssetKey, getSkillButtonAssetKey, getMapNodeAssetKey, getHeroElementFrameAssetKey, tileAssetKey } from '../game/ui/UIAssets';

describe('UIAssets', () => {
  it('maps route node ids to first-version map node asset keys', () => {
    expect(getMapNodeAssetKey('battle_01')).toBe('ui_map_node_battle');
    expect(getMapNodeAssetKey('elite_01')).toBe('ui_map_node_elite');
    expect(getMapNodeAssetKey('shop_01')).toBe('ui_map_node_shop');
    expect(getMapNodeAssetKey('event_01')).toBe('ui_map_node_event');
    expect(getMapNodeAssetKey('campfire_01')).toBe('ui_map_node_campfire');
    expect(getMapNodeAssetKey('boss_01')).toBe('ui_map_node_boss');
  });

  it('maps element ids to first-version tile asset keys', () => {
    expect(tileAssetKey('fire')).toBe('ui_tile_fire');
    expect(tileAssetKey('water')).toBe('ui_tile_water');
    expect(tileAssetKey('wood')).toBe('ui_tile_wood');
    expect(tileAssetKey('metal')).toBe('ui_tile_metal');
    expect(tileAssetKey('karma')).toBe('ui_tile_karma');
  });

  it('preloads first-version SVG tile resources instead of replacement PNG tiles', () => {
    expect(UI_ASSETS).toContain('ui_tile_fire');
    expect(UI_ASSETS).toContain('ui_tile_water');
    expect(UI_ASSETS).toContain('ui_tile_wood');
    expect(UI_ASSETS).toContain('ui_tile_metal');
    expect(UI_ASSETS).toContain('ui_tile_karma');
  });

  it('uses first-version skill button art until energy is full', () => {
    expect(getSkillButtonAssetKey(0)).toBe('ui_skill_button_disabled');
    expect(getSkillButtonAssetKey(99)).toBe('ui_skill_button_disabled');
    expect(getSkillButtonAssetKey(100)).toBe('ui_skill_button');
  });

  it('maps button variants to first-version button asset keys', () => {
    expect(getButtonAssetKey('primary')).toBe('ui_btn_primary_normal');
    expect(getButtonAssetKey('secondary')).toBe('ui_btn_secondary_normal');
    expect(getButtonAssetKey('disabled')).toBe('ui_btn_primary_disabled');
  });

  it('converts current and max values to clamped bar fill widths', () => {
    expect(barFillWidth(50, 100, 160)).toBe(80);
    expect(barFillWidth(120, 100, 160)).toBe(160);
    expect(barFillWidth(-20, 100, 160)).toBe(0);
    expect(barFillWidth(50, 0, 160)).toBe(0);
  });

  it('maps lobby nav ids to first-version entrance asset keys', () => {
    expect(getLobbyNavAssetKey('hero')).toBe('ui_lobby_nav_hero');
    expect(getLobbyNavAssetKey('map')).toBe('ui_lobby_nav_map');
    expect(getLobbyNavAssetKey('shop')).toBe('ui_lobby_nav_shop');
    expect(getLobbyNavAssetKey('unknown')).toBe('ui_lobby_nav_map');
  });

  it('maps scene ids to first-version page backdrop asset keys', () => {
    expect(getSceneBackdropAssetKey('shop')).toBe('ui_scene_shop_bg');
    expect(getSceneBackdropAssetKey('event')).toBe('ui_scene_event_bg');
    expect(getSceneBackdropAssetKey('campfire')).toBe('ui_scene_campfire_bg');
    expect(getSceneBackdropAssetKey('hero')).toBe('ui_scene_hero_bg');
    expect(getSceneBackdropAssetKey('login')).toBe('ui_login_poster_bg');
    expect(getSceneBackdropAssetKey('map')).toBe('ui_scene_map_bg');
    expect(getSceneBackdropAssetKey('result')).toBe('ui_scene_result_bg');
    expect(getSceneBackdropAssetKey('battle')).toBe('ui_scene_battle_bg');
    expect(getSceneBackdropAssetKey('unknown')).toBe('ui_panel_large');
  });

  it('maps hero elements to element-colored portrait frames', () => {
    expect(getHeroElementFrameAssetKey('fire')).toBe('ui_hero_frame_fire');
    expect(getHeroElementFrameAssetKey('water')).toBe('ui_hero_frame_water');
    expect(getHeroElementFrameAssetKey('wood')).toBe('ui_hero_frame_wood');
    expect(getHeroElementFrameAssetKey('metal')).toBe('ui_hero_frame_metal');
    expect(getHeroElementFrameAssetKey('karma')).toBe('ui_hero_frame_karma');
  });

  it('uses the shared imported image as the global page background asset', () => {
    expect(GLOBAL_BACKGROUND_ASSET_KEY).toBe('global_bg');
  });

  it('preloads the branded logo art for the login first screen', () => {
    expect(UI_ASSETS).toContain('ui_logo_dunhuang');
  });

  it('uses a dedicated imported image as the map page background asset', () => {
    expect(MAP_BACKGROUND_ASSET_KEY).toBe('map_bg');
  });
});

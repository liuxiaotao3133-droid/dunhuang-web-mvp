import type Phaser from 'phaser';
import type { ElementType } from '../types/GameTypes';

export const GLOBAL_BACKGROUND_ASSET_KEY = 'global_bg';
export const MAP_BACKGROUND_ASSET_KEY = 'map_bg';
export const TILE_ASSETS = [] as const;

export const UI_ASSETS = [
  'ui_btn_primary_normal',
  'ui_btn_primary_pressed',
  'ui_btn_primary_disabled',
  'ui_btn_secondary_normal',
  'ui_panel_large',
  'ui_popup_small',
  'ui_title_bar',
  'ui_card_build_common',
  'ui_card_build_rare',
  'ui_card_build_epic',
  'ui_card_build_legend',
  'ui_card_shop',
  'ui_bar_hp',
  'ui_bar_break',
  'ui_bar_energy',
  'ui_avatar_frame_hero',
  'ui_skill_button',
  'ui_skill_button_disabled',
  'ui_board_7x7_bg',
  'ui_tile_fire',
  'ui_tile_water',
  'ui_tile_wood',
  'ui_tile_metal',
  'ui_tile_karma',
  'ui_map_node_battle',
  'ui_map_node_elite',
  'ui_map_node_shop',
  'ui_map_node_event',
  'ui_map_node_campfire',
  'ui_map_node_boss',
  'ui_lobby_bg',
  'ui_lobby_nav_hero',
  'ui_lobby_nav_map',
  'ui_lobby_nav_shop',
  'ui_scene_shop_bg',
  'ui_scene_event_bg',
  'ui_scene_campfire_bg',
  'ui_scene_hero_bg',
  'ui_scene_login_bg',
  'ui_login_poster_bg',
  'ui_logo_dunhuang',
  'ui_scene_map_bg',
  'ui_scene_result_bg',
  'ui_scene_battle_bg',
  'ui_hero_frame_fire',
  'ui_hero_frame_water',
  'ui_hero_frame_wood',
  'ui_hero_frame_metal',
  'ui_hero_frame_karma',
  'ui_victory_title',
  'ui_defeat_title'
] as const;

export function preloadUIAssets(scene: Phaser.Scene): void {
  scene.load.image(GLOBAL_BACKGROUND_ASSET_KEY, '/assets/backgrounds/global_bg.png');
  scene.load.image(MAP_BACKGROUND_ASSET_KEY, '/assets/backgrounds/map_bg.png');
  UI_ASSETS.forEach(key => scene.load.svg(key, `/assets/ui/${key}.svg`));
}

export function tileAssetKey(element: ElementType): string {
  return `ui_tile_${element}`;
}

export function getMapNodeAssetKey(nodeId: string): string {
  if (nodeId.startsWith('elite')) return 'ui_map_node_elite';
  if (nodeId.startsWith('shop')) return 'ui_map_node_shop';
  if (nodeId.startsWith('event')) return 'ui_map_node_event';
  if (nodeId.startsWith('campfire')) return 'ui_map_node_campfire';
  if (nodeId.startsWith('boss')) return 'ui_map_node_boss';
  return 'ui_map_node_battle';
}

export function getLobbyNavAssetKey(navId: string): string {
  if (navId === 'hero') return 'ui_lobby_nav_hero';
  if (navId === 'shop') return 'ui_lobby_nav_shop';
  return 'ui_lobby_nav_map';
}

export function getSceneBackdropAssetKey(sceneId: string): string {
  if (sceneId === 'shop') return 'ui_scene_shop_bg';
  if (sceneId === 'event') return 'ui_scene_event_bg';
  if (sceneId === 'campfire') return 'ui_scene_campfire_bg';
  if (sceneId === 'hero') return 'ui_scene_hero_bg';
  if (sceneId === 'login') return 'ui_login_poster_bg';
  if (sceneId === 'map') return 'ui_scene_map_bg';
  if (sceneId === 'result') return 'ui_scene_result_bg';
  if (sceneId === 'battle') return 'ui_scene_battle_bg';
  return 'ui_panel_large';
}

export function getHeroElementFrameAssetKey(element: ElementType): string {
  return `ui_hero_frame_${element}`;
}

export function getHeroPortraitAssetKey(_heroId: string): string | undefined {
  return undefined;
}

export function getEnemyPortraitAssetKey(_enemyId: string): string | undefined {
  return undefined;
}

export function getButtonAssetKey(variant: 'primary' | 'secondary' | 'disabled'): string {
  if (variant === 'secondary') return 'ui_btn_secondary_normal';
  if (variant === 'disabled') return 'ui_btn_primary_disabled';
  return 'ui_btn_primary_normal';
}

export function getSkillButtonAssetKey(energy: number): string {
  return energy >= 100 ? 'ui_skill_button' : 'ui_skill_button_disabled';
}

export function barFillWidth(current: number, max: number, width: number): number {
  if (max <= 0) return 0;
  const ratio = Math.max(0, Math.min(1, current / max));
  return Math.round(width * ratio);
}

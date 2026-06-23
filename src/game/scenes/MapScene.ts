import { BaseScene } from './BaseScene';
import { loadSave, saveGame } from '../systems/SaveSystem';
import { MAP_BACKGROUND_ASSET_KEY, getMapNodeAssetKey } from '../ui/UIAssets';
import { createMapNodeViewModels } from '../systems/RunControlSystem';
import { MAP_ACTION_BUTTON_Y, MAP_BACK_BUTTON_Y, MAP_CURRENT_LABEL_X } from '../ui/AcceptanceUILayout';
import { createCoverBackgroundPlacement } from '../ui/BackgroundLayout';
import { createMapNodeVisualState, createMapRouteLineVisualState, createMapPageBackdropVisualState } from '../ui/MapPageVisuals';
import { MAP_ROUTE_NODE_START_Y, MAP_ROUTE_PANEL_CENTER_Y } from '../ui/MapLayout';

function sceneForNode(nodeId: string): string {
  if (nodeId.startsWith('battle') || nodeId.startsWith('elite') || nodeId.startsWith('boss')) return 'BattleScene';
  if (nodeId.startsWith('event')) return 'EventScene';
  if (nodeId.startsWith('shop')) return 'ShopScene';
  if (nodeId.startsWith('campfire')) return 'CampfireScene';
  return 'ResultScene';
}

export class MapScene extends BaseScene {
  constructor() { super('MapScene'); }
  create(): void {
    this.fadeInPage();
    const backdropVisual = createMapPageBackdropVisualState();
    const mapTexture = this.textures.get(MAP_BACKGROUND_ASSET_KEY).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const mapBackground = createCoverBackgroundPlacement(mapTexture.width, mapTexture.height, 430, 920);
    this.add.image(mapBackground.x, mapBackground.y, MAP_BACKGROUND_ASSET_KEY).setDisplaySize(mapBackground.width, mapBackground.height);
    this.add.rectangle(215, 460, 430, 920, 0x120907, backdropVisual.baseOverlayAlpha);
    this.add.rectangle(215, 42, 360, 76, 0x120907, backdropVisual.titlePlateAlpha).setStrokeStyle(1, 0xd6b45a, 0.42);
    this.add.image(215, 36, 'ui_title_bar').setDisplaySize(320, 64);
    this.add.text(215, 36, '第一章行军图', { fontSize: '20px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 3 }).setOrigin(0.5);
    const save = loadSave();
    const nodes = createMapNodeViewModels(save);
    this.add.rectangle(215, MAP_ROUTE_PANEL_CENTER_Y, 390, 660, 0x2a160f, backdropVisual.routePanelAlpha).setStrokeStyle(2, 0xd6b45a, backdropVisual.routePanelStrokeAlpha);
    this.add.rectangle(215, MAP_ROUTE_PANEL_CENTER_Y, 356, 610, 0x4b2b18, backdropVisual.innerPanelAlpha).setStrokeStyle(1, 0xffd27a, 0.32);
    this.add.text(215, 78, `佛缘 ${save.run.foyuan}｜残卷 ${save.profile.scrolls + save.run.scrollsEarned}｜Build ${save.run.builds.length}`, { fontSize: '15px', color: '#fff4c7' }).setOrigin(0.5);
    this.add.text(215, 104, '朱砂路线 · 逐窟推进', { fontSize: '14px', color: '#d6b45a' }).setOrigin(0.5);

    nodes.slice(0, -1).forEach((node) => {
      const y1 = MAP_ROUTE_NODE_START_Y + node.index * 50;
      const y2 = MAP_ROUTE_NODE_START_Y + (node.index + 1) * 50;
      const lineState = createMapRouteLineVisualState(node.index < save.run.currentNodeIndex);
      this.add.line(0, 0, 82, y1 + 20, 82, y2 - 20, 0x120907, 0.72).setOrigin(0, 0).setLineWidth(lineState.width + 4);
      this.add.line(0, 0, 82, y1 + 20, 82, y2 - 20, lineState.color, lineState.alpha).setOrigin(0, 0).setLineWidth(lineState.width);
    });

    nodes.forEach((node) => {
      const y = MAP_ROUTE_NODE_START_Y + node.index * 50;
      const visual = createMapNodeVisualState(node.state);
      const x = node.index % 2 === 0 ? 86 : 116;
      this.add.rectangle(224, y + 2, 236, 42, 0x120907, 0.4);
      const card = this.add.rectangle(222, y, 230, 38, 0x24130d, 0.58).setStrokeStyle(1, visual.borderColor, node.alpha);
      const iconSize = 28 * visual.scale;
      const glow = this.add.circle(x, y, node.nodeId.startsWith('boss') ? 26 : 22, visual.badgeColor, visual.glowAlpha);
      const nodeIcon = this.add.image(x, y, getMapNodeAssetKey(node.nodeId)).setDisplaySize(iconSize, iconSize).setAlpha(node.alpha);
      glow.setDepth(nodeIcon.depth - 1);
      this.add.text(154, y, `${node.index + 1}. ${node.nodeId}`, { fontSize: '14px', color: node.color, stroke: '#120907', strokeThickness: 3 }).setOrigin(0, 0.5).setAlpha(visual.textAlpha);
      const badge = this.add.text(MAP_CURRENT_LABEL_X, y, visual.badge, { fontSize: '12px', color: '#2a160f', backgroundColor: '#ffd27a', padding: { x: 5, y: 2 } }).setOrigin(0.5).setAlpha(node.alpha);
      badge.setTint(visual.badgeColor);
      if (node.state === 'current') {
        this.tweens.add({ targets: [glow, nodeIcon, card], scale: 1.08, alpha: 0.75, duration: 680, yoyo: true, repeat: -1 });
      }
    });
    this.button(215, MAP_ACTION_BUTTON_Y, '进入当前节点', () => {
      saveGame(save);
      this.scene.start(sceneForNode(save.run.route[save.run.currentNodeIndex]));
    });
    this.button(215, MAP_BACK_BUTTON_Y, '返回大厅', () => this.scene.start('LobbyScene'), 'secondary');
  }
}

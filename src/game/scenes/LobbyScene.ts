import { BaseScene } from './BaseScene';
import { createInitialSave, loadSave, saveGame } from '../systems/SaveSystem';
import { resetCurrentRun } from '../systems/RunControlSystem';
import { getLobbyNavAssetKey } from '../ui/UIAssets';
import { createLobbyChapterVisualState, createLobbyNavVisualState } from '../ui/LobbyPageVisuals';
import { LOBBY_LAYOUT } from '../ui/PageLayout';

export class LobbyScene extends BaseScene {
  constructor() { super('LobbyScene'); }
  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    const save = loadSave();
    this.applyBackdrop('lobby');
    this.add.image(LOBBY_LAYOUT.titleBar.x, LOBBY_LAYOUT.titleBar.y, 'ui_title_bar').setDisplaySize(LOBBY_LAYOUT.titleBar.width, LOBBY_LAYOUT.titleBar.height);
    this.add.text(215, LOBBY_LAYOUT.titleY - 10, '敦煌：万象归墟', { fontSize: '27px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 3 }).setOrigin(0.5);
    this.add.text(215, LOBBY_LAYOUT.titleY + 24, '石窟神话 · 三消远征', { fontSize: '14px', color: '#fff4c7' }).setOrigin(0.5);

    const hasStartedRun = save.run.active && save.run.currentNodeIndex > 0;
    const chapterVisual = createLobbyChapterVisualState(hasStartedRun);
    this.addFocusPanel(LOBBY_LAYOUT.chapterPanel.x, LOBBY_LAYOUT.chapterPanel.y, 386, 336, 'lobby');
    this.add.ellipse(215, LOBBY_LAYOUT.chapterPanel.y + 2, 330, 196, chapterVisual.glowColor, 0.14);
    const chapterPanel = this.panel(LOBBY_LAYOUT.chapterPanel.x, LOBBY_LAYOUT.chapterPanel.y, LOBBY_LAYOUT.chapterPanel.width, LOBBY_LAYOUT.chapterPanel.height);
    chapterPanel.setTint(0xfff2c8);
    this.add.rectangle(215, LOBBY_LAYOUT.chapterPanel.y, 326, 250, 0x2c160d, 0.18).setStrokeStyle(2, chapterVisual.accentColor, 0.65);
    this.add.circle(82, 148, 30, 0x4a2514, 0.74).setStrokeStyle(2, chapterVisual.accentColor);
    this.add.text(82, 148, chapterVisual.stampText, { fontSize: '24px', color: '#ffd27a', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(215, 160, chapterVisual.chapterBadge, { fontSize: '17px', color: '#d6b45a', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(215, 202, chapterVisual.chapterTitle, { fontSize: '25px', color: '#fff4c7', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 2 }).setOrigin(0.5);
    const progressText = save.run.active
      ? `节点：${save.run.currentNodeIndex + 1}/${save.run.route.length}   佛缘：${save.run.foyuan}\n残卷：${save.profile.scrolls + save.run.scrollsEarned}   Build：${save.run.builds.length}个`
      : `本局已结束｜累计残卷：${save.profile.scrolls}\n已通关：${save.profile.clearedChapters.includes('chapter_01') ? '第一章' : '暂无'}`;
    this.add.text(215, 258, progressText, { fontSize: '16px', color: '#5f3620', align: 'center', lineSpacing: 8 }).setOrigin(0.5);
    this.button(215, LOBBY_LAYOUT.chapterButtonY, chapterVisual.ctaLabel, () => {
      const nextSave = save.run.active ? save : resetCurrentRun(save);
      saveGame(nextSave);
      this.scene.start('MapScene');
    });

    this.add.text(215, LOBBY_LAYOUT.navTitleY, '神州行囊', { fontSize: '17px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 2 }).setOrigin(0.5);
    [
      { id: 'hero', label: '英雄', x: 95, action: () => this.scene.start('HeroScene') },
      { id: 'map', label: '地图', x: 215, action: () => this.scene.start('MapScene') },
      { id: 'shop', label: '商店', x: 335, action: () => this.scene.start('ShopScene') }
    ].forEach(item => {
      const visual = createLobbyNavVisualState(item.id);
      this.add.ellipse(item.x, LOBBY_LAYOUT.navY, 96, 110, visual.color, 0.18);
      const icon = this.add.image(item.x, LOBBY_LAYOUT.navY, getLobbyNavAssetKey(item.id)).setDisplaySize(82, 82).setInteractive({ useHandCursor: true });
      const seal = this.add.circle(item.x, LOBBY_LAYOUT.navY, 24, 0x2c160d, 0.72).setStrokeStyle(2, visual.color, 0.9);
      this.add.text(item.x, LOBBY_LAYOUT.navY, visual.icon, { fontSize: '23px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.text(item.x, LOBBY_LAYOUT.navLabelY, visual.label, { fontSize: '15px', color: '#fff4c7', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 2 }).setOrigin(0.5);
      icon.on('pointerover', () => { icon.setScale(1.06); seal.setScale(1.06); });
      icon.on('pointerout', () => { icon.setScale(1); seal.setScale(1); });
      icon.on('pointerdown', item.action);
    });

    this.button(215, LOBBY_LAYOUT.restartButtonY, '重新开始', () => {
      saveGame(resetCurrentRun(loadSave()));
      this.scene.restart();
    }, 'secondary');
    this.button(215, LOBBY_LAYOUT.clearButtonY, '清除存档', () => {
      localStorage.clear();
      saveGame(createInitialSave());
      this.scene.restart();
    }, 'secondary');
  }
}

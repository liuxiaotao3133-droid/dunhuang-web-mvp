import { BaseScene } from './BaseScene';
import heroes from '../config/heroes.json';
import { getHeroElementFrameAssetKey, getHeroPortraitAssetKey } from '../ui/UIAssets';
import { createHeroCardVisualState, getHeroRoleLabel } from '../ui/HeroPageVisuals';
import type { ElementType } from '../types/GameTypes';
import { HERO_LAYOUT } from '../ui/PageLayout';

export class HeroScene extends BaseScene {
  constructor() { super('HeroScene'); }

  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.title('英雄图鉴');
    this.add.rectangle(HERO_LAYOUT.panel.x, HERO_LAYOUT.panel.y, HERO_LAYOUT.panel.width, HERO_LAYOUT.panel.height, 0x2a160f, 0.58).setStrokeStyle(2, 0xd6b45a, 0.65);
    this.add.text(215, HERO_LAYOUT.subtitleY, '五神同行 · 共入万象', { fontSize: '18px', color: '#ffd27a', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(215, HERO_LAYOUT.subtitleY + 24, '神将名册', { fontSize: '13px', color: '#f5e7c8' }).setOrigin(0.5);

    heroes.heroes.forEach((hero: any, index) => {
      const x = index % 2 === 0 ? 125 : 305;
      const y = HERO_LAYOUT.cardStartY + Math.floor(index / 2) * HERO_LAYOUT.cardGapY;
      const element = hero.element as ElementType;
      const visual = createHeroCardVisualState(element);
      const card = this.add.rectangle(x, y + 8, 158, 126, 0x3a2115, 0.78).setStrokeStyle(2, visual.accentColor, 0.82);
      this.tweens.add({ targets: card, alpha: { from: 0.7, to: 0.9 }, duration: 1500 + index * 120, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.add.circle(x, y - 22, 48, visual.glowColor, 0.16);
      this.add.circle(x - 54, y - 42, 15, visual.accentColor, 0.78).setStrokeStyle(1, 0xffd27a, 0.8);
      this.add.text(x - 54, y - 42, visual.sealText, { fontSize: '14px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.image(x, y - 18, getHeroElementFrameAssetKey(element)).setDisplaySize(88, 106);
      const portraitKey = getHeroPortraitAssetKey(hero.id);
      if (portraitKey) {
        this.add.image(x, y - 28, portraitKey).setDisplaySize(72, 72);
      } else {
        this.add.text(x, y - 31, hero.name.slice(0, 2), { fontSize: '18px', color: '#fff4c7', fontStyle: 'bold', stroke: '#2a160f', strokeThickness: 3 }).setOrigin(0.5);
      }
      this.add.text(x, y + 24, `${hero.name} · ${visual.elementLabel}`, { fontSize: '13px', color: visual.titleColor, fontStyle: 'bold', stroke: '#2a160f', strokeThickness: 2 }).setOrigin(0.5);
      this.add.text(x, y + 45, getHeroRoleLabel(hero.role ?? []), { fontSize: '11px', color: '#f5e7c8' }).setOrigin(0.5);
      this.add.text(x, y + 62, `HP ${hero.stats.hp}  ATK ${hero.stats.atk}`, { fontSize: '10px', color: '#d6b45a' }).setOrigin(0.5);
    });

    this.add.text(215, HERO_LAYOUT.noteY, '当前版本：五名英雄全部上阵；主动技能满能量释放。', { fontSize: '14px', color: '#f5e7c8', align: 'center', wordWrap: { width: 320 } }).setOrigin(0.5);
    this.button(215, HERO_LAYOUT.backButtonY, '返回大厅', () => this.scene.start('LobbyScene'), 'secondary');
  }
}

import { BaseScene } from './BaseScene';
import { applyCampfireChoice, type CampfireChoice } from '../systems/CampfireSystem';
import { loadSave, saveGame } from '../systems/SaveSystem';
import { getCampfireChoiceVisual } from '../ui/NonCombatPageVisuals';
import { CAMPFIRE_LAYOUT } from '../ui/PageLayout';

export class CampfireScene extends BaseScene {
  constructor() { super('CampfireScene'); }
  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.title('篝火');
    this.add.rectangle(CAMPFIRE_LAYOUT.panel.x, CAMPFIRE_LAYOUT.panel.y, CAMPFIRE_LAYOUT.panel.width, CAMPFIRE_LAYOUT.panel.height, 0x2a160f, 0.54).setStrokeStyle(2, 0xd6b45a, 0.6);
    this.add.text(215, CAMPFIRE_LAYOUT.introY, '选择一项篝火效果\n仅当前局有效', { fontSize: '20px', color: '#5f2419', fontStyle: 'bold', align: 'center' }).setOrigin(0.5);
    const fireGlow = this.add.circle(215, CAMPFIRE_LAYOUT.fireY, 42, 0xff8a3a, 0.22);
    this.add.circle(215, CAMPFIRE_LAYOUT.fireY, 24, 0xd95a2b, 0.72).setStrokeStyle(3, 0xffd27a, 0.65);
    this.add.text(215, CAMPFIRE_LAYOUT.fireY, '篝', { fontSize: '24px', color: '#fff4c7', fontStyle: 'bold', stroke: '#4a2514', strokeThickness: 2 }).setOrigin(0.5);
    this.tweens.add({ targets: fireGlow, alpha: 0.48, scale: 1.18, duration: 900, yoyo: true, repeat: -1 });

    const choose = (choice: CampfireChoice) => {
      const result = applyCampfireChoice(loadSave(), choice);
      saveGame(result.save);
      this.scene.start('MapScene');
    };

    this.campfireChoiceButton(215, CAMPFIRE_LAYOUT.choiceY[0], '恢复全队50%生命', 'heal', () => choose('heal'));
    this.campfireChoiceButton(215, CAMPFIRE_LAYOUT.choiceY[1], '攻击 +10%', 'atk', () => choose('atk'));
    this.campfireChoiceButton(215, CAMPFIRE_LAYOUT.choiceY[2], '生命 +10%', 'hp', () => choose('hp'));
    this.campfireChoiceButton(215, CAMPFIRE_LAYOUT.choiceY[3], 'Break +20%', 'break', () => choose('break'));
  }

  private campfireChoiceButton(x: number, y: number, label: string, choice: CampfireChoice, onClick: () => void): void {
    const visual = getCampfireChoiceVisual(choice);
    this.add.image(x, y, 'ui_card_shop').setDisplaySize(330, CAMPFIRE_LAYOUT.choiceHeight).setInteractive({ useHandCursor: true }).on('pointerdown', onClick);
    this.add.circle(x - 122, y, 18, visual.color, 0.82).setStrokeStyle(2, 0xffd27a, 0.7);
    this.add.text(x - 122, y, visual.icon, { fontSize: '15px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(x - 88, y - 9, label, { fontSize: '16px', color: '#5f2419', fontStyle: 'bold' });
    this.add.text(x - 88, y + 12, visual.subtitle, { fontSize: '11px', color: '#7a4a28' });
  }
}

import { BaseScene } from './BaseScene';
import buildsConfig from '../config/builds.json';
import events from '../config/events.json';
import { applyEventOption } from '../systems/EventSystem';
import { advanceNode, loadSave, saveGame } from '../systems/SaveSystem';
import { createEventChoiceLayout } from '../ui/EventChoiceFlow';
import { wrapCjkText } from '../ui/TextLayout';
import { getEventOptionRiskVisual } from '../ui/NonCombatPageVisuals';
import { EVENT_LAYOUT } from '../ui/PageLayout';

export class EventScene extends BaseScene {
  constructor() { super('EventScene'); }

  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.title('随机事件');
    const event = this.pickEvent();
    this.add.rectangle(EVENT_LAYOUT.storyPanel.x, EVENT_LAYOUT.storyPanel.y, EVENT_LAYOUT.storyPanel.width, EVENT_LAYOUT.storyPanel.height, 0x2a160f, 0.54).setStrokeStyle(2, 0xd6b45a, 0.6);
    this.add.text(215, EVENT_LAYOUT.titleY, event.title, { fontSize: '22px', color: '#5f2419', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(215, EVENT_LAYOUT.descriptionY, wrapCjkText(event.description, 17), {
      fontSize: '16px',
      color: '#6b3b1f',
      align: 'center',
      lineSpacing: 6
    }).setOrigin(0.5);

    const layout = createEventChoiceLayout(event.options.length);
    let selectedOption: any;
    let selectedIndex = -1;
    const cardBorders: Phaser.GameObjects.Rectangle[] = [];
    const hintText = this.add.text(215, EVENT_LAYOUT.hintY, '点击一个选项后，再点击确认', { fontSize: '16px', color: '#5f2419' }).setOrigin(0.5);

    event.options.forEach((option: any, index: number) => {
      const y = layout.cards[index].y;
      const visual = getEventOptionRiskVisual(option);
      const card = this.add.image(215, y, 'ui_card_shop').setDisplaySize(370, layout.cardHeight).setInteractive({ useHandCursor: true });
      const border = this.add.rectangle(215, y, 376, layout.cardHeight + 6).setStrokeStyle(2, visual.borderColor, 0.45);
      cardBorders.push(border);
      this.add.circle(48, y - 22, 17, visual.borderColor, 0.82).setStrokeStyle(2, 0xffd27a, 0.65);
      this.add.text(48, y - 22, visual.label, { fontSize: '11px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.text(215, y - 24, `${option.optionId}. ${wrapCjkText(option.text, 15)}`, {
        fontSize: '17px',
        color: '#5f2419',
        fontStyle: 'bold',
        align: 'center',
        lineSpacing: 3
      }).setOrigin(0.5);
      this.add.text(215, y + 24, wrapCjkText(option.description ?? '', 18), {
        fontSize: '12px',
        color: '#6b3b1f',
        align: 'center',
        lineSpacing: 4
      }).setOrigin(0.5);
      card.on('pointerdown', () => {
        selectedOption = option;
        selectedIndex = index;
        cardBorders.forEach((item, borderIndex) => item.setStrokeStyle(borderIndex === selectedIndex ? 4 : 2, borderIndex === selectedIndex ? 0xffd27a : visual.borderColor, borderIndex === selectedIndex ? 1 : 0.35));
        this.tweens.add({ targets: card, scaleX: 1.03, scaleY: 1.03, duration: 90, yoyo: true });
        hintText.setText(`已选择：${option.text}`);
      });
    });

    this.button(215, layout.confirmButtonY, '确认选择', () => {
      if (!selectedOption) {
        hintText.setText('请先点击选择一个事件选项');
        return;
      }
      this.choose(selectedOption);
    });
  }

  private pickEvent(): any {
    const save = loadSave();
    const eventIndex = save.run.currentNodeIndex % events.events.length;
    return events.events[eventIndex];
  }

  private choose(option: any): void {
    const save = loadSave();
    const result = applyEventOption(save, option, buildsConfig.builds);
    if (result.shouldAdvance) saveGame(advanceNode(save));
    else saveGame(save);
    this.scene.start(result.nextScene, result.sceneData);
  }
}

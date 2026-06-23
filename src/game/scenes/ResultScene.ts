import { BaseScene } from './BaseScene';
import buildsConfig from '../config/builds.json';
import enemies from '../config/enemies.json';
import { addBuildToRun, buildArchetypeHint, getBuildChoices } from '../systems/BuildSystem';
import { completeChapterRun, finishFailedRun } from '../systems/ChapterCompletionSystem';
import { loadSave, saveGame } from '../systems/SaveSystem';
import { createBuildChoiceLayout, shouldShowVictoryPromptBeforeBuildChoice } from '../ui/ResultRewardFlow';
import { createResultRewardVisualState, getRarityRewardBadge } from '../ui/ResultPageVisuals';
import { resultTitleText } from '../ui/ResultTitleText';
import { wrapCjkText } from '../ui/TextLayout';
import { RESULT_LAYOUT } from '../ui/PageLayout';
import { gameAudio } from '../systems/AudioSystem';

export class ResultScene extends BaseScene {
  constructor() { super('ResultScene'); }
  create(data: { title?: string; next?: string; rewardProfile?: string; buildChoice?: { rarityPool: string[]; count: number }; chapterComplete?: boolean; skipVictoryPrompt?: boolean }): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    gameAudio.play(data.title === 'Defeat' ? 'defeat' : 'victory');
    this.title(resultTitleText(data.title));
    this.add.image(215, RESULT_LAYOUT.titleBadgeY, data.title === 'Defeat' ? 'ui_defeat_title' : 'ui_victory_title').setDisplaySize(260, 70);
    if (data.title === 'Defeat') {
      this.add.text(215, RESULT_LAYOUT.titleBadgeY, '惜败', { fontSize: '30px', color: '#ffd27a', fontStyle: 'bold', stroke: '#5a220b', strokeThickness: 4 }).setOrigin(0.5);
    }
    this.add.rectangle(RESULT_LAYOUT.panel.x, RESULT_LAYOUT.panel.y, RESULT_LAYOUT.panel.width, RESULT_LAYOUT.panel.height, 0x2a160f, 0.54).setStrokeStyle(2, 0xd6b45a, 0.6);
    const save = loadSave();
    const reward = data.rewardProfile ? (enemies.rewardProfiles as any)[data.rewardProfile] : undefined;
    const buildChoice = data.buildChoice ?? reward?.buildChoice;
    const rewardVisual = createResultRewardVisualState(data.title);
    this.add.circle(215, RESULT_LAYOUT.rewardBoxY + 4, 92, rewardVisual.glowColor, rewardVisual.dimmed ? 0.14 : 0.24);
    this.add.rectangle(215, RESULT_LAYOUT.rewardBoxY, 318, 96, 0x2a160f, rewardVisual.dimmed ? 0.56 : 0.72).setStrokeStyle(2, rewardVisual.accentColor, rewardVisual.dimmed ? 0.45 : 0.9);
    this.add.circle(88, RESULT_LAYOUT.rewardBoxY, 28, rewardVisual.accentColor, rewardVisual.dimmed ? 0.32 : 0.72).setStrokeStyle(2, 0xfff0b8, rewardVisual.dimmed ? 0.35 : 0.8);
    this.add.text(88, RESULT_LAYOUT.rewardBoxY, rewardVisual.badge, { fontSize: '22px', color: '#2a100d', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(135, RESULT_LAYOUT.rewardBoxY - 27, rewardVisual.title, { fontSize: '18px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a1f0f', strokeThickness: 2 }).setOrigin(0, 0.5);
    this.add.text(135, RESULT_LAYOUT.rewardBoxY + 6, `佛缘 ${save.run.foyuan}   残卷 ${save.run.scrollsEarned}\nBuild ${save.run.builds.length}`, {
      fontSize: '17px',
      color: rewardVisual.dimmed ? '#d8b98a' : '#fff4c7',
      lineSpacing: 6
    }).setOrigin(0, 0.5);

    if (data.title === 'Defeat') {
      this.button(215, RESULT_LAYOUT.defeatButtonY, '返回大厅', () => {
        saveGame(finishFailedRun(loadSave()));
        this.scene.start('LobbyScene');
      });
      return;
    }

    if (!buildChoice) {
      this.button(215, RESULT_LAYOUT.simpleButtonY, data.chapterComplete ? '完成章节' : '继续', () => {
        if (data.chapterComplete) {
          saveGame(completeChapterRun(loadSave()));
          this.scene.start('LobbyScene');
          return;
        }
        this.scene.start(data.next ?? 'MapScene');
      });
      return;
    }

    if (shouldShowVictoryPromptBeforeBuildChoice(data.title ?? '结算', Boolean(buildChoice)) && !data.skipVictoryPrompt) {
      this.panel(215, RESULT_LAYOUT.victoryPromptPanelY, 350, 230);
      this.add.circle(215, RESULT_LAYOUT.victoryPromptPanelY - 50, 74, 0xf6b73c, 0.18);
      this.add.text(215, RESULT_LAYOUT.victoryPromptPanelY - 45, '闯关成功！', { fontSize: '30px', color: '#ffd27a', fontStyle: 'bold', stroke: '#5a220b', strokeThickness: 4 }).setOrigin(0.5);
      this.add.text(215, RESULT_LAYOUT.victoryPromptPanelY + 5, '敌人已被击败\n准备领取本场奖励', { fontSize: '20px', color: '#fff4c7', align: 'center' }).setOrigin(0.5);
      this.button(215, RESULT_LAYOUT.victoryPromptButtonY, '领取奖励', () => {
        this.scene.restart({ ...data, skipVictoryPrompt: true });
      });
      return;
    }

    this.add.text(215, RESULT_LAYOUT.buildTitleY, '选择一个Build奖励', { fontSize: '22px', color: '#ffd27a', fontStyle: 'bold', stroke: '#4a1f0f', strokeThickness: 3 }).setOrigin(0.5);
    const choices = getBuildChoices(buildsConfig.builds, buildChoice.rarityPool, buildChoice.count, Date.now());
    const layout = createBuildChoiceLayout(choices.length);
    let selectedBuildId: string | undefined;
    let selectedIndex = -1;
    const cardBorders: Phaser.GameObjects.Rectangle[] = [];
    const hintText = this.add.text(215, RESULT_LAYOUT.hintY, '点击一个词条后，再点击确认', { fontSize: '16px', color: '#000000' }).setOrigin(0.5);

    choices.forEach((build, index) => {
      const y = layout.cards[index].y;
      const badge = getRarityRewardBadge(build.rarity);
      const cardWidth = 360;
      const cardHeight = layout.cardHeight;
      const card = this.add.image(215, y, this.rarityCardKey(build.rarity)).setDisplaySize(cardWidth, cardHeight).setInteractive({ useHandCursor: true });
      const border = this.add.rectangle(215, y, 366, layout.cardHeight + 6).setStrokeStyle(0, 0xffd27a, 0);
      cardBorders.push(border);
      this.add.circle(62, y, 24, badge.color, 0.82).setStrokeStyle(2, 0xfff0b8, 0.75);
      this.add.text(62, y, badge.label, { fontSize: '12px', color: '#2a100d', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.text(215, y - 17, build.name, { fontSize: '18px', color: '#2a100d', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.text(215, y + 8, wrapCjkText(build.description ?? '', 18), {
        fontSize: '12px',
        color: '#3b2116',
        align: 'center',
        lineSpacing: 4
      }).setOrigin(0.5);
      const archetypeHint = buildArchetypeHint(save, build.id);
      if (archetypeHint) {
        this.add.text(215, y + 31, archetypeHint, { fontSize: '11px', color: '#7a2e12', fontStyle: 'bold' }).setOrigin(0.5);
      }
      card.on('pointerover', () => card.setDisplaySize(cardWidth * 1.02, cardHeight * 1.02));
      card.on('pointerout', () => card.setDisplaySize(cardWidth, cardHeight));
      card.on('pointerdown', () => {
        selectedBuildId = build.id;
        selectedIndex = index;
        this.tweens.add({ targets: card, scale: 0.98, duration: 70, yoyo: true });
        cardBorders.forEach((item, borderIndex) => item.setStrokeStyle(borderIndex === selectedIndex ? 3 : 0, 0xffd27a, borderIndex === selectedIndex ? 1 : 0));
        hintText.setText(`已选择：${build.name}`);
      });
    });

    this.button(215, layout.confirmButtonY, '确认选择', () => {
      if (!selectedBuildId) {
        hintText.setText('请先点击选择一个词条');
        return;
      }
      const latestSave = loadSave();
      gameAudio.play('reward');
      addBuildToRun(latestSave, selectedBuildId);
      if (data.chapterComplete) {
        saveGame(completeChapterRun(latestSave));
        this.scene.start('LobbyScene');
        return;
      }
      saveGame(latestSave);
      this.scene.start(data.next ?? 'MapScene');
    });
  }

  private rarityCardKey(rarity: string): string {
    if (rarity === 'legendary') return 'ui_card_build_legend';
    if (rarity === 'epic') return 'ui_card_build_epic';
    if (rarity === 'rare') return 'ui_card_build_rare';
    return 'ui_card_build_common';
  }
}

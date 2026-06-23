import { BaseScene } from './BaseScene';
import heroes from '../config/heroes.json';
import enemies from '../config/enemies.json';
import { applyMatchDamage, comboDamageMultiplier, createEnemiesForBattle, createUnit, firstAliveEnemy, gainPartyEnergyFromMatch, progressPlayerActionTurn, shouldEnterVictoryResult } from '../systems/BattleSystem';
import { createBossState, selectBossSubMechanic, type BossState } from '../systems/BossSystem';
import { Match3System } from '../systems/Match3System';
import { applyMatchBuildEffects, buildArchetypeHint, getBuildDamageMultiplier } from '../systems/BuildSystem';
import { castActiveSkill, shouldPlayEnemySkillAnimation, shouldPlaySupportSkillAnimation, skillAnimationTargetId, supportSkillAnimationTargetId } from '../systems/SkillSystem';
import { applyRunBuffsToParty } from '../systems/CampfireSystem';
import { advanceNode, loadSave, saveGame, savePartyHpToRun } from '../systems/SaveSystem';
import { markTutorialFlag, shouldShowTutorial } from '../systems/TutorialSystem';
import type { ElementType, RuntimeUnit } from '../types/GameTypes';
import { barFillWidth, getEnemyPortraitAssetKey, getHeroPortraitAssetKey, getSkillButtonAssetKey, tileAssetKey } from '../ui/UIAssets';
import { createTutorialOverlayLayout, wrapTutorialMessage } from '../ui/TutorialOverlay';
import { collectMatchedTilePoints, createClearAnimationPlan, createClearFeedbackPlan, createDropFillAnimationPlan, createSpecialBurstAnimationPlan, createSwapAnimationPlan, createTileVisualState, playClearAnimation, playClearFeedback, playDropFillAnimation, playSpecialBurst, playSwapAnimation } from '../ui/BoardAnimation';
import { adjacentTilePoints, createSelectionOverlaySpec, playInvalidTileFeedback, playSkillUnavailableFeedback } from '../ui/BoardInteractionVisuals';
import { createCardClashAttackPlan, createCombatJuicePlan, createDamageNumberPlan, createDramaticSkillEffectPlan, createEnemyThreatVisualState, createSkillEffectPlan, createSupportSkillEffectPlan, playCardClashAttackEffect, playCombatJuice, playDramaticSkillEffect, playSkillEffect, playSupportSkillEffect, type EffectElement } from '../ui/CombatEffectAnimation';
import { BATTLE_AREAS, BATTLE_LAYOUT, battleBoardStartX, battleBoardStartY, battleProgressText, buildTipText, enemySlotX, partySlotX, shouldShowBattleAreaDebugOverlay } from '../ui/BattleLayout';
import { skillButtonViewState } from '../ui/SkillButtonPresenter';
import { createBattleLogPanel, type BattleLogPanel } from '../ui/BattleLogPanel';
import { ENEMY_TURN_TRANSITION_MS, canPlayerAct, completeEnemyTurn, consumePlayerAction, createBattleTurnState, expireTurnTimer, shouldFailByRoundLimit, turnHudText, type BattleTurnState } from '../systems/TurnSystem';
import { gameAudio } from '../systems/AudioSystem';

const colors: Record<ElementType, number> = { fire: 0xd95a2b, water: 0x4e8edb, wood: 0x56a66a, metal: 0xd6b45a, karma: 0x8a55c7 };

export class BattleScene extends BaseScene {
  private tutorialOverlayActive = false;

  constructor() { super('BattleScene'); }
  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.applyBackdrop('battle');
    const save = loadSave();
    const nodeId = save.run.route[save.run.currentNodeIndex];
    const battle = enemies.battles.find((b: any) => b.battleId === nodeId) ?? enemies.battles.find((b: any) => b.nodeType === 'boss') ?? enemies.battles[0];
    const enemyList = createEnemiesForBattle(battle, enemies.enemyBaseStats as any);
    const party = applyRunBuffsToParty(heroes.heroes.map((cfg: any) => createUnit(cfg.id, cfg.name, cfg.stats)), save);
    const hero = party[0];
    hero.energy = 100;

    const bossState = battle.nodeType === 'boss' ? this.initBossState(save) : undefined;
    const turnState = createBattleTurnState(battle.nodeType);
    gameAudio.play('battleStart');
    this.drawTopBattleFrame(save.run.currentNodeIndex + 1, save.run.route.length);
    const hudLayer = this.add.container(0, 0);
    const skillLayer = this.add.container(0, 0);
    this.drawBattleHud(party, enemyList, bossState, hudLayer);
    const messageText = this.add.text(215, BATTLE_LAYOUT.hintY - 24, '', { fontSize: '11px', color: '#ffd27a', align: 'center', wordWrap: { width: 390 }, lineSpacing: 2 }).setOrigin(0.5);
    const battleLog = createBattleLogPanel(this, 215, BATTLE_LAYOUT.battleLogY, 392, BATTLE_LAYOUT.battleLogHeight);
    const turnText = this.add.text(215, BATTLE_LAYOUT.turnHudY, turnHudText(turnState), { fontSize: '12px', color: '#ffd27a', backgroundColor: '#3a2417', padding: { x: 10, y: 4 } }).setOrigin(0.5);
    this.startTurnCountdown(turnState, turnText, party, enemyList, messageText, battleLog, hudLayer, bossState, battle);

    this.drawAreaFrames();
    this.addFocusPanel(215, BATTLE_LAYOUT.boardY, 328, 328, 'battle');
    this.add.image(215, BATTLE_LAYOUT.boardY, 'ui_board_7x7_bg').setDisplaySize(306, 306);
    this.drawBoard(hero, party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
    this.drawSkillButtons(party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
    this.drawBuildTip(save.run.builds.length);

  }

  private drawAreaFrames(): void {
    if (!shouldShowBattleAreaDebugOverlay()) return;
    this.drawAreaFrame(BATTLE_AREAS.levelInfo, '关卡信息展示区域');
    this.drawAreaFrame(BATTLE_AREAS.combat, '');
    this.add.line(215, BATTLE_AREAS.combat.y + BATTLE_AREAS.combat.height / 2, -185, 0, 185, 0, 0xd95a2b, 0.45).setLineWidth(2);
    this.add.text(215, BATTLE_AREAS.combat.y + 24, '敌人区域', { fontSize: '13px', color: '#ff6a5f' }).setOrigin(0.5);
    this.add.text(215, BATTLE_AREAS.combat.y + BATTLE_AREAS.combat.height - 24, '我方英雄战士区域', { fontSize: '13px', color: '#ff6a5f' }).setOrigin(0.5);
    this.drawAreaFrame(BATTLE_AREAS.board, '棋盘区域');
    this.drawAreaFrame(BATTLE_AREAS.skills, '主动技能展示区域');
    this.drawAreaFrame(BATTLE_AREAS.systemButtons, '游戏系统操作按钮区域');
  }

  private drawAreaFrame(area: { x: number; y: number; width: number; height: number }, label: string): void {
    this.add.rectangle(area.x + area.width / 2, area.y + area.height / 2, area.width, area.height, 0x140c08, 0.18)
      .setStrokeStyle(2, 0xd95a2b, 0.75);
    if (label) this.add.text(area.x + area.width / 2, area.y + area.height / 2, label, { fontSize: '14px', color: '#ff6a5f' }).setOrigin(0.5);
  }

  private initBossState(save: ReturnType<typeof loadSave>): BossState {
    if (!save.run.bossSubMechanicId) {
      save.run.bossSubMechanicId = selectBossSubMechanic(Date.now()).mechanicId;
      saveGame(save);
    }
    return createBossState(save.run.bossSubMechanicId);
  }

  private messageText(note?: string): string {
    return note ?? '';
  }

  private drawTopBattleFrame(currentBattleIndex: number, totalBattleCount: number): void {
    this.add.text(28, BATTLE_LAYOUT.titleY, 'Ⅱ', { fontSize: '20px', color: '#fff4c7', backgroundColor: '#3a2417', padding: { x: 7, y: 4 } }).setOrigin(0.5);
    this.add.image(215, BATTLE_LAYOUT.titleY, 'ui_title_bar').setDisplaySize(258, 46);
    this.add.text(215, BATTLE_LAYOUT.titleY - 4, '第1关 · 莫高窟', { fontSize: '20px', color: '#ffd27a', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(215, BATTLE_LAYOUT.progressY, battleProgressText(currentBattleIndex, totalBattleCount), { fontSize: '12px', color: '#fff4c7' }).setOrigin(0.5);
    this.add.rectangle(125, BATTLE_LAYOUT.progressY + 16, 180, 6, 0x3a2417).setOrigin(0, 0.5).setStrokeStyle(1, 0xd6b45a);
    this.add.rectangle(125, BATTLE_LAYOUT.progressY + 16, Math.max(12, 180 * currentBattleIndex / totalBattleCount), 6, 0xd6b45a).setOrigin(0, 0.5);
    this.add.text(402, BATTLE_LAYOUT.titleY, '⚙', { fontSize: '20px', color: '#fff4c7', backgroundColor: '#3a2417', padding: { x: 6, y: 4 } }).setOrigin(0.5);
  }

  private drawBattleHud(party: RuntimeUnit[], enemyList: RuntimeUnit[], bossState: BossState | undefined, layer: Phaser.GameObjects.Container): void {
    layer.removeAll(true);
    this.drawEnemySlots(enemyList, bossState, layer);
    this.drawPartySlots(party, layer);
  }

  private refreshBattleHud(party: RuntimeUnit[], enemyList: RuntimeUnit[], bossState: BossState | undefined, layer: Phaser.GameObjects.Container): void {
    this.drawBattleHud(party, enemyList, bossState, layer);
  }

  private refreshSkillButtons(party: RuntimeUnit[], enemyList: RuntimeUnit[], battle: any, messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, skillLayer: Phaser.GameObjects.Container, turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, bossState?: BossState): void {
    skillLayer.removeAll(true);
    this.drawSkillButtons(party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
  }

  private drawEnemySlots(enemyList: RuntimeUnit[], bossState: BossState | undefined, layer: Phaser.GameObjects.Container): void {
    const aliveEnemies = enemyList.filter(enemy => enemy.alive);
    const list = aliveEnemies.length ? aliveEnemies : enemyList;
    list.forEach((enemy, index) => {
      const x = enemySlotX(index, list.length);
      const intent = this.enemyIntent(enemy);
      const threat = createEnemyThreatVisualState(enemy.hp, enemy.maxHp, Boolean(bossState?.charging && index === 0), intent);
      const frame = this.add.rectangle(x, BATTLE_LAYOUT.enemySlotY, 82, 86, 0x2d1b12, 0.72)
        .setStrokeStyle(threat.pulse ? 2 : 1, enemy.alive ? threat.frameColor : 0x706050, threat.frameAlpha);
      layer.add(frame);
      const halo = this.add.circle(x, BATTLE_LAYOUT.enemySlotY - 10, 33, threat.frameColor, threat.pulse ? 0.12 : 0.06).setStrokeStyle(1, threat.frameColor, threat.pulse ? 0.55 : 0.22);
      layer.add(halo);
      if (threat.pulse) {
        this.tweens.add({ targets: halo, scale: 1.16, alpha: 0.28, duration: 520, yoyo: true, repeat: -1 });
        if (threat.bossCharging) playCombatJuice(this, createCombatJuicePlan('bossCharge', { element: 'karma' }));
      }
      const portraitKey = getEnemyPortraitAssetKey(enemy.id);
      if (portraitKey) layer.add(this.add.image(x, BATTLE_LAYOUT.enemySlotY - 10, portraitKey).setDisplaySize(54, 54));
      else {
        layer.add(this.add.text(x, BATTLE_LAYOUT.enemySlotY - 16, '魔', { fontSize: '25px', color: '#1a0b08', fontStyle: 'bold' }).setOrigin(0.5));
        layer.add(this.add.text(x, BATTLE_LAYOUT.enemySlotY - 10, '👹', { fontSize: '30px' }).setOrigin(0.5));
      }
      if (threat.warningText) {
        const badge = this.add.rectangle(x + 28, BATTLE_LAYOUT.enemySlotY - 38, threat.warningText.length > 1 ? 38 : 22, 18, threat.frameColor, 0.86).setStrokeStyle(1, 0xfff4c7, 0.8);
        const warning = this.add.text(x + 28, BATTLE_LAYOUT.enemySlotY - 38, threat.warningText, { fontSize: '10px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
        layer.add([badge, warning]);
      }
      layer.add(this.add.rectangle(x - 31, BATTLE_LAYOUT.enemySlotY + 38, 62, 10, 0x2a100d).setOrigin(0, 0.5));
      layer.add(this.add.rectangle(x - 31, BATTLE_LAYOUT.enemySlotY + 38, barFillWidth(enemy.hp, enemy.maxHp, 62), 10, threat.lowHp ? 0xff6a2b : 0xd95a2b).setOrigin(0, 0.5));
      layer.add(this.add.text(x, BATTLE_LAYOUT.enemySlotY + 38, `${enemy.hp}/${enemy.maxHp}`, { fontSize: '8px', color: '#fff4c7' }).setOrigin(0.5));
    });
    if (bossState) {
      layer.add(this.add.rectangle(115, 184, 200, 7, 0x201326).setOrigin(0, 0.5).setStrokeStyle(1, 0x7f5cff));
      layer.add(this.add.rectangle(115, 184, barFillWidth(bossState.breakValue, bossState.breakMax, 200), 7, 0x7f5cff).setOrigin(0, 0.5));
      layer.add(this.add.text(215, 184, `${bossState.breakValue}/${bossState.breakMax}${bossState.charging ? ' · 蓄力中' : ''}`, { fontSize: '10px', color: '#fff4c7' }).setOrigin(0.5));
    }
  }

  private enemyIntent(enemy: RuntimeUnit): 'attack' | 'heal' | 'shield' | 'control' | 'debuff' {
    const skill = (enemies.enemyBaseStats as any)[enemy.id]?.skills?.[0];
    if (skill?.type === 'heal') return 'heal';
    if (skill?.type === 'shield' || skill?.type === 'shield_pressure') return 'shield';
    if (skill?.type === 'control') return 'control';
    if (skill?.type === 'debuff') return 'debuff';
    return 'attack';
  }

  private drawPartySlots(party: RuntimeUnit[], layer: Phaser.GameObjects.Container): void {
    party.forEach((unit, index) => {
      const x = partySlotX(index);
      const heroCfg = (heroes.heroes as any[]).find(hero => hero.id === unit.id);
      layer.add(this.add.rectangle(x, BATTLE_LAYOUT.partyAreaY, 72, 74, 0x3a2417, 0.72).setStrokeStyle(1, colors[(heroCfg?.element ?? 'fire') as ElementType]));
      const portraitKey = getHeroPortraitAssetKey(unit.id);
      if (portraitKey) layer.add(this.add.image(x, BATTLE_LAYOUT.partyAreaY - 12, portraitKey).setDisplaySize(44, 44));
      else layer.add(this.add.text(x, BATTLE_LAYOUT.partyAreaY - 12, unit.name.slice(0, 2), { fontSize: '17px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5));
      layer.add(this.add.rectangle(x - 29, BATTLE_LAYOUT.partyAreaY + 28, 58, 9, 0x2a100d).setOrigin(0, 0.5));
      layer.add(this.add.rectangle(x - 29, BATTLE_LAYOUT.partyAreaY + 28, barFillWidth(unit.hp, unit.maxHp, 58), 9, 0xd95a2b).setOrigin(0, 0.5));
      layer.add(this.add.text(x, BATTLE_LAYOUT.partyAreaY + 28, `${unit.hp}/${unit.maxHp}`, { fontSize: '7px', color: '#fff4c7' }).setOrigin(0.5));
      layer.add(this.add.rectangle(x - 29, BATTLE_LAYOUT.partyAreaY + 39, 58, 9, 0x2f2a13).setOrigin(0, 0.5));
      layer.add(this.add.rectangle(x - 29, BATTLE_LAYOUT.partyAreaY + 39, barFillWidth(unit.energy, 100, 58), 9, 0xd6b45a).setOrigin(0, 0.5));
      layer.add(this.add.text(x, BATTLE_LAYOUT.partyAreaY + 39, `${unit.energy}/100`, { fontSize: '7px', color: '#2a100d' }).setOrigin(0.5));
    });
  }

  private drawBuildTip(buildCount: number): void {
    this.add.rectangle(215, BATTLE_LAYOUT.buildTipY, 392, 38, 0x2d1b12, 0.78).setStrokeStyle(1, 0xd6b45a);
    this.add.text(215, BATTLE_LAYOUT.buildTipY, buildTipText(buildCount), { fontSize: '12px', color: '#fff4c7', align: 'center', wordWrap: { width: 360 } }).setOrigin(0.5);
  }

  private drawSkillButtons(party: RuntimeUnit[], enemyList: RuntimeUnit[], battle: any, messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, skillLayer: Phaser.GameObjects.Container, turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, bossState?: BossState): void {
    party.forEach((unit, index) => {
      const skillId = (heroes.heroes as any[]).find(hero => hero.id === unit.id)?.activeSkillId;
      if (!skillId) return;
      const x = partySlotX(index);
      const style = skillButtonViewState(unit.energy, unit.alive);
      const canRelease = style.glow;
      const skillButtonSize = 58;
      const skillButtonPressedSize = skillButtonSize * 0.94;
      const bg = this.add.image(x, BATTLE_LAYOUT.skillY, getSkillButtonAssetKey(style.assetEnergy))
        .setDisplaySize(skillButtonSize, skillButtonSize)
        .setAlpha(style.alpha)
        .setInteractive({ useHandCursor: true });
      if (style.glow) {
        const glow = this.add.circle(x, BATTLE_LAYOUT.skillY, 34, 0xffd27a, 0).setStrokeStyle(3, 0xffd27a, 0.85);
        this.tweens.add({ targets: glow, scale: 1.14, alpha: 0.35, duration: 520, yoyo: true, repeat: -1 });
        skillLayer.add(glow);
      }
      const iconText = this.add.text(x, BATTLE_LAYOUT.skillY, '技', { fontSize: '18px', color: style.textColor, fontStyle: 'bold' }).setOrigin(0.5).setInteractive({ useHandCursor: true }).on('pointerdown', () => bg.emit('pointerdown'));
      const nameText = this.add.text(x, BATTLE_LAYOUT.skillY + 18, unit.name.slice(0, 2), { fontSize: '10px', color: '#ddd2b0' }).setOrigin(0.5);
      skillLayer.add([bg, iconText, nameText]);
      bg.on('pointerover', () => bg.setTint(canRelease ? 0xfff0b0 : 0xb9a486));
      bg.on('pointerout', () => { bg.clearTint(); bg.setDisplaySize(skillButtonSize, skillButtonSize); });
      bg.on('pointerdown', () => {
        bg.setDisplaySize(skillButtonPressedSize, skillButtonPressedSize);
        this.time.delayedCall(90, () => bg.setDisplaySize(skillButtonSize, skillButtonSize));
        if (!canPlayerAct(turnState)) {
          playSkillUnavailableFeedback(this, bg, messageText, this.messageText('敌人回合中，无法释放技能'));
          return;
        }
        if (!unit.alive) {
          playSkillUnavailableFeedback(this, bg, messageText, this.messageText(`${unit.name}已阵亡，无法释放技能`));
          return;
        }
        const result = castActiveSkill(unit, party, enemyList, skillId);
        if (!result.success) {
          playSkillUnavailableFeedback(this, bg, messageText, this.messageText(result.reason === 'caster_dead' ? `${unit.name}已阵亡，无法释放技能` : `${unit.name}能量不足`));
          return;
        }
        if (bossState) bossState.breakValue = Math.max(0, bossState.breakValue - 20);
        if (shouldPlayEnemySkillAnimation(result)) {
          gameAudio.play('skill');
          this.playSkillAnimation(unit, party, enemyList, skillId, result.damages.reduce((sum, item) => sum + item.damage, 0), skillAnimationTargetId(result));
        } else if (shouldPlaySupportSkillAnimation(result)) {
          gameAudio.play('supportSkill');
          this.playSupportSkillAnimation(unit, party, skillId, supportSkillAnimationTargetId(result));
        }
        messageText.setText(this.messageText( `${unit.name}释放技能`));
        battleLog.push(`${unit.name}释放${this.skillDisplayName(skillId)}${result.damages.length ? `，造成${result.damages.reduce((sum, item) => sum + item.damage, 0)}伤害` : ''}`);
        this.refreshBattleHud(party, enemyList, bossState, hudLayer);
        this.refreshSkillButtons(party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
        this.showBossChargeTutorialIfNeeded(bossState);
        this.finishActionIfNeeded(turnState, enemyList, party, battle);
      });
    });
    if (party.some(unit => unit.energy >= 100)) {
      this.time.delayedCall(150, () => this.showTutorialOnce('skill_ready', '技能提示：英雄能量达到100时，点击下方技能按钮释放主动技能。'));
    }
  }

  private drawBoard(hero: RuntimeUnit, party: RuntimeUnit[], enemyList: RuntimeUnit[], battle: any, messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, skillLayer: Phaser.GameObjects.Container, turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, bossState?: BossState): void {
    const elements: ElementType[] = ['fire', 'water', 'wood', 'metal', 'karma'];
    const board = new Match3System(7, 7, elements, Date.now()).createBoard();
    const size = BATTLE_LAYOUT.boardSize;
    const startX = battleBoardStartX(215, size);
    const startY = battleBoardStartY(BATTLE_LAYOUT.boardY, size);
    const tileObjects = new Map<string, Phaser.GameObjects.Image>();
    const tileDecorations = new Map<string, Phaser.GameObjects.GameObject[]>();
    const selectionObjects: Phaser.GameObjects.GameObject[] = [];
    const adjacentHintObjects: Phaser.GameObjects.GameObject[] = [];
    let selected: { row: number; col: number } | undefined;
    let boardLocked = false;
    const hint = this.add.text(215, BATTLE_LAYOUT.hintY, 'Combo 0  ·  点击相邻棋子交换', { fontSize: '13px', color: '#ffd27a', backgroundColor: '#3a2417', padding: { x: 12, y: 6 } }).setOrigin(0.5);
    this.showTutorialOnce('first_match', '新手提示：点击两个上下左右相邻的棋子交换，形成三个及以上同色即可攻击敌人。');

    const clearAdjacentHints = () => {
      adjacentHintObjects.forEach(obj => obj.destroy());
      adjacentHintObjects.length = 0;
    };

    const clearSelection = () => {
      selectionObjects.forEach(obj => obj.destroy());
      selectionObjects.length = 0;
      clearAdjacentHints();
    };

    const drawSelection = (row: number, col: number) => {
      clearSelection();
      const x = startX + col * size;
      const y = startY + row * size;
      const spec = createSelectionOverlaySpec(size);
      const ring = this.add.circle(x, y, spec.ringRadius, spec.color, 0.12).setStrokeStyle(3, spec.color, 1).setDepth(13);
      const corner = this.add.rectangle(x, y, spec.cornerSize, spec.cornerSize, 0xffffff, 0).setStrokeStyle(2, 0xfff4c7, 0.9).setDepth(13);
      this.tweens.add({ targets: ring, scale: 1.18, alpha: 0.45, duration: spec.pulseDurationMs, yoyo: true, repeat: -1 });
      selectionObjects.push(ring, corner);
      adjacentTilePoints(row, col, board.length, board[0]?.length ?? 0).forEach(point => {
        const hintX = startX + point.col * size;
        const hintY = startY + point.row * size;
        const hintRing = this.add.circle(hintX, hintY, Math.max(12, size * 0.32), 0xffd27a, 0).setStrokeStyle(2, 0xffd27a, 0.56).setDepth(12);
        this.tweens.add({ targets: hintRing, scale: 1.16, alpha: 0.34, duration: 520, yoyo: true, repeat: -1 });
        adjacentHintObjects.push(hintRing);
      });
    };

    const renderBoard = () => {
      tileObjects.forEach(obj => obj.destroy());
      tileObjects.clear();
      tileDecorations.forEach(items => items.forEach(item => item.destroy()));
      tileDecorations.clear();
      clearSelection();
      board.flat().forEach(tile => {
        const x = startX + tile.col * size;
        const y = startY + tile.row * size;
        const visual = createTileVisualState(tile.element, tile.specialType);
        const glow = this.add.circle(x, y, visual.displaySize * 0.48, visual.shadowColor, 0.18);
        const tileObject = this.add.image(x, y, tileAssetKey(tile.element))
          .setDisplaySize(visual.displaySize, visual.displaySize)
          .setInteractive({ useHandCursor: true })
          .on('pointerdown', () => {
            if (boardLocked || !canPlayerAct(turnState)) return;
            if (tile.specialType) {
              boardLocked = true;
              playSpecialBurst(this, createSpecialBurstAnimationPlan(x, y, colors[tile.element]));
              const specialResult = Match3System.activateSpecialTile(board, { row: tile.row, col: tile.col }, elements, Date.now());
              const target = firstAliveEnemy(enemyList);
              if (!target) return;
              const context = { element: specialResult.element, totalRemoved: specialResult.removed, comboCount: 1 };
              gainPartyEnergyFromMatch(party, specialResult.removed);
              const dmg = applyMatchDamage(hero, target, Math.max(1, specialResult.removed / 3), getBuildDamageMultiplier(loadSave(), context));
              this.playAttackAnimation(target, enemyList, dmg, specialResult.type === 'god_orb');
              const buildResult = applyMatchBuildEffects(loadSave(), context, party, enemyList);
              if (bossState) bossState.breakValue = Math.max(0, bossState.breakValue - specialResult.removed * 5);
              const turnResult = this.consumeActionAndMaybeProgressTurn(turnState, turnText, party, enemyList, messageText, battleLog, hudLayer, battle, bossState);
              const actionLogs = [`${specialResult.type === 'god_orb' ? '神珠' : '元素珠'}触发 ${target.name}-${dmg}`, ...buildResult.logs, ...turnResult.logs];
              messageText.setText(this.messageText( actionLogs.join(' / ')));
              battleLog.pushMany(actionLogs);
              this.refreshBattleHud(party, enemyList, bossState, hudLayer);
              this.refreshSkillButtons(party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
              this.showBossChargeTutorialIfNeeded(bossState);
              hint.setText(`Combo 1 · ${specialResult.type === 'god_orb' ? '神珠' : specialResult.type === 'blast_orb' ? '爆破珠' : '元素珠'}消除 ${specialResult.removed} 个棋子`);
              playClearFeedback(this, createClearFeedbackPlan([{ row: tile.row, col: tile.col, x, y }], 1, specialResult.removed, colors[tile.element]));
              this.time.delayedCall(230, () => {
                renderBoard();
                boardLocked = false;
                if (!turnResult.enemyTurnStarted) this.finishActionIfNeeded(turnState, enemyList, party, battle);
              });
              return;
            }
            if (!selected) {
              selected = { row: tile.row, col: tile.col };
              drawSelection(tile.row, tile.col);
              return;
            }

            const from = selected;
            const to = { row: tile.row, col: tile.col };
            selected = undefined;
            clearSelection();
            const swapped = Match3System.swap(board, from, to);
            if (!swapped) {
              hint.setText('只能交换上下左右相邻棋子');
              const fromObject = tileObjects.get(`${from.row}:${from.col}`);
              const toObject = tileObjects.get(`${to.row}:${to.col}`);
              playInvalidTileFeedback(this, [fromObject, toObject].filter((item): item is Phaser.GameObjects.Image => Boolean(item)), hint);
              selected = to;
              drawSelection(to.row, to.col);
              return;
            }

            boardLocked = true;
            const fromObject = tileObjects.get(`${from.row}:${from.col}`);
            const toObject = tileObjects.get(`${to.row}:${to.col}`);
            const fromPoint = { row: from.row, col: from.col, x: startX + from.col * size, y: startY + from.row * size };
            const toPoint = { row: to.row, col: to.col, x: startX + to.col * size, y: startY + to.row * size };
            const matchedPoints = collectMatchedTilePoints(board, startX, startY, size);
            const result = Match3System.resolve(board, elements, Date.now());
            if (result.totalRemoved === 0) {
              Match3System.swap(board, to, from);
              hint.setText('未形成三消，本次交换无效');
              playInvalidTileFeedback(this, [fromObject, toObject].filter((item): item is Phaser.GameObjects.Image => Boolean(item)), hint);
              if (fromObject && toObject) {
                playSwapAnimation(this, fromObject, toObject, createSwapAnimationPlan(fromPoint, toPoint, true), () => {
                  boardLocked = false;
                  renderBoard();
                });
              } else {
                boardLocked = false;
                renderBoard();
              }
              return;
            }

            const target = firstAliveEnemy(enemyList);
            if (!target) return;
            const context = { element: board[to.row][to.col].element, totalRemoved: result.totalRemoved, comboCount: result.steps.length };
            gainPartyEnergyFromMatch(party, result.totalRemoved);
            const dmg = applyMatchDamage(hero, target, Math.max(1, result.totalRemoved / 3), getBuildDamageMultiplier(loadSave(), context), comboDamageMultiplier(result.steps.length));
            this.playAttackAnimation(target, enemyList, dmg, result.steps.length >= 3);
            const buildResult = applyMatchBuildEffects(loadSave(), context, party, enemyList);
            if (bossState) bossState.breakValue = Math.max(0, bossState.breakValue - result.totalRemoved * 5);
            const turnResult = this.consumeActionAndMaybeProgressTurn(turnState, turnText, party, enemyList, messageText, battleLog, hudLayer, battle, bossState);
            const actionLogs = [`${target.name}-${dmg}`, ...buildResult.logs, ...turnResult.logs];
            messageText.setText(this.messageText( actionLogs.join(' / ')));
            battleLog.pushMany(actionLogs);
            this.refreshBattleHud(party, enemyList, bossState, hudLayer);
            this.refreshSkillButtons(party, enemyList, battle, messageText, battleLog, hudLayer, skillLayer, turnState, turnText, bossState);
            this.showBossChargeTutorialIfNeeded(bossState);
            hint.setText(`Combo ${result.steps.length} · 消除 ${result.totalRemoved} 个棋子`);
            playClearFeedback(this, createClearFeedbackPlan(matchedPoints, result.steps.length, result.totalRemoved, colors[context.element]));
            playCombatJuice(this, createCombatJuicePlan('combo', { comboCount: result.steps.length, element: context.element }));
            const afterClear = () => {
              const dropPlan = createDropFillAnimationPlan(matchedPoints, board.length, board[0]?.length ?? 0, startX, startY, size);
              playDropFillAnimation(this, tileObjects, tileDecorations, dropPlan, () => {
                renderBoard();
                boardLocked = false;
                if (!turnResult.enemyTurnStarted) this.finishActionIfNeeded(turnState, enemyList, party, battle);
              });
            };
            const playClear = () => playClearAnimation(this, tileObjects, createClearAnimationPlan(matchedPoints), afterClear);
            if (fromObject && toObject) playSwapAnimation(this, fromObject, toObject, createSwapAnimationPlan(fromPoint, toPoint), playClear);
            else playClear();
          });
        const label = this.add.text(x, y + 1, visual.label, { fontSize: tile.specialType ? '13px' : '11px', color: '#fff4c7', fontStyle: 'bold', stroke: '#3a2417', strokeThickness: 3 }).setOrigin(0.5);
        const decorations: Phaser.GameObjects.GameObject[] = [glow, label];
        if (visual.ringColor) {
          const ring = this.add.circle(x, y, visual.displaySize * 0.58, 0xffffff, 0).setStrokeStyle(2, visual.ringColor, 0.95);
          this.tweens.add({ targets: ring, scale: 1.12, alpha: 0.55, duration: 520, yoyo: true, repeat: -1 });
          decorations.push(ring);
        }
        tileObject
          .on('pointerover', () => {
            if (boardLocked || !canPlayerAct(turnState)) return;
            tileObject.setDisplaySize(visual.displaySize * 1.08, visual.displaySize * 1.08);
            glow.setAlpha(0.38);
          })
          .on('pointerout', () => {
            tileObject.setDisplaySize(visual.displaySize, visual.displaySize);
            glow.setAlpha(0.2);
          });
        tileObjects.set(`${tile.row}:${tile.col}`, tileObject);
        tileDecorations.set(`${tile.row}:${tile.col}`, decorations);
      });
    };

    renderBoard();
  }

  private startTurnCountdown(turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, party: RuntimeUnit[], enemyList: RuntimeUnit[], messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, bossState: BossState | undefined, battle: any): void {
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (shouldEnterVictoryResult(enemyList) || party.every(unit => !unit.alive)) return;
        turnState.secondsRemaining = Math.max(0, turnState.secondsRemaining - 1);
        if (turnState.secondsRemaining > 0) {
          turnText.setText(turnHudText(turnState));
          return;
        }
        const turnAdvance = expireTurnTimer(turnState);
        turnText.setText(turnHudText(turnState));
        messageText.setText(this.messageText( '倒计时结束，敌人回合'));
        if (turnAdvance.shouldProgressEnemyTurn) this.startEnemyTurn(turnState, turnText, party, enemyList, messageText, battleLog, hudLayer, battle, bossState);
      }
    });
  }

  private consumeActionAndMaybeProgressTurn(turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, party: RuntimeUnit[], enemyList: RuntimeUnit[], messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, battle: any, bossState?: BossState): { logs: string[]; enemyTurnStarted: boolean } {
    const turnAdvance = consumePlayerAction(turnState);
    turnText.setText(turnHudText(turnState));
    if (!turnAdvance.shouldProgressEnemyTurn || shouldEnterVictoryResult(enemyList)) return { logs: [], enemyTurnStarted: false };
    this.startEnemyTurn(turnState, turnText, party, enemyList, messageText, battleLog, hudLayer, battle, bossState);
    return { logs: ['敌人回合'], enemyTurnStarted: true };
  }

  private startEnemyTurn(turnState: BattleTurnState, turnText: Phaser.GameObjects.Text, party: RuntimeUnit[], enemyList: RuntimeUnit[], messageText: Phaser.GameObjects.Text, battleLog: BattleLogPanel, hudLayer: Phaser.GameObjects.Container, battle: any, bossState?: BossState): void {
    turnText.setText(turnHudText(turnState));
    this.time.delayedCall(ENEMY_TURN_TRANSITION_MS, () => {
      const turnResult = progressPlayerActionTurn(enemyList, party, bossState);
      this.playEnemyActionAnimations(turnResult.actions, enemyList, party);
      completeEnemyTurn(turnState);
      turnText.setText(turnHudText(turnState));
      const enemyLogs = turnResult.logs.length ? turnResult.logs : ['敌人回合结束'];
      messageText.setText(this.messageText( enemyLogs.join(' / ')));
      battleLog.pushMany(enemyLogs);
      this.refreshBattleHud(party, enemyList, bossState, hudLayer);
      this.showBossChargeTutorialIfNeeded(bossState);
      this.finishActionIfNeeded(turnState, enemyList, party, battle);
    });
  }

  private finishActionIfNeeded(turnState: BattleTurnState, enemyList: RuntimeUnit[], party: RuntimeUnit[], battle: any): void {
    if (shouldEnterVictoryResult(enemyList)) {
      gameAudio.play('victory');
      this.win(loadSave(), battle, party);
      return;
    }
    if (party.every(unit => !unit.alive) || shouldFailByRoundLimit(turnState, false)) {
      gameAudio.play('defeat');
      this.scene.start('ResultScene', { title: 'Defeat', next: 'LobbyScene' });
    }
  }

  private playAttackAnimation(target: RuntimeUnit, enemyList: RuntimeUnit[], damage = 0, isCritical = false): void {
    gameAudio.play('attack');
    gameAudio.play('enemyHit');
    const targetPoint = this.enemyPoint(target, enemyList);
    playCardClashAttackEffect(this, createCardClashAttackPlan({ x: 215, y: BATTLE_LAYOUT.boardY }, targetPoint));
    this.playDamageNumber(targetPoint, damage, isCritical);
  }

  private playDamageNumber(point: { x: number; y: number }, damage: number, isCritical: boolean): void {
    if (damage <= 0) return;
    const plan = createDamageNumberPlan(point, damage, isCritical);
    const text = this.add.text(plan.x, plan.y - 32, plan.text, { fontSize: `${plan.fontSize}px`, color: plan.color, fontStyle: 'bold', stroke: '#3a1208', strokeThickness: 3 }).setOrigin(0.5).setDepth(30);
    this.tweens.add({ targets: text, y: text.y - plan.floatDistance, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => text.destroy() });
  }

  private playSkillAnimation(caster: RuntimeUnit, party: RuntimeUnit[], enemyList: RuntimeUnit[], skillId: string, damage: number, targetId?: string): void {
    const target = enemyList.find(enemy => enemy.id === targetId && enemy.alive) ?? firstAliveEnemy(enemyList);
    if (!target) return;
    const isCritical = damage > 0 && damage >= target.maxHp * 0.2;
    const element = this.skillElement(caster.id);
    playCombatJuice(this, createCombatJuicePlan('skill', { element, isCritical }));
    playDramaticSkillEffect(this, createDramaticSkillEffectPlan(this.partyPoint(caster, party), this.enemyPoint(target, enemyList), {
      element,
      skillName: this.skillDisplayName(skillId),
      damage,
      isCritical
    }));
  }

  private playSupportSkillAnimation(caster: RuntimeUnit, party: RuntimeUnit[], skillId: string, targetId?: string): void {
    const target = party.find(unit => unit.id === targetId && unit.alive) ?? caster;
    playSupportSkillEffect(this, createSupportSkillEffectPlan(this.partyPoint(caster, party), this.partyPoint(target, party), {
      element: this.skillElement(caster.id),
      skillName: this.skillDisplayName(skillId)
    }));
  }

  private skillElement(heroId: string): EffectElement {
    const map: Record<string, EffectElement> = {
      hero_sunwukong: 'karma',
      hero_yangjian: 'metal',
      hero_nezha: 'fire',
      hero_change: 'water',
      hero_yanwang: 'karma'
    };
    return map[heroId] ?? 'karma';
  }

  private skillDisplayName(skillId: string): string {
    const map: Record<string, string> = {
      skill_sunwukong_active_001: '大闹天宫',
      skill_yangjian_active_001: '法天象地',
      skill_nezha_active_001: '三头六臂',
      skill_change_active_001: '月桂回春',
      skill_yanwang_active_001: '生死簿'
    };
    return map[skillId] ?? '技能';
  }

  private playEnemyActionAnimations(actions: Array<{ type: string; enemyId: string; targetId?: string }>, enemyList: RuntimeUnit[], party: RuntimeUnit[]): void {
    actions.forEach(action => {
      const enemy = enemyList.find(unit => unit.id === action.enemyId && unit.alive) ?? enemyList.find(unit => unit.id === action.enemyId);
      const target = party.find(unit => unit.id === action.targetId) ?? party.find(unit => unit.alive);
      if (!enemy || !target || action.type !== 'attack') return;
      gameAudio.play('attack');
      playSkillEffect(this, createSkillEffectPlan(this.enemyPoint(enemy, enemyList), this.partyPoint(target, party)));
    });
  }

  private enemyPoint(target: RuntimeUnit, enemyList: RuntimeUnit[]): { x: number; y: number } {
    const aliveList = enemyList.filter(enemy => enemy.alive);
    const displayList = aliveList.length ? aliveList : enemyList;
    const index = Math.max(0, displayList.findIndex(enemy => enemy === target));
    return { x: enemySlotX(index, displayList.length), y: BATTLE_LAYOUT.enemySlotY - 10 };
  }

  private partyPoint(target: RuntimeUnit, party: RuntimeUnit[]): { x: number; y: number } {
    return { x: partySlotX(Math.max(0, party.findIndex(unit => unit === target))), y: BATTLE_LAYOUT.partyAreaY - 12 };
  }


  private showTutorialOnce(flag: 'first_match' | 'skill_ready' | 'boss_charge_break', message: string, context = {}): void {
    if (this.tutorialOverlayActive) return;
    const save = loadSave();
    if (!shouldShowTutorial(save, flag, context)) return;
    this.tutorialOverlayActive = true;
    const layout = createTutorialOverlayLayout(message);
    const backdrop = this.add.rectangle(215, 460, 430, 920, 0x000000, 0.58).setDepth(20);
    const panel = this.add.rectangle(215, layout.panelY, 350, layout.panelHeight, 0x3a2417, 0.96).setStrokeStyle(2, 0xd6b45a).setDepth(21);
    const text = this.add.text(215, layout.textY, wrapTutorialMessage(message), { fontSize: '16px', color: '#fff4c7', align: 'center', wordWrap: { width: layout.textWrapWidth }, lineSpacing: 8 }).setOrigin(0.5, 0).setDepth(22);
    const ok = this.add.text(215, layout.buttonY, '知道了', { fontSize: '18px', color: '#ffd27a', backgroundColor: '#6c3a1f', padding: { x: 22, y: 10 } }).setOrigin(0.5).setDepth(22).setInteractive({ useHandCursor: true });
    ok.on('pointerdown', () => {
      markTutorialFlag(save, flag);
      saveGame(save);
      backdrop.destroy();
      panel.destroy();
      text.destroy();
      ok.destroy();
      this.tutorialOverlayActive = false;
    });
  }

  private showBossChargeTutorialIfNeeded(bossState?: BossState): void {
    this.showTutorialOnce('boss_charge_break', 'Boss正在佛怒蓄力：尽快通过三消、特殊棋或技能削减Break，Break归零可打断并眩晕Boss。', { isBossCharging: bossState?.charging === true });
  }

  private win(save: ReturnType<typeof loadSave>, battle: any, party: RuntimeUnit[]): void {
    const reward = (enemies.rewardProfiles as any)[battle.rewardProfile] ?? enemies.rewardProfiles.normal_battle;
    save.run.foyuan += reward.foyuan ?? 0;
    if (reward.scroll) save.run.scrollsEarned += reward.scroll;
    savePartyHpToRun(save, party);
    saveGame(advanceNode(save));
    this.scene.start('ResultScene', { title: 'Victory', next: 'MapScene', rewardProfile: battle.rewardProfile, chapterComplete: battle.nodeType === 'boss' });
  }
}

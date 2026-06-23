import type Phaser from 'phaser';

export interface EffectPoint { x: number; y: number }

export type EffectElement = 'fire' | 'water' | 'wood' | 'metal' | 'karma';

export interface CombatProjectilePlan {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  duration: number;
  color: number;
  radius: number;
}

export interface CombatHitFlashPlan {
  x: number;
  y: number;
  radius: number;
  duration: number;
  color: number;
}

export interface ClashCardPlan {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  color: number;
  width: number;
  height: number;
  duration: number;
}

export interface AttackEffectPlan {
  projectile: CombatProjectilePlan;
  hitFlash: CombatHitFlashPlan;
}

export interface CardClashAttackPlan {
  attackerCard: ClashCardPlan;
  targetCard: ClashCardPlan;
  clashPoint: EffectPoint;
  hitFlash: CombatHitFlashPlan;
}

export interface SkillEffectPlan extends AttackEffectPlan {
  castAura: CombatHitFlashPlan;
}

export interface DramaticSkillEffectPlan extends SkillEffectPlan {
  element: EffectElement;
  totalDuration: number;
  liftDistance: number;
  screenFlashDuration: number;
  damageText: string;
  skillName: string;
  isCritical: boolean;
  trailColor: number;
  statusGlyph: string;
}

export interface SupportSkillEffectPlan {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  element: EffectElement;
  color: number;
  skillName: string;
  glyph: string;
  duration: number;
  auraRadius: number;
}

export interface EnemyThreatVisualState {
  lowHp: boolean;
  bossCharging: boolean;
  frameColor: number;
  frameAlpha: number;
  warningText: string;
  pulse: boolean;
}

export interface CombatJuicePlan {
  hitStopMs: number;
  shakeDuration: number;
  shakeIntensity: number;
  flashColor: number;
  overlayAlpha: number;
  overlayDuration: number;
}

export interface DamageNumberPlan {
  x: number;
  y: number;
  text: string;
  fontSize: number;
  color: string;
  floatDistance: number;
  duration: number;
}

const elementColors: Record<EffectElement, number> = {
  fire: 0xff6a2b,
  water: 0x76c7ff,
  wood: 0x8ad36d,
  metal: 0xffd86a,
  karma: 0xb47bff
};

const elementGlyphs: Record<EffectElement, string> = {
  fire: '火纹',
  water: '水波',
  wood: '青藤',
  metal: '金刃',
  karma: '咒印'
};

export function createEnemyThreatVisualState(hp: number, maxHp: number, bossCharging = false, intent?: 'attack' | 'heal' | 'shield' | 'control' | 'debuff'): EnemyThreatVisualState {
  const lowHp = maxHp > 0 && hp / maxHp <= 0.3;
  const intentText = intent === 'attack' ? '攻击' : intent === 'heal' ? '治疗' : intent === 'shield' ? '护盾' : intent === 'control' ? '控制' : intent === 'debuff' ? '干扰' : '';
  return {
    lowHp,
    bossCharging,
    frameColor: bossCharging ? 0x7f5cff : lowHp ? 0xff6a2b : 0xd6b45a,
    frameAlpha: bossCharging || lowHp || intentText ? 0.95 : 0.75,
    warningText: bossCharging ? '蓄力' : intentText || (lowHp ? '危' : ''),
    pulse: bossCharging || lowHp
  };
}

export function createDamageNumberPlan(point: EffectPoint, damage: number, isCritical = false): DamageNumberPlan {
  return {
    x: point.x,
    y: point.y,
    text: isCritical ? `暴击 -${damage}` : `-${damage}`,
    fontSize: isCritical ? 22 : 16,
    color: isCritical ? '#ff6a2b' : '#fff4c7',
    floatDistance: isCritical ? 42 : 30,
    duration: isCritical ? 760 : 620
  };
}

export function createCombatJuicePlan(type: 'combo' | 'skill' | 'bossCharge', options: { comboCount?: number; element?: EffectElement; isCritical?: boolean } = {}): CombatJuicePlan {
  const comboCount = options.comboCount ?? 1;
  const color = elementColors[options.element ?? 'karma'];
  if (type === 'skill') {
    return {
      hitStopMs: options.isCritical ? 130 : 95,
      shakeDuration: options.isCritical ? 170 : 130,
      shakeIntensity: options.isCritical ? 0.006 : 0.0045,
      flashColor: color,
      overlayAlpha: options.isCritical ? 0.24 : 0.18,
      overlayDuration: options.isCritical ? 260 : 210
    };
  }
  if (type === 'bossCharge') {
    return { hitStopMs: 90, shakeDuration: 220, shakeIntensity: 0.0048, flashColor: color, overlayAlpha: 0.26, overlayDuration: 360 };
  }
  const tier = Math.min(4, Math.max(1, comboCount));
  return { hitStopMs: 30 + tier * 10, shakeDuration: 70 + tier * 20, shakeIntensity: 0.0015 + tier * 0.00065, flashColor: 0xffd86a, overlayAlpha: 0.06 + tier * 0.025, overlayDuration: 130 + tier * 25 };
}

export function playCombatJuice(scene: Phaser.Scene, plan: CombatJuicePlan): void {
  if (plan.hitStopMs > 0) scene.time.timeScale = 0.72;
  scene.time.delayedCall(plan.hitStopMs, () => { scene.time.timeScale = 1; });
  scene.cameras.main.shake(plan.shakeDuration, plan.shakeIntensity);
  const overlay = scene.add.rectangle(215, 380, 430, 760, plan.flashColor, plan.overlayAlpha).setDepth(29);
  scene.tweens.add({ targets: overlay, alpha: 0, duration: plan.overlayDuration, ease: 'Sine.easeOut', onComplete: () => overlay.destroy() });
}

export function createAttackEffectPlan(from: EffectPoint, to: EffectPoint): AttackEffectPlan {
  return {
    projectile: { fromX: from.x, fromY: from.y, toX: to.x, toY: to.y, duration: 220, color: 0xffd27a, radius: 5 },
    hitFlash: { x: to.x, y: to.y, radius: 34, duration: 260, color: 0xffd27a }
  };
}

export function createCardClashAttackPlan(from: EffectPoint, to: EffectPoint): CardClashAttackPlan {
  const clashPoint = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 };
  return {
    attackerCard: { fromX: from.x, fromY: from.y, toX: clashPoint.x - 12, toY: clashPoint.y, color: 0xd95a2b, width: 34, height: 46, duration: 180 },
    targetCard: { fromX: to.x, fromY: to.y, toX: clashPoint.x + 12, toY: clashPoint.y, color: 0x8a55c7, width: 34, height: 46, duration: 180 },
    clashPoint,
    hitFlash: { x: clashPoint.x, y: clashPoint.y, radius: 38, duration: 240, color: 0xffd27a }
  };
}

export function createSkillEffectPlan(from: EffectPoint, to: EffectPoint): SkillEffectPlan {
  return {
    projectile: { fromX: from.x, fromY: from.y, toX: to.x, toY: to.y, duration: 300, color: 0xb47bff, radius: 8 },
    hitFlash: { x: to.x, y: to.y, radius: 48, duration: 320, color: 0xb47bff },
    castAura: { x: from.x, y: from.y, radius: 52, duration: 300, color: 0xffd27a }
  };
}

export function createDramaticSkillEffectPlan(
  from: EffectPoint,
  to: EffectPoint,
  options: { element?: EffectElement; skillName?: string; damage?: number; isCritical?: boolean } = {}
): DramaticSkillEffectPlan {
  const element = options.element ?? 'karma';
  const color = elementColors[element];
  return {
    projectile: { fromX: from.x, fromY: from.y - 18, toX: to.x, toY: to.y, duration: 520, color, radius: 8 },
    hitFlash: { x: to.x, y: to.y, radius: 58, duration: 320, color },
    castAura: { x: from.x, y: from.y, radius: 60, duration: 420, color },
    element,
    totalDuration: 1500,
    liftDistance: 30,
    screenFlashDuration: 200,
    damageText: options.damage === undefined ? '' : `-${options.damage}`,
    skillName: options.skillName ?? '技能',
    isCritical: options.isCritical ?? false,
    trailColor: color,
    statusGlyph: elementGlyphs[element]
  };
}

export function createSupportSkillEffectPlan(
  from: EffectPoint,
  to: EffectPoint,
  options: { element?: EffectElement; skillName?: string } = {}
): SupportSkillEffectPlan {
  const element = options.element ?? 'wood';
  const color = elementColors[element];
  return {
    fromX: from.x,
    fromY: from.y,
    toX: to.x,
    toY: to.y,
    element,
    color,
    skillName: options.skillName ?? '增益',
    glyph: element === 'wood' ? '回春' : element === 'metal' ? '护持' : elementGlyphs[element],
    duration: 720,
    auraRadius: 46
  };
}

function playProjectile(scene: Phaser.Scene, plan: CombatProjectilePlan, onComplete?: () => void): void {
  const orb = scene.add.circle(plan.fromX, plan.fromY, plan.radius, plan.color, 0.92).setDepth(16);
  scene.tweens.add({
    targets: orb,
    x: plan.toX,
    y: plan.toY,
    scale: 1.25,
    duration: plan.duration,
    ease: 'Sine.easeInOut',
    onComplete: () => {
      orb.destroy();
      onComplete?.();
    }
  });
}

function playParticleTrail(scene: Phaser.Scene, plan: CombatProjectilePlan, count = 9): void {
  for (let index = 0; index < count; index += 1) {
    const t = index / Math.max(1, count - 1);
    const x = plan.fromX + (plan.toX - plan.fromX) * t;
    const y = plan.fromY + (plan.toY - plan.fromY) * t;
    const particle = scene.add.circle(x, y, Math.max(2, plan.radius * (1 - t * 0.4)), plan.color, 0.42).setDepth(14);
    scene.tweens.add({ targets: particle, alpha: 0, scale: 0.25, duration: 460 + index * 25, ease: 'Sine.easeOut', onComplete: () => particle.destroy() });
  }
}

function playHitFlash(scene: Phaser.Scene, plan: CombatHitFlashPlan): void {
  const ring = scene.add.circle(plan.x, plan.y, 8, plan.color, 0).setStrokeStyle(4, plan.color, 0.95).setDepth(15);
  const spark = scene.add.text(plan.x, plan.y, '✦', { fontSize: '24px', color: '#fff4c7' }).setOrigin(0.5).setDepth(16);
  scene.tweens.add({ targets: ring, radius: plan.radius, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => ring.destroy() });
  scene.tweens.add({ targets: spark, scale: 1.7, alpha: 0, duration: plan.duration, ease: 'Back.easeOut', onComplete: () => spark.destroy() });
}

function playClashCard(scene: Phaser.Scene, plan: ClashCardPlan): Phaser.GameObjects.Rectangle {
  const card = scene.add.rectangle(plan.fromX, plan.fromY, plan.width, plan.height, plan.color, 0.96)
    .setStrokeStyle(2, 0xfff4c7, 0.9)
    .setDepth(17)
    .setAngle(plan.fromX < plan.toX ? -8 : 8);
  scene.tweens.add({ targets: card, x: plan.toX, y: plan.toY, angle: 0, scale: 1.12, duration: plan.duration, ease: 'Cubic.easeOut' });
  return card;
}

function playScreenFlash(scene: Phaser.Scene, duration: number): void {
  const flash = scene.add.rectangle(215, 460, 430, 920, 0xfff4df, 0.22).setDepth(30);
  scene.tweens.add({ targets: flash, alpha: 0, duration, ease: 'Sine.easeOut', onComplete: () => flash.destroy() });
}

function playStatusMorph(scene: Phaser.Scene, plan: DramaticSkillEffectPlan): void {
  const color = elementColors[plan.element];
  const panel = scene.add.rectangle(plan.hitFlash.x, plan.hitFlash.y, 76, 56, color, 0.16).setStrokeStyle(2, color, 0.75).setDepth(18);
  const glyph = scene.add.text(plan.hitFlash.x, plan.hitFlash.y, plan.statusGlyph, { fontSize: '15px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5).setDepth(19);
  scene.tweens.add({ targets: [panel, glyph], alpha: 0, scale: 1.18, duration: 520, ease: 'Sine.easeOut', onComplete: () => { panel.destroy(); glyph.destroy(); } });
}

function playDamageText(scene: Phaser.Scene, plan: DramaticSkillEffectPlan): void {
  if (!plan.damageText) return;
  const crit = plan.isCritical ? scene.add.text(plan.hitFlash.x - 8, plan.hitFlash.y - 54, '暴击', { fontSize: '16px', color: '#ffd700', fontStyle: 'bold' }).setOrigin(0.5).setDepth(20) : undefined;
  const damage = scene.add.text(plan.hitFlash.x + 8, plan.hitFlash.y - 36, plan.damageText, { fontSize: '26px', color: '#ffd700', fontStyle: 'bold', stroke: '#5a220b', strokeThickness: 3 }).setOrigin(0.5).setDepth(20);
  const label = scene.add.text(plan.hitFlash.x + 34, plan.hitFlash.y - 10, plan.skillName, { fontSize: '12px', color: '#fff4c7', backgroundColor: '#3a2417', padding: { x: 6, y: 2 } }).setOrigin(0.5).setDepth(20);
  scene.tweens.add({ targets: [damage, label, crit].filter(Boolean), y: '-=24', alpha: 0, duration: 760, ease: 'Cubic.easeOut', onComplete: () => { damage.destroy(); label.destroy(); crit?.destroy(); } });
}

function playCardKnockback(scene: Phaser.Scene, point: EffectPoint): void {
  const ghost = scene.add.rectangle(point.x, point.y, 76, 58, 0xffffff, 0.08).setStrokeStyle(2, 0xfff4c7, 0.55).setDepth(17);
  scene.tweens.add({ targets: ghost, x: point.x + 8, angle: 4, yoyo: true, repeat: 1, duration: 80, ease: 'Sine.easeInOut', onComplete: () => ghost.destroy() });
}

export function playAttackEffect(scene: Phaser.Scene, plan: AttackEffectPlan): void {
  playProjectile(scene, plan.projectile, () => {
    playHitFlash(scene, plan.hitFlash);
    playCardKnockback(scene, { x: plan.hitFlash.x, y: plan.hitFlash.y });
  });
}

export function playCardClashAttackEffect(scene: Phaser.Scene, plan: CardClashAttackPlan): void {
  const attackerCard = playClashCard(scene, plan.attackerCard);
  const targetCard = playClashCard(scene, plan.targetCard);
  scene.time.delayedCall(plan.attackerCard.duration, () => {
    playHitFlash(scene, plan.hitFlash);
    playCardKnockback(scene, { x: plan.hitFlash.x, y: plan.hitFlash.y });
    scene.tweens.add({ targets: [attackerCard, targetCard], alpha: 0, scale: 0.72, duration: 130, ease: 'Sine.easeIn', onComplete: () => {
      attackerCard.destroy();
      targetCard.destroy();
    } });
  });
}

export function playSkillEffect(scene: Phaser.Scene, plan: SkillEffectPlan): void {
  playHitFlash(scene, plan.castAura);
  playProjectile(scene, plan.projectile, () => {
    playHitFlash(scene, plan.hitFlash);
    playCardKnockback(scene, { x: plan.hitFlash.x, y: plan.hitFlash.y });
  });
}

export function playDramaticSkillEffect(scene: Phaser.Scene, plan: DramaticSkillEffectPlan): void {
  const casterCard = scene.add.rectangle(plan.castAura.x, plan.castAura.y, 64, 74, plan.trailColor, 0.18).setStrokeStyle(2, plan.trailColor, 0.8).setDepth(18);
  const aura = scene.add.circle(plan.castAura.x, plan.castAura.y, 18, plan.trailColor, 0).setStrokeStyle(3, plan.trailColor, 0.85).setDepth(17);
  scene.tweens.add({ targets: casterCard, y: plan.castAura.y - plan.liftDistance, scale: 1.08, duration: 260, ease: 'Cubic.easeOut' });
  scene.tweens.add({ targets: aura, radius: plan.castAura.radius, alpha: 0, duration: plan.castAura.duration, ease: 'Sine.easeOut', onComplete: () => aura.destroy() });
  scene.time.delayedCall(260, () => {
    playParticleTrail(scene, plan.projectile, 11);
    playProjectile(scene, plan.projectile, () => {
      playScreenFlash(scene, plan.screenFlashDuration);
      playHitFlash(scene, plan.hitFlash);
      playStatusMorph(scene, plan);
      playDamageText(scene, plan);
      playCardKnockback(scene, { x: plan.hitFlash.x, y: plan.hitFlash.y });
      scene.cameras.main.shake(120, 0.004);
    });
  });
  scene.time.delayedCall(plan.totalDuration, () => casterCard.destroy());
}

export function playSupportSkillEffect(scene: Phaser.Scene, plan: SupportSkillEffectPlan): void {
  const casterAura = scene.add.circle(plan.fromX, plan.fromY, 16, plan.color, 0).setStrokeStyle(3, plan.color, 0.8).setDepth(17);
  const beam = scene.add.line(0, 0, plan.fromX, plan.fromY, plan.toX, plan.toY, plan.color, 0.56).setOrigin(0).setLineWidth(4).setDepth(16);
  const targetAura = scene.add.circle(plan.toX, plan.toY, 12, plan.color, 0.12).setStrokeStyle(3, plan.color, 0.9).setDepth(18);
  const glyph = scene.add.text(plan.toX, plan.toY - 4, plan.glyph, { fontSize: '14px', color: '#fff4c7', fontStyle: 'bold', stroke: '#2d1b12', strokeThickness: 2 }).setOrigin(0.5).setDepth(19);
  const label = scene.add.text(plan.toX, plan.toY + 22, plan.skillName, { fontSize: '11px', color: '#fff4c7', backgroundColor: '#3a2417', padding: { x: 5, y: 2 } }).setOrigin(0.5).setDepth(19);

  scene.tweens.add({ targets: casterAura, radius: plan.auraRadius, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => casterAura.destroy() });
  scene.tweens.add({ targets: beam, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => beam.destroy() });
  scene.tweens.add({ targets: targetAura, radius: plan.auraRadius, alpha: 0, duration: plan.duration, ease: 'Sine.easeOut', onComplete: () => targetAura.destroy() });
  scene.tweens.add({ targets: [glyph, label], y: '-=14', alpha: 0, duration: plan.duration, ease: 'Cubic.easeOut', onComplete: () => { glyph.destroy(); label.destroy(); } });
}

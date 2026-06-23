import { describe, expect, test } from 'vitest';
import { createAttackEffectPlan, createCardClashAttackPlan, createCombatJuicePlan, createDamageNumberPlan, createDramaticSkillEffectPlan, createEnemyThreatVisualState, createSkillEffectPlan, createSupportSkillEffectPlan } from '../game/ui/CombatEffectAnimation';

describe('普通攻击和技能释放特效规划', () => {
  test('普通攻击使用卡片对碰方案', () => {
    const plan = createCardClashAttackPlan({ x: 40, y: 280 }, { x: 215, y: 150 });

    expect(plan.attackerCard).toMatchObject({ fromX: 40, fromY: 280 });
    expect(plan.targetCard).toMatchObject({ fromX: 215, fromY: 150 });
    expect(plan.clashPoint.x).toBeCloseTo(127.5);
    expect(plan.hitFlash.radius).toBeGreaterThan(20);
  });

  test('技能释放特效使用从释放者到目标的弹道', () => {
    const attack = createAttackEffectPlan({ x: 40, y: 280 }, { x: 215, y: 150 });
    const skill = createSkillEffectPlan({ x: 40, y: 660 }, { x: 215, y: 150 });

    expect(skill.projectile).toMatchObject({ fromX: 40, fromY: 660, toX: 215, toY: 150 });
    expect(skill.castAura.radius).toBeGreaterThan(attack.hitFlash.radius);
    expect(skill.projectile.duration).toBeGreaterThanOrEqual(attack.projectile.duration);
  });

  test('华丽技能占位特效控制在1.5秒并包含属性表现信息', () => {
    const skill = createDramaticSkillEffectPlan(
      { x: 80, y: 420 },
      { x: 215, y: 150 },
      { element: 'fire', skillName: '三头六臂', damage: 188, isCritical: true }
    );

    expect(skill.totalDuration).toBe(1500);
    expect(skill.liftDistance).toBe(30);
    expect(skill.screenFlashDuration).toBe(200);
    expect(skill.skillName).toBe('三头六臂');
    expect(skill.damageText).toBe('-188');
    expect(skill.isCritical).toBe(true);
    expect(skill.statusGlyph).toBe('火纹');
  });

  test('不同元素技能拥有差异化表现字样和颜色', () => {
    const fire = createDramaticSkillEffectPlan({ x: 80, y: 420 }, { x: 215, y: 150 }, { element: 'fire' });
    const water = createDramaticSkillEffectPlan({ x: 80, y: 420 }, { x: 215, y: 150 }, { element: 'water' });
    const wood = createDramaticSkillEffectPlan({ x: 80, y: 420 }, { x: 215, y: 150 }, { element: 'wood' });
    const metal = createDramaticSkillEffectPlan({ x: 80, y: 420 }, { x: 215, y: 150 }, { element: 'metal' });
    const karma = createDramaticSkillEffectPlan({ x: 80, y: 420 }, { x: 215, y: 150 }, { element: 'karma' });

    expect(fire.statusGlyph).toBe('火纹');
    expect(water.statusGlyph).toBe('水波');
    expect(wood.statusGlyph).toBe('青藤');
    expect(metal.statusGlyph).toBe('金刃');
    expect(karma.statusGlyph).toBe('咒印');
    expect(new Set([fire.trailColor, water.trailColor, wood.trailColor, metal.trailColor, karma.trailColor]).size).toBe(5);
  });

  test('友方技能特效使用从释放者到友方目标的增益光束', () => {
    const support = createSupportSkillEffectPlan(
      { x: 215, y: 580 },
      { x: 120, y: 580 },
      { element: 'wood', skillName: '月桂回春' }
    );

    expect(support).toMatchObject({ fromX: 215, fromY: 580, toX: 120, toY: 580 });
    expect(support.skillName).toBe('月桂回春');
    expect(support.glyph).toBe('回春');
    expect(support.duration).toBeGreaterThan(300);
  });

  test('敌人威胁状态在低血量、行动意图和Boss蓄力时给出表现层提示', () => {
    const normal = createEnemyThreatVisualState(80, 100, false, 'attack');
    const lowHp = createEnemyThreatVisualState(20, 100, false, 'shield');
    const charging = createEnemyThreatVisualState(80, 100, true, 'debuff');

    expect(normal).toMatchObject({ lowHp: false, warningText: '攻击' });
    expect(lowHp).toMatchObject({ lowHp: true, warningText: '护盾' });
    expect(lowHp.frameColor).toBe(0xff6a2b);
    expect(charging).toMatchObject({ bossCharging: true, warningText: '蓄力' });
    expect(charging.pulse).toBe(true);
  });

  test('伤害飘字表现会区分普通伤害和暴击伤害', () => {
    const normal = createDamageNumberPlan({ x: 200, y: 150 }, 88);
    const critical = createDamageNumberPlan({ x: 200, y: 150 }, 188, true);

    expect(normal.text).toBe('-88');
    expect(normal.fontSize).toBeLessThan(critical.fontSize);
    expect(critical.text).toBe('暴击 -188');
    expect(critical.color).toBe('#ff6a2b');
  });

  test('战斗爽感规划会随Combo和技能强度提升镜头震动与顿帧', () => {
    const combo = createCombatJuicePlan('combo', { comboCount: 4 });
    const skill = createCombatJuicePlan('skill', { element: 'fire', isCritical: true });
    const bossCharge = createCombatJuicePlan('bossCharge', { element: 'karma' });

    expect(combo.hitStopMs).toBe(70);
    expect(combo.shakeIntensity).toBeGreaterThan(0.003);
    expect(skill.hitStopMs).toBe(130);
    expect(skill.flashColor).toBe(0xff6a2b);
    expect(bossCharge.overlayAlpha).toBeGreaterThan(0.2);
  });
});

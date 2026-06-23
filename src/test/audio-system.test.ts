import { describe, expect, test } from 'vitest';
import { createSfxPlan, type SfxKey } from '../game/systems/AudioSystem';

describe('AudioSystem 音效规划', () => {
  test('为关键游戏反馈提供可播放的程序化音效方案', () => {
    const keys: SfxKey[] = ['button', 'battleStart', 'attack', 'skill', 'supportSkill', 'enemyHit', 'victory', 'defeat', 'purchase', 'notEnough', 'reward'];

    keys.forEach(key => {
      const plan = createSfxPlan(key);

      expect(plan.steps.length).toBeGreaterThan(0);
      expect(plan.steps.every(step => step.duration > 0)).toBe(true);
      expect(plan.masterGain).toBeGreaterThan(0);
      expect(plan.masterGain).toBeLessThanOrEqual(0.2);
    });
  });

  test('UI点击使用短促清脆音，货币不足使用低沉提示音', () => {
    const button = createSfxPlan('button');
    const notEnough = createSfxPlan('notEnough');

    expect(button.totalDuration).toBeLessThan(0.18);
    expect(button.steps[0].frequency).toBeGreaterThan(600);
    expect(notEnough.steps[0].frequency).toBeLessThan(260);
    expect(notEnough.totalDuration).toBeGreaterThan(button.totalDuration);
  });

  test('胜利音效上扬，失败音效下行', () => {
    const victory = createSfxPlan('victory');
    const defeat = createSfxPlan('defeat');

    expect(victory.steps[victory.steps.length - 1].frequency).toBeGreaterThan(victory.steps[0].frequency);
    expect(defeat.steps[defeat.steps.length - 1].frequency).toBeLessThan(defeat.steps[0].frequency);
  });

  test('治疗护盾类友方技能比攻击类技能更柔和', () => {
    const skill = createSfxPlan('skill');
    const supportSkill = createSfxPlan('supportSkill');

    expect(supportSkill.masterGain).toBeLessThan(skill.masterGain);
    expect(supportSkill.steps[0].waveform).toBe('sine');
    expect(skill.steps.some(step => step.waveform === 'sawtooth')).toBe(true);
  });
});

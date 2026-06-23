import { describe, expect, test } from 'vitest';
import { skillButtonStyle } from '../game/ui/SkillButtonStyle';

describe('主动技能按钮高亮', () => {
  test('能量满时高亮显示', () => {
    expect(skillButtonStyle(100)).toEqual({ alpha: 1, textColor: '#fff4c7', glow: true });
  });

  test('能量不足时非高亮显示', () => {
    expect(skillButtonStyle(99)).toEqual({ alpha: 0.48, textColor: '#6f6458', glow: false });
  });
});

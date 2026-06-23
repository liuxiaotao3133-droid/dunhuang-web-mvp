import { describe, expect, it, vi } from 'vitest';
import { createBattleLogPanel, sanitizeBattleLog, visibleBattleLogLineCount } from '../game/ui/BattleLogPanel';

function mockScene() {
  const textObject = { setText: vi.fn(), setOrigin: vi.fn().mockReturnThis() };
  return {
    textObject,
    add: {
      rectangle: vi.fn(() => ({ setStrokeStyle: vi.fn().mockReturnThis() })),
      text: vi.fn(() => textObject)
    }
  } as any;
}

describe('Battle log panel', () => {
  it('sanitizes battle log text', () => {
    expect(sanitizeBattleLog('  孙悟空   造成 76 伤害  ')).toBe('孙悟空 造成 76 伤害');
  });

  it('keeps recent logs and renders latest three lines when panel is taller', () => {
    const scene = mockScene();
    const panel = createBattleLogPanel(scene, 215, 606, 392, 58);
    panel.push('第一条');
    panel.push('第二条');
    panel.push('第三条');
    panel.push('第四条');
    expect(panel.lines()).toEqual(['第一条', '第二条', '第三条', '第四条']);
    expect(scene.textObject.setText).toHaveBeenLastCalledWith('第二条\n第三条\n第四条');
  });

  it('uses two lines for compact panel and three lines for expanded panel', () => {
    expect(visibleBattleLogLineCount(38)).toBe(2);
    expect(visibleBattleLogLineCount(58)).toBe(3);
  });
});

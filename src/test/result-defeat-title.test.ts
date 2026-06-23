import { describe, expect, test } from 'vitest';
import { resultTitleText } from '../game/ui/ResultTitleText';

describe('结算标题文案', () => {
  test('失败结算显示惜败', () => {
    expect(resultTitleText('Defeat')).toBe('惜败');
  });

  test('胜利结算保持胜利提示', () => {
    expect(resultTitleText('Victory')).toBe('Victory');
  });
});

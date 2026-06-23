import { describe, expect, test } from 'vitest';
import { createEventChoiceLayout } from '../game/ui/EventChoiceFlow';
import { estimateWrappedLineCount, wrapCjkText } from '../game/ui/TextLayout';

describe('EventChoiceFlow', () => {
  test('事件选项不在卡片内显示按钮，确认按钮固定在选项下方', () => {
    const layout = createEventChoiceLayout(2);

    expect(layout.optionButtonVisible).toBe(false);
    expect(layout.confirmButtonY).toBeGreaterThan(layout.cards[1].y + layout.cardHeight / 2);
  });

  test('中文长文本会按字符数强制换行', () => {
    const wrapped = wrapCjkText('这是一段很长的随机事件描述文字需要在边框内正常显示', 8);

    expect(wrapped).toContain('\n');
    expect(estimateWrappedLineCount('这是一段很长的随机事件描述文字需要在边框内正常显示', 8)).toBeGreaterThan(1);
  });
});

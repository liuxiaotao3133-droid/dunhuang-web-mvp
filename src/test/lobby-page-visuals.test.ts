import { describe, expect, test } from 'vitest';
import { createLobbyChapterVisualState, createLobbyNavVisualState } from '../game/ui/LobbyPageVisuals';

describe('LobbyPageVisuals', () => {
  test('活跃章节入口使用金色主城卡表现', () => {
    expect(createLobbyChapterVisualState(true)).toEqual({
      chapterBadge: '第一章',
      chapterTitle: '莫高窟 · 万象初醒',
      ctaLabel: '继续当前进度',
      accentColor: 0xd6b45a,
      glowColor: 0xffd27a,
      stampText: '行'
    });
  });

  test('新一局章节入口使用开启状态文案', () => {
    expect(createLobbyChapterVisualState(false)).toMatchObject({
      ctaLabel: '开始第一章',
      stampText: '启'
    });
  });

  test('大厅快捷入口拥有可读图标和标题', () => {
    expect(createLobbyNavVisualState('hero')).toEqual({ icon: '将', label: '英雄', color: 0xd95a2b });
    expect(createLobbyNavVisualState('map')).toEqual({ icon: '图', label: '地图', color: 0xd6b45a });
    expect(createLobbyNavVisualState('shop')).toEqual({ icon: '市', label: '商店', color: 0x56a66a });
  });
});

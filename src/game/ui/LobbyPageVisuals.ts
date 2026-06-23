export interface LobbyChapterVisualState {
  chapterBadge: string;
  chapterTitle: string;
  ctaLabel: string;
  accentColor: number;
  glowColor: number;
  stampText: string;
}

export interface LobbyNavVisualState {
  icon: string;
  label: string;
  color: number;
}

const navVisuals: Record<string, LobbyNavVisualState> = {
  hero: { icon: '将', label: '英雄', color: 0xd95a2b },
  map: { icon: '图', label: '地图', color: 0xd6b45a },
  shop: { icon: '市', label: '商店', color: 0x56a66a }
};

export function createLobbyChapterVisualState(hasStartedRun: boolean): LobbyChapterVisualState {
  return {
    chapterBadge: '第一章',
    chapterTitle: '莫高窟 · 万象初醒',
    ctaLabel: hasStartedRun ? '继续当前进度' : '开始第一章',
    accentColor: 0xd6b45a,
    glowColor: 0xffd27a,
    stampText: hasStartedRun ? '行' : '启'
  };
}

export function createLobbyNavVisualState(navId: string): LobbyNavVisualState {
  return navVisuals[navId] ?? navVisuals.map;
}

export interface ResultRewardVisualState {
  title: string;
  badge: string;
  accentColor: number;
  glowColor: number;
  dimmed: boolean;
}

export interface RarityRewardBadge {
  label: string;
  color: number;
}

export function createResultRewardVisualState(title?: string): ResultRewardVisualState {
  if (title === 'Defeat') {
    return {
      title: '本局结算',
      badge: '败',
      accentColor: 0x8f3a24,
      glowColor: 0x4a1a18,
      dimmed: true
    };
  }

  return {
    title: '胜利奖励',
    badge: '赏',
    accentColor: 0xffd27a,
    glowColor: 0xf6b73c,
    dimmed: false
  };
}

export function getRarityRewardBadge(rarity: string): RarityRewardBadge {
  if (rarity === 'legendary') return { label: '传说', color: 0xffd27a };
  if (rarity === 'epic') return { label: '史诗', color: 0xb778ff };
  if (rarity === 'rare') return { label: '稀有', color: 0x69a7ff };
  return { label: '普通', color: 0xf5e7c8 };
}

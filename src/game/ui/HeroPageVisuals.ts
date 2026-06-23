import type { ElementType } from '../types/GameTypes';

export interface HeroCardVisualState {
  elementLabel: string;
  titleColor: string;
  accentColor: number;
  glowColor: number;
  sealText: string;
}

const heroElementVisuals: Record<ElementType, HeroCardVisualState> = {
  fire: {
    elementLabel: '火',
    titleColor: '#ffd27a',
    accentColor: 0xd95a2b,
    glowColor: 0xff7a3d,
    sealText: '炎'
  },
  water: {
    elementLabel: '水',
    titleColor: '#d8ecff',
    accentColor: 0x4e8edb,
    glowColor: 0x79b7ff,
    sealText: '澜'
  },
  wood: {
    elementLabel: '木',
    titleColor: '#e4ffd9',
    accentColor: 0x56a66a,
    glowColor: 0x83e391,
    sealText: '生'
  },
  metal: {
    elementLabel: '金',
    titleColor: '#fff1b8',
    accentColor: 0xd6b45a,
    glowColor: 0xffd27a,
    sealText: '曜'
  },
  karma: {
    elementLabel: '业',
    titleColor: '#e6d4ff',
    accentColor: 0x8a55c7,
    glowColor: 0xb17cff,
    sealText: '冥'
  }
};

const roleLabels: Record<string, string> = {
  single_core_dps: '主C',
  aoe_dps: '群攻',
  sub_dps: '副C',
  chase: '追击',
  control: '控制',
  break_core: '破韧',
  armor_down: '破甲',
  burn: '灼烧',
  lifesteal: '吸血',
  heal: '治疗',
  shield: '护盾',
  team_defense: '团防',
  tank: '坦克',
  max_hp_down: '削血'
};

export function createHeroCardVisualState(element: ElementType): HeroCardVisualState {
  return heroElementVisuals[element];
}

export function getHeroRoleLabel(roles: string[]): string {
  const labels = roles.map(role => roleLabels[role]).filter(Boolean);
  return labels.length > 0 ? labels.join(' · ') : '神将';
}

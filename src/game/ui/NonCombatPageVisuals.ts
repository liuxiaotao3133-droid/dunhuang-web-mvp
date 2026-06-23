import type { CampfireChoice } from '../systems/CampfireSystem';

interface ShopItemVisualInput {
  type?: string;
  price: number;
  soldOut: boolean;
}

interface EventOptionVisualInput {
  cost?: { type?: string; value?: number };
  result?: { type?: string };
}

export function getShopItemVisual(item: ShopItemVisualInput): { badge: string; priceColor: string; alpha: number; stamp?: string } {
  if (item.soldOut) return { badge: '售', priceColor: '#888888', alpha: 0.48, stamp: '售罄' };
  if (item.type === 'consumable') return { badge: '药', priceColor: '#8a2f24', alpha: 1 };
  if (item.price >= 300) return { badge: '珍', priceColor: '#9a4ec8', alpha: 1 };
  return { badge: '法', priceColor: '#8a2f24', alpha: 1 };
}

export function getEventOptionRiskVisual(option: EventOptionVisualInput): { label: string; borderColor: number; glowColor: number } {
  if (option.cost?.type === 'team_hp_percent') return { label: '风险', borderColor: 0xb9412b, glowColor: 0xff6b3a };
  if (option.result?.type === 'start_hidden_elite' || option.result?.type === 'start_battle') return { label: '战斗', borderColor: 0x8a55c7, glowColor: 0xb17cff };
  if (option.result?.type === 'heal_team') return { label: '恢复', borderColor: 0x56a66a, glowColor: 0x83e391 };
  return { label: '机缘', borderColor: 0xd6b45a, glowColor: 0xffd27a };
}

export function getCampfireChoiceVisual(choice: CampfireChoice): { icon: string; subtitle: string; color: number } {
  const visuals: Record<CampfireChoice, { icon: string; subtitle: string; color: number }> = {
    heal: { icon: '✦', subtitle: '恢复全队生命', color: 0x56a66a },
    atk: { icon: '攻', subtitle: '提升本局攻击', color: 0xd95a2b },
    hp: { icon: '生', subtitle: '提升生命上限', color: 0xd6b45a },
    break: { icon: '破', subtitle: '更快击破Boss', color: 0x8a55c7 }
  };
  return visuals[choice];
}

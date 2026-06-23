import buildsConfig from '../config/builds.json';
import type { GameSave } from '../types/GameTypes';
import { addBuildToRun, getBuildChoices } from './BuildSystem';

export interface ShopItem {
  itemId: string;
  name: string;
  type: string;
  price: number;
  description?: string;
  buildId?: string;
  rarity?: string;
  result?: { rarityPool?: string[]; type?: string; value?: number; hpPct?: number };
}

export interface ShopOffer {
  profileId: string;
  priceMultiplier: number;
  refreshCost: number;
  refreshLimit: number;
  refreshCount: number;
  items: ShopItem[];
  soldOutItemIds: string[];
}

function seededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function pickWeighted<T extends { weight?: number }>(items: T[], random: () => number): T {
  const totalWeight = items.reduce((sum, item) => sum + (item.weight ?? 1), 0);
  let roll = random() * totalWeight;
  return items.find(item => {
    roll -= item.weight ?? 1;
    return roll <= 0;
  }) ?? items[items.length - 1];
}

function getItem(config: any, itemId: string): ShopItem {
  return config.items.find((item: ShopItem) => item.itemId === itemId);
}

interface ShopPoolEntry { itemId: string; weight?: number }

function collectPoolEntries(config: any, poolIds: string[]): ShopPoolEntry[] {
  return config.itemPools
    .filter((pool: any) => poolIds.includes(pool.poolId))
    .flatMap((pool: any) => pool.entries as ShopPoolEntry[]);
}

export function createShopOffer(config: any, profileId = 'chapter_01_default_shop', seed = Date.now(), refreshCount = 0): ShopOffer {
  const profile = config.shopProfiles[profileId];
  const random = seededRandom(seed);
  const selected = new Map<string, ShopItem>();

  for (const rule of profile.guaranteeRules ?? []) {
    if (rule.type !== 'at_least_one') continue;
    const pool = config.itemPools.find((itemPool: any) => itemPool.poolId === rule.poolId);
    const entry = pickWeighted(pool.entries as ShopPoolEntry[], random);
    selected.set(entry.itemId, getItem(config, entry.itemId));
  }

  const entries = collectPoolEntries(config, profile.poolIds);
  while (selected.size < profile.itemCount && selected.size < config.items.length) {
    const entry = pickWeighted(entries, random);
    selected.set(entry.itemId, getItem(config, entry.itemId));
  }

  const priceMultiplier = profile.priceMultiplier ?? 1;
  return {
    profileId,
    priceMultiplier,
    refreshCost: profileId === 'event_discount_shop' ? config.rules.discountShopRefreshCost : config.rules.refreshCost,
    refreshLimit: config.rules.refreshLimitPerShop,
    refreshCount,
    items: [...selected.values()].map(item => ({ ...item, price: Math.floor(item.price * priceMultiplier) })),
    soldOutItemIds: []
  };
}

export function purchaseShopItem(save: GameSave, offer: ShopOffer, itemId: string, seed = Date.now()): { ok: boolean; reason?: string; buildId?: string } {
  const item = offer.items.find(shopItem => shopItem.itemId === itemId);
  if (!item) return { ok: false, reason: 'item_not_found' };
  if (offer.soldOutItemIds.includes(itemId)) return { ok: false, reason: 'sold_out' };
  if (save.run.foyuan < item.price) return { ok: false, reason: 'not_enough_foyuan' };

  save.run.foyuan -= item.price;

  let buildId = item.buildId;
  if (item.type === 'build_random') {
    const rarityPool = item.result?.rarityPool ?? [item.rarity ?? 'common'];
    buildId = getBuildChoices((buildsConfig as any).builds, rarityPool, 1, seed)[0]?.id;
  }
  if (buildId) addBuildToRun(save, buildId);

  offer.soldOutItemIds.push(itemId);
  return { ok: true, buildId };
}

export function refreshShopOffer(save: GameSave, config: any, offer: ShopOffer, seed = Date.now()): { ok: boolean; reason?: string; offer: ShopOffer } {
  if (offer.refreshCount >= offer.refreshLimit) return { ok: false, reason: 'refresh_limit', offer };
  if (save.run.foyuan < offer.refreshCost) return { ok: false, reason: 'not_enough_foyuan', offer };

  save.run.foyuan -= offer.refreshCost;
  return { ok: true, offer: createShopOffer(config, offer.profileId, seed, offer.refreshCount + 1) };
}

import { describe, expect, test } from 'vitest';
import shopConfig from '../game/config/shop.json';
import { createInitialSave } from '../game/systems/SaveSystem';
import { createShopOffer, purchaseShopItem, refreshShopOffer } from '../game/systems/ShopSystem';

describe('ShopSystem', () => {
  test('生成5个不重复商品且包含至少一个消耗品', () => {
    const offer = createShopOffer(shopConfig, 'chapter_01_default_shop', 1);

    expect(offer.items).toHaveLength(5);
    expect(new Set(offer.items.map(item => item.itemId)).size).toBe(5);
    expect(offer.items.some(item => item.type === 'consumable' || item.type === 'consumable_or_hold')).toBe(true);
  });

  test('购买Build商品会扣除佛缘、写入Build并标记售罄', () => {
    const save = createInitialSave();
    save.run.foyuan = 500;
    const offer = createShopOffer(shopConfig, 'chapter_01_default_shop', 2);
    const buildItem = offer.items.find(item => item.type === 'build');
    expect(buildItem).toBeTruthy();

    const result = purchaseShopItem(save, offer, buildItem!.itemId, 3);

    expect(result.ok).toBe(true);
    expect(save.run.foyuan).toBe(500 - buildItem!.price);
    expect(save.run.builds).toContain(buildItem!.buildId);
    expect(offer.soldOutItemIds).toContain(buildItem!.itemId);
  });

  test('刷新商品扣除50佛缘并增加刷新次数', () => {
    const save = createInitialSave();
    save.run.foyuan = 200;
    const offer = createShopOffer(shopConfig, 'chapter_01_default_shop', 4);

    const refreshed = refreshShopOffer(save, shopConfig, offer, 5);

    expect(refreshed.ok).toBe(true);
    expect(save.run.foyuan).toBe(150);
    expect(refreshed.offer.refreshCount).toBe(1);
    expect(refreshed.offer.items).toHaveLength(5);
  });
});

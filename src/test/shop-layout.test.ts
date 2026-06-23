import { describe, expect, it } from 'vitest';
import { getLastShopItemBottom, getShopBottomButtonPositions, getShopItemY, getShopPanelBottom, SHOP_LAYOUT } from '../game/ui/ShopLayout';

describe('ShopLayout', () => {
  it('keeps five shop item cards separated with comfortable spacing', () => {
    const firstY = getShopItemY(0);
    const secondY = getShopItemY(1);
    expect(secondY - firstY).toBeGreaterThanOrEqual(SHOP_LAYOUT.itemCard.height + 18);
    expect(getLastShopItemBottom(5)).toBeLessThan(getShopPanelBottom() - 80);
  });

  it('places action buttons below shop item list without wasting bottom space', () => {
    const buttons = getShopBottomButtonPositions();
    expect(buttons.y).toBeGreaterThan(getLastShopItemBottom(5) + 44);
    expect(buttons.y + SHOP_LAYOUT.bottomButtonHeight / 2).toBeLessThanOrEqual(875);
  });

  it('keeps buy button inside each item card and away from description text', () => {
    const itemY = getShopItemY(0);
    const buyButtonTop = itemY + SHOP_LAYOUT.buyButton.yOffset - SHOP_LAYOUT.buyButton.height / 2;
    const cardBottom = itemY + SHOP_LAYOUT.itemCard.height / 2;
    expect(buyButtonTop).toBeGreaterThan(itemY);
    expect(itemY + SHOP_LAYOUT.buyButton.yOffset + SHOP_LAYOUT.buyButton.height / 2).toBeLessThanOrEqual(cardBottom - 4);
    expect(SHOP_LAYOUT.description.width).toBeLessThan(SHOP_LAYOUT.buyButton.x - SHOP_LAYOUT.description.x);
  });
});

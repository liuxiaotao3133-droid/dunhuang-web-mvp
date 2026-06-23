export const SHOP_LAYOUT = {
  titleY: 36,
  resourceY: 104,
  messageY: 132,
  panel: { x: 215, y: 478, width: 388, height: 690 },
  firstItemY: 178,
  itemGap: 116,
  itemCard: { x: 215, width: 370, height: 96 },
  badge: { x: 46, radius: 17 },
  nameX: 70,
  price: { x: 304, yOffset: -28, width: 92, height: 22 },
  description: { x: 70, yOffset: -2, width: 222 },
  buyButton: { x: 325, yOffset: 25, width: 74, height: 28, fontSize: 12 },
  bottomButtonsY: 842,
  bottomButtonWidth: 128,
  bottomButtonHeight: 40,
  bottomButtonFontSize: 14
} as const;

export function getShopItemY(index: number): number {
  return SHOP_LAYOUT.firstItemY + index * SHOP_LAYOUT.itemGap;
}

export function getShopBottomButtonPositions(): { refreshX: number; leaveX: number; y: number } {
  return { refreshX: 126, leaveX: 304, y: SHOP_LAYOUT.bottomButtonsY };
}

export function getShopPanelBottom(): number {
  return SHOP_LAYOUT.panel.y + SHOP_LAYOUT.panel.height / 2;
}

export function getLastShopItemBottom(itemCount: number): number {
  return getShopItemY(itemCount - 1) + SHOP_LAYOUT.itemCard.height / 2;
}

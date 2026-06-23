import { BaseScene } from './BaseScene';
import shop from '../config/shop.json';
import { advanceNode, loadSave, saveGame } from '../systems/SaveSystem';
import { createShopOffer, purchaseShopItem, refreshShopOffer, type ShopOffer } from '../systems/ShopSystem';
import { getButtonAssetKey } from '../ui/UIAssets';
import { getShopItemVisual } from '../ui/NonCombatPageVisuals';
import { getShopBottomButtonPositions, getShopItemY, SHOP_LAYOUT } from '../ui/ShopLayout';
import { gameAudio } from '../systems/AudioSystem';

export class ShopScene extends BaseScene {
  private offer?: ShopOffer;
  private message = '';

  constructor() { super('ShopScene'); }

  create(data: { profileId?: string } = {}): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.offer = createShopOffer(shop, data.profileId ?? 'chapter_01_default_shop');
    this.render();
  }

  private render(): void {
    this.children.removeAll();
    this.title('商店');
    const save = loadSave();
    const offer = this.offer ?? createShopOffer(shop, 'chapter_01_default_shop');
    this.offer = offer;

    this.add.rectangle(SHOP_LAYOUT.panel.x, SHOP_LAYOUT.panel.y, SHOP_LAYOUT.panel.width, SHOP_LAYOUT.panel.height, 0x2a160f, 0.54).setStrokeStyle(2, 0xd6b45a, 0.6);
    this.add.text(215, SHOP_LAYOUT.resourceY, `当前佛缘：${save.run.foyuan}   刷新：${offer.refreshCount}/${offer.refreshLimit}`, { fontSize: '15px', color: '#5f2419', fontStyle: 'bold' }).setOrigin(0.5);
    if (this.message) this.add.text(215, SHOP_LAYOUT.messageY, this.message, { fontSize: '13px', color: '#8a2f24' }).setOrigin(0.5);

    offer.items.forEach((item, index) => {
      const y = getShopItemY(index);
      const soldOut = offer.soldOutItemIds.includes(item.itemId);
      const visual = getShopItemVisual({ type: item.type, price: item.price, soldOut });
      this.add.image(SHOP_LAYOUT.itemCard.x, y, 'ui_card_shop').setDisplaySize(SHOP_LAYOUT.itemCard.width, SHOP_LAYOUT.itemCard.height).setAlpha(visual.alpha);
      this.add.circle(SHOP_LAYOUT.badge.x, y, SHOP_LAYOUT.badge.radius, soldOut ? 0x6f665c : 0x8a2f24, 0.85).setStrokeStyle(2, 0xffd27a, soldOut ? 0.25 : 0.75);
      this.add.text(SHOP_LAYOUT.badge.x, y, visual.badge, { fontSize: '14px', color: '#fff4c7', fontStyle: 'bold' }).setOrigin(0.5);
      this.add.text(SHOP_LAYOUT.nameX, y - 34, item.name, { fontSize: '15px', color: soldOut ? '#888888' : '#5f2419', fontStyle: 'bold' });
      this.add.text(SHOP_LAYOUT.description.x, y + SHOP_LAYOUT.description.yOffset, item.description ?? '', {
        fontSize: '12px',
        color: soldOut ? '#777777' : '#6b3b1f',
        lineSpacing: 4,
        wordWrap: { width: SHOP_LAYOUT.description.width, useAdvancedWrap: true }
      });
      this.add.rectangle(SHOP_LAYOUT.price.x, y + SHOP_LAYOUT.price.yOffset, SHOP_LAYOUT.price.width, SHOP_LAYOUT.price.height, 0xf4d890, soldOut ? 0.2 : 0.65).setStrokeStyle(1, 0x8a2f24, soldOut ? 0.15 : 0.45);
      this.add.text(SHOP_LAYOUT.price.x, y + SHOP_LAYOUT.price.yOffset, `${item.price}佛缘`, { fontSize: '12px', color: visual.priceColor, fontStyle: 'bold' }).setOrigin(0.5);
      if (soldOut) {
        this.add.text(SHOP_LAYOUT.buyButton.x, y + SHOP_LAYOUT.buyButton.yOffset, visual.stamp ?? '已售罄', { fontSize: '13px', color: '#8a2f24', fontStyle: 'bold' }).setOrigin(0.5).setAngle(-8);
      } else {
        this.smallButton(SHOP_LAYOUT.buyButton.x, y + SHOP_LAYOUT.buyButton.yOffset, '购买', () => this.buy(item.itemId), SHOP_LAYOUT.buyButton.width, SHOP_LAYOUT.buyButton.height, SHOP_LAYOUT.buyButton.fontSize);
      }
    });

    const bottomButtons = getShopBottomButtonPositions();
    this.smallButton(bottomButtons.refreshX, bottomButtons.y, `刷新-${offer.refreshCost}`, () => this.refreshOffer(), SHOP_LAYOUT.bottomButtonWidth, SHOP_LAYOUT.bottomButtonHeight, SHOP_LAYOUT.bottomButtonFontSize);
    this.smallButton(bottomButtons.leaveX, bottomButtons.y, '离开商店', () => {
      const currentSave = loadSave();
      saveGame(advanceNode(currentSave));
      this.scene.start('MapScene');
    }, SHOP_LAYOUT.bottomButtonWidth, SHOP_LAYOUT.bottomButtonHeight, SHOP_LAYOUT.bottomButtonFontSize, 'secondary');
  }

  private smallButton(x: number, y: number, label: string, onClick: () => void, width: number, height: number, fontSize: number, variant: 'primary' | 'secondary' = 'primary'): void {
    const bg = this.add.image(x, y, getButtonAssetKey(variant)).setDisplaySize(width, height).setInteractive({ useHandCursor: true });
    const text = this.add.text(x, y, label, { fontSize: `${fontSize}px`, color: '#fff4c7' }).setOrigin(0.5);
    const playAndClick = () => {
      gameAudio.play('button');
      onClick();
    };
    bg.on('pointerdown', playAndClick);
    text.setInteractive({ useHandCursor: true }).on('pointerdown', playAndClick);
  }

  private buy(itemId: string): void {
    const save = loadSave();
    const result = purchaseShopItem(save, this.offer!, itemId);
    if (!result.ok) {
      gameAudio.play('notEnough');
      this.message = result.reason === 'not_enough_foyuan' ? '货币不足，请获取更多货币' : '无法购买';
    } else {
      gameAudio.play('purchase');
      this.message = result.buildId ? `获得Build：${result.buildId}` : '购买成功';
      saveGame(save);
    }
    this.render();
  }

  private refreshOffer(): void {
    const save = loadSave();
    const result = refreshShopOffer(save, shop, this.offer!);
    if (!result.ok) {
      gameAudio.play('notEnough');
      this.message = result.reason === 'not_enough_foyuan' ? '佛缘不足，无法刷新' : '刷新次数已达上限';
    } else {
      gameAudio.play('reward');
      this.offer = result.offer;
      this.message = '商品已刷新';
      saveGame(save);
    }
    this.render();
  }
}

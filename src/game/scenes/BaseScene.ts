import Phaser from 'phaser';
import { GLOBAL_BACKGROUND_ASSET_KEY, getButtonAssetKey } from '../ui/UIAssets';
import { createCoverBackgroundLayout } from '../ui/BackgroundLayout';
import { createPageBackdropVisualState, createTextStyleToken, type PageBackdropKind } from '../ui/PageBackdropVisuals';
import { createMobileContentCameraScroll, createSceneViewport, type ViewportSpec } from '../ui/ResponsiveLayout';
import { gameAudio } from '../systems/AudioSystem';

export class BaseScene extends Phaser.Scene {
  protected viewport(): ViewportSpec {
    return createSceneViewport(this);
  }

  protected prepareResponsiveScene(): ViewportSpec {
    const viewport = this.viewport();
    const scroll = createMobileContentCameraScroll(viewport);
    this.cameras.main.setScroll(scroll.scrollX, scroll.scrollY);
    this.cameras.main.setSize(viewport.width, viewport.height);
    this.scale.once('resize', () => this.scene.restart());
    return viewport;
  }

  protected globalBackground(): Phaser.GameObjects.Image {
    const viewport = this.viewport();
    const texture = this.textures.get(GLOBAL_BACKGROUND_ASSET_KEY).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
    const layout = createCoverBackgroundLayout(texture.width, texture.height, viewport.width, viewport.height);
    const image = this.add.image(viewport.centerX, viewport.centerY, GLOBAL_BACKGROUND_ASSET_KEY).setDisplaySize(layout.width, layout.height);
    image.setScrollFactor(0);
    return image;
  }

  protected applyBackdrop(kind: PageBackdropKind = 'panel'): void {
    const viewport = this.viewport();
    const visual = createPageBackdropVisualState(kind);
    this.globalBackground();
    this.add.rectangle(viewport.centerX, viewport.centerY, viewport.width, viewport.height, 0x120907, visual.baseOverlayAlpha).setScrollFactor(0);
  }

  protected addFocusPanel(x: number, y: number, width: number, height: number, kind: PageBackdropKind = 'panel'): Phaser.GameObjects.Rectangle {
    const visual = createPageBackdropVisualState(kind);
    return this.add.rectangle(x, y, width, height, 0x120907, visual.focusPanelAlpha)
      .setStrokeStyle(1, 0xd6b45a, 0.35);
  }

  protected title(text: string, fontSize = '24px'): void {
    this.applyBackdrop('panel');
    this.add.image(215, 36, 'ui_title_bar').setDisplaySize(320, 64);
    this.add.text(215, 36, text, { ...createTextStyleToken('title'), fontSize }).setOrigin(0.5);
  }

  protected panel(x: number, y: number, width: number, height: number): Phaser.GameObjects.Image {
    return this.add.image(x, y, 'ui_panel_large').setDisplaySize(width, height);
  }

  protected button(x: number, y: number, label: string, onClick: () => void, variant: 'primary' | 'secondary' | 'disabled' = 'primary'): Phaser.GameObjects.Text {
    const buttonWidth = 240;
    const buttonHeight = 54;
    const pressedWidth = buttonWidth * 0.96;
    const pressedHeight = buttonHeight * 0.96;
    const bg = this.add.image(x, y, getButtonAssetKey(variant)).setDisplaySize(buttonWidth, buttonHeight);
    const text = this.add.text(x, y, label, {
      fontSize: '18px',
      color: variant === 'disabled' ? '#b8aa93' : '#fff4c7',
      fontStyle: 'bold',
      stroke: '#4a2514',
      strokeThickness: 2
    }).setOrigin(0.5);
    const hit = this.add.rectangle(x, y, 240, 56, 0x000000, 0.001).setInteractive({ useHandCursor: variant !== 'disabled' });
    if (variant !== 'disabled') {
      const restoreButtonSize = () => {
        bg.setDisplaySize(buttonWidth, buttonHeight);
        text.setScale(1);
      };
      hit.on('pointerover', () => bg.setTint(0xfff0b0));
      hit.on('pointerout', () => { bg.clearTint(); restoreButtonSize(); });
      hit.on('pointerdown', () => { bg.setDisplaySize(pressedWidth, pressedHeight); text.setScale(0.96); });
      hit.on('pointerup', () => {
        bg.clearTint();
        restoreButtonSize();
        gameAudio.play('button');
        onClick();
      });
      hit.on('pointerupoutside', restoreButtonSize);
      text.setInteractive({ useHandCursor: true }).on('pointerup', () => hit.emit('pointerup'));
    } else {
      bg.setAlpha(0.65);
      text.setAlpha(0.75);
    }
    return text;
  }

  protected fadeInPage(duration = 260): void {
    this.cameras.main.fadeIn(duration, 12, 7, 4);
  }
}

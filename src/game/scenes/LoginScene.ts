import { BaseScene } from './BaseScene';
import { createTextStyleToken } from '../ui/PageBackdropVisuals';
import { LOGIN_LAYOUT } from '../ui/PageLayout';

export class LoginScene extends BaseScene {
  constructor() { super('LoginScene'); }

  create(): void {
    this.prepareResponsiveScene();
    this.fadeInPage();
    this.applyBackdrop('login');
    this.add.rectangle(LOGIN_LAYOUT.logoPlate.x, LOGIN_LAYOUT.logoPlate.y, LOGIN_LAYOUT.logoPlate.width, LOGIN_LAYOUT.logoPlate.height, 0x120907, 0.18).setStrokeStyle(1, 0xd6b45a, 0.28);
    this.add.rectangle(215, 704, 430, 320, 0x120907, 0.42);
    const logo = this.add.image(215, 108, 'ui_logo_dunhuang').setDisplaySize(300, 107).setAlpha(0).setScale(0.92);
    this.tweens.add({ targets: logo, alpha: 1, scale: 1, y: 100, duration: 420, ease: 'Back.easeOut' });
    this.add.text(215, LOGIN_LAYOUT.subtitleY, '飞天壁画 · 神话三消 · Roguelike Build', createTextStyleToken('subtitle')).setOrigin(0.5);

    const agreed = { value: true };
    const warningText = this.add.text(215, LOGIN_LAYOUT.warningY, '', { fontSize: '13px', color: '#ffcf8a' }).setOrigin(0.5);
    const login = () => {
      if (!agreed.value) {
        warningText.setText('请先阅读并同意用户协议和隐私政策');
        this.tweens.add({ targets: warningText, alpha: { from: 1, to: 0.35 }, duration: 130, yoyo: true, repeat: 2 });
        return;
      }
      this.scene.start('LobbyScene');
    };
    const guestButton = this.createLoginButton(215, LOGIN_LAYOUT.buttonY[0], 'ui_btn_secondary_normal', '游客登录', login, 130);
    const phoneButton = this.createLoginButton(215, LOGIN_LAYOUT.buttonY[1], 'ui_btn_primary_normal', '手机号登录', login, 210);
    const wechatButton = this.createLoginButton(215, LOGIN_LAYOUT.buttonY[2], 'ui_btn_primary_normal', '微信登录', login, 290);

    const checkBox = this.add.rectangle(104, LOGIN_LAYOUT.agreementY, 18, 18, 0x000000, 0.18)
      .setStrokeStyle(2, 0xd6b45a)
      .setInteractive({ useHandCursor: true });
    const checkMark = this.add.text(104, LOGIN_LAYOUT.agreementY - 1, '✓', { fontSize: '20px', color: '#f5d48a', fontStyle: 'bold' }).setOrigin(0.5);
    const toggleAgreement = () => {
      agreed.value = !agreed.value;
      checkMark.setVisible(agreed.value);
      [guestButton, phoneButton, wechatButton].forEach(button => button.setAlpha(agreed.value ? 1 : 0.58));
      warningText.setText('');
    };
    checkBox.on('pointerup', toggleAgreement);
    checkMark.setInteractive({ useHandCursor: true }).on('pointerup', toggleAgreement);

    this.add.text(120, LOGIN_LAYOUT.agreementY, '我已阅读并同意《用户协议》和《隐私政策》', {
      fontSize: '13px',
      color: '#f6dfb3'
    }).setOrigin(0, 0.5);
    this.add.rectangle(36, LOGIN_LAYOUT.ageY, 43, 28, 0x1d0d09, 0.7).setStrokeStyle(1, 0xd6b45a);
    this.add.text(36, LOGIN_LAYOUT.ageY, '16+', { fontSize: '16px', color: '#f6dfb3', fontStyle: 'bold' }).setOrigin(0.5);
    this.add.text(230, LOGIN_LAYOUT.healthTextY, '抵制不良游戏，拒绝盗版游戏。适度游戏益脑，沉迷游戏伤身。', {
      fontSize: '10px',
      color: '#ecd7ad'
    }).setOrigin(0.5);
  }

  private createLoginButton(x: number, y: number, texture: string, label: string, onClick: () => void, delay = 0): Phaser.GameObjects.Container {
    const buttonWidth = LOGIN_LAYOUT.buttonSize.width;
    const buttonHeight = LOGIN_LAYOUT.buttonSize.height;
    const pressedWidth = buttonWidth * 0.96;
    const pressedHeight = buttonHeight * 0.96;
    const image = this.add.image(0, 0, texture).setDisplaySize(buttonWidth, buttonHeight);
    const text = this.add.text(0, 0, label, {
      fontSize: '25px',
      color: '#f9e8bd',
      fontStyle: 'bold',
      stroke: '#4a2514',
      strokeThickness: 3
    }).setOrigin(0.5);
    const hit = this.add.rectangle(0, 0, buttonWidth, buttonHeight + 4, 0x000000, 0.001)
      .setInteractive({ useHandCursor: true });
    const container = this.add.container(x, y + 14, [image, text, hit]).setAlpha(0);
    this.tweens.add({ targets: container, alpha: 1, y, duration: 260, delay, ease: 'Sine.easeOut' });
    const restoreButtonSize = () => {
      image.setDisplaySize(buttonWidth, buttonHeight);
      text.setScale(1);
    };
    hit.on('pointerover', () => image.setTint(0xfff0b0));
    hit.on('pointerdown', () => { image.setDisplaySize(pressedWidth, pressedHeight); text.setScale(0.96); });
    hit.on('pointerout', () => { image.clearTint(); restoreButtonSize(); });
    hit.on('pointerup', () => {
      image.clearTint();
      restoreButtonSize();
      onClick();
    });
    hit.on('pointerupoutside', restoreButtonSize);
    return container;
  }
}

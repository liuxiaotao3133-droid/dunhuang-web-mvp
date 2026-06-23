import { BaseScene } from './BaseScene';
import { preloadUIAssets } from '../ui/UIAssets';

export class BootScene extends BaseScene {
  constructor() { super('BootScene'); }
  preload(): void { preloadUIAssets(this); }
  create(): void { this.scene.start('LoginScene'); }
}

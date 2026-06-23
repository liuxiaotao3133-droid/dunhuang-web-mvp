import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { TILE_ASSETS, UI_ASSETS } from '../game/ui/UIAssets';

describe('game runtime stability config', () => {
  it('uses Canvas renderer to avoid WebGL framebuffer crashes on some browsers', () => {
    const main = fs.readFileSync(path.resolve(process.cwd(), 'src/main.ts'), 'utf8');
    expect(main).toContain('type: Phaser.CANVAS');
  });

  it('has a physical svg file for every preloaded UI asset', () => {
    const missing = UI_ASSETS.filter(key => !fs.existsSync(path.resolve(process.cwd(), 'public/assets/ui', `${key}.svg`)));
    expect(missing).toEqual([]);
  });

  it('has a physical png file for every preloaded tile asset', () => {
    const missing = TILE_ASSETS.filter(key => !fs.existsSync(path.resolve(process.cwd(), 'public/assets/tiles', `${key}.png`)));
    expect(missing).toEqual([]);
  });
});

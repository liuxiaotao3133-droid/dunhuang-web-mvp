import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const battleScenePath = path.resolve(__dirname, '../game/scenes/BattleScene.ts');
const source = fs.readFileSync(battleScenePath, 'utf8');

describe('battle HUD presentation and refresh', () => {
  it('does not render enemy or party HP/name summaries as floating text', () => {
    expect(source).not.toContain('const enemyText = this.add.text(215, 174, this.enemiesText');
    expect(source).not.toContain('const heroText = this.add.text(215, 246, this.partyText');
    expect(source).not.toContain('HP ${enemy.hp}/${enemy.maxHp}');
    expect(source).not.toContain('HP${unit.hp}/${unit.maxHp}');
  });

  it('refreshes battle HUD after combat state changes', () => {
    expect(source).toContain('private refreshBattleHud');
    expect(source.match(/this\.refreshBattleHud\(party, enemyList, bossState, hudLayer\)/g)?.length ?? 0).toBeGreaterThanOrEqual(4);
  });
});

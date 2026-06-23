import Phaser from 'phaser';

export interface BattleLogPanel {
  push(message: string): void;
  pushMany(messages: string[]): void;
  lines(): string[];
}

export function sanitizeBattleLog(message: string): string {
  return message.trim().replace(/\s+/g, ' ');
}

export function visibleBattleLogLineCount(height: number): number {
  return height >= 54 ? 3 : 2;
}

export function createBattleLogPanel(scene: Phaser.Scene, x: number, y: number, width: number, height: number): BattleLogPanel {
  const logs: string[] = [];
  const visibleLines = visibleBattleLogLineCount(height);
  scene.add.rectangle(x, y, width, height, 0x160d09, 0.78)
    .setStrokeStyle(1, 0xd6b45a, 0.75);
  const text = scene.add.text(x - width / 2 + 10, y - height / 2 + 6, '', {
    fontSize: '11px',
    color: '#fff4c7',
    wordWrap: { width: width - 20 },
    lineSpacing: 2
  }).setOrigin(0, 0);

  const render = () => {
    text.setText(logs.slice(-visibleLines).join('\n'));
  };

  return {
    push(message: string): void {
      const clean = sanitizeBattleLog(message);
      if (!clean) return;
      logs.push(clean);
      if (logs.length > 20) logs.splice(0, logs.length - 20);
      render();
    },
    pushMany(messages: string[]): void {
      messages.forEach(message => this.push(message));
    },
    lines(): string[] {
      return [...logs];
    }
  };
}

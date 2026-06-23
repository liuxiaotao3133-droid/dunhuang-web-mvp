export interface TutorialOverlayLayout {
  panelY: number;
  panelHeight: number;
  textY: number;
  buttonY: number;
  textWrapWidth: number;
}

export function wrapTutorialMessage(message: string, maxCharsPerLine = 12): string {
  const lines: string[] = [];
  for (let index = 0; index < message.length; index += maxCharsPerLine) {
    lines.push(message.slice(index, index + maxCharsPerLine));
  }
  return lines.join('\n');
}

export function createTutorialOverlayLayout(message: string): TutorialOverlayLayout {
  const wrapped = wrapTutorialMessage(message);
  const estimatedLines = wrapped.split('\n').length;
  const panelHeight = Math.max(210, Math.min(340, 130 + estimatedLines * 28));
  const panelY = 360;
  return {
    panelY,
    panelHeight,
    textY: panelY - panelHeight / 2 + 34,
    buttonY: panelY + panelHeight / 2 - 38,
    textWrapWidth: 292
  };
}

export function hasTutorialTextButtonGap(layout: TutorialOverlayLayout): boolean {
  return layout.buttonY - layout.textY >= 92;
}

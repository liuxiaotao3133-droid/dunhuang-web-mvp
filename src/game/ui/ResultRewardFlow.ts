export interface BuildChoiceCardLayout {
  y: number;
}

export interface BuildChoiceLayout {
  cardHeight: number;
  cards: BuildChoiceCardLayout[];
  cardButtonVisible: boolean;
  confirmButtonY: number;
}

export function shouldShowVictoryPromptBeforeBuildChoice(title: string, hasBuildChoice: boolean): boolean {
  return title === 'Victory' && hasBuildChoice;
}

export function createBuildChoiceLayout(count: number): BuildChoiceLayout {
  const cardHeight = 82;
  const startY = count >= 3 ? 356 : 360;
  const gap = 96;
  return {
    cardHeight,
    cards: Array.from({ length: count }, (_, index) => ({ y: startY + index * gap })),
    cardButtonVisible: false,
    confirmButtonY: 820
  };
}

export interface EventChoiceLayoutItem {
  y: number;
}

export interface EventChoiceLayout {
  cardHeight: number;
  cards: EventChoiceLayoutItem[];
  confirmButtonY: number;
  optionButtonVisible: boolean;
}

export function createEventChoiceLayout(count: number): EventChoiceLayout {
  const cardHeight = count >= 2 ? 90 : 112;
  const startY = count >= 2 ? 420 : 420;
  const gap = 106;
  return {
    cardHeight,
    cards: Array.from({ length: count }, (_, index) => ({ y: startY + index * gap })),
    confirmButtonY: 820,
    optionButtonVisible: false
  };
}

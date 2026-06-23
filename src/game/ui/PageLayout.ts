export interface RectSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export function rectBottom(rect: RectSpec): number {
  return rect.y + rect.height / 2;
}

export function rectTop(rect: RectSpec): number {
  return rect.y - rect.height / 2;
}

export function verticalGap(upper: RectSpec, lower: RectSpec): number {
  return rectTop(lower) - rectBottom(upper);
}

export const LOGIN_LAYOUT = {
  logoPlate: { x: 215, y: 106, width: 360, height: 132 },
  subtitleY: 166,
  warningY: 500,
  buttonY: [540, 608, 676],
  buttonSize: { width: 300, height: 54 },
  agreementY: 746,
  ageY: 884,
  healthTextY: 884
} as const;

export const LOBBY_LAYOUT = {
  titleY: 52,
  titleBar: { x: 215, y: 60, width: 360, height: 72 },
  chapterPanel: { x: 215, y: 254, width: 366, height: 300 },
  chapterButtonY: 338,
  navTitleY: 444,
  navY: 528,
  navLabelY: 592,
  restartButtonY: 742,
  clearButtonY: 812
} as const;

export const HERO_LAYOUT = {
  panel: { x: 215, y: 410, width: 394, height: 612 },
  subtitleY: 108,
  cardStartY: 198,
  cardGapY: 156,
  cardSize: { width: 158, height: 126 },
  noteY: 704,
  backButtonY: 830
} as const;

export const EVENT_LAYOUT = {
  storyPanel: { x: 215, y: 230, width: 380, height: 230 },
  titleY: 126,
  descriptionY: 216,
  hintY: 732
} as const;

export const CAMPFIRE_LAYOUT = {
  panel: { x: 215, y: 396, width: 380, height: 590 },
  introY: 142,
  fireY: 242,
  choiceY: [340, 420, 500, 580],
  choiceHeight: 64
} as const;

export const RESULT_LAYOUT = {
  panel: { x: 215, y: 414, width: 390, height: 560 },
  titleBadgeY: 104,
  rewardBoxY: 196,
  buildTitleY: 272,
  hintY: 744,
  simpleButtonY: 690,
  defeatButtonY: 690,
  victoryPromptPanelY: 450,
  victoryPromptButtonY: 548
} as const;

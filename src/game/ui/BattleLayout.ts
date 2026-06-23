export interface BattleAreaSpec {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BattleLayoutSpec {
  titleY: number;
  progressY: number;
  enemyAreaY: number;
  enemySlotY: number;
  partyAreaY: number;
  boardY: number;
  boardSize: number;
  turnHudY: number;
  hintY: number;
  battleLogY: number;
  battleLogHeight: number;
  skillY: number;
  buildTipY: number;
}

export const BATTLE_AREAS: Record<'levelInfo' | 'combat' | 'board' | 'skills' | 'systemButtons', BattleAreaSpec> = {
  levelInfo: { x: 10, y: 10, width: 410, height: 70 },
  combat: { x: 10, y: 88, width: 410, height: 300 },
  board: { x: 10, y: 400, width: 410, height: 300 },
  skills: { x: 10, y: 770, width: 410, height: 68 },
  systemButtons: { x: 10, y: 844, width: 410, height: 46 }
};

export const BATTLE_LAYOUT: BattleLayoutSpec = {
  titleY: 30,
  progressY: 58,
  enemyAreaY: 150,
  enemySlotY: 155,
  partyAreaY: 305,
  boardY: 535,
  boardSize: 40,
  turnHudY: 365,
  hintY: 693,
  battleLogY: 735,
  battleLogHeight: 58,
  skillY: 815,
  buildTipY: 880
};

export function shouldShowBattleAreaDebugOverlay(): boolean {
  return false;
}

export function battleProgressText(currentBattleIndex: number, totalBattleCount: number): string {
  return `战斗进度：${currentBattleIndex}/${totalBattleCount}`;
}

export function battleBoardStartX(centerX: number, size: number): number {
  return centerX - size * 3;
}

export function battleBoardStartY(centerY: number, size: number): number {
  return centerY - size * 3;
}

export function enemySlotX(index: number, total: number, centerX = 215): number {
  if (total <= 1) return centerX;
  const spacing = total === 2 ? 110 : 92;
  return centerX - ((total - 1) * spacing) / 2 + index * spacing;
}

export function partySlotX(index: number): number {
  return 43 + index * 86;
}

export function buildTipText(buildCount: number): string {
  if (buildCount <= 0) return 'Build提示：优先触发火/木/连锁组合，提升全队伤害！';
  return `增益效果：已获得 ${buildCount} 个Build，火/木/连锁组合更强。`;
}

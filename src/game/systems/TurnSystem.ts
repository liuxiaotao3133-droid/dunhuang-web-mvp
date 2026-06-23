export type BattleNodeType = 'battle' | 'elite' | 'boss' | string;
export type BattleTurnPhase = 'player' | 'enemy';

export const ENEMY_TURN_TRANSITION_MS = 500;

export interface BattleTurnState {
  round: number;
  actionsRemaining: number;
  maxRounds: number;
  secondsRemaining: number;
  phase: BattleTurnPhase;
}

export interface TurnAdvanceResult {
  shouldProgressEnemyTurn: boolean;
  reason: 'action_consumed' | 'actions_depleted' | 'timer_expired';
}

export const BASE_MAX_ROUNDS = 25;

export function maxRoundsForNodeType(nodeType: BattleNodeType): number {
  if (nodeType === 'elite') return BASE_MAX_ROUNDS + 3;
  if (nodeType === 'boss') return BASE_MAX_ROUNDS + 5;
  return BASE_MAX_ROUNDS;
}

export const PLAYER_ACTIONS_PER_TURN = 1;

export function createBattleTurnState(nodeType: BattleNodeType): BattleTurnState {
  return {
    round: 1,
    actionsRemaining: PLAYER_ACTIONS_PER_TURN,
    maxRounds: maxRoundsForNodeType(nodeType),
    secondsRemaining: 30,
    phase: 'player'
  };
}

export function canPlayerAct(state: BattleTurnState): boolean {
  return state.phase === 'player' && state.actionsRemaining > 0;
}

export function beginEnemyTurn(state: BattleTurnState): void {
  state.phase = 'enemy';
  state.actionsRemaining = 0;
  state.secondsRemaining = 0;
}

export function completeEnemyTurn(state: BattleTurnState): void {
  state.round += 1;
  state.actionsRemaining = PLAYER_ACTIONS_PER_TURN;
  state.secondsRemaining = 30;
  state.phase = 'player';
}

export function consumePlayerAction(state: BattleTurnState): TurnAdvanceResult {
  if (!canPlayerAct(state)) return { shouldProgressEnemyTurn: false, reason: 'action_consumed' };
  state.actionsRemaining = Math.max(0, state.actionsRemaining - 1);
  if (state.actionsRemaining > 0) return { shouldProgressEnemyTurn: false, reason: 'action_consumed' };
  beginEnemyTurn(state);
  return { shouldProgressEnemyTurn: true, reason: 'actions_depleted' };
}

export function expireTurnTimer(state: BattleTurnState): TurnAdvanceResult {
  if (state.phase !== 'player') return { shouldProgressEnemyTurn: false, reason: 'timer_expired' };
  beginEnemyTurn(state);
  return { shouldProgressEnemyTurn: true, reason: 'timer_expired' };
}

export function shouldFailByRoundLimit(state: BattleTurnState, enemiesDefeated: boolean): boolean {
  return !enemiesDefeated && state.round > state.maxRounds;
}

export function turnHudText(state: BattleTurnState): string {
  if (state.phase === 'enemy') return `敌人回合 · ${state.round}/${state.maxRounds}`;
  return `回合 ${state.round}/${state.maxRounds} · 行动 ${state.actionsRemaining}/${PLAYER_ACTIONS_PER_TURN} · ${state.secondsRemaining}s`;
}

import { createInitialSave } from './SaveSystem';
import type { GameSave } from '../types/GameTypes';

export type MapNodeState = 'done' | 'current' | 'locked';

export interface MapNodeViewModel {
  nodeId: string;
  index: number;
  state: MapNodeState;
  prefix: '✓' | '▶' | '·';
  color: string;
  alpha: number;
}

export function resetCurrentRun(save: GameSave): GameSave {
  const fresh = createInitialSave();
  return {
    ...fresh,
    profile: { ...save.profile },
    meta: { ...save.meta }
  };
}

export function createMapNodeViewModels(save: GameSave): MapNodeViewModel[] {
  return save.run.route.map((nodeId, index) => {
    const state: MapNodeState = index < save.run.currentNodeIndex ? 'done' : index === save.run.currentNodeIndex ? 'current' : 'locked';
    return {
      nodeId,
      index,
      state,
      prefix: state === 'done' ? '✓' : state === 'current' ? '▶' : '·',
      color: state === 'done' ? '#8ad36d' : state === 'current' ? '#ffd27a' : '#8b8172',
      alpha: state === 'done' ? 0.55 : state === 'current' ? 1 : 0.45
    };
  });
}

import type { GameSave } from '../types/GameTypes';
import { addBuildToRun, getBuildChoices, type BuildConfig } from './BuildSystem';

export interface EventApplyResult {
  nextScene: string;
  sceneData?: Record<string, unknown>;
  message: string;
  shouldAdvance: boolean;
}

interface EventOptionLike {
  result?: any;
  cost?: any;
}

export function applyEventOption(save: GameSave, option: EventOptionLike, builds: BuildConfig[], seed = Date.now()): EventApplyResult {
  applyCost(save, option.cost);
  const result = option.result;
  if (!result) return { nextScene: 'MapScene', message: '事件结束', shouldAdvance: true };

  switch (result.type) {
    case 'gain_currency':
      gainCurrency(save, result.currency, result.amount ?? 0);
      return { nextScene: 'MapScene', message: `获得${result.amount ?? 0}${result.currency === 'scroll' ? '敦煌残卷' : '佛缘'}`, shouldAdvance: true };
    case 'gain_random_build': {
      const count = result.count ?? 1;
      const choices = getBuildChoices(builds, result.rarityPool ?? ['common'], count, seed);
      choices.forEach(build => addBuildToRun(save, build.id));
      return { nextScene: 'MapScene', message: `获得${choices.length}个Build`, shouldAdvance: true };
    }
    case 'build_choice':
      return {
        nextScene: 'ResultScene',
        sceneData: { title: '事件奖励', next: 'MapScene', buildChoice: { rarityPool: result.rarityPool, count: result.choiceCount ?? 3 } },
        message: '获得Build三选一',
        shouldAdvance: true
      };
    case 'open_shop':
      return { nextScene: 'ShopScene', sceneData: { profileId: result.shopProfile }, message: '打开事件商店', shouldAdvance: false };
    case 'start_battle':
      return { nextScene: 'BattleScene', message: '进入事件战斗', shouldAdvance: false };
    case 'start_hidden_elite':
      save.run.route[save.run.currentNodeIndex] = result.battleId;
      return { nextScene: 'BattleScene', message: '隐藏精英出现', shouldAdvance: false };
    case 'heal_team':
    case 'gain_team_stat':
    case 'gain_hero_stat':
    case 'gain_buff':
    case 'gain_debuff':
    case 'gain_team_shield':
    case 'random_result':
      return { nextScene: 'MapScene', message: '获得事件效果', shouldAdvance: true };
    default:
      return { nextScene: 'MapScene', message: '事件结束', shouldAdvance: true };
  }
}

function gainCurrency(save: GameSave, currency: string, amount: number): void {
  if (currency === 'scroll') {
    save.run.scrollsEarned += amount;
    return;
  }
  save.run.foyuan += amount;
}

function applyCost(save: GameSave, cost?: any): void {
  if (!cost) return;
  if (cost.type === 'foyuan') save.run.foyuan = Math.max(0, save.run.foyuan - (cost.amount ?? 0));
}

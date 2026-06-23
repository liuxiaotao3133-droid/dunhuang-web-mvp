import heroes from '../config/heroes.json';
import { advanceNode } from './SaveSystem';
import type { GameSave, RuntimeUnit } from '../types/GameTypes';

export type CampfireChoice = 'heal' | 'atk' | 'hp' | 'break';

const buffByChoice: Record<Exclude<CampfireChoice, 'heal'>, string> = {
  atk: 'atk_10',
  hp: 'hp_10',
  break: 'break_20'
};

export function applyRunBuffsToParty(party: RuntimeUnit[], save: GameSave): RuntimeUnit[] {
  const buffs = save.run.campfireBuffs ?? [];

  for (const unit of party) {
    const savedHp = save.run.teamHp[unit.id];
    if (savedHp !== undefined) unit.hp = Math.max(0, Math.min(unit.maxHp, savedHp));

    for (const buff of buffs) {
      if (buff === 'atk_10') unit.atk = Math.floor(unit.atk * 1.1);
      if (buff === 'hp_10') {
        const hpRate = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
        unit.maxHp = Math.floor(unit.maxHp * 1.1);
        unit.hp = Math.max(1, Math.floor(unit.maxHp * hpRate));
      }
    }
  }

  return party;
}

export function applyCampfireChoice(save: GameSave, choice: CampfireChoice): { ok: boolean; save: GameSave; message: string } {
  if (choice === 'heal') {
    for (const hero of heroes.heroes) {
      const currentHp = save.run.teamHp[hero.id] ?? hero.stats.hp;
      const recovered = Math.floor(hero.stats.hp * 0.5);
      save.run.teamHp[hero.id] = Math.min(hero.stats.hp, currentHp + recovered);
    }
    return { ok: true, save: advanceNode(save), message: '全队恢复50%最大生命' };
  }

  save.run.campfireBuffs ??= [];
  save.run.campfireBuffs.push(buffByChoice[choice]);
  return { ok: true, save: advanceNode(save), message: '强化已生效，仅当前局有效' };
}

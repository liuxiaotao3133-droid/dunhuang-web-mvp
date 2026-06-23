import enemies from '../config/enemies.json';
import type { GameSave, RuntimeUnit } from '../types/GameTypes';

export const SAVE_KEY = 'dunhuang_wanxiang_guixu_web_mvp_save';

export function createInitialSave(): GameSave {
  return {
    meta: { version: '0.1.0', updatedAt: new Date(0).toISOString() },
    profile: {
      clearedChapters: [],
      scrolls: 0,
      unlockedHeroes: ['hero_sunwukong', 'hero_yangjian', 'hero_nezha', 'hero_change', 'hero_yanwang'],
      unlockedBuilds: [],
      tutorialFlags: {}
    },
    run: {
      active: true,
      chapterId: 'chapter_01',
      currentNodeIndex: 0,
      route: [...enemies.route],
      foyuan: 0,
      scrollsEarned: 0,
      builds: [],
      teamHp: {}
    }
  };
}

export function advanceNode(save: GameSave): GameSave {
  return { ...save, run: { ...save.run, currentNodeIndex: Math.min(save.run.currentNodeIndex + 1, save.run.route.length - 1) } };
}

export function loadSave(storage: Storage = localStorage): GameSave {
  const raw = storage.getItem(SAVE_KEY);
  if (!raw) return createInitialSave();
  try { return JSON.parse(raw) as GameSave; } catch { return createInitialSave(); }
}

export function savePartyHpToRun(save: GameSave, party: RuntimeUnit[]): GameSave {
  for (const unit of party) {
    save.run.teamHp[unit.id] = unit.alive ? unit.hp : 0;
  }
  return save;
}

export function saveGame(save: GameSave, storage: Storage = localStorage): void {
  storage.setItem(SAVE_KEY, JSON.stringify({ ...save, meta: { ...save.meta, updatedAt: new Date().toISOString() } }));
}

export type ElementType = 'fire' | 'water' | 'wood' | 'metal' | 'karma';

export interface CombatantStats {
  hp: number;
  atk: number;
  def: number;
  energyMax?: number;
}

export interface RuntimeStatus {
  id: string;
  turns: number;
  value?: number;
}

export interface RuntimeUnit {
  id: string;
  name: string;
  maxHp: number;
  hp: number;
  atk: number;
  def: number;
  energy: number;
  shield: number;
  alive: boolean;
  statuses: RuntimeStatus[];
  position?: string;
  actionCountdown?: number;
  breakValue?: number;
}

export interface GameSave {
  meta: { version: string; updatedAt: string };
  profile: {
    clearedChapters: string[];
    scrolls: number;
    unlockedHeroes: string[];
    unlockedBuilds: string[];
    tutorialFlags: Record<string, boolean>;
  };
  run: {
    active: boolean;
    chapterId: string;
    currentNodeIndex: number;
    route: string[];
    foyuan: number;
    scrollsEarned: number;
    builds: string[];
    teamHp: Record<string, number>;
    bossSubMechanicId?: string;
    campfireBuffs?: string[];
  };
}

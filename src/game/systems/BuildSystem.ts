import buildsConfig from '../config/builds.json';
import type { ElementType, GameSave, RuntimeUnit } from '../types/GameTypes';

export interface BuildConfig {
  id: string;
  name: string;
  rarity: string;
  weight?: number;
  description?: string;
  trigger?: string;
  condition?: Record<string, any>;
  effect?: Record<string, any>;
  maxStack?: number;
  diminishing?: number[];
}

export interface MatchBuildContext {
  element: ElementType;
  totalRemoved: number;
  comboCount: number;
}

export interface BuildEffectResult {
  logs: string[];
}

function seededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

export function getBuildChoices(builds: BuildConfig[], rarityPool: string[], count: number, seed = Date.now()): BuildConfig[] {
  const random = seededRandom(seed);
  const pool = builds.filter(build => rarityPool.includes(build.rarity));
  const choices: BuildConfig[] = [];
  const usedIds = new Set<string>();

  while (choices.length < count && usedIds.size < pool.length) {
    const available = pool.filter(build => !usedIds.has(build.id));
    const totalWeight = available.reduce((sum, build) => sum + (build.weight ?? 1), 0);
    let roll = random() * totalWeight;
    const selected = available.find(build => {
      roll -= build.weight ?? 1;
      return roll <= 0;
    }) ?? available[available.length - 1];

    usedIds.add(selected.id);
    choices.push(selected);
  }

  return choices;
}

export function addBuildToRun(save: GameSave, buildId: string): GameSave {
  save.run.builds.push(buildId);
  return save;
}

function buildById(buildId: string): BuildConfig | undefined {
  return (buildsConfig.builds as BuildConfig[]).find(build => build.id === buildId);
}

function archetypesForBuild(build: BuildConfig | undefined): string[] {
  const tags = ((build as any)?.tags ?? []) as string[];
  const archetypes: string[] = [];
  if (tags.includes('fire') || tags.includes('burn')) archetypes.push('火系');
  if (tags.includes('combo')) archetypes.push('连消');
  if (tags.includes('shield') || tags.includes('defense') || tags.includes('survival') || tags.includes('heal')) archetypes.push('生存');
  if (tags.includes('debuff') || tags.includes('control')) archetypes.push('诅咒');
  return archetypes;
}

export function buildArchetypeHint(save: GameSave, candidateBuildId: string): string {
  const ownedArchetypes = new Set(save.run.builds.flatMap(id => archetypesForBuild(buildById(id))));
  const candidateArchetypes = archetypesForBuild(buildById(candidateBuildId));
  const matched = candidateArchetypes.find(archetype => ownedArchetypes.has(archetype));
  return matched ? `推荐：与你当前${matched}流派适配` : '';
}

function buildStackCount(save: GameSave, buildId: string): number {
  return save.run.builds.filter(id => id === buildId).length;
}

function effectiveStackSum(build: BuildConfig, count: number): number {
  const maxStack = build.maxStack ?? count;
  return Array.from({ length: Math.min(count, maxStack) }, (_, index) => build.diminishing?.[index] ?? 1).reduce((sum, value) => sum + value, 0);
}

function ownedBuilds(save: GameSave): Array<{ build: BuildConfig; count: number; stackSum: number }> {
  const uniqueIds = [...new Set(save.run.builds)];
  return uniqueIds.flatMap(id => {
    const build = buildById(id);
    if (!build) return [];
    const count = buildStackCount(save, id);
    return [{ build, count, stackSum: effectiveStackSum(build, count) }];
  });
}

export function getBuildDamageMultiplier(save: GameSave, context: MatchBuildContext): number {
  return ownedBuilds(save).reduce((multiplier, { build, stackSum }) => {
    if (build.id === 'build_common_001' && context.element === 'fire' && context.totalRemoved >= 3) {
      return multiplier * (1 + (build.effect?.value ?? 0) * stackSum);
    }
    if (build.id === 'build_epic_002' && context.comboCount >= (build.condition?.combo ?? 3)) {
      return multiplier * (1 + (build.effect?.value ?? 0) * stackSum);
    }
    return multiplier;
  }, 1);
}

export function applyMatchBuildEffects(save: GameSave, context: MatchBuildContext, party: RuntimeUnit[], enemies: RuntimeUnit[]): BuildEffectResult {
  const result: BuildEffectResult = { logs: [] };

  for (const { build, stackSum } of ownedBuilds(save)) {
    if (build.id === 'build_common_003' && context.element === 'wood' && context.totalRemoved >= 3) {
      const rate = (build.effect?.value ?? 0) * stackSum;
      for (const unit of party.filter(hero => hero.alive)) {
        unit.hp = Math.min(unit.maxHp, unit.hp + Math.floor(unit.maxHp * rate));
      }
      result.logs.push('月桂新芽：全队回复');
    }

    if (build.id === 'build_common_006' && context.comboCount >= (build.condition?.combo ?? 2)) {
      const value = Math.floor((build.effect?.value ?? 0) * stackSum);
      for (const unit of party.filter(hero => hero.alive)) {
        unit.energy = Math.min(100, unit.energy + value);
      }
      result.logs.push(`连珠小成：全队能量+${value}`);
    }

    if (build.id === 'build_epic_001' && context.totalRemoved >= (build.condition?.minPieces ?? 5)) {
      const value = Math.floor((build.effect?.value ?? 0) * stackSum);
      const target = party.find(hero => hero.alive);
      if (target) target.energy = Math.min(100, target.energy + value);
      result.logs.push(`五色归元：能量+${value}`);
    }

    if (build.id === 'build_legendary_001' && context.comboCount >= (build.condition?.minCombo ?? 4)) {
      for (const unit of party.filter(hero => hero.alive)) {
        unit.energy = Math.min(100, unit.energy + (build.effect?.energy ?? 0));
      }
      for (const enemy of enemies.filter(unit => unit.alive && unit.breakValue !== undefined)) {
        enemy.breakValue = Math.max(0, (enemy.breakValue ?? 0) - (build.effect?.breakDamage ?? 0));
      }
      result.logs.push('万象归墟：全队回能并削减Break');
    }
  }

  return result;
}

import heroesConfig from '../config/heroes.json';
import { dealDamage } from './BattleSystem';
import type { RuntimeUnit } from '../types/GameTypes';
import type { BattleTurnState } from './TurnSystem';
import { applyStatus } from './StatusSystem';

export function shouldSkillConsumeTurnAction(_state: BattleTurnState): boolean {
  return false;
}

interface SkillResult {
  success: boolean;
  reason?: 'not_enough_energy' | 'skill_not_found' | 'caster_dead';
  damages: Array<{ targetId: string; damage: number }>;
  statuses: Array<{ targetId: string; statusId: string; turns: number }>;
  supportTargets: string[];
}

export function shouldPlayEnemySkillAnimation(result: SkillResult): boolean {
  return result.damages.some(item => item.damage > 0);
}

export function skillAnimationTargetId(result: SkillResult): string | undefined {
  return result.damages.find(item => item.damage > 0)?.targetId;
}

export function shouldPlaySupportSkillAnimation(result: SkillResult): boolean {
  return result.damages.every(item => item.damage <= 0) && result.supportTargets.length > 0;
}

export function supportSkillAnimationTargetId(result: SkillResult): string | undefined {
  return result.supportTargets[0];
}

function findSkill(skillId: string): any | undefined {
  return (heroesConfig.skills as any[]).find(skill => skill.id === skillId);
}

function targetsFor(effectTarget: string | undefined, caster: RuntimeUnit, allies: RuntimeUnit[], enemies: RuntimeUnit[], skill?: any): RuntimeUnit[] {
  switch (effectTarget) {
    case 'all_enemies':
      return enemies.filter(unit => unit.alive);
    case 'selected_ally':
    case 'single_ally':
      return [allies.filter(unit => unit.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0] ?? caster];
    case 'random_enemies': {
      const [min, max] = skill?.targetCountRange ?? [1, 1];
      const aliveEnemies = enemies.filter(unit => unit.alive);
      const count = Math.min(max ?? min, aliveEnemies.length);
      return aliveEnemies.slice(0, count);
    }
    case 'selected_enemy':
    case 'current_target':
    default:
      return enemies.find(unit => unit.alive) ? [enemies.find(unit => unit.alive)!] : [];
  }
}

export function castActiveSkill(caster: RuntimeUnit, allies: RuntimeUnit[], enemies: RuntimeUnit[], skillId: string): SkillResult {
  const skill = findSkill(skillId);
  if (!skill) return { success: false, reason: 'skill_not_found', damages: [], statuses: [], supportTargets: [] };
  if (!caster.alive) return { success: false, reason: 'caster_dead', damages: [], statuses: [], supportTargets: [] };
  const energyCost = skill.energyCost ?? 100;
  if (caster.energy < energyCost) return { success: false, reason: 'not_enough_energy', damages: [], statuses: [], supportTargets: [] };

  caster.energy -= energyCost;
  const result: SkillResult = { success: true, damages: [], statuses: [], supportTargets: [] };

  for (const effect of skill.effects ?? []) {
    if (effect.type === 'damage') {
      for (const target of targetsFor(effect.target ?? skill.targetType, caster, allies, enemies, skill)) {
        const energyBeforeDamage = caster.energy;
        const damage = dealDamage(caster, target, effect.damageMultiplier ?? 1);
        caster.energy = energyBeforeDamage;
        result.damages.push({ targetId: target.id, damage });
      }
    }

    if (effect.type === 'apply_status') {
      for (const target of targetsFor(effect.target ?? skill.targetType, caster, allies, enemies, skill)) {
        applyStatus(target, { id: effect.statusId, turns: effect.duration ?? 1, value: effect.value, sourceAtk: caster.atk });
        result.statuses.push({ targetId: target.id, statusId: effect.statusId, turns: effect.duration ?? 1 });
        if (allies.some(ally => ally.id === target.id) && !result.supportTargets.includes(target.id)) result.supportTargets.push(target.id);
      }
    }

    if (effect.type === 'random_chase') {
      const target = enemies.find(unit => unit.alive);
      if (target) {
        const energyBeforeDamage = caster.energy;
        const damage = dealDamage(caster, target, effect.damageMultiplier ?? 1);
        caster.energy = energyBeforeDamage;
        result.damages.push({ targetId: target.id, damage });
      }
    }

    if (effect.type === 'heal_by_target_max_hp') {
      for (const target of targetsFor(effect.target ?? skill.targetType, caster, allies, enemies, skill)) {
        target.hp = Math.min(target.maxHp, target.hp + Math.floor(target.maxHp * effect.value));
        if (!result.supportTargets.includes(target.id)) result.supportTargets.push(target.id);
      }
    }

    if (effect.type === 'shield_by_caster_max_hp') {
      for (const target of targetsFor(effect.target ?? skill.targetType, caster, allies, enemies, skill)) {
        target.shield += Math.floor(caster.maxHp * effect.value);
        if (!result.supportTargets.includes(target.id)) result.supportTargets.push(target.id);
      }
    }
  }

  return result;
}

import type { RuntimeStatus, RuntimeUnit } from '../types/GameTypes';

interface StatusApplyInput extends RuntimeStatus {
  sourceAtk?: number;
}

export interface StatusProcessResult {
  logs: string[];
}

const originalMaxHp = new WeakMap<RuntimeUnit, number>();

function rememberOriginalMaxHp(unit: RuntimeUnit): number {
  const existing = originalMaxHp.get(unit);
  if (existing) return existing;
  originalMaxHp.set(unit, unit.maxHp);
  return unit.maxHp;
}

export function applyStatus(unit: RuntimeUnit, status: StatusApplyInput): void {
  if (status.id === 'burn' && status.sourceAtk !== undefined && (status.value ?? 0) < 1) {
    status.value = Math.floor(status.sourceAtk * (status.value ?? 0.2));
  }

  if (status.id === 'max_hp_down') {
    const baseMaxHp = rememberOriginalMaxHp(unit);
    const reductionRate = Math.min(status.value ?? 0, 0.3);
    const hpRate = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
    unit.maxHp = Math.floor(baseMaxHp * (1 - reductionRate));
    unit.hp = Math.max(1, Math.min(unit.maxHp, Math.floor(unit.maxHp * hpRate)));
  }

  const existing = unit.statuses.find(item => item.id === status.id);
  if (existing) {
    existing.turns = Math.max(existing.turns, status.turns);
    existing.value = status.value ?? existing.value;
    return;
  }
  unit.statuses.push({ id: status.id, turns: status.turns, value: status.value });
}

export function canAct(unit: RuntimeUnit): boolean {
  return unit.alive && !unit.statuses.some(status => status.id === 'stun');
}

export function effectiveDef(unit: RuntimeUnit): number {
  const armorBreak = unit.statuses
    .filter(status => status.id === 'armor_break' || status.id === 'armor_down_flat')
    .reduce((sum, status) => sum + (status.value ?? 0), 0);
  const maxReduction = Math.floor(unit.def * 0.6);
  return Math.max(0, unit.def - Math.min(armorBreak, maxReduction));
}

function restoreMaxHpIfNeeded(unit: RuntimeUnit): void {
  if (unit.statuses.some(status => status.id === 'max_hp_down')) return;
  const baseMaxHp = originalMaxHp.get(unit);
  if (!baseMaxHp || unit.maxHp === baseMaxHp) return;
  const hpRate = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
  unit.maxHp = baseMaxHp;
  unit.hp = Math.max(1, Math.min(unit.maxHp, Math.floor(unit.maxHp * hpRate)));
  originalMaxHp.delete(unit);
}

export function processTurnEndStatuses(units: RuntimeUnit[]): StatusProcessResult {
  const result: StatusProcessResult = { logs: [] };

  for (const unit of units.filter(item => item.alive)) {
    for (const status of unit.statuses) {
      if (status.id === 'burn') {
        const damage = Math.floor(status.value ?? unit.maxHp * 0.01);
        const shieldDamage = Math.min(unit.shield, damage);
        unit.shield -= shieldDamage;
        unit.hp = Math.max(0, unit.hp - (damage - shieldDamage));
        unit.alive = unit.hp > 0;
        result.logs.push(`${unit.name}受到灼烧${damage}`);
      }

      if (status.id === 'regen') {
        const heal = Math.floor(unit.maxHp * (status.value ?? 0.05));
        unit.hp = Math.min(unit.maxHp, unit.hp + heal);
        result.logs.push(`${unit.name}持续回血${heal}`);
      }

      status.turns -= 1;
    }

    unit.statuses = unit.statuses.filter(status => status.turns > 0);
    restoreMaxHpIfNeeded(unit);
  }

  return result;
}

import enemiesConfig from '../config/enemies.json';
import { calculateDamage } from './BattleSystem';
import type { RuntimeUnit } from '../types/GameTypes';

export interface BossState {
  turn: number;
  cooldownTurns: number;
  charging: boolean;
  breakValue: number;
  breakMax: number;
  subMechanicId: string;
  shieldTriggered: boolean;
}

export interface BossTurnResult {
  action: 'idle' | 'stunned' | 'charge_started' | 'charge_executed' | 'charge_interrupted';
  damages: Array<{ targetId: string; damage: number }>;
  actions: Array<{ enemyId: string; type: 'attack'; targetId: string; value: number; note: string }>;
  notes: string[];
}

const bossConfig = (enemiesConfig.enemyBaseStats as any).boss_yehuo_mofo;
const subMechanics = bossConfig.randomSubMechanicPool.pool as Array<{ mechanicId: string; name: string; type: string }>;

export function selectBossSubMechanic(seed = Date.now()): { mechanicId: string; name: string; type: string } {
  return subMechanics[Math.abs(seed) % subMechanics.length];
}

export function createBossState(subMechanicId = selectBossSubMechanic().mechanicId): BossState {
  return {
    turn: 0,
    cooldownTurns: bossConfig.mainMechanic.cooldownTurns,
    charging: false,
    breakValue: 100,
    breakMax: 100,
    subMechanicId,
    shieldTriggered: false
  };
}

function hasStatus(unit: RuntimeUnit, statusId: string): boolean {
  return unit.statuses.some(status => status.id === statusId && status.turns > 0);
}

function addStatus(unit: RuntimeUnit, statusId: string, turns: number, value?: number): void {
  const existing = unit.statuses.find(status => status.id === statusId);
  if (existing) {
    existing.turns = Math.max(existing.turns, turns);
    existing.value = value ?? existing.value;
    return;
  }
  unit.statuses.push({ id: statusId, turns, value });
}

function tickStatus(unit: RuntimeUnit, statusId: string): void {
  const status = unit.statuses.find(item => item.id === statusId);
  if (!status) return;
  status.turns -= 1;
  if (status.turns <= 0) unit.statuses = unit.statuses.filter(item => item !== status);
}

const frontlineHeroIds = ['hero_yangjian', 'hero_yanwang'];

function randomFrontlineAliveHero(party: RuntimeUnit[], rng = Math.random): RuntimeUnit | undefined {
  const frontlineHeroes = party.filter(unit => unit.alive && frontlineHeroIds.includes(unit.id));
  if (frontlineHeroes.length > 0) return frontlineHeroes[Math.floor(rng() * frontlineHeroes.length)];
  const aliveHeroes = party.filter(unit => unit.alive);
  if (aliveHeroes.length === 0) return undefined;
  return aliveHeroes[Math.floor(rng() * aliveHeroes.length)];
}

export function progressBossTurn(boss: RuntimeUnit, party: RuntimeUnit[], state: BossState, rng = Math.random): BossTurnResult {
  const result: BossTurnResult = { action: 'idle', damages: [], actions: [], notes: [] };

  if (!boss.alive) return result;

  if (hasStatus(boss, 'stun')) {
    tickStatus(boss, 'stun');
    result.action = 'stunned';
    result.notes.push('Boss眩晕，本回合跳过行动');
    return result;
  }

  if (state.charging) {
    if (state.breakValue <= 0) {
      state.charging = false;
      state.turn = 0;
      state.breakValue = state.breakMax;
      addStatus(boss, 'stun', 1);
      result.action = 'charge_interrupted';
      result.notes.push('佛怒蓄力被Break打断，Boss眩晕1回合');
      return result;
    }

    const main = bossConfig.mainMechanic;
    for (const target of party.filter(unit => unit.alive)) {
      const baseDamage = calculateDamage({ atk: boss.atk, multiplier: main.damageMultiplier, defenderDef: target.def });
      const extraDamage = target.hp / target.maxHp < 0.3
        ? calculateDamage({ atk: boss.atk, multiplier: main.executeBonus.extraDamageMultiplier, defenderDef: target.def })
        : 0;
      const damage = baseDamage + extraDamage;
      const shieldDamage = Math.min(target.shield, damage);
      target.shield -= shieldDamage;
      target.hp = Math.max(0, target.hp - (damage - shieldDamage));
      target.alive = target.hp > 0;
      result.damages.push({ targetId: target.id, damage });
    }

    state.charging = false;
    state.turn = 0;
    result.action = 'charge_executed';
    result.notes.push('Boss释放佛怒蓄力');
    return result;
  }

  state.turn += 1;

  if (state.subMechanicId === 'boss_sub_shield_enhance' && !state.shieldTriggered && boss.hp / boss.maxHp <= 0.5) {
    boss.shield += Math.floor(boss.maxHp * 0.1);
    state.shieldTriggered = true;
    result.notes.push('业障护体触发，Boss获得护盾');
  }

  if (state.turn >= state.cooldownTurns) {
    state.charging = true;
    result.action = 'charge_started';
    result.notes.push('Boss开始佛怒蓄力');
    return result;
  }

  const target = randomFrontlineAliveHero(party, rng);
  if (target) {
    const damage = calculateDamage({ atk: boss.atk, multiplier: 1, defenderDef: target.def });
    const shieldDamage = Math.min(target.shield, damage);
    target.shield -= shieldDamage;
    target.hp = Math.max(0, target.hp - (damage - shieldDamage));
    target.alive = target.hp > 0;
    result.damages.push({ targetId: target.id, damage });
    result.actions.push({ enemyId: boss.id, type: 'attack', targetId: target.id, value: damage, note: `${boss.name}攻击${target.name}-${damage}` });
    result.notes.push(`${boss.name}攻击${target.name}-${damage}`);
  }
  return result;
}

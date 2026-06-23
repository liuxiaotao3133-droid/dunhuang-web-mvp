import enemiesConfig from '../config/enemies.json';
import type { RuntimeUnit } from '../types/GameTypes';
import { canAct, effectiveDef, processTurnEndStatuses } from './StatusSystem';
import { progressBossTurn, type BossState } from './BossSystem';

export interface DamageInput {
  atk: number;
  multiplier: number;
  comboMultiplier?: number;
  buildMultiplier?: number;
  statusMultiplier?: number;
  randomFactor?: number;
  defenderDef: number;
}

export function calculateDamage(input: DamageInput): number {
  const raw = input.atk * input.multiplier * (input.comboMultiplier ?? 1) * (input.buildMultiplier ?? 1) * (input.statusMultiplier ?? 1) * (input.randomFactor ?? 1);
  const defenseRate = input.defenderDef / (input.defenderDef + 200);
  const finalDamage = Math.floor(raw * (1 - defenseRate));
  return Math.max(finalDamage, Math.floor(input.atk * 0.1));
}

export function gainEnergyFromDamage(damage: number, killed: boolean): number {
  if (killed) return 100;
  return Math.floor(damage * 0.1);
}

export function comboDamageMultiplier(comboCount: number): number {
  if (comboCount >= 3) return 1.5;
  if (comboCount >= 2) return 1.2;
  return 1;
}

export function createUnit(id: string, name: string, stats: { hp: number; atk: number; def: number }): RuntimeUnit {
  return { id, name, maxHp: stats.hp, hp: stats.hp, atk: stats.atk, def: stats.def, energy: 0, shield: 0, alive: true, statuses: [] };
}

export function applyMatchDamage(attacker: RuntimeUnit, defender: RuntimeUnit, multiplier: number, buildMultiplier: number, comboMultiplier = 1): number {
  const damage = calculateDamage({ atk: attacker.atk, multiplier, comboMultiplier, buildMultiplier, defenderDef: effectiveDef(defender) });
  const shieldDamage = Math.min(defender.shield, damage);
  const hpDamage = damage - shieldDamage;
  defender.shield -= shieldDamage;
  defender.hp = Math.max(0, defender.hp - hpDamage);
  defender.alive = defender.hp > 0;
  if (attacker.alive) attacker.energy = Math.min(100, attacker.energy + gainEnergyFromDamage(damage, !defender.alive));
  if (defender.alive) defender.energy = Math.min(100, defender.energy + gainEnergyFromDamage(hpDamage, false));
  return damage;
}

export function dealDamage(attacker: RuntimeUnit, defender: RuntimeUnit, multiplier = 1): number {
  return applyMatchDamage(attacker, defender, multiplier, 1, 1);
}

export function gainPartyEnergyFromMatch(party: RuntimeUnit[], removedCount: number): number {
  const value = Math.floor(removedCount * 2);
  party.filter(unit => unit.alive).forEach(unit => {
    unit.energy = Math.min(100, unit.energy + value);
  });
  return value;
}

export function createEnemiesForBattle(battle: any, enemyBaseStats: Record<string, any>): RuntimeUnit[] {
  return (battle.enemies ?? []).flatMap((enemyRef: any) => {
    const enemyCfg = enemyBaseStats[enemyRef.enemyId];
    const count = enemyRef.count ?? 1;
    return Array.from({ length: count }, (_, index) => {
      const enemy = createUnit(enemyRef.enemyId, enemyCfg.name, enemyCfg);
      enemy.position = enemyRef.positions?.[index] ?? enemyRef.positions?.[0];
      enemy.actionCountdown = enemyCfg.baseCountdown ?? 3;
      return enemy;
    });
  });
}

export function firstAliveEnemy(enemies: RuntimeUnit[]): RuntimeUnit | undefined {
  return enemies.find(enemy => enemy.alive);
}

export function allEnemiesDefeated(enemies: RuntimeUnit[]): boolean {
  return enemies.every(enemy => !enemy.alive);
}

export function shouldEnterVictoryResult(enemies: RuntimeUnit[]): boolean {
  return enemies.length > 0 && allEnemiesDefeated(enemies);
}

export interface EnemyActionResult {
  actions: Array<{ enemyId: string; type: 'attack' | 'heal' | 'shield' | 'control' | 'debuff'; targetId?: string; value?: number; note: string }>;
}

function enemyConfig(enemy: RuntimeUnit): any {
  return (enemiesConfig.enemyBaseStats as any)[enemy.id] ?? {};
}

function lowestHpRateEnemy(enemies: RuntimeUnit[]): RuntimeUnit | undefined {
  return enemies.filter(unit => unit.alive).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
}

const frontlineHeroIds = ['hero_yangjian', 'hero_yanwang'];

function randomFrontlineAliveHero(party: RuntimeUnit[], rng = Math.random): RuntimeUnit | undefined {
  const frontlineHeroes = party.filter(unit => unit.alive && frontlineHeroIds.includes(unit.id));
  if (frontlineHeroes.length > 0) return frontlineHeroes[Math.floor(rng() * frontlineHeroes.length)];
  const aliveHeroes = party.filter(unit => unit.alive);
  if (aliveHeroes.length === 0) return undefined;
  return aliveHeroes[Math.floor(rng() * aliveHeroes.length)];
}

function randomAliveHero(party: RuntimeUnit[], rng = Math.random): RuntimeUnit | undefined {
  const aliveHeroes = party.filter(unit => unit.alive);
  if (aliveHeroes.length === 0) return undefined;
  return aliveHeroes[Math.floor(rng() * aliveHeroes.length)];
}

function attackHero(enemy: RuntimeUnit, party: RuntimeUnit[], result: EnemyActionResult, rng = Math.random): void {
  const target = randomFrontlineAliveHero(party, rng);
  if (!target) return;
  const damage = dealDamage(enemy, target, 1);
  result.actions.push({ enemyId: enemy.id, type: 'attack', targetId: target.id, value: damage, note: `${enemy.name}攻击${target.name}-${damage}` });
}

function useEnemySkill(enemy: RuntimeUnit, enemies: RuntimeUnit[], party: RuntimeUnit[], result: EnemyActionResult, rng = Math.random): boolean {
  const skill = enemyConfig(enemy).skills?.[0];
  if (!skill) return false;

  if (skill.type === 'heal') {
    const target = lowestHpRateEnemy(enemies);
    if (!target) return false;
    const value = Math.floor(target.maxHp * (skill.healRate ?? 0));
    target.hp = Math.min(target.maxHp, target.hp + value);
    result.actions.push({ enemyId: enemy.id, type: 'heal', targetId: target.id, value, note: `${enemy.name}治疗${target.name}` });
    return true;
  }

  if (skill.type === 'shield' || skill.type === 'shield_pressure') {
    const value = Math.floor(enemy.maxHp * (skill.shieldRate ?? 0));
    enemy.shield += value;
    result.actions.push({ enemyId: enemy.id, type: 'shield', targetId: enemy.id, value, note: `${enemy.name}获得护盾` });
    return true;
  }

  if (skill.type === 'control') {
    const target = randomAliveHero(party, rng);
    if (!target) return false;
    target.statuses.push({ id: skill.effect ?? 'manual_skill_lock', turns: (skill.duration ?? 1) + 1 });
    result.actions.push({ enemyId: enemy.id, type: 'control', targetId: target.id, value: skill.duration ?? 1, note: `${enemy.name}控制${target.name}` });
    return true;
  }

  if (skill.type === 'debuff') {
    const target = randomAliveHero(party, rng);
    if (!target) return false;
    target.statuses.push({ id: skill.effect ?? 'debuff', turns: (skill.duration ?? 1) + 1, value: skill.value });
    result.actions.push({ enemyId: enemy.id, type: 'debuff', targetId: target.id, value: skill.value, note: `${enemy.name}干扰${target.name}` });
    return true;
  }

  return false;
}

export function progressEnemyTurns(enemies: RuntimeUnit[], party: RuntimeUnit[], rng = Math.random): EnemyActionResult {
  const result: EnemyActionResult = { actions: [] };

  for (const enemy of enemies.filter(unit => unit.alive)) {
    if (!canAct(enemy)) continue;
    useEnemySkill(enemy, enemies, party, result, rng);
    attackHero(enemy, party, result, rng);
    enemy.actionCountdown = 1;
  }

  return result;
}

export interface PlayerActionTurnResult {
  logs: string[];
  actions: EnemyActionResult['actions'];
}

export function progressPlayerActionTurn(enemies: RuntimeUnit[], party: RuntimeUnit[], bossState?: BossState): PlayerActionTurnResult {
  const logs: string[] = [];
  const actions: EnemyActionResult['actions'] = [];

  if (bossState) {
    const boss = firstAliveEnemy(enemies);
    if (boss) {
      const bossResult = progressBossTurn(boss, party, bossState);
      actions.push(...bossResult.actions);
      logs.push(...bossResult.notes);
    }
  } else {
    const enemyResult = progressEnemyTurns(enemies, party);
    actions.push(...enemyResult.actions);
    logs.push(...enemyResult.actions.map(action => action.note));
  }

  const statusResult = processTurnEndStatuses([...party, ...enemies]);
  logs.push(...statusResult.logs);
  return { logs, actions };
}

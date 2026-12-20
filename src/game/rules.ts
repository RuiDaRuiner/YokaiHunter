import { BOSSES, GHOSTS, META_UPGRADES, WEAPONS } from './catalog';
import type {
  GhostDef,
  LevelUpgradeDef,
  PersistentSave,
  PlayerStatsSnapshot,
  WeaponDef,
} from './types';

export const SAVE_STORAGE_KEY = 'yokai_hunter_crimson_moon_v1';

export function createDefaultSave(): PersistentSave {
  return {
    coins: 120,
    bestScore: 0,
    bestTier: 1,
    bestKills: 0,
    unlockedWeapons: ['wpn_01', 'wpn_06'],
    equippedSlots: ['wpn_01', 'wpn_06'],
    weaponLevels: { wpn_01: 1, wpn_06: 1 },
    metaLevels: {},
    discoveredGhosts: {},
    defeatedBosses: {},
    muted: false,
  };
}

export function loadSave(): PersistentSave {
  try {
    if (typeof localStorage === 'undefined') return createDefaultSave();
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PersistentSave>;
    const def = createDefaultSave();
    return {
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? Math.max(0, Math.floor(parsed.coins)) : def.coins,
      bestScore: typeof parsed.bestScore === 'number' ? Math.max(0, Math.floor(parsed.bestScore)) : 0,
      bestTier: typeof parsed.bestTier === 'number' ? Math.max(1, Math.min(20, Math.floor(parsed.bestTier))) : 1,
      bestKills: typeof parsed.bestKills === 'number' ? Math.max(0, Math.floor(parsed.bestKills)) : 0,
      unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0 ? parsed.unlockedWeapons : def.unlockedWeapons,
      equippedSlots: Array.isArray(parsed.equippedSlots) && parsed.equippedSlots.length > 0 ? parsed.equippedSlots.slice(0, 5) : def.equippedSlots,
      weaponLevels: parsed.weaponLevels && typeof parsed.weaponLevels === 'object' ? parsed.weaponLevels : def.weaponLevels,
      metaLevels: parsed.metaLevels && typeof parsed.metaLevels === 'object' ? parsed.metaLevels : {},
      discoveredGhosts: parsed.discoveredGhosts && typeof parsed.discoveredGhosts === 'object' ? parsed.discoveredGhosts : {},
      defeatedBosses: parsed.defeatedBosses && typeof parsed.defeatedBosses === 'object' ? parsed.defeatedBosses : {},
      muted: Boolean(parsed.muted),
    };
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: PersistentSave): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(save));
  } catch {
    // ignore storage quota errors
  }
}

export function computeWeaponUpgradeCost(weapon: WeaponDef, currentLevel: number): number {
  const base = Math.max(40, Math.round(weapon.cost * 0.25 + 45));
  return Math.round(base * Math.pow(1.42, Math.max(0, currentLevel - 1)));
}

export function computeMetaUpgradeCost(metaId: string, currentLevel: number): number {
  const def = META_UPGRADES.find((m) => m.id === metaId);
  if (!def) return 999999;
  return Math.round(def.baseCost + currentLevel * def.costStep * Math.pow(1.12, currentLevel));
}

export function getWeaponDamageAtLevel(weapon: WeaponDef, level: number): number {
  const clamped = Math.max(1, Math.min(10, Math.floor(level)));
  return Math.round(weapon.damage * (1 + (clamped - 1) * 0.22));
}

export function getWeaponCooldownAtLevel(weapon: WeaponDef, level: number): number {
  const clamped = Math.max(1, Math.min(10, Math.floor(level)));
  return Math.max(0.09, Number((weapon.cooldown * (1 - (clamped - 1) * 0.035)).toFixed(3)));
}

export function getXpToNextLevel(level: number): number {
  return Math.round(55 + (level - 1) * 42 + Math.pow(level - 1, 1.45) * 14);
}

export function computeDifficultyTier(kills: number, elapsedSec: number, bossesDefeated: number): number {
  const byKills = 1 + Math.floor(kills / 16);
  const byTime = 1 + Math.floor(elapsedSec / 38);
  const byBoss = 1 + bossesDefeated;
  return Math.max(1, Math.min(20, Math.max(byKills, byTime, byBoss)));
}

export function pickGhostPoolForTier(difficultyTier: number): GhostDef[] {
  // Progressive unlock: Tier 1 starts with tier 1-2 ghosts; ramps up to all 80!
  const maxGhostTier = Math.max(1, Math.min(8, Math.ceil(difficultyTier / 2.2) + 1));
  const minGhostTier = Math.max(1, maxGhostTier - 3);
  const pool = GHOSTS.filter((g) => g.tier >= minGhostTier && g.tier <= maxGhostTier);
  return pool.length > 0 ? pool : GHOSTS.slice(0, 10);
}

export function computePlayerStatsFromSave(save: PersistentSave): PlayerStatsSnapshot {
  const pwr = save.metaLevels.meta_power ?? 0;
  const vit = save.metaLevels.meta_vitality ?? 0;
  const agi = save.metaLevels.meta_agility ?? 0;
  const crt = save.metaLevels.meta_crit ?? 0;
  const frt = save.metaLevels.meta_fortune ?? 0;
  const spi = save.metaLevels.meta_spirit ?? 0;

  return {
    damageMult: 1 + pwr * 0.1,
    attackSpeedMult: 1 + agi * 0.04,
    critChance: crt * 0.03,
    critMult: crt * 0.12,
    maxHp: 120 + vit * 22,
    moveSpeed: 215 * (1 + agi * 0.04),
    magnetRange: 108,
    dashCooldown: 1.05,
    spiritRegen: 6 + spi * 2.5,
    bonusProjectiles: 0,
    hpRegen: 0.4,
    armorPct: 0,
    coinMult: 1 + frt * 0.15,
  };
}

export function applyLevelUpgrade(stats: PlayerStatsSnapshot, upgrade: LevelUpgradeDef): PlayerStatsSnapshot {
  const next = { ...stats };
  switch (upgrade.statKey) {
    case 'damagePct':
      next.damageMult += upgrade.value;
      break;
    case 'attackSpeedPct':
      next.attackSpeedMult += upgrade.value;
      break;
    case 'critChance':
      next.critChance = Math.min(0.85, next.critChance + upgrade.value);
      break;
    case 'critMult':
      next.critMult += upgrade.value;
      break;
    case 'maxHp':
      next.maxHp += upgrade.value;
      break;
    case 'moveSpeedPct':
      next.moveSpeed *= 1 + upgrade.value;
      break;
    case 'magnetRange':
      next.magnetRange += upgrade.value;
      break;
    case 'dashCdPct':
      next.dashCooldown = Math.max(0.32, next.dashCooldown * (1 - upgrade.value));
      break;
    case 'spiritRegen':
      next.spiritRegen += upgrade.value;
      break;
    case 'bonusProjectiles':
      next.bonusProjectiles = Math.min(5, next.bonusProjectiles + upgrade.value);
      break;
    case 'hpRegen':
      next.hpRegen += upgrade.value;
      break;
    case 'armorPct':
      next.armorPct = Math.min(0.6, next.armorPct + upgrade.value);
      break;
  }
  return next;
}

export function calculateAttackDamage(
  weapon: WeaponDef,
  weaponLevel: number,
  playerStats: PlayerStatsSnapshot,
  rngValue: number,
  variance = 0.92
): { damage: number; isCrit: boolean } {
  const baseDmg = getWeaponDamageAtLevel(weapon, weaponLevel);
  const critChance = Math.min(0.9, weapon.critChance + playerStats.critChance);
  const isCrit = rngValue < critChance;
  const critFactor = isCrit ? weapon.critMult + playerStats.critMult : 1;
  const raw = baseDmg * playerStats.damageMult * critFactor * variance;
  return { damage: Math.max(1, Math.round(raw)), isCrit };
}

export function getNextUnbeatenBossIndex(defeatedBosses: Record<string, number>): number {
  for (let i = 0; i < BOSSES.length; i++) {
    if (!defeatedBosses[BOSSES[i].id]) {
      return BOSSES[i].index;
    }
  }
  return BOSSES[BOSSES.length - 1].index;
}

export function unlockWeaponInSave(save: PersistentSave, weaponId: string): PersistentSave | null {
  const weapon = WEAPONS.find((w) => w.id === weaponId);
  if (!weapon) return null;
  if (save.unlockedWeapons.includes(weaponId)) return save;
  if (save.coins < weapon.cost) return null;
  const unlockedWeapons = [...save.unlockedWeapons, weaponId];
  const equippedSlots = save.equippedSlots.length < 5 ? [...save.equippedSlots, weaponId] : save.equippedSlots;
  return {
    ...save,
    coins: save.coins - weapon.cost,
    unlockedWeapons,
    equippedSlots,
    weaponLevels: { ...save.weaponLevels, [weaponId]: 1 },
  };
}

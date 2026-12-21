import {
  ACTIVE_SKILLS,
  BOSSES,
  CHARACTERS,
  GHOSTS,
  LEVEL_UPGRADES,
  META_UPGRADES,
  ULTIMATES,
  WEAPONS,
  getCharacterById,
  getSkillById,
} from './catalog';
import { PETS, getPetById } from './pets';
import type {
  ActiveSkillDef,
  ActiveSkillInstance,
  CharacterId,
  DraftChoice,
  GhostDef,
  LevelUpgradeDef,
  PersistentSave,
  PlayerStatsSnapshot,
  Rarity,
  UltimateId,
  WeaponDef,
} from './types';

export const SAVE_STORAGE_KEY = 'yokai_hunter_crimson_moon_v2';
const LEGACY_SAVE_KEY = 'yokai_hunter_crimson_moon_v1';

export const RARITY_MULT: Record<Rarity, number> = {
  common: 1.0,
  rare: 1.22,
  epic: 1.48,
  legendary: 1.78,
  mythic: 2.15,
};

export const RARITY_LABEL: Record<Rarity, string> = {
  common: 'Umum',
  rare: 'Langka',
  epic: 'Epik',
  legendary: 'Legendaris',
  mythic: 'Mitos',
};

export function createDefaultSave(): PersistentSave {
  return {
    coins: 140,
    bestScore: 0,
    bestTier: 1,
    bestKills: 0,
    bestTimeSec: 0,
    bestStage: 1,
    bestCombo: 0,
    selectedCharacter: 'akari',
    selectedStage: 1,
    selectedUltimate: 'tsukuyomi_cleave',
    clearedStages: {},
    unlockedWeapons: ['wpn_01', 'wpn_02', 'wpn_06'],
    equippedSlots: ['wpn_01', 'wpn_02', 'wpn_06'],
    weaponLevels: { wpn_01: 1, wpn_02: 1, wpn_06: 1 },
    metaLevels: {},
    discoveredGhosts: {},
    defeatedBosses: {},
    unlockedPets: ['slime_aqua'],
    equippedPet: 'slime_aqua',
    petLevels: { slime_aqua: 1 },
    petPity: 0,
    muted: false,
  };
}

export function loadSave(): PersistentSave {
  try {
    if (typeof localStorage === 'undefined') return createDefaultSave();
    const raw = localStorage.getItem(SAVE_STORAGE_KEY) ?? localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as Partial<PersistentSave>;
    const def = createDefaultSave();
    const validChar = CHARACTERS.some((c) => c.id === parsed.selectedCharacter)
      ? (parsed.selectedCharacter as CharacterId)
      : def.selectedCharacter;
    const validStage =
      typeof parsed.selectedStage === 'number' && parsed.selectedStage >= 1 && parsed.selectedStage <= 5
        ? Math.floor(parsed.selectedStage)
        : 1;
    const validUlt = ULTIMATES.some((u) => u.id === parsed.selectedUltimate)
      ? (parsed.selectedUltimate as UltimateId)
      : def.selectedUltimate;
    return {
      coins:
        typeof parsed.coins === 'number' && Number.isFinite(parsed.coins)
          ? Math.max(0, Math.floor(parsed.coins))
          : def.coins,
      bestScore: typeof parsed.bestScore === 'number' ? Math.max(0, Math.floor(parsed.bestScore)) : 0,
      bestTier:
        typeof parsed.bestTier === 'number'
          ? Math.max(1, Math.min(20, Math.floor(parsed.bestTier)))
          : 1,
      bestKills: typeof parsed.bestKills === 'number' ? Math.max(0, Math.floor(parsed.bestKills)) : 0,
      bestTimeSec: typeof parsed.bestTimeSec === 'number' ? Math.max(0, Math.floor(parsed.bestTimeSec)) : 0,
      bestStage: typeof parsed.bestStage === 'number' ? Math.max(1, Math.floor(parsed.bestStage)) : 1,
      bestCombo: typeof parsed.bestCombo === 'number' ? Math.max(0, Math.floor(parsed.bestCombo)) : 0,
      selectedCharacter: validChar,
      selectedStage: validStage,
      selectedUltimate: validUlt,
      clearedStages:
        parsed.clearedStages && typeof parsed.clearedStages === 'object' ? parsed.clearedStages : {},
      unlockedWeapons:
        Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length > 0
          ? parsed.unlockedWeapons
          : def.unlockedWeapons,
      equippedSlots:
        Array.isArray(parsed.equippedSlots) && parsed.equippedSlots.length > 0
          ? parsed.equippedSlots.slice(0, 5)
          : def.equippedSlots,
      weaponLevels:
        parsed.weaponLevels && typeof parsed.weaponLevels === 'object'
          ? parsed.weaponLevels
          : def.weaponLevels,
      metaLevels:
        parsed.metaLevels && typeof parsed.metaLevels === 'object' ? parsed.metaLevels : {},
      discoveredGhosts:
        parsed.discoveredGhosts && typeof parsed.discoveredGhosts === 'object'
          ? parsed.discoveredGhosts
          : {},
      defeatedBosses:
        parsed.defeatedBosses && typeof parsed.defeatedBosses === 'object'
          ? parsed.defeatedBosses
          : {},
      unlockedPets:
        Array.isArray(parsed.unlockedPets) && parsed.unlockedPets.length > 0
          ? parsed.unlockedPets.filter((id) => PETS.some((p) => p.id === id))
          : def.unlockedPets,
      equippedPet:
        parsed.equippedPet === null
          ? null
          : typeof parsed.equippedPet === 'string' && PETS.some((p) => p.id === parsed.equippedPet)
          ? parsed.equippedPet
          : def.equippedPet,
      petLevels:
        parsed.petLevels && typeof parsed.petLevels === 'object'
          ? parsed.petLevels
          : def.petLevels,
      petPity: typeof parsed.petPity === 'number' ? Math.max(0, Math.floor(parsed.petPity)) : 0,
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
  const base = Math.max(40, Math.round(weapon.cost * 0.24 + 45));
  return Math.round(base * Math.pow(1.4, Math.max(0, currentLevel - 1)));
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
  return Math.max(0.09, Number((weapon.cooldown * (1 - (clamped - 1) * 0.038)).toFixed(3)));
}

export function getXpToNextLevel(level: number): number {
  const n = Math.max(0, level - 1);
  return Math.round(75 + n * 68 + Math.pow(n, 1.66) * 20);
}

export function computeDifficultyTier(kills: number, elapsedSec: number, bossesDefeated: number): number {
  const byKills = 1 + Math.floor(kills / 32);
  const byTime = 1 + Math.floor(elapsedSec / 42);
  const byBoss = 1 + bossesDefeated;
  return Math.max(1, Math.max(byKills, byTime, byBoss));
}

export function getThreatInfo(
  elapsedSec: number,
  stageId: number,
  curseLevel: number
): { label: string; color: string; level: number } {
  const score = elapsedSec / 55 + (stageId - 1) * 1.15 + curseLevel * 0.85;
  if (score < 1.2) return { label: 'TENANG', color: '#4ade80', level: 1 };
  if (score < 2.6) return { label: 'WASPADA', color: '#facc15', level: 2 };
  if (score < 4.4) return { label: 'BRUTAL', color: '#fb923c', level: 3 };
  if (score < 6.6) return { label: 'GILA', color: '#f43f5e', level: 4 };
  if (score < 9.2) return { label: 'BENCANA', color: '#c084fc', level: 5 };
  if (score < 12.5) return { label: 'NERAKA', color: '#ef4444', level: 6 };
  return { label: 'MUSTAHIL', color: '#fde047', level: 7 };
}

const ghostPoolRangeCache = new Map<string, GhostDef[]>();

export function pickGhostPoolForRange(minTier: number, maxTier: number): GhostDef[] {
  const minT = Math.max(1, Math.min(8, Math.floor(minTier)));
  const maxT = Math.max(minT, Math.min(8, Math.floor(maxTier)));
  const key = `${minT}_${maxT}`;
  const cached = ghostPoolRangeCache.get(key);
  if (cached) return cached;
  const filtered = GHOSTS.filter((g) => g.tier >= minT && g.tier <= maxT);
  const pool = filtered.length > 0 ? filtered : GHOSTS.slice(0, 10);
  ghostPoolRangeCache.set(key, pool);
  return pool;
}

export function getGhostTierRangeForTier(difficultyTier: number): [number, number] {
  // Tight distinct rosters per tier bracket (cycles cleanly past Tier 16!)
  if (difficultyTier <= 2) return [1, 1];
  if (difficultyTier <= 5) return [2, 3];
  if (difficultyTier <= 9) return [4, 5];
  if (difficultyTier <= 13) return [6, 6];
  if (difficultyTier <= 17) return [7, 8];
  const cycle = (Math.floor((difficultyTier - 18) / 3) % 5);
  const ranges: Array<[number, number]> = [
    [1, 2],
    [3, 4],
    [5, 6],
    [7, 7],
    [8, 8],
  ];
  return ranges[cycle];
}

export function pickGhostPoolForTier(difficultyTier: number): GhostDef[] {
  const [minT, maxT] = getGhostTierRangeForTier(difficultyTier);
  return pickGhostPoolForRange(minT, maxT);
}

export function computePlayerStatsFromSave(
  save: PersistentSave,
  characterIdOverride?: CharacterId
): PlayerStatsSnapshot {
  const char = getCharacterById(characterIdOverride ?? save.selectedCharacter);
  const pwr = save.metaLevels.meta_power ?? 0;
  const vit = save.metaLevels.meta_vitality ?? 0;
  const area = save.metaLevels.meta_area ?? 0;
  const agi = save.metaLevels.meta_agility ?? 0;
  const crt = save.metaLevels.meta_crit ?? 0;
  const frt = save.metaLevels.meta_fortune ?? 0;
  const spi = save.metaLevels.meta_spirit ?? 0;
  const proj = save.metaLevels.meta_proj ?? 0;

  const pet = getPetById(save.equippedPet);
  const petLvl = pet ? Math.max(1, Math.min(10, save.petLevels[pet.id] ?? 1)) : 1;
  const petScale = 1 + (petLvl - 1) * 0.08;
  const pp = pet?.passives;

  const baseMaxHp = 120 + vit * 24 + char.maxHpBonus;
  const maxHp = Math.round(baseMaxHp * (1 + (pp?.maxHpPct ?? 0) * petScale));

  return {
    damageMult: (1 + pwr * 0.12 + (pp?.damagePct ?? 0) * petScale) * char.damageMult,
    attackSpeedMult: (1 + agi * 0.05 + (pp?.atkSpeedPct ?? 0) * petScale) / char.cooldownMult,
    areaMult: (1 + area * 0.06 + (pp?.areaPct ?? 0) * petScale) * char.areaMult,
    critChance: Math.min(0.75, 0.04 + crt * 0.03 + (pp?.critChance ?? 0) * petScale),
    critMult: crt * 0.14 + (pp?.critMult ?? 0) * petScale,
    maxHp,
    moveSpeed: 222 * (1 + agi * 0.04 + (pp?.moveSpeedPct ?? 0) * petScale) * char.speedMult,
    magnetRange: 132 + Math.round((pp?.magnetRange ?? 0) * petScale),
    dashCooldown: 0.96,
    spiritRegen: 7 + spi * 3 + (pp?.spiritRegen ?? 0) * petScale,
    bonusProjectiles: proj + char.bonusProjectiles,
    hpRegen: 0.6 + (pp?.hpRegen ?? 0) * petScale,
    armorPct: Math.min(0.45, (pp?.armorPct ?? 0) * petScale),
    coinMult: 1 + frt * 0.18 + (pp?.coinMult ?? 0) * petScale,
    xpMult: 1 + (pp?.xpMult ?? 0) * petScale,
    luckPct: (pp?.luckPct ?? 0) * petScale,
  };
}

export function applyLevelUpgrade(
  stats: PlayerStatsSnapshot,
  upgrade: LevelUpgradeDef,
  statMult = 1
): PlayerStatsSnapshot {
  const next = { ...stats };
  const val = upgrade.value * statMult;
  switch (upgrade.statKey) {
    case 'damagePct':
      next.damageMult += val;
      break;
    case 'attackSpeedPct':
      next.attackSpeedMult += val;
      break;
    case 'areaPct':
      next.areaMult = Math.min(2.6, next.areaMult + val);
      break;
    case 'critChance':
      next.critChance = Math.min(0.75, next.critChance + val);
      break;
    case 'critMult':
      next.critMult += val;
      break;
    case 'maxHp':
      next.maxHp += Math.round(val);
      break;
    case 'moveSpeedPct':
      next.moveSpeed *= 1 + Math.min(0.24, val);
      break;
    case 'magnetRange':
      next.magnetRange += Math.round(val);
      break;
    case 'dashCdPct':
      next.dashCooldown = Math.max(0.34, next.dashCooldown * (1 - Math.min(0.3, val)));
      break;
    case 'spiritRegen':
      next.spiritRegen += val;
      break;
    case 'bonusProjectiles':
      next.bonusProjectiles = Math.min(6, next.bonusProjectiles + Math.max(1, Math.round(upgrade.value)));
      break;
    case 'hpRegen':
      next.hpRegen = Math.min(8, next.hpRegen + val);
      break;
    case 'armorPct':
      next.armorPct = Math.min(0.5, next.armorPct + val);
      break;
    case 'xpMult':
      next.xpMult += val;
      break;
    case 'luckPct':
      next.luckPct += val;
      break;
  }
  return next;
}

export const MAX_BUILD_SKILLS = 3;

export type BuildArchetype = 'sword' | 'mage' | 'occult';

export interface BuildSynergySnapshot {
  label: string;
  color: string;
  bonusText: string;
  dominantArchetype: BuildArchetype | null;
  count: number;
  dmgMult: number;
  areaMult: number;
  cdMult: number;
  extraCount: number;
  xpMult: number;
}

export function getSkillArchetype(category: ActiveSkillDef['category']): BuildArchetype {
  if (category === 'sword') return 'sword';
  if (category === 'mage') return 'mage';
  return 'occult';
}

export function computeBuildSynergy(skills: ActiveSkillInstance[]): BuildSynergySnapshot {
  const counts: Record<BuildArchetype, number> = { sword: 0, mage: 0, occult: 0 };
  for (const s of skills) {
    const def = getSkillById(s.skillId);
    counts[getSkillArchetype(def.category)]++;
  }
  const entries = (Object.entries(counts) as Array<[BuildArchetype, number]>).sort((a, b) => b[1] - a[1]);
  const [dom, topCount] = entries[0];

  if (topCount >= 3) {
    if (dom === 'sword') {
      return {
        label: 'Build Pendekar (3/3)',
        color: '#fde047',
        bonusText: '+32% Dmg · +20% Area · -8% CD · +1 Bilah',
        dominantArchetype: 'sword',
        count: 3,
        dmgMult: 1.32,
        areaMult: 1.2,
        cdMult: 0.92,
        extraCount: 1,
        xpMult: 1,
      };
    }
    if (dom === 'mage') {
      return {
        label: 'Build Penyihir (3/3)',
        color: '#38bdf8',
        bonusText: '+34% Dmg · +22% Area · -10% CD · +1 Mantra',
        dominantArchetype: 'mage',
        count: 3,
        dmgMult: 1.34,
        areaMult: 1.22,
        cdMult: 0.9,
        extraCount: 1,
        xpMult: 1,
      };
    }
    return {
      label: 'Build Kutukan (3/3)',
      color: '#f43f5e',
      bonusText: '+32% Dmg · +21% Area · -8% CD · +1 Serangan',
      dominantArchetype: 'occult',
      count: 3,
      dmgMult: 1.32,
      areaMult: 1.21,
      cdMult: 0.92,
      extraCount: 1,
      xpMult: 1,
    };
  }

  if (topCount === 2) {
    const name = dom === 'sword' ? 'Pendekar' : dom === 'mage' ? 'Penyihir' : 'Kutukan';
    const color = dom === 'sword' ? '#fde047' : dom === 'mage' ? '#38bdf8' : '#f43f5e';
    return {
      label: `Build ${name} (2/${MAX_BUILD_SKILLS})`,
      color,
      bonusText: '+14% Dmg · +10% Area · -4% CD',
      dominantArchetype: dom,
      count: 2,
      dmgMult: 1.14,
      areaMult: 1.1,
      cdMult: 0.96,
      extraCount: 0,
      xpMult: 1,
    };
  }

  if (skills.length >= 3) {
    return {
      label: 'Build Hibrida (3/3)',
      color: '#c084fc',
      bonusText: '+12% Dmg · +10% Area · +12% XP',
      dominantArchetype: null,
      count: 1,
      dmgMult: 1.12,
      areaMult: 1.1,
      cdMult: 1,
      extraCount: 0,
      xpMult: 1.12,
    };
  }

  const labelName = topCount === 0 ? 'Bebas' : dom === 'sword' ? 'Pendekar' : dom === 'mage' ? 'Penyihir' : 'Kutukan';
  return {
    label: `Build ${labelName} (${skills.length}/${MAX_BUILD_SKILLS})`,
    color: topCount === 0 ? '#cbd5e1' : dom === 'sword' ? '#fde047' : dom === 'mage' ? '#38bdf8' : '#f43f5e',
    bonusText: 'Lengkapi slot untuk Sinergi!',
    dominantArchetype: topCount > 0 ? dom : null,
    count: topCount,
    dmgMult: 1,
    areaMult: 1,
    cdMult: 1,
    extraCount: 0,
    xpMult: 1,
  };
}

export function formatSkillBonusSummary(inst: ActiveSkillInstance): string | undefined {
  const parts: string[] = [];
  if ((inst.bonusDamagePct ?? 0) > 0) parts.push(`+${Math.round((inst.bonusDamagePct ?? 0) * 100)}% Dmg`);
  if ((inst.bonusAreaPct ?? 0) > 0) parts.push(`+${Math.round((inst.bonusAreaPct ?? 0) * 100)}% Area`);
  if ((inst.bonusCdPct ?? 0) > 0) parts.push(`-${Math.round((inst.bonusCdPct ?? 0) * 100)}% CD`);
  if ((inst.bonusCount ?? 0) > 0) parts.push(`+${inst.bonusCount} Jml`);
  return parts.length > 0 ? parts.join(' · ') : undefined;
}

// Active Skill Scaling (scales cleanly with focused per-skill upgrades + Build Synergy!)
export function getSkillDamage(
  skill: ActiveSkillDef,
  level: number,
  evolved: boolean,
  bonusDamagePct = 0,
  synergyMult = 1
): number {
  const base = skill.baseDamage * (1 + (level - 1) * 0.25) * (1 + bonusDamagePct) * synergyMult;
  return Math.round(evolved ? base * 1.62 : base);
}

export function getSkillArea(
  skill: ActiveSkillDef,
  level: number,
  evolved: boolean,
  areaMult: number,
  bonusAreaPct = 0,
  synergyAreaMult = 1
): number {
  const lvScale = 1 + (level - 1) * 0.11;
  const evoScale = evolved ? 1.38 : 1;
  return skill.baseArea * lvScale * evoScale * areaMult * (1 + bonusAreaPct) * synergyAreaMult;
}

export function getSkillCooldown(
  skill: ActiveSkillDef,
  level: number,
  evolved: boolean,
  attackSpeedMult: number,
  bonusCdPct = 0,
  synergyCdMult = 1
): number {
  const cdScale =
    Math.max(0.48, 1 - (level - 1) * 0.055) *
    (evolved ? 0.82 : 1) *
    Math.max(0.55, 1 - bonusCdPct) *
    synergyCdMult;
  return Math.max(0.24, (skill.baseCooldown * cdScale) / Math.max(0.5, attackSpeedMult));
}

export function getSkillCount(
  skill: ActiveSkillDef,
  level: number,
  evolved: boolean,
  bonusProj: number,
  bonusCount = 0,
  synergyExtra = 0
): number {
  const lvExtra = Math.floor((level - 1) / 2);
  const evoExtra =
    skill.pattern === 'kagune_lash'
      ? 3
      : skill.pattern === 'blade_storm'
      ? 4
      : skill.pattern === 'homing_swarm'
      ? 4
      : skill.pattern === 'orbital_saws'
      ? 3
      : skill.pattern === 'meteor_rain'
      ? 3
      : skill.pattern === 'black_flash_dash'
      ? 3
      : skill.pattern === 'time_slash'
      ? 3
      : skill.pattern === 'water_dragon'
      ? 2
      : skill.pattern === 'rasen_spiral'
      ? 2
      : 1;
  return Math.min(
    16,
    skill.baseCount + lvExtra + Math.floor(bonusProj * 0.75) + bonusCount + synergyExtra + (evolved ? evoExtra : 0)
  );
}

function rollRarity(luckPct: number, rng: () => number): Rarity {
  const r = rng() - Math.min(0.2, luckPct * 0.12);
  if (r < 0.035) return 'mythic';
  if (r < 0.11) return 'legendary';
  if (r < 0.28) return 'epic';
  if (r < 0.56) return 'rare';
  return 'common';
}

export function rollDraftChoices(
  currentSkills: ActiveSkillInstance[],
  maxSkills: number,
  luckPct: number,
  rng: () => number = Math.random
): DraftChoice[] {
  const pool: DraftChoice[] = [];
  const ownedIds = new Set(currentSkills.map((s) => s.skillId));
  const synergy = computeBuildSynergy(currentSkills);
  const slotLimit = Math.max(1, maxSkills);

  // 1. Evolution cards have highest priority when an owned skill reaches Max Level!
  for (const inst of currentSkills) {
    const def = getSkillById(inst.skillId);
    if (inst.level >= def.maxLevel && !inst.evolved) {
      pool.push({
        uid: `evo_${def.id}`,
        kind: 'skill_evolve',
        rarity: 'mythic',
        title: def.evolvedName,
        subtitle: `EVOLUSI · ${def.name}`,
        description: def.evolvedDescription,
        accent: '#fde047',
        skillId: def.id,
        nextLevel: def.maxLevel,
      });
    }
  }

  // 2. Active skill level-up upgrades (strictly for your chosen build skills!)
  for (const inst of currentSkills) {
    const def = getSkillById(inst.skillId);
    if (inst.level < def.maxLevel) {
      pool.push({
        uid: `supg_${def.id}`,
        kind: 'skill_upgrade',
        rarity: inst.level >= 4 ? 'epic' : inst.level >= 2 ? 'rare' : 'common',
        title: def.name,
        subtitle: `NAIK LEVEL · Lv.${inst.level} → ${inst.level + 1}`,
        description: `Tingkatkan kekuatan dasar ${def.name} menuju Evolusi.`,
        accent: def.color,
        skillId: def.id,
        nextLevel: inst.level + 1,
      });
    }
  }

  // 3. Dedicated per-skill stat upgrades (Area+, Damage+, CD-, Count+!)
  for (const inst of currentSkills) {
    const def = getSkillById(inst.skillId);
    const rarity = rollRarity(luckPct, rng);
    const mult = RARITY_MULT[rarity];
    const statRoll = rng();
    if (statRoll < 0.3) {
      const val = Number((0.12 * mult).toFixed(2));
      pool.push({
        uid: `skstat_area_${def.id}_${rarity}`,
        kind: 'skill_stat',
        rarity,
        title: `${def.name}: Area`,
        subtitle: `UPGRADE SKILL · ${RARITY_LABEL[rarity]}`,
        description: `Area & jangkauan ${def.name} +${Math.round(val * 100)}%.`,
        accent: '#38bdf8',
        skillId: def.id,
        skillStatKey: 'area',
        skillStatValue: val,
      });
    } else if (statRoll < 0.6) {
      const val = Number((0.14 * mult).toFixed(2));
      pool.push({
        uid: `skstat_dmg_${def.id}_${rarity}`,
        kind: 'skill_stat',
        rarity,
        title: `${def.name}: Daya`,
        subtitle: `UPGRADE SKILL · ${RARITY_LABEL[rarity]}`,
        description: `Damage ${def.name} +${Math.round(val * 100)}%.`,
        accent: '#fb7185',
        skillId: def.id,
        skillStatKey: 'damage',
        skillStatValue: val,
      });
    } else if (statRoll < 0.82 && def.pattern !== 'orbital_saws') {
      const val = Number(Math.min(0.16, 0.065 * mult).toFixed(2));
      pool.push({
        uid: `skstat_cd_${def.id}_${rarity}`,
        kind: 'skill_stat',
        rarity,
        title: `${def.name}: Cepat`,
        subtitle: `UPGRADE SKILL · ${RARITY_LABEL[rarity]}`,
        description: `Cooldown ${def.name} -${Math.round(val * 100)}%.`,
        accent: '#fde047',
        skillId: def.id,
        skillStatKey: 'cooldown',
        skillStatValue: val,
      });
    } else {
      const val = rarity === 'legendary' || rarity === 'mythic' ? 2 : 1;
      pool.push({
        uid: `skstat_cnt_${def.id}_${rarity}`,
        kind: 'skill_stat',
        rarity: val >= 2 ? 'legendary' : 'epic',
        title: `${def.name}: Jumlah`,
        subtitle: `UPGRADE SKILL · ${RARITY_LABEL[val >= 2 ? 'legendary' : 'epic']}`,
        description: `Tambah +${val} proyektil/bilah/sambaran untuk ${def.name}.`,
        accent: '#c084fc',
        skillId: def.id,
        skillStatKey: 'count',
        skillStatValue: val,
      });
    }
  }

  // 4. New skill ONLY when build slots are still open (< 3!), biased toward matching Build Archetype!
  const newSkillCards: DraftChoice[] = [];
  if (currentSkills.length < slotLimit) {
    const unowned = ACTIVE_SKILLS.filter((def) => !ownedIds.has(def.id));
    const matching = synergy.dominantArchetype
      ? unowned.filter((def) => getSkillArchetype(def.category) === synergy.dominantArchetype)
      : unowned;
    const other = synergy.dominantArchetype
      ? unowned.filter((def) => getSkillArchetype(def.category) !== synergy.dominantArchetype)
      : [];

    const chosenNew: ActiveSkillDef[] = [];
    if (matching.length > 0) {
      const shuffledMatch = [...matching].sort(() => rng() - 0.5);
      chosenNew.push(shuffledMatch[0]);
      if (shuffledMatch.length > 1 && rng() < 0.55) chosenNew.push(shuffledMatch[1]);
    }
    if (other.length > 0 && (chosenNew.length === 0 || rng() < 0.65)) {
      const shuffledOther = [...other].sort(() => rng() - 0.5);
      chosenNew.push(shuffledOther[0]);
    }

    for (const def of chosenNew) {
      const arch = getSkillArchetype(def.category);
      const archTag = arch === 'sword' ? 'Pendekar' : arch === 'mage' ? 'Penyihir' : 'Kutukan';
      newSkillCards.push({
        uid: `snew_${def.id}`,
        kind: 'skill_new',
        rarity: synergy.dominantArchetype === arch ? 'epic' : 'rare',
        title: def.name,
        subtitle: `BUILD ${archTag.toUpperCase()} · SLOT ${currentSkills.length + 1}/${slotLimit}`,
        description: def.description,
        accent: def.color,
        skillId: def.id,
        nextLevel: 1,
      });
    }
  }

  // 5. Global passive stat scrolls
  const statCards: DraftChoice[] = [];
  const shuffledStats = [...LEVEL_UPGRADES].sort(() => rng() - 0.5).slice(0, 5);
  for (const upg of shuffledStats) {
    const rarity = upg.statKey === 'bonusProjectiles' ? 'epic' : rollRarity(luckPct, rng);
    const mult = upg.statKey === 'bonusProjectiles' ? 1 : RARITY_MULT[rarity];
    const scaledDesc =
      mult > 1
        ? `${upg.description} (×${mult.toFixed(2).replace(/\.00$/, '')})`
        : upg.description;
    statCards.push({
      uid: `stat_${upg.id}_${rarity}`,
      kind: 'stat',
      rarity,
      title: upg.name,
      subtitle: `Gulungan ${RARITY_LABEL[rarity]}`,
      description: scaledDesc,
      accent: upg.accent,
      upgrade: upg,
      statMult: mult,
    });
  }

  // Build focused 3-card draft: Evolution > Build Upgrade/Skill > Skill Stat > Global Stat
  const chosen: DraftChoice[] = [];
  const used = new Set<string>();
  const evoCards = pool.filter((c) => c.kind === 'skill_evolve');
  if (evoCards.length > 0) {
    const pick = evoCards[Math.floor(rng() * evoCards.length)];
    chosen.push(pick);
    used.add(pick.uid);
  }

  const levelCards = pool.filter((c) => c.kind === 'skill_upgrade' && !used.has(c.uid)).sort(() => rng() - 0.5);
  const skStatCards = pool.filter((c) => c.kind === 'skill_stat' && !used.has(c.uid)).sort(() => rng() - 0.5);

  if (currentSkills.length < slotLimit && newSkillCards.length > 0 && chosen.length < 3) {
    // Prioritize helping the player commit to a focused 3-skill build early!
    const pick = newSkillCards.shift()!;
    chosen.push(pick);
    used.add(pick.uid);
  }

  if (chosen.length < 3 && skStatCards.length > 0) {
    const pick = skStatCards.shift()!;
    chosen.push(pick);
    used.add(pick.uid);
  }

  if (chosen.length < 3 && levelCards.length > 0) {
    const pick = levelCards.shift()!;
    chosen.push(pick);
    used.add(pick.uid);
  }

  const remainder = [...skStatCards, ...levelCards, ...statCards, ...newSkillCards]
    .filter((c) => !used.has(c.uid))
    .sort(() => rng() - 0.5);
  while (chosen.length < 3 && remainder.length > 0) {
    const next = remainder.shift()!;
    chosen.push(next);
    used.add(next.uid);
  }
  return chosen;
}

export function calculateAttackDamage(
  weapon: WeaponDef,
  weaponLevel: number,
  playerStats: PlayerStatsSnapshot,
  rngValue: number,
  variance = 0.92
): { damage: number; isCrit: boolean } {
  const baseDmg = getWeaponDamageAtLevel(weapon, weaponLevel);
  const critChance = Math.min(0.92, weapon.critChance + playerStats.critChance);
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
  const equippedSlots =
    save.equippedSlots.length < 5 ? [...save.equippedSlots, weaponId] : save.equippedSlots;
  return {
    ...save,
    coins: save.coins - weapon.cost,
    unlockedWeapons,
    equippedSlots,
    weaponLevels: { ...save.weaponLevels, [weaponId]: 1 },
  };
}

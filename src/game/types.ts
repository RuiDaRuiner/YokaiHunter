export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'levelup'
  | 'armory'
  | 'bestiary'
  | 'gameover';

export type BiomeId = 'bamboo' | 'shrine' | 'marsh' | 'volcanic' | 'snow';

export type GhostArchetype =
  | 'chaser'
  | 'kiter'
  | 'charger'
  | 'orbiter'
  | 'blinker'
  | 'summoner';

export type GhostFamily =
  | 'wisp'
  | 'umbrella'
  | 'kitsune'
  | 'oni'
  | 'tengu'
  | 'kappa'
  | 'yurei'
  | 'serpent'
  | 'lantern'
  | 'samurai'
  | 'spider'
  | 'mask'
  | 'skull'
  | 'tanuki'
  | 'crane'
  | 'moth';

export type WeaponFamily =
  | 'katana'
  | 'ofuda'
  | 'shuriken'
  | 'yari'
  | 'bow'
  | 'bell';

export type WeaponEffect =
  | 'none'
  | 'pierce'
  | 'burn'
  | 'freeze'
  | 'lightning'
  | 'lifesteal'
  | 'homing'
  | 'boomerang'
  | 'nova'
  | 'split'
  | 'vortex';

export interface GhostDef {
  id: string;
  index: number; // 1..80
  name: string;
  title: string;
  tier: number; // 1..8
  biome: BiomeId;
  family: GhostFamily;
  archetype: GhostArchetype;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  eyeColor: string;
  hasHorns: boolean;
  hasHalo: boolean;
  hasWings: boolean;
  hasTail: boolean;
  size: number; // pixel visual scale multiplier
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  coins: number;
}

export type BossPattern =
  | 'radial_curtain'
  | 'sweep_arc'
  | 'ring_shockwave'
  | 'dash_cleave'
  | 'meteor_seals'
  | 'spiral_storm';

export interface BossDef {
  id: string;
  index: number; // 1..20
  name: string;
  epithet: string;
  tier: number; // 1..20
  biome: BiomeId;
  family: GhostFamily;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  eyeColor: string;
  scale: number; // 3.4 .. 5.2 (super huge!)
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  coins: number;
  patterns: BossPattern[];
  killRequirement: number; // total kills needed to naturally awaken or summon anytime
}

export interface WeaponDef {
  id: string;
  index: number; // 1..30
  name: string;
  family: WeaponFamily;
  rarity: 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';
  damage: number;
  cooldown: number; // seconds
  range: number;
  projectileSpeed: number;
  projectileCount: number;
  critChance: number;
  critMult: number;
  knockback: number;
  effect: WeaponEffect;
  color: string;
  trailColor: string;
  cost: number; // Magatama cost to unlock (0 for starter)
  description: string;
}

export interface LevelUpgradeDef {
  id: string;
  name: string;
  description: string;
  statKey:
    | 'damagePct'
    | 'attackSpeedPct'
    | 'critChance'
    | 'critMult'
    | 'maxHp'
    | 'moveSpeedPct'
    | 'magnetRange'
    | 'dashCdPct'
    | 'spiritRegen'
    | 'bonusProjectiles'
    | 'hpRegen'
    | 'armorPct';
  value: number;
  accent: string;
  iconType: string;
}

export interface MetaUpgradeDef {
  id: string;
  name: string;
  description: string;
  maxLevel: number;
  baseCost: number;
  costStep: number;
  statLabel: string;
  valuePerLevel: number;
}

export interface WorldProp {
  id: number;
  kind: 'tree' | 'bamboo' | 'rock' | 'torii' | 'lantern' | 'shrine' | 'boss_altar' | 'pillar' | 'pond';
  x: number;
  y: number;
  radius: number; // collision radius (0 = walkable / overhead)
  biome: BiomeId;
  variant: number;
  bossIndex?: number; // for boss_altar (1..20)
}

export interface WorldData {
  seed: number;
  width: number;
  height: number;
  tileSize: number;
  cols: number;
  rows: number;
  props: WorldProp[];
  shrines: Array<{ id: number; x: number; y: number }>;
  bossAltars: Array<{ bossIndex: number; x: number; y: number; biome: BiomeId }>;
  lanterns: Array<{ x: number; y: number; color: string }>;
  getBiomeAt: (x: number, y: number) => BiomeId;
  isRoadAt: (x: number, y: number) => boolean;
}

export interface PersistentSave {
  coins: number;
  bestScore: number;
  bestTier: number;
  bestKills: number;
  unlockedWeapons: string[];
  equippedSlots: string[]; // up to 5 quick-swap slots
  weaponLevels: Record<string, number>; // 1..10
  metaLevels: Record<string, number>; // permanent upgrades
  discoveredGhosts: Record<string, number>; // ghostId -> kills
  defeatedBosses: Record<string, number>; // bossId -> kills
  muted: boolean;
}

export interface BossHudState {
  id: string;
  index: number;
  name: string;
  epithet: string;
  hp: number;
  ghostHp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  tier: number;
  color: string;
}

export interface HudSnapshot {
  phase: GamePhase;
  hp: number;
  ghostHp: number;
  maxHp: number;
  spirit: number;
  maxSpirit: number;
  xp: number;
  xpToNext: number;
  level: number;
  coins: number;
  runCoins: number;
  score: number;
  bestScore: number;
  kills: number;
  combo: number;
  comboTimer: number;
  difficultyTier: number; // 1..20
  biome: BiomeId;
  elapsed: number;
  activeSlot: number;
  equippedSlots: string[];
  dashReadyRatio: number; // 0..1
  ultReady: boolean;
  boss: BossHudState | null;
  bossesDefeatedCount: number;
  discoveredGhostCount: number;
  levelUpChoices: LevelUpgradeDef[];
  outcome: 'none' | 'victory' | 'defeat';
  nextBossIndex: number;
  nextBossKillsLeft: number;
  nearShrine: boolean;
  nearAltarBossIndex: number | null;
  muted: boolean;
  bannerText: string | null;
  bannerSub: string | null;
}

export interface PlayerStatsSnapshot {
  damageMult: number;
  attackSpeedMult: number;
  critChance: number;
  critMult: number;
  maxHp: number;
  moveSpeed: number;
  magnetRange: number;
  dashCooldown: number;
  spiritRegen: number;
  bonusProjectiles: number;
  hpRegen: number;
  armorPct: number;
  coinMult: number;
}

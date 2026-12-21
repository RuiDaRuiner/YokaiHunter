export type GamePhase =
  | 'title'
  | 'playing'
  | 'paused'
  | 'levelup'
  | 'chest'
  | 'armory'
  | 'bestiary'
  | 'gameover';

export type BiomeId =
  | 'bamboo'
  | 'shrine'
  | 'marsh'
  | 'volcanic'
  | 'snow'
  | 'autumn'
  | 'eclipse';

export type WeatherType =
  | 'clear_petals'
  | 'rain_storm'
  | 'blizzard'
  | 'ash_embers'
  | 'eclipse_void'
  | 'mist_fireflies';

export type EndlessEventType =
  | 'blood_moon_frenzy'
  | 'treasure_rush'
  | 'elite_ambush'
  | 'spirit_overload';

export type CharacterId = 'akari' | 'kuro' | 'sylpha' | 'kagune';

export type Rarity = 'common' | 'rare' | 'epic' | 'legendary' | 'mythic';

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

export type UltimateId =
  | 'tsukuyomi_cleave'
  | 'malevolent_shrine'
  | 'infinite_void_purple'
  | 'excalibur_starfall'
  | 'shinra_bankai';

export interface UltimateDef {
  id: UltimateId;
  name: string;
  subtitle: string;
  inspiration: string;
  shortLabel: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  description: string;
}

export type AttackPattern =
  | 'slash_arc'
  | 'great_cleave'
  | 'blade_storm'
  | 'kagune_lash'
  | 'zoltraak_beam'
  | 'judradjim_storm'
  | 'meteor_rain'
  | 'orbital_saws'
  | 'domain_nova'
  | 'homing_swarm'
  | 'thrust_lance'
  | 'black_flash_dash'
  | 'water_dragon'
  | 'rasen_spiral'
  | 'time_slash';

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

export interface CharacterDef {
  id: CharacterId;
  name: string;
  title: string;
  archetypeLabel: string;
  inspiration: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  auraColor: string;
  starterWeaponId: string;
  starterSkillId: string;
  maxHpBonus: number;
  damageMult: number;
  areaMult: number;
  speedMult: number;
  cooldownMult: number;
  bonusProjectiles: number;
  description: string;
  signatureLabel: string;
}

export interface StageDef {
  id: number; // 1..∞ (1..5 core, 6+ endless ascended loops)
  name: string;
  subtitle: string;
  primaryBiome: BiomeId;
  secondaryBiomes: BiomeId[];
  weather: WeatherType;
  enemyHpMult: number;
  enemySpeedMult: number;
  enemyDamageMult: number;
  spawnRateMult: number;
  coinMult: number;
  xpMult: number;
  bossIndexStart: number; // starting boss index for this stage
  bossIndexEnd: number;   // final boss index to clear this stage
  targetWaves: number;
  accentColor: string;
  skyTint: string;
  recommendedTier: number;
  ghostTierMin?: number;  // explicit ghost tier range for distinct enemy rosters
  ghostTierMax?: number;
  loopLevel?: number;     // 0 for Stage 1..5, 1 for 6..10, etc.
  milestone?: 'elite' | 'calamity'; // Stage 5/15 = elite gate, Stage 10/20/100 = calamity
}

export interface ActiveSkillDef {
  id: string;
  name: string;
  evolvedName: string;
  category: 'sword' | 'mage' | 'ghoul' | 'domain';
  inspiration: string;
  pattern: AttackPattern;
  baseDamage: number;
  baseCooldown: number;
  baseArea: number;
  baseCount: number;
  maxLevel: number;
  color: string;
  secondaryColor: string;
  accentColor: string;
  effect: WeaponEffect;
  description: string;
  evolvedDescription: string;
}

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
  size: number;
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
  scale: number;
  hp: number;
  speed: number;
  damage: number;
  xp: number;
  coins: number;
  patterns: BossPattern[];
  killRequirement: number;
}

export interface WeaponDef {
  id: string;
  index: number; // 1..30
  name: string;
  family: WeaponFamily;
  rarity: Rarity;
  damage: number;
  cooldown: number;
  range: number;
  projectileSpeed: number;
  projectileCount: number;
  critChance: number;
  critMult: number;
  knockback: number;
  effect: WeaponEffect;
  attackPattern: AttackPattern;
  color: string;
  trailColor: string;
  cost: number;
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
    | 'armorPct'
    | 'areaPct'
    | 'xpMult'
    | 'luckPct';
  value: number;
  accent: string;
  iconType: string;
}

export type SkillStatKey = 'area' | 'damage' | 'cooldown' | 'count';

export interface DraftChoice {
  uid: string;
  kind: 'skill_new' | 'skill_upgrade' | 'skill_evolve' | 'skill_stat' | 'stat';
  rarity: Rarity;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  skillId?: string;
  skillStatKey?: SkillStatKey;
  skillStatValue?: number;
  nextLevel?: number;
  upgrade?: LevelUpgradeDef;
  statMult?: number;
}

export interface ActiveSkillInstance {
  skillId: string;
  level: number; // 1..maxLevel
  evolved: boolean;
  timer: number;
  bonusDamagePct?: number;
  bonusAreaPct?: number;
  bonusCdPct?: number;
  bonusCount?: number;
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

export type TerrainKind =
  | 'ground'
  | 'water'
  | 'shallow'
  | 'road'
  | 'bridge'
  | 'plateau'
  | 'peak'
  | 'sand'
  | 'lava';

export type LandformArchetype =
  | 'alpine_peaks'
  | 'grand_lake'
  | 'river_valley'
  | 'highland_terraces'
  | 'caldera_basin'
  | 'island_archipelago';

export interface WorldProp {
  id: number;
  kind:
    | 'tree'
    | 'pine_tree'
    | 'bamboo'
    | 'rock'
    | 'cliff_rock'
    | 'mountain_peak'
    | 'torii'
    | 'arch_ruin'
    | 'lantern'
    | 'shrine'
    | 'boss_altar'
    | 'pillar'
    | 'pond'
    | 'lily_pad'
    | 'lava_crack'
    | 'geyser'
    | 'rune_stone'
    | 'totem'
    | 'maple_tree'
    | 'ice_crystal'
    | 'bridge_post'
    | 'urn';
  x: number;
  y: number;
  radius: number;
  biome: BiomeId;
  variant: number;
  bossIndex?: number;
  broken?: boolean;
}

export interface WorldData {
  seed: number;
  width: number;
  height: number;
  tileSize: number;
  cols: number;
  rows: number;
  terrainCols: number;
  terrainRows: number;
  terrainCellSize: number;
  landform: LandformArchetype;
  landformLabel: string;
  elevation: Float32Array;
  terrainGrid: Uint8Array;
  props: WorldProp[];
  shrines: Array<{ id: number; x: number; y: number }>;
  bossAltars: Array<{ bossIndex: number; x: number; y: number; biome: BiomeId }>;
  lanterns: Array<{ x: number; y: number; color: string }>;
  getBiomeAt: (x: number, y: number) => BiomeId;
  isRoadAt: (x: number, y: number) => boolean;
  getTerrainAt: (x: number, y: number) => TerrainKind;
  getElevationAt: (x: number, y: number) => number;
  isSolidTerrainAt: (x: number, y: number) => boolean;
}

export interface PersistentSave {
  coins: number;
  bestScore: number;
  bestTier: number;
  bestKills: number;
  bestTimeSec: number;
  bestStage: number;
  bestCombo: number;
  selectedCharacter: CharacterId;
  selectedStage: number;
  selectedUltimate: UltimateId;
  clearedStages: Record<number, number>; // stageId -> clear count
  unlockedWeapons: string[];
  equippedSlots: string[]; // up to 5 quick-swap slots
  weaponLevels: Record<string, number>; // 1..10
  metaLevels: Record<string, number>; // permanent upgrades
  discoveredGhosts: Record<string, number>;
  defeatedBosses: Record<string, number>;
  unlockedPets: string[];
  equippedPet: string | null;
  petLevels: Record<string, number>; // 1..10
  petPity: number; // guaranteed high-rarity pity counter
  muted: boolean;
}

export type PetArchetype =
  | 'kyubi'
  | 'wyvern'
  | 'dragon'
  | 'phoenix'
  | 'susanoo'
  | 'wolf'
  | 'wheel'
  | 'thunder_cat'
  | 'flame_sprite'
  | 'forest_totem'
  | 'kitsune_mini'
  | 'noface'
  | 'wing_cat'
  | 'frost_spirit'
  | 'saw_pup'
  | 'witch_cat'
  | 'tanuki'
  | 'slime'
  | 'soot'
  | 'cloud';

export type PetSkillKind =
  | 'bijudama'
  | 'dragon_breath'
  | 'phoenix_nova'
  | 'wyvern_meteor'
  | 'chakra_cleave'
  | 'moon_fang'
  | 'dharma_lightning'
  | 'chain_bolt'
  | 'ember_orb'
  | 'heal_pulse'
  | 'foxfire_volley'
  | 'spirit_vortex'
  | 'wind_feather'
  | 'frost_lance'
  | 'saw_dash'
  | 'arcane_orb'
  | 'herb_heal'
  | 'bubble_burst'
  | 'star_barrage'
  | 'gem_beam';

export interface PetPassives {
  damagePct?: number;
  maxHpPct?: number;
  hpRegen?: number;
  moveSpeedPct?: number;
  atkSpeedPct?: number;
  critChance?: number;
  critMult?: number;
  areaPct?: number;
  armorPct?: number;
  spiritRegen?: number;
  magnetRange?: number;
  coinMult?: number;
  xpMult?: number;
  luckPct?: number;
}

export interface PetDef {
  id: string;
  index: number; // 1..20
  name: string;
  title: string;
  inspiration: string;
  rarity: Rarity;
  archetype: PetArchetype;
  skillKind: PetSkillKind;
  skillName: string;
  skillDesc: string;
  baseDamage: number;
  baseCooldown: number;
  scale: number; // visual scale (Kyubi ~2.35, Wyvern ~2.05)
  cost: number; // direct unlock cost in Magatama
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  eyeColor: string;
  passives: PetPassives;
  passiveSummary: string;
  hoverHeight: number;
  followDist: number;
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
  isElite?: boolean;
}

export interface HudSkillState {
  skillId: string;
  name: string;
  level: number;
  maxLevel: number;
  evolved: boolean;
  color: string;
  accentColor: string;
  cooldownRatio: number; // 0..1 ready
  bonusSummary?: string;
}

export interface ChestReward {
  title: string;
  description: string;
  accent: string;
  kind: 'coins' | 'skill_level' | 'evolve' | 'heal';
}

export interface HudSnapshot {
  phase: GamePhase;
  characterId: CharacterId;
  stageId: number;
  stageName: string;
  stageLoop: number;
  buildLabel?: string;
  buildColor?: string;
  buildBonusText?: string;
  weather: WeatherType;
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
  enemyCount: number;
  combo: number;
  comboTimer: number;
  difficultyTier: number;
  waveNumber: number;
  biome: BiomeId;
  elapsed: number;
  activeSlot: number;
  equippedSlots: string[];
  activeSkills: HudSkillState[];
  autoAttack: boolean;
  dashReadyRatio: number;
  ultReady: boolean;
  ultId: UltimateId;
  ultName: string;
  ultColor: string;
  rerollsLeft: number;
  boss: BossHudState | null;
  bossesDefeatedCount: number;
  discoveredGhostCount: number;
  draftChoices: DraftChoice[];
  chestRewards: ChestReward[];
  outcome: 'none' | 'victory' | 'defeat';
  nextBossIndex: number;
  nextBossKillsLeft: number;
  nearShrine: boolean;
  nearShrineCooldownSec?: number;
  nearAltarBossIndex: number | null;
  stageKills?: number;
  stageKillGoal?: number;
  comboFeverActive?: boolean;
  maxComboRun: number;
  curseLevel: number;
  threatLabel: string;
  threatColor: string;
  activeEvent: EndlessEventType | null;
  activeEventName: string | null;
  activeEventTimer: number;
  activeEventDuration: number;
  eventsCleared: number;
  newBestTime: boolean;
  newBestScore: boolean;
  newBestStage: boolean;
  newBestCombo: boolean;
  equippedPetId: string | null;
  petName: string | null;
  petRarity: Rarity | null;
  petColor: string | null;
  petCooldownRatio: number;
  muted: boolean;
  bannerText: string | null;
  bannerSub: string | null;
}

export interface PlayerStatsSnapshot {
  damageMult: number;
  attackSpeedMult: number;
  areaMult: number;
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
  xpMult: number;
  luckPct: number;
}

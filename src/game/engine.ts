import { soundEngine } from './audio';
import {
  ACTIVE_SKILLS,
  BIOME_LABELS,
  BOSSES,
  GHOSTS,
  META_UPGRADES,
  STAGES,
  ULTIMATES,
  getBossByIndex,
  getCharacterById,
  getSkillById,
  getStageById,
  getUltimateById,
  getWeaponById,
} from './catalog';
import {
  PETS,
  PET_SUMMON_COST,
  computePetUpgradeCost,
  drawPet,
  getPetById,
  getPetCooldownAtLevel,
  getPetDamageAtLevel,
  rollPetGacha,
} from './pets';
import {
  MAX_BUILD_SKILLS,
  applyLevelUpgrade,
  calculateAttackDamage,
  computeBuildSynergy,
  computeDifficultyTier,
  computeMetaUpgradeCost,
  computePlayerStatsFromSave,
  computeWeaponUpgradeCost,
  formatSkillBonusSummary,
  getNextUnbeatenBossIndex,
  getSkillArea,
  getSkillCooldown,
  getSkillCount,
  getSkillDamage,
  getThreatInfo,
  getWeaponCooldownAtLevel,
  getXpToNextLevel,
  loadSave,
  persistSave,
  pickGhostPoolForRange,
  pickGhostPoolForTier,
  rollDraftChoices,
  unlockWeaponInSave,
  type BuildSynergySnapshot,
} from './rules';
import {
  computeOrbitSlot,
  drawAstralMeteor,
  drawBankaiBlossomStorm,
  drawBlackFlashStrike,
  drawBuildBackAura,
  drawCelestialRibbons,
  drawComboOverdriveAura,
  drawDomainNova,
  drawExcaliburBeam,
  drawFoxfireOrb,
  drawGreatCleaveWave,
  drawHitSlashMark,
  drawHollowPurpleCore,
  drawJudgmentCutGrid,
  drawJudradjimPillar,
  drawKaguneBackTentacles,
  drawKaguneLash,
  drawMageHalo,
  drawMalevolentShrineDomain,
  drawOrnateMagicCircle,
  drawPortalGate,
  drawRasenShurikenOrb,
  drawRisingAuraWisps,
  drawSakugaEffect,
  drawSakuraDomain,
  drawSpiralLance,
  drawStarFlare,
  drawSumiSlash,
  drawTaperedCrescent,
  drawTaperedRibbon,
  drawTsukuyomiEclipse,
  drawTwinCrossSlash,
  drawVoidDomain,
  drawWaterDragonWave,
  drawWeaponFamilyGroundAura,
  drawZoltraakBeam,
  getSakugaProfile,
  renderImpactFrame,
  type SakugaFxStyle,
} from './sakuga';
import { SpriteAtlas } from './sprites';
import type {
  ActiveSkillDef,
  ActiveSkillInstance,
  BiomeId,
  BossDef,
  BossPattern,
  CharacterId,
  ChestReward,
  DraftChoice,
  EndlessEventType,
  GamePhase,
  GhostDef,
  HudSkillState,
  HudSnapshot,
  PersistentSave,
  PetDef,
  PlayerStatsSnapshot,
  StageDef,
  UltimateId,
  WeaponDef,
  WeaponEffect,
  WorldData,
  WorldProp,
} from './types';
import {
  TERRAIN_CELL_SIZE,
  TERRAIN_FROM_ID,
  TERRAIN_ID,
  WORLD_CENTER_X,
  WORLD_CENTER_Y,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  generateWorld,
} from './world';

interface EnemyEntity {
  id: number;
  isBoss: boolean;
  isElite?: boolean;
  isGolden?: boolean;
  ascension?: number;
  ghostDef?: GhostDef;
  bossDef?: BossDef;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  ghostHp: number;
  maxHp: number;
  radius: number;
  speed: number;
  damage: number;
  facing: number;
  hitFlash: number;
  burnTimer: number;
  freezeTimer: number;
  aiTimer: number;
  state: 'idle' | 'windup' | 'attack' | 'recover' | 'ko';
  stateTimer: number;
  telegraphAngle: number;
  telegraphX: number;
  telegraphY: number;
  patternIndex: number;
  phase: 1 | 2 | 3;
  koTimer: number;
  animSeed: number;
}

interface ProjectileEntity {
  active: boolean;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  isCrit: boolean;
  life: number;
  maxLife: number;
  color: string;
  trailColor: string;
  secondaryColor?: string;
  weapon?: WeaponDef;
  effect?: WeaponEffect;
  pierceLeft: number;
  hitIds: Set<number>;
  returning: boolean;
  angle: number;
  shape: 'ofuda' | 'shuriken' | 'arrow' | 'orb' | 'petal' | 'blade' | 'wave' | 'foxfire' | 'dragon' | 'rasen' | 'hollow_purple';
}

interface SlashVfx {
  x: number;
  y: number;
  angle: number;
  arc: number;
  radius: number;
  width?: number;
  life: number;
  maxLife: number;
  color: string;
  trailColor: string;
  accentColor?: string;
  kind:
    | 'crescent'
    | 'thrust'
    | 'ring'
    | 'x_cleave'
    | 'mandala_burst'
    | 'sakuga'
    | 'kagune_lash'
    | 'zoltraak_beam'
    | 'judradjim_pillar'
    | 'astral_meteor'
    | 'great_wave'
    | 'domain_nova'
    | 'void_domain'
    | 'sakura_domain'
    | 'portal_gate'
    | 'sumi_slash'
    | 'twin_cross'
    | 'spiral_lance'
    | 'tsukuyomi_eclipse'
    | 'black_flash'
    | 'judgment_cut'
    | 'malevolent_shrine'
    | 'excalibur_beam'
    | 'bankai_storm'
    | 'hit_mark';
  intensity?: number;
  fxStyle?: SakugaFxStyle;
  secondaryColor?: string;
  variant?: number;
  polarity?: number;
}

interface PendingImpact {
  x: number;
  y: number;
  radius: number;
  damage: number;
  life: number;
  maxLife: number;
  color: string;
  secondaryColor: string;
  accentColor: string;
  effect: WeaponEffect;
  isLightning: boolean;
}

interface GroundMark {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'fissure' | 'scorch';
}

const MAX_BLADE_TRAIL = 12;

interface PsychicBladeState {
  x: number;
  y: number;
  angle: number;
  scale: number;
  trailX: Float32Array;
  trailY: Float32Array;
  trailHead: number;
  trailCount: number;
}

const RARITY_RANK: Record<WeaponDef['rarity'], number> = {
  common: 1,
  rare: 2,
  epic: 3,
  legendary: 4,
  mythic: 5,
};

interface TelegraphVfx {
  x: number;
  y: number;
  radius: number;
  angle: number;
  length: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'circle' | 'line' | 'ring';
  damage: number;
  triggered: boolean;
  fromBoss: boolean;
}

interface LightningVfx {
  points: Array<{ x: number; y: number }>;
  life: number;
  maxLife: number;
  color: string;
  seed: number;
}

interface AfterimageVfx {
  x: number;
  y: number;
  facing: number;
  life: number;
  maxLife: number;
  tint: string;
  frame: number;
  sheetCol: number;
  sheetRow: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  scale: number;
  life: number;
  maxLife: number;
  isCrit: boolean;
}

interface PickupEntity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  kind: 'xp' | 'coin' | 'heal' | 'magnet' | 'chest' | 'bomb';
  value: number;
  life: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  kind: 'spark' | 'petal' | 'ring' | 'smoke' | 'ember' | 'snow' | 'rain';
}

const MAX_PARTICLES = 420;
const PROP_BUCKET_SIZE = 512;
const ENEMY_CELL_SIZE = 192;
const TERRAIN_CHUNK_CELLS = 8; // 8x8 cells = 512x512 px offscreen cached chunks
const TERRAIN_CHUNK_PX = TERRAIN_CELL_SIZE * TERRAIN_CHUNK_CELLS;
const MAX_SLASHES = 40;
const MAX_PROJECTILES = 140;
const MAX_LIGHTNINGS = 12;
const MAX_FLOATING_TEXTS = 24;
const MAX_PICKUPS = 140;

export class YokaiGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private world: WorldData;
  public atlas: SpriteAtlas;
  private onHudUpdate: (snap: HudSnapshot) => void;
  private onSaveUpdate: (save: PersistentSave) => void;

  public save: PersistentSave;
  private phase: GamePhase = 'title';
  private outcome: 'none' | 'victory' | 'defeat' = 'none';

  // Loop & timing
  private rafId: number | null = null;
  private lastTs = 0;
  private elapsed = 0;
  private titleTime = 0;
  private hitstop = 0;
  private eliteHitstopCd = 0;
  private trauma = 0;
  private screenFlash = 0;
  private screenFlashColor = '#ffffff';
  private speedLinesTimer = 0;
  private impactFrameTimer = 0;
  private impactFrameMax = 0.06;
  private impactFrameX = WORLD_CENTER_X;
  private impactFrameY = WORLD_CENTER_Y;
  private impactFrameAccent = '#fde047';
  private groundMarks: GroundMark[] = [];
  private hudEmitTimer = 0;
  private saveDirty = false;
  private saveFlushTimer = 2.0;
  private resizeObserver: ResizeObserver | null = null;
  private viewW = 1280;
  private viewH = 720;

  // Player state
  private px = WORLD_CENTER_X;
  private py = WORLD_CENTER_Y + 20;
  private pvx = 0;
  private pvy = 0;
  private pFacing = 1; // 1 right, -1 left
  private pAnimDist = 0;
  private pSquashX = 1;
  private pSquashY = 1;
  private pHitFlash = 0;
  private pInvuln = 0;
  private pHp = 120;
  private pGhostHp = 120;
  private pSpirit = 100;
  private pMaxSpirit = 100;
  private pXp = 0;
  private pLevel = 1;
  private pStats: PlayerStatsSnapshot;
  private activeSlot = 0;
  private attackCooldown = 0;
  private attackAnimTimer = 0;
  private attackAnimMax = 0.22;
  private attackSwingDir = 1;
  private lastAimAngle = 0;
  private moveDirY = 0;
  private weaponTipAccum = 0;
  private comboStep = 0;
  private dashTimer = 0;
  private dashCd = 0;
  private dashDx = 1;
  private dashDy = 0;
  private afterimageAccum = 0;
  private attackBuffer = 0;
  private dashBuffer = 0;
  private psychicBlades: PsychicBladeState[] = [];
  private psychicLagX = 0;
  private psychicLagY = 0;
  private psychicTime = 0;

  // Run metrics & Vampire Survivors systems
  private selectedCharacter: CharacterId = 'akari';
  private selectedStage = 1;
  private selectedUltimate: UltimateId = 'tsukuyomi_cleave';
  private shrineDomainWavesLeft = 0;
  private shrineDomainTimer = 0;
  private shrineDomainDmg = 0;
  private stageDef: StageDef = getStageById(1);
  private worldSeed = 20261220;
  private autoAttack = true;
  private activeSkills: ActiveSkillInstance[] = [];
  private maxActiveSkills = MAX_BUILD_SKILLS;
  private orbitalHitTimers = new Map<number, number>();
  private pendingImpacts: PendingImpact[] = [];
  private kills = 0;
  private runCoins = 0;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private difficultyTier = 1;
  private waveNumber = 1;
  private stageWaveCount = 0;
  private waveTimer = 25;
  private stageKills = 0;
  private stageBossesDefeated = 0;
  private stageTransitionTimer = 0;
  private bossesDefeatedThisRun = 0;
  private stageBossDefeated = false;
  private draftChoices: DraftChoice[] = [];
  private chestRewards: ChestReward[] = [];
  private rerollsLeft = 3;
  private spawnTimer = 0.6;
  private pendingGhostSpawns: Array<{ x: number; y: number; tierOverride?: number; isElite?: boolean; isGolden?: boolean }> = [];
  private ghostBiomePoolCache = new Map<string, GhostDef[]>();
  private nextEntityId = 1;
  private bannerText: string | null = null;
  private bannerSub: string | null = null;
  private bannerTimer = 0;
  private defeatedLastBossDelay = 0;
  private bossAutoSpawnedIndices = new Set<number>();
  private lightningFlash = 0;
  private weatherTimer = 0;

  // Camera
  private camX = WORLD_CENTER_X;
  private camY = WORLD_CENTER_Y;

  // Input state
  private keys = new Set<string>();
  private touchMoveX = 0;
  private touchMoveY = 0;
  private mouseDown = false;
  private mouseScreenX = 640;
  private mouseScreenY = 360;
  private pointerActive = false;

  // Entities & zero-GC particle pool
  private enemies: EnemyEntity[] = [];
  private projectiles: ProjectileEntity[] = [];
  private slashes: SlashVfx[] = [];
  private telegraphs: TelegraphVfx[] = [];
  private lightnings: LightningVfx[] = [];
  private afterimages: AfterimageVfx[] = [];
  private texts: FloatingText[] = [];
  private pickups: PickupEntity[] = [];
  private particles: Particle[] = [];
  private particleCursor = 0;

  // Ambient world particles timer
  private ambientTimer = 0;
  private attackTokenLimit = 6;
  private shrineCooldowns = new Map<number, number>();
  private shrineBlessTimer = 0;
  private lifestealCd = 0;
  private magnetPullTimer = 0;
  private perfectDodgeCd = 0;
  private dodgeFeverTimer = 0;
  private comboMilestoneAwarded = 0;
  private maxComboRun = 0;
  private curseLevel = 0;
  private activeEvent: EndlessEventType | null = null;
  private activeEventTimer = 0;
  private activeEventDuration = 0;
  private nextEventTimer = 28;
  private eventSpawnAccum = 0;
  private lastEventType: EndlessEventType | null = null;
  private eventsCleared = 0;
  private runStartBestScore = 0;
  private runStartBestTime = 0;
  private runStartBestStage = 1;
  private runStartBestCombo = 0;
  private newBestScore = false;
  private newBestTime = false;
  private newBestStage = false;
  private newBestCombo = false;
  private urnsBrokenRun = 0;
  private pendingAutoChests = 0;
  private pendingLevelUps = 0;

  // Performance caches (zero per-frame gradient/noise/bucket allocations!)
  private terrainCols = Math.ceil(WORLD_WIDTH / TERRAIN_CELL_SIZE);
  private terrainRows = Math.ceil(WORLD_HEIGHT / TERRAIN_CELL_SIZE);
  private biomeCache: BiomeId[] = [];
  private roadCache: Uint8Array = new Uint8Array(0);
  private terrainChunkCache: Map<number, HTMLCanvasElement> = new Map();
  private chunkCols = Math.ceil(WORLD_WIDTH / TERRAIN_CHUNK_PX);
  private chunkRows = Math.ceil(WORLD_HEIGHT / TERRAIN_CHUNK_PX);
  private propBucketCols = Math.ceil(WORLD_WIDTH / PROP_BUCKET_SIZE);
  private propBucketRows = Math.ceil(WORLD_HEIGHT / PROP_BUCKET_SIZE);
  private propBuckets: WorldProp[][] = [];
  private enemyGridCols = Math.ceil(WORLD_WIDTH / ENEMY_CELL_SIZE);
  private enemyGridRows = Math.ceil(WORLD_HEIGHT / ENEMY_CELL_SIZE);
  private enemyGrid: EnemyEntity[][] = [];
  private drawList: Array<{ y: number; prop: WorldProp | null; enemy: EnemyEntity | null; isPlayer: boolean; isPet?: boolean }> = [];
  private drawListPool: Array<{ y: number; prop: WorldProp | null; enemy: EnemyEntity | null; isPlayer: boolean; isPet?: boolean }> = [];
  private petX = WORLD_CENTER_X - 64;
  private petY = WORLD_CENTER_Y + 20;
  private petFacing = 1;
  private petTimer = 1.4;
  private petAttackPulse = 0;
  private renderNow = 0;
  private lastFrameDt = 0.016;
  private emaFrameMs = 16.6;
  private isMobileDevice = false;
  // Auto-adaptive mobile graphics tier: 2 = Tinggi, 1 = Seimbang, 0 = Lancar (only active on mobile)
  private mobileQualityTier: 0 | 1 | 2 = 2;
  private qualityCheckTimer = 1.6;
  private qualityCooldown = 0;
  private canvasLeft = 0;
  private canvasTop = 0;
  private propRenderCache = new Map<
    number,
    { sprite: HTMLCanvasElement; w: number; h: number; sw: number; halfW: number; hOff: number }
  >();
  private pRainIdx: number[] = [];
  private pStdIdx: number[] = [];
  private pGlowIdx: number[] = [];
  private glowSprite: HTMLCanvasElement;
  private glowSpriteRose: HTMLCanvasElement;
  private glowSpriteCyan: HTMLCanvasElement;
  private glowSpriteViolet: HTMLCanvasElement;
  private glowSpriteOrange: HTMLCanvasElement;
  private shadowSprite: HTMLCanvasElement;
  private vignetteCanvas: HTMLCanvasElement | null = null;
  private dangerVignetteCanvas: HTMLCanvasElement | null = null;
  private minimapBase: HTMLCanvasElement | null = null;
  private minimapTimer = 0;

  // Zero-GC projectile hit-set pool & cached active-skill flags
  private hitSetPool: Set<number>[] = [];
  private cachedSynergy: BuildSynergySnapshot = computeBuildSynergy([]);
  private hasKagune = false;
  private kaguneSkill: ActiveSkillInstance | undefined;
  private hasMageSkill = false;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    onSaveUpdate: (save: PersistentSave) => void
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas2D context unavailable');
    this.ctx = ctx;
    this.isMobileDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0);
    this.onHudUpdate = onHudUpdate;
    this.onSaveUpdate = onSaveUpdate;

    this.save = loadSave();
    this.selectedCharacter = 'akari';
    this.save.selectedCharacter = 'akari';
    this.selectedStage = this.save.selectedStage;
    this.selectedUltimate = this.save.selectedUltimate ?? 'tsukuyomi_cleave';
    this.stageDef = getStageById(this.selectedStage);
    soundEngine.muted = this.save.muted;
    soundEngine.setMobileMode(this.isMobileDevice);
    this.pStats = computePlayerStatsFromSave(this.save, 'akari');
    this.world = generateWorld(this.worldSeed, this.selectedStage);
    this.atlas = new SpriteAtlas();
    this.atlas.prebakeAllEnemies(GHOSTS, BOSSES);
    this.rebuildWorldCaches();

    // Pre-bake reusable radial glow sprites (zero per-frame createRadialGradient!)
    const bakeGlow = (r: number, g: number, b: number, innerA: number, midA: number) => {
      const gs = document.createElement('canvas');
      gs.width = 128;
      gs.height = 128;
      const gctx = gs.getContext('2d')!;
      const grad = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${innerA})`);
      grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, ${midA})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 128, 128);
      return gs;
    };
    this.glowSprite = bakeGlow(251, 191, 36, 0.34, 0.13);
    this.glowSpriteRose = bakeGlow(244, 63, 94, 0.34, 0.12);
    this.glowSpriteCyan = bakeGlow(56, 189, 248, 0.32, 0.12);
    this.glowSpriteViolet = bakeGlow(192, 132, 252, 0.34, 0.12);
    this.glowSpriteOrange = bakeGlow(249, 115, 22, 0.36, 0.13);

    // Pre-bake soft elliptical contact shadow sprite (eliminates hundreds of beginPath/ellipse/fill calls!)
    const sh = document.createElement('canvas');
    sh.width = 64;
    sh.height = 32;
    const shCtx = sh.getContext('2d')!;
    const shGrad = shCtx.createRadialGradient(32, 16, 4, 32, 16, 29);
    shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.46)');
    shGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.26)');
    shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    shCtx.fillStyle = shGrad;
    shCtx.beginPath();
    shCtx.ellipse(32, 16, 30, 14, 0, 0, Math.PI * 2);
    shCtx.fill();
    this.shadowSprite = sh;

    // Pre-allocate enemy spatial hash grid
    const totalEnemyCells = this.enemyGridCols * this.enemyGridRows;
    this.enemyGrid = new Array(totalEnemyCells);
    for (let i = 0; i < totalEnemyCells; i++) this.enemyGrid[i] = [];

    // Pre-allocate zero-GC particle pool
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        size: 3,
        color: '#fff',
        life: 0,
        maxLife: 1,
        gravity: 0,
        kind: 'spark',
      });
    }

    this.bindEvents();
    this.handleResize();
    this.syncBodyState();
    this.seedAmbientTitleWisps();
    this.emitHud();
    this.onSaveUpdate({ ...this.save });
  }

  public setMinimapCanvas(c: HTMLCanvasElement | null) {
    this.minimapCanvas = c;
  }

  public startLoop() {
    if (this.rafId !== null) return;
    this.lastTs = performance.now();
    const tick = (ts: number) => {
      const rawMs = ts - this.lastTs;
      this.lastTs = ts;
      if (rawMs > 0 && rawMs < 200) {
        this.emaFrameMs += (rawMs - this.emaFrameMs) * 0.08;
      }
      const dt = Math.min(Math.max(rawMs / 1000, 0.001), 0.05);
      this.lastFrameDt = dt;
      this.update(dt);
      this.render();
      if (this.isMobileDevice) {
        this.updateMobileQuality(dt);
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private getMobileDprCap(): number {
    if (this.mobileQualityTier === 2) return 1.3;
    if (this.mobileQualityTier === 1) return 1.05;
    return 0.85;
  }

  private getMaxSlashes(): number {
    if (!this.isMobileDevice || this.mobileQualityTier === 2) return MAX_SLASHES;
    return this.mobileQualityTier === 1 ? 30 : 22;
  }

  private applyMobileDpr() {
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(rawDpr, this.getMobileDprCap());
    const targetW = Math.round(this.viewW * dpr);
    const targetH = Math.round(this.viewH * dpr);
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.ctx.imageSmoothingEnabled = false;
    }
  }

  private updateMobileQuality(dt: number) {
    if (this.phase !== 'playing') return;
    if (this.qualityCooldown > 0) {
      this.qualityCooldown -= dt;
      return;
    }
    this.qualityCheckTimer -= dt;
    if (this.qualityCheckTimer > 0) return;
    this.qualityCheckTimer = 1.0;

    let nextTier: 0 | 1 | 2 = this.mobileQualityTier;
    if (this.emaFrameMs > 36 && this.mobileQualityTier > 0) {
      // Severe frame drop on phone -> jump directly to ultra-smooth mode
      nextTier = 0;
      this.qualityCooldown = 4.5;
    } else if (this.emaFrameMs > 26 && this.mobileQualityTier > 0) {
      nextTier = (this.mobileQualityTier - 1) as 0 | 1 | 2;
      this.qualityCooldown = 3.5;
    } else if (this.emaFrameMs < 18.2 && this.mobileQualityTier < 2) {
      // Generous headroom hysteresis so resolution never bounces/flickers
      nextTier = (this.mobileQualityTier + 1) as 0 | 1 | 2;
      this.qualityCooldown = 7.5;
    }

    if (nextTier !== this.mobileQualityTier) {
      this.mobileQualityTier = nextTier;
      this.applyMobileDpr();
    }
  }

  public destroy() {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    this.rafId = null;
    this.atlas.cancelPrebake();
    this.flushSaveIfDirty();
    this.unbindEvents();
    this.resizeObserver?.disconnect();
  }

  private flushSaveIfDirty(forceNotify = true) {
    if (!this.saveDirty) return;
    this.saveDirty = false;
    persistSave(this.save);
    if (forceNotify) this.onSaveUpdate({ ...this.save });
  }

  private syncBodyState() {
    const mapped =
      this.phase === 'title'
        ? 'title'
        : this.phase === 'playing'
        ? 'playing'
        : this.phase === 'gameover'
        ? 'gameover'
        : 'paused';
    document.body.dataset.state = mapped;
    document.body.dataset.phase = this.phase;
  }

  private rebuildWorldCaches() {
    this.biomeCache = new Array(this.terrainCols * this.terrainRows);
    this.roadCache = new Uint8Array(this.terrainCols * this.terrainRows);
    for (let gy = 0; gy < this.terrainRows; gy++) {
      for (let gx = 0; gx < this.terrainCols; gx++) {
        const wx = gx * 64 + 32;
        const wy = gy * 64 + 32;
        const idx = gy * this.terrainCols + gx;
        this.biomeCache[idx] = this.world.getBiomeAt(wx, wy);
        this.roadCache[idx] = this.world.isRoadAt(wx, wy) ? 1 : 0;
      }
    }
    // Build 512x512 spatial prop buckets for O(1) viewport & collision queries!
    const totalBuckets = this.propBucketCols * this.propBucketRows;
    this.propBuckets = new Array(totalBuckets);
    for (let i = 0; i < totalBuckets; i++) this.propBuckets[i] = [];
    for (let i = 0; i < this.world.props.length; i++) {
      const p = this.world.props[i];
      const bx = Math.max(0, Math.min(this.propBucketCols - 1, Math.floor(p.x / PROP_BUCKET_SIZE)));
      const by = Math.max(0, Math.min(this.propBucketRows - 1, Math.floor(p.y / PROP_BUCKET_SIZE)));
      this.propBuckets[by * this.propBucketCols + bx].push(p);
    }
    this.terrainChunkCache.clear();
    this.minimapBase = null;
    // Pre-cache prop sprite references & integer draw sizes (eliminates string allocs in hot Y-sort loop!)
    this.propRenderCache.clear();
    for (let i = 0; i < this.world.props.length; i++) {
      const p = this.world.props[i];
      if (p.kind === 'pond' || p.kind === 'boss_altar' || p.kind === 'lava_crack' || p.kind === 'lily_pad') continue;
      const spriteKey =
        p.kind === 'tree'
          ? `tree_${p.biome}`
          : p.kind === 'pine_tree'
          ? `pine_${p.biome}`
          : p.kind === 'mountain_peak'
          ? `mountain_peak_${p.biome}`
          : p.kind;
      const sprite = this.atlas.props.get(spriteKey) ?? this.atlas.props.get(p.kind) ?? this.atlas.props.get('rock');
      if (!sprite) continue;
      const scale =
        p.kind === 'mountain_peak'
          ? 2.9
          : p.kind === 'torii'
          ? 2.4
          : p.kind === 'cliff_rock' || p.kind === 'arch_ruin'
          ? 2.15
          : p.kind === 'totem'
          ? 1.85
          : p.kind === 'bridge_post'
          ? 1.7
          : p.kind === 'urn'
          ? 1.5
          : 2.0;
      const w = Math.round(sprite.width * scale);
      const h = Math.round(sprite.height * scale);
      const sw = Math.round(w * 0.68);
      this.propRenderCache.set(p.id, {
        sprite,
        w,
        h,
        sw,
        halfW: Math.round(w * 0.5),
        hOff: h - 8,
      });
    }
  }

  private forEachPropInRect(minX: number, minY: number, maxX: number, maxY: number, fn: (p: WorldProp) => void) {
    const bx0 = Math.max(0, Math.floor(minX / PROP_BUCKET_SIZE));
    const bx1 = Math.min(this.propBucketCols - 1, Math.floor(maxX / PROP_BUCKET_SIZE));
    const by0 = Math.max(0, Math.floor(minY / PROP_BUCKET_SIZE));
    const by1 = Math.min(this.propBucketRows - 1, Math.floor(maxY / PROP_BUCKET_SIZE));
    for (let by = by0; by <= by1; by++) {
      const rowOff = by * this.propBucketCols;
      for (let bx = bx0; bx <= bx1; bx++) {
        const bucket = this.propBuckets[rowOff + bx];
        for (let i = 0; i < bucket.length; i++) fn(bucket[i]);
      }
    }
  }

  public setCharacter(_charId: CharacterId) {
    // Only Akari is playable for now
    this.selectedCharacter = 'akari';
    this.save = { ...this.save, selectedCharacter: 'akari' };
    persistSave(this.save);
    this.pStats = computePlayerStatsFromSave(this.save, 'akari');
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public setStage(stageId: number) {
    const valid = STAGES.some((s) => s.id === stageId) ? stageId : 1;
    this.selectedStage = valid;
    this.stageDef = getStageById(valid);
    this.save = { ...this.save, selectedStage: valid };
    persistSave(this.save);
    this.world = generateWorld(this.worldSeed + valid * 1337, valid);
    this.rebuildWorldCaches();
    if (this.phase === 'title') {
      this.seedAmbientTitleWisps();
    }
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public setUltimate(ultId: UltimateId) {
    const valid = ULTIMATES.find((u) => u.id === ultId) ?? ULTIMATES[0];
    this.selectedUltimate = valid.id;
    this.save = { ...this.save, selectedUltimate: valid.id };
    persistSave(this.save);
    soundEngine.cardPick();
    if (this.phase === 'playing') {
      this.showBanner(`Ulti: ${valid.name}`, valid.subtitle, 1.4);
    }
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public cycleUltimate() {
    const idx = ULTIMATES.findIndex((u) => u.id === this.selectedUltimate);
    const next = ULTIMATES[(idx + 1) % ULTIMATES.length];
    this.setUltimate(next.id);
  }

  public randomizeWorld() {
    this.worldSeed = Math.floor(Math.random() * 9999999) + 1;
    this.world = generateWorld(this.worldSeed, this.selectedStage);
    this.rebuildWorldCaches();
    if (this.phase === 'title') {
      this.seedAmbientTitleWisps();
    }
    this.showBanner(
      this.world.landformLabel || 'Dunia Baru Terbentuk',
      `Benih #${this.worldSeed % 10000} · ${this.stageDef.name}`,
      2.4
    );
    this.emitHud();
  }

  public toggleAutoAttack() {
    this.autoAttack = !this.autoAttack;
    this.addFloatingText(
      this.px,
      this.py - 32,
      this.autoAttack ? 'AUTO: ON' : 'AUTO: OFF',
      this.autoAttack ? '#6ee7b7' : '#fda4af',
      1.0,
      false
    );
    this.emitHud();
  }

  public startNewRun() {
    soundEngine.unlock();
    this.save = loadSave();
    this.selectedCharacter = 'akari';
    this.save.selectedCharacter = 'akari';
    this.selectedStage = this.save.selectedStage;
    this.stageDef = getStageById(this.selectedStage);
    const char = getCharacterById('akari');

    // Regenerate fresh urns & stage world on each run
    this.world = generateWorld(this.worldSeed + this.selectedStage * 1337, this.selectedStage);
    this.rebuildWorldCaches();

    // Auto-select character starter weapon if already unlocked
    const starterIdx = this.save.equippedSlots.indexOf(char.starterWeaponId);
    this.activeSlot = starterIdx >= 0 ? starterIdx : 0;

    this.pStats = computePlayerStatsFromSave(this.save, this.selectedCharacter);
    this.px = WORLD_CENTER_X;
    this.py = WORLD_CENTER_Y + 30;
    this.pvx = 0;
    this.pvy = 0;
    this.pFacing = 1;
    this.pHp = this.pStats.maxHp;
    this.pGhostHp = this.pStats.maxHp;
    this.pSpirit = 100;
    this.pXp = 0;
    this.pLevel = 1;
    this.attackCooldown = 0;
    this.dashCooldownReset();
    this.pInvuln = 0.8;
    this.pHitFlash = 0;
    this.attackAnimTimer = 0;
    this.attackSwingDir = 1;
    this.moveDirY = 0;
    this.psychicBlades = [];
    this.psychicLagX = 0;
    this.psychicLagY = 0;
    this.orbitalHitTimers.clear();
    this.pendingImpacts = [];
    this.shrineDomainWavesLeft = 0;
    this.shrineDomainTimer = 0;
    this.draftChoices = [];
    this.chestRewards = [];
    this.rerollsLeft = 3;

    // Equip character's signature Vampire Survivors auto-cast skill at Lv.1
    this.activeSkills = [
      {
        skillId: char.starterSkillId,
        level: 1,
        evolved: false,
        timer: 0.45,
      },
    ];
    this.refreshSkillCache();

    this.kills = 0;
    this.runCoins = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.elapsed = 0;
    this.difficultyTier = Math.max(1, this.stageDef.recommendedTier);
    this.waveNumber = 1;
    this.stageWaveCount = 0;
    this.waveTimer = 25;
    this.lifestealCd = 0;
    this.shrineCooldowns.clear();
    this.shrineBlessTimer = 0;
    this.magnetPullTimer = 0;
    this.perfectDodgeCd = 0;
    this.dodgeFeverTimer = 0;
    this.comboMilestoneAwarded = 0;
    this.maxComboRun = 0;
    this.curseLevel = 0;
    this.activeEvent = null;
    this.activeEventTimer = 0;
    this.activeEventDuration = 0;
    this.nextEventTimer = 28;
    this.eventSpawnAccum = 0;
    this.lastEventType = null;
    this.eventsCleared = 0;
    this.runStartBestScore = this.save.bestScore;
    this.runStartBestTime = this.save.bestTimeSec;
    this.runStartBestStage = Math.max(1, this.save.bestStage);
    this.runStartBestCombo = this.save.bestCombo;
    this.newBestScore = false;
    this.newBestTime = false;
    this.newBestStage = false;
    this.newBestCombo = false;
    this.urnsBrokenRun = 0;
    this.pendingAutoChests = 0;
    this.pendingLevelUps = 0;
    this.stageKills = 0;
    this.stageBossesDefeated = 0;
    this.stageTransitionTimer = 0;
    this.bossesDefeatedThisRun = 0;
    this.stageBossDefeated = false;
    this.bossAutoSpawnedIndices.clear();
    this.ghostBiomePoolCache.clear();
    this.enemies = [];
    this.releaseAllProjectileHitSets();
    this.projectiles = [];
    this.slashes = [];
    this.telegraphs = [];
    this.lightnings = [];
    this.afterimages = [];
    this.texts = [];
    this.pickups = [];
    this.outcome = 'none';
    this.defeatedLastBossDelay = 0;
    this.camX = this.px;
    this.camY = this.py;
    this.petX = this.px - 68;
    this.petY = this.py + 8;
    this.petFacing = 1;
    this.petTimer = 1.1;
    this.petAttackPulse = 0;
    this.hitstop = 0;
    this.eliteHitstopCd = 0;
    this.trauma = 0;
    this.speedLinesTimer = 0;
    this.lightningFlash = 0;
    this.keys.clear();
    this.mouseDown = false;
    this.spawnTimer = 0.35;
    this.pendingGhostSpawns = [];
    this.saveFlushTimer = 2.0;
    this.phase = 'playing';
    this.syncBodyState();
    this.showBanner(
      `Stage ${this.stageDef.id}: ${this.stageDef.name}`,
      `${char.name} · Yokai Tier ${this.stageDef.ghostTierMin ?? 1}-${this.stageDef.ghostTierMax ?? 8}`,
      2.6
    );

    // Warm this stage's boss sprites up-front so boss spawn never stalls mid-frame
    this.atlas.warmBosses(BOSSES, this.stageDef.bossIndexStart, this.stageDef.bossIndexEnd);

    // Spawn an immediate wave using this stage's distinct enemy tier roster!
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      this.spawnGhostAt(this.px + Math.cos(a) * 300, this.py + Math.sin(a) * 255);
    }

    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.emitHud();
  }

  private dashCooldownReset() {
    this.dashTimer = 0;
    this.dashCd = 0;
  }

  private acquireHitSet(): Set<number> {
    const s = this.hitSetPool.pop();
    if (s) {
      s.clear();
      return s;
    }
    return new Set<number>();
  }

  private releaseHitSet(set: Set<number>) {
    if (this.hitSetPool.length < 320) {
      set.clear();
      this.hitSetPool.push(set);
    }
  }

  private releaseAllProjectileHitSets() {
    for (let i = 0; i < this.projectiles.length; i++) {
      this.releaseHitSet(this.projectiles[i].hitIds);
    }
  }

  private refreshSkillCache() {
    this.cachedSynergy = computeBuildSynergy(this.activeSkills);
    this.hasKagune = false;
    this.kaguneSkill = undefined;
    this.hasMageSkill = false;
    for (let i = 0; i < this.activeSkills.length; i++) {
      const sk = this.activeSkills[i];
      const pat = getSkillById(sk.skillId).pattern;
      if (pat === 'kagune_lash') {
        this.hasKagune = true;
        this.kaguneSkill = sk;
      } else if (pat === 'zoltraak_beam' || pat === 'judradjim_storm') {
        this.hasMageSkill = true;
      }
    }
  }

  private forEachEnemyInRect(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    fn: (e: EnemyEntity) => void
  ) {
    const cx0 = Math.max(0, Math.floor(minX / ENEMY_CELL_SIZE));
    const cx1 = Math.min(this.enemyGridCols - 1, Math.floor(maxX / ENEMY_CELL_SIZE));
    const cy0 = Math.max(0, Math.floor(minY / ENEMY_CELL_SIZE));
    const cy1 = Math.min(this.enemyGridRows - 1, Math.floor(maxY / ENEMY_CELL_SIZE));
    for (let cy = cy0; cy <= cy1; cy++) {
      const rowOff = cy * this.enemyGridCols;
      for (let cx = cx0; cx <= cx1; cx++) {
        const cell = this.enemyGrid[rowOff + cx];
        for (let k = 0; k < cell.length; k++) {
          const e = cell[k];
          if (e.state !== 'ko') fn(e);
        }
      }
    }
  }

  public setPhase(next: GamePhase) {
    soundEngine.unlock();
    this.phase = next;
    if (next !== 'playing') {
      this.keys.clear();
      this.mouseDown = false;
      this.flushSaveIfDirty();
    }
    this.syncBodyState();
    this.emitHud();
  }

  public togglePause() {
    if (this.phase === 'playing') this.setPhase('paused');
    else if (this.phase === 'paused') this.setPhase('playing');
    else if (this.phase === 'armory' || this.phase === 'bestiary') this.setPhase('playing');
  }

  public toggleMute() {
    this.save.muted = !this.save.muted;
    soundEngine.muted = this.save.muted;
    persistSave(this.save);
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public selectWeaponSlot(slotIdx: number) {
    if (slotIdx >= 0 && slotIdx < this.save.equippedSlots.length) {
      this.activeSlot = slotIdx;
      this.emitHud();
    }
  }

  public selectDraftChoice(choice: DraftChoice) {
    soundEngine.unlock();
    if (choice.kind === 'skill_evolve') soundEngine.evolve();
    else soundEngine.cardPick();

    if (choice.kind === 'stat' && choice.upgrade) {
      const prevMax = this.pStats.maxHp;
      this.pStats = applyLevelUpgrade(this.pStats, choice.upgrade, choice.statMult ?? 1);
      if (choice.upgrade.statKey === 'maxHp') {
        const gained = this.pStats.maxHp - prevMax;
        this.pHp = Math.min(this.pStats.maxHp, this.pHp + gained);
        this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
      }
      this.addFloatingText(this.px, this.py - 32, choice.title, choice.accent, 1.15, true);
    } else if (choice.skillId) {
      const def = getSkillById(choice.skillId);
      const existing = this.activeSkills.find((s) => s.skillId === choice.skillId);
      if (choice.kind === 'skill_evolve' && existing) {
        existing.evolved = true;
        existing.level = def.maxLevel;
        existing.timer = 0.08;
        this.speedLinesTimer = 0.55;
        this.screenFlash = 0.45;
        this.screenFlashColor = '#fde047';
        this.trauma = 0.65;
        this.showBanner(`EVOLUSI: ${def.evolvedName}!`, def.evolvedDescription, 2.8);
      } else if (choice.kind === 'skill_upgrade' && existing) {
        existing.level = Math.min(def.maxLevel, existing.level + 1);
        existing.timer = Math.min(existing.timer, 0.15);
        this.addFloatingText(this.px, this.py - 32, `${def.name} Lv.${existing.level}`, def.color, 1.15, false);
      } else if (choice.kind === 'skill_stat' && existing && choice.skillStatKey && choice.skillStatValue) {
        const val = choice.skillStatValue;
        if (choice.skillStatKey === 'area') existing.bonusAreaPct = (existing.bonusAreaPct ?? 0) + val;
        else if (choice.skillStatKey === 'damage') existing.bonusDamagePct = (existing.bonusDamagePct ?? 0) + val;
        else if (choice.skillStatKey === 'cooldown') existing.bonusCdPct = Math.min(0.55, (existing.bonusCdPct ?? 0) + val);
        else if (choice.skillStatKey === 'count') existing.bonusCount = (existing.bonusCount ?? 0) + val;
        existing.timer = Math.min(existing.timer, 0.1);
        this.addFloatingText(this.px, this.py - 32, choice.title, choice.accent, 1.2, true);
      } else if (choice.kind === 'skill_new' && !existing && this.activeSkills.length < this.maxActiveSkills) {
        this.activeSkills.push({ skillId: def.id, level: 1, evolved: false, timer: 0.12 });
        this.addFloatingText(this.px, this.py - 32, `BUILD: ${def.name}`, def.color, 1.2, true);
      }
    }

    this.refreshSkillCache();
    this.spawnBurst(this.px, this.py, choice.accent, 26, 'spark');
    this.draftChoices = [];

    // Chain pending level-ups smoothly if a huge boss XP burst granted 2+ levels!
    if (this.pendingLevelUps > 0) {
      this.pendingLevelUps -= 1;
      this.pLevel += 1;
      soundEngine.levelUp();
      this.draftChoices = rollDraftChoices(this.activeSkills, this.maxActiveSkills, this.pStats.luckPct);
      this.phase = 'levelup';
      this.syncBodyState();
      this.emitHud();
      return;
    }

    // If a stage transition was waiting on an auto-opened boss chest, finish nicely
    this.phase = 'playing';
    this.syncBodyState();
    this.emitHud();
  }

  public rerollDraft() {
    if (this.phase !== 'levelup' || this.rerollsLeft <= 0) return;
    this.rerollsLeft -= 1;
    this.draftChoices = rollDraftChoices(this.activeSkills, this.maxActiveSkills, this.pStats.luckPct);
    soundEngine.pickup();
    this.emitHud();
  }

  public closeChestModal() {
    if (this.phase !== 'chest') return;
    this.chestRewards = [];
    if (this.pendingAutoChests > 0) {
      this.pendingAutoChests -= 1;
      this.openChest();
      return;
    }
    if (this.pendingLevelUps > 0) {
      this.pendingLevelUps -= 1;
      this.pLevel += 1;
      soundEngine.levelUp();
      this.draftChoices = rollDraftChoices(this.activeSkills, this.maxActiveSkills, this.pStats.luckPct);
      this.phase = 'levelup';
      this.syncBodyState();
      this.emitHud();
      return;
    }
    this.phase = 'playing';
    this.syncBodyState();
    this.emitHud();
  }

  private openChest() {
    soundEngine.chestOpen();
    const rewards: ChestReward[] = [];
    const bonusCoins = Math.round((60 + this.waveNumber * 20) * this.pStats.coinMult * this.stageDef.coinMult);
    this.runCoins += bonusCoins;
    this.save.coins += bonusCoins;
    rewards.push({
      title: `+${bonusCoins} Magatama`,
      description: 'Harta karun roh dari peti yokai elit.',
      accent: '#fde047',
      kind: 'coins',
    });

    // Try evolving a maxed skill first!
    const evolvable = this.activeSkills.find((s) => {
      const def = getSkillById(s.skillId);
      return !s.evolved && s.level >= def.maxLevel;
    });
    if (evolvable) {
      const def = getSkillById(evolvable.skillId);
      evolvable.evolved = true;
      evolvable.timer = 0.08;
      soundEngine.evolve();
      rewards.push({
        title: `EVOLUSI: ${def.evolvedName}`,
        description: def.evolvedDescription,
        accent: '#f43f5e',
        kind: 'evolve',
      });
    } else {
      // Otherwise level up a random owned skill or unlock a new one!
      const upgradable = this.activeSkills.filter((s) => s.level < getSkillById(s.skillId).maxLevel);
      if (upgradable.length > 0) {
        const pick = upgradable[Math.floor(Math.random() * upgradable.length)];
        const def = getSkillById(pick.skillId);
        pick.level += 1;
        pick.timer = 0.1;
        rewards.push({
          title: `${def.name} Lv.${pick.level}`,
          description: `Naik level instan dari peti pusaka.`,
          accent: def.color,
          kind: 'skill_level',
        });
      } else if (this.activeSkills.length < this.maxActiveSkills) {
        const owned = new Set(this.activeSkills.map((s) => s.skillId));
        const pool = ACTIVE_SKILLS.filter((s) => !owned.has(s.id));
        if (pool.length > 0) {
          const def = pool[Math.floor(Math.random() * pool.length)];
          this.activeSkills.push({ skillId: def.id, level: 1, evolved: false, timer: 0.15 });
          rewards.push({
            title: `Skill Baru: ${def.name}`,
            description: def.description,
            accent: def.color,
            kind: 'skill_level',
          });
        }
      } else if (this.activeSkills.length > 0) {
        // When all 3 build slots are full & maxed, chests supercharge an owned skill!
        const pick = this.activeSkills[Math.floor(Math.random() * this.activeSkills.length)];
        const def = getSkillById(pick.skillId);
        pick.bonusAreaPct = (pick.bonusAreaPct ?? 0) + 0.12;
        pick.bonusDamagePct = (pick.bonusDamagePct ?? 0) + 0.15;
        rewards.push({
          title: `Supercharge: ${def.name}`,
          description: '+12% Area & +15% Damage untuk build inti!',
          accent: '#38bdf8',
          kind: 'skill_level',
        });
      }
    }

    const heal = Math.round(this.pStats.maxHp * 0.2);
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + heal);
    this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
    rewards.push({
      title: `Pulih +${heal} HP`,
      description: 'Energi spiritual mengisi kembali tubuhmu.',
      accent: '#34d399',
      kind: 'heal',
    });

    this.refreshSkillCache();
    this.chestRewards = rewards;
    this.phase = 'chest';
    this.keys.clear();
    this.mouseDown = false;
    persistSave(this.save);
    this.onSaveUpdate({ ...this.save });
    this.syncBodyState();
    this.emitHud();
  }

  // Armory / Save actions
  public unlockWeapon(weaponId: string) {
    const next = unlockWeaponInSave(this.save, weaponId);
    if (!next) return false;
    this.save = next;
    persistSave(this.save);
    soundEngine.levelUp();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return true;
  }

  public upgradeWeapon(weaponId: string) {
    if (!this.save.unlockedWeapons.includes(weaponId)) return false;
    const weapon = getWeaponById(weaponId);
    const curLvl = this.save.weaponLevels[weaponId] ?? 1;
    if (curLvl >= 10) return false;
    const cost = computeWeaponUpgradeCost(weapon, curLvl);
    if (this.save.coins < cost) return false;
    this.save = {
      ...this.save,
      coins: this.save.coins - cost,
      weaponLevels: { ...this.save.weaponLevels, [weaponId]: curLvl + 1 },
    };
    persistSave(this.save);
    soundEngine.pickup();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return true;
  }

  public equipWeapon(weaponId: string) {
    if (!this.save.unlockedWeapons.includes(weaponId)) return;
    const idx = this.save.equippedSlots.indexOf(weaponId);
    if (idx >= 0) {
      this.activeSlot = idx;
      this.emitHud();
      return;
    }
    const slots = [...this.save.equippedSlots];
    if (slots.length < 5) {
      slots.push(weaponId);
      this.activeSlot = slots.length - 1;
    } else {
      slots[this.activeSlot] = weaponId;
    }
    this.save = { ...this.save, equippedSlots: slots };
    persistSave(this.save);
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public buyMetaUpgrade(metaId: string) {
    const def = META_UPGRADES.find((m) => m.id === metaId);
    if (!def) return false;
    const cur = this.save.metaLevels[metaId] ?? 0;
    if (cur >= def.maxLevel) return false;
    const cost = computeMetaUpgradeCost(metaId, cur);
    if (this.save.coins < cost) return false;
    this.save = {
      ...this.save,
      coins: this.save.coins - cost,
      metaLevels: { ...this.save.metaLevels, [metaId]: cur + 1 },
    };
    persistSave(this.save);
    // Apply immediately to active run stats too!
    const oldMaxHp = this.pStats.maxHp;
    this.pStats = computePlayerStatsFromSave(this.save, this.selectedCharacter);
    if (this.pStats.maxHp > oldMaxHp) {
      this.pHp += this.pStats.maxHp - oldMaxHp;
    }
    soundEngine.levelUp();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return true;
  }

  private applyLivePetStats() {
    const oldMaxHp = this.pStats.maxHp;
    this.pStats = computePlayerStatsFromSave(this.save, this.selectedCharacter);
    if (this.pStats.maxHp > oldMaxHp) {
      this.pHp += this.pStats.maxHp - oldMaxHp;
      this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
    } else if (this.pHp > this.pStats.maxHp) {
      this.pHp = this.pStats.maxHp;
    }
  }

  public unlockPet(petId: string): boolean {
    const pet = getPetById(petId);
    if (!pet) return false;
    if (this.save.unlockedPets.includes(petId)) return true;
    if (this.save.coins < pet.cost) return false;
    this.save = {
      ...this.save,
      coins: this.save.coins - pet.cost,
      unlockedPets: [...this.save.unlockedPets, petId],
      petLevels: { ...this.save.petLevels, [petId]: 1 },
      equippedPet: petId,
    };
    this.applyLivePetStats();
    persistSave(this.save);
    soundEngine.levelUp();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return true;
  }

  public upgradePet(petId: string): boolean {
    const pet = getPetById(petId);
    if (!pet || !this.save.unlockedPets.includes(petId)) return false;
    const curLvl = this.save.petLevels[petId] ?? 1;
    if (curLvl >= 10) return false;
    const cost = computePetUpgradeCost(pet, curLvl);
    if (this.save.coins < cost) return false;
    this.save = {
      ...this.save,
      coins: this.save.coins - cost,
      petLevels: { ...this.save.petLevels, [petId]: curLvl + 1 },
    };
    this.applyLivePetStats();
    persistSave(this.save);
    soundEngine.pickup();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return true;
  }

  public equipPet(petId: string | null) {
    if (petId !== null && !this.save.unlockedPets.includes(petId)) return;
    this.save = { ...this.save, equippedPet: petId };
    this.applyLivePetStats();
    this.petTimer = 0.6;
    this.petAttackPulse = 0.9;
    persistSave(this.save);
    soundEngine.pickup();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
  }

  public summonPetGacha(): { pet: PetDef; isNew: boolean; refundedCoins: number; upgradedLevel: number } | null {
    if (this.save.coins < PET_SUMMON_COST) return null;
    const { pet, nextPity } = rollPetGacha(this.save.petPity ?? 0);
    const alreadyOwned = this.save.unlockedPets.includes(pet.id);
    let nextCoins = this.save.coins - PET_SUMMON_COST;
    let refundedCoins = 0;
    let nextLvl = this.save.petLevels[pet.id] ?? 1;
    let nextUnlocked = this.save.unlockedPets;
    let nextEquipped = this.save.equippedPet;

    if (alreadyOwned) {
      if (nextLvl < 10) {
        nextLvl += 1;
      } else {
        refundedCoins = Math.round(
          pet.rarity === 'mythic' ? 520 : pet.rarity === 'legendary' ? 320 : pet.rarity === 'epic' ? 200 : 120
        );
        nextCoins += refundedCoins;
      }
    } else {
      nextUnlocked = [...this.save.unlockedPets, pet.id];
      nextLvl = 1;
      // Auto-equip newly pulled Mythic/Legendary or if player has none equipped
      if (!nextEquipped || pet.rarity === 'mythic' || pet.rarity === 'legendary') {
        nextEquipped = pet.id;
      }
    }

    this.save = {
      ...this.save,
      coins: nextCoins,
      unlockedPets: nextUnlocked,
      equippedPet: nextEquipped,
      petLevels: { ...this.save.petLevels, [pet.id]: nextLvl },
      petPity: nextPity,
    };
    this.applyLivePetStats();
    persistSave(this.save);
    soundEngine.levelUp();
    this.onSaveUpdate({ ...this.save });
    this.emitHud();
    return { pet, isNew: !alreadyOwned, refundedCoins, upgradedLevel: nextLvl };
  }

  private updatePet(dt: number) {
    const pet = getPetById(this.save.equippedPet);
    if (!pet) return;
    this.petAttackPulse = Math.max(0, this.petAttackPulse - dt * 2.4);

    // Follow Akari with generous spacing for huge pets (Kyubi/Wyvern) so hero stays super readable
    const sideOffset = (this.pFacing >= 0 ? -1 : 1) * pet.followDist;
    const hoverX = Math.cos(this.elapsed * 1.45) * 18;
    const hoverY = Math.sin(this.elapsed * 2.1) * 14 - (pet.archetype === 'wyvern' || pet.archetype === 'dragon' || pet.archetype === 'phoenix' ? 22 : 6);
    const targetX = this.px + sideOffset + hoverX;
    const targetY = this.py + hoverY;
    const blend = 1 - Math.exp(-(pet.scale >= 1.8 ? 4.2 : 6.2) * dt);
    this.petX += (targetX - this.petX) * blend;
    this.petY += (targetY - this.petY) * blend;

    const nearest = this.findNearestEnemy(620);
    if (nearest) {
      this.petFacing = nearest.x >= this.petX ? 1 : -1;
    } else if (Math.abs(targetX - this.petX) > 4) {
      this.petFacing = targetX >= this.petX ? 1 : -1;
    }

    // Subtle ambient aura particles for Mythic & Legendary pets (scaled back automatically on low-end mobile)
    const allowPetAura = !this.isMobileDevice || this.mobileQualityTier > 0;
    if (allowPetAura && (pet.rarity === 'mythic' || pet.rarity === 'legendary') && Math.random() < dt * (pet.archetype === 'kyubi' ? 8 : 5)) {
      this.spawnParticle(
        this.petX + (Math.random() - 0.5) * 28 * pet.scale,
        this.petY - pet.hoverHeight + (Math.random() - 0.5) * 24,
        (Math.random() - 0.5) * 24,
        -28 - Math.random() * 26,
        pet.archetype === 'kyubi' ? 5 : 3.5,
        Math.random() < 0.5 ? pet.accentColor : pet.primaryColor,
        0.48,
        'ember'
      );
    }

    this.petTimer -= dt;
    if (this.petTimer > 0) return;

    const lvl = this.save.petLevels[pet.id] ?? 1;
    const cd = getPetCooldownAtLevel(pet, lvl);
    const dmg = Math.round(getPetDamageAtLevel(pet, lvl) * (1 + (this.pStats.damageMult - 1) * 0.55));
    const isSupport = pet.skillKind === 'heal_pulse' || pet.skillKind === 'herb_heal' || pet.skillKind === 'phoenix_nova';
    if (!nearest && !isSupport) {
      this.petTimer = 0.25;
      return;
    }
    this.petTimer = cd;
    this.petAttackPulse = 1.0;

    const aimX = nearest ? nearest.x : this.px + this.petFacing * 200;
    const aimY = nearest ? nearest.y : this.py;
    const angle = Math.atan2(aimY - this.petY, aimX - this.petX);
    const hitPool = (eff: WeaponEffect = 'none', pierce = 1) => ({
      x: this.petX,
      y: this.petY - pet.hoverHeight * 0.5,
      vx: Math.cos(angle) * 520,
      vy: Math.sin(angle) * 520,
      fromPlayer: true,
      damage: dmg,
      radius: 14,
      color: pet.primaryColor,
      trailColor: pet.accentColor,
      secondaryColor: pet.secondaryColor,
      life: 1.15,
      maxLife: 1.15,
      pierceLeft: pierce,
      returning: false,
      active: true,
      hitIds: this.acquireHitSet(),
      knockback: 140,
      isCrit: Math.random() < 0.18,
      angle,
      shape: 'orb' as const,
      effect: eff,
    });

    switch (pet.skillKind) {
      case 'bijudama': {
        soundEngine.petAttack('bijudama');
        // Kyubi's Colossal Bijudama Blast!
        const bx = aimX;
        const by = aimY;
        const blastR = 175 * this.pStats.areaMult;
        this.trauma = Math.min(1, this.trauma + 0.34);
        this.slashes.push({
          x: bx,
          y: by,
          angle: 0,
          arc: Math.PI * 2,
          radius: blastR,
          life: 0.44,
          maxLife: 0.44,
          color: '#ff6b1a',
          trailColor: '#fde047',
          kind: 'mandala_burst',
          intensity: 3,
        });
        this.groundMarks.push({
          x: bx,
          y: by + 4,
          angle: 0,
          radius: blastR * 0.68,
          color: '#ea580c',
          life: 2.2,
          maxLife: 2.2,
          kind: 'scorch',
        });
        this.spawnBurst(bx, by, '#fde047', 26, 'spark');
        this.spawnBurst(bx, by, '#ef4444', 18, 'ember');
        this.forEachEnemyInRect(bx - blastR, by - blastR, bx + blastR, by + blastR, (e) => {
          const dx = e.x - bx;
          const dy = e.y - by;
          if (dx * dx + dy * dy <= blastR * blastR) {
            e.burnTimer = Math.max(e.burnTimer, 3.2);
            this.damageEnemy(e, dmg, true, 240, dx, dy);
          }
        });
        this.addFloatingText(bx, by - 36, 'BIJUDAMA!', '#fde047', 1.25, true);
        break;
      }
      case 'wyvern_meteor': {
        soundEngine.petAttack('wyvern');
        // Huge Rare Wyvern Fire Breath + Magma Meteor Impact!
        const blastR = 148 * this.pStats.areaMult;
        this.trauma = Math.min(1, this.trauma + 0.28);
        this.projectiles.push({
          ...hitPool('burn', 6),
          shape: 'wave',
          radius: 42,
          vx: Math.cos(angle) * 430,
          vy: Math.sin(angle) * 430,
        });
        this.slashes.push({
          x: aimX,
          y: aimY,
          angle: 0,
          arc: Math.PI * 2,
          radius: blastR,
          life: 0.38,
          maxLife: 0.38,
          color: '#fb923c',
          trailColor: '#991b1b',
          kind: 'mandala_burst',
          intensity: 2,
        });
        this.spawnBurst(aimX, aimY, '#fb923c', 24, 'ember');
        this.forEachEnemyInRect(aimX - blastR, aimY - blastR, aimX + blastR, aimY + blastR, (e) => {
          const dx = e.x - aimX;
          const dy = e.y - aimY;
          if (dx * dx + dy * dy <= blastR * blastR) {
            e.burnTimer = Math.max(e.burnTimer, 3.0);
            this.damageEnemy(e, dmg, Math.random() < 0.25, 220, dx, dy);
          }
        });
        break;
      }
      case 'dragon_breath': {
        soundEngine.petAttack('dragon');
        this.projectiles.push({
          ...hitPool('lightning', 8),
          shape: 'dragon',
          radius: 36,
          vx: Math.cos(angle) * 560,
          vy: Math.sin(angle) * 560,
        });
        if (nearest) this.triggerChainLightning(nearest, Math.round(dmg * 0.55), pet.accentColor);
        this.spawnBurst(this.petX, this.petY - 24, pet.primaryColor, 12, 'spark');
        break;
      }
      case 'phoenix_nova': {
        soundEngine.petAttack('phoenix');
        const healAmt = Math.round(this.pStats.maxHp * 0.04);
        this.pHp = Math.min(this.pStats.maxHp, this.pHp + healAmt);
        this.addFloatingText(this.px, this.py - 32, `+${healAmt} HP`, '#fde047', 1.05, false);
        const r = 150 * this.pStats.areaMult;
        this.slashes.push({
          x: this.px,
          y: this.py,
          angle: 0,
          arc: Math.PI * 2,
          radius: r,
          life: 0.36,
          maxLife: 0.36,
          color: '#fb923c',
          trailColor: '#fde047',
          kind: 'mandala_burst',
          intensity: 2,
        });
        this.forEachEnemyInRect(this.px - r, this.py - r, this.px + r, this.py + r, (e) => {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          if (dx * dx + dy * dy <= r * r) {
            e.burnTimer = Math.max(e.burnTimer, 2.8);
            this.damageEnemy(e, dmg, false, 180, dx, dy);
          }
        });
        break;
      }
      case 'chakra_cleave':
      case 'moon_fang': {
        soundEngine.petAttack('heavy');
        this.projectiles.push({
          ...hitPool('pierce', 7),
          shape: 'wave',
          radius: pet.skillKind === 'chakra_cleave' ? 40 : 32,
          vx: Math.cos(angle) * 580,
          vy: Math.sin(angle) * 580,
        });
        break;
      }
      case 'dharma_lightning':
      case 'chain_bolt': {
        soundEngine.petAttack(pet.skillKind === 'dharma_lightning' ? 'heavy' : 'light');
        if (nearest) {
          this.damageEnemy(nearest, dmg, true, 120, nearest.x - this.petX, nearest.y - this.petY);
          this.triggerChainLightning(nearest, Math.round(dmg * 0.72), pet.accentColor);
          if (pet.skillKind === 'dharma_lightning') {
            this.spawnBurst(nearest.x, nearest.y, '#fde047', 14, 'spark');
          }
        }
        break;
      }
      case 'heal_pulse':
      case 'herb_heal': {
        const healAmt = Math.round(this.pStats.maxHp * (pet.skillKind === 'heal_pulse' ? 0.06 : 0.035));
        this.pHp = Math.min(this.pStats.maxHp, this.pHp + healAmt);
        this.addFloatingText(this.px, this.py - 28, `+${healAmt} HP`, '#6ee7b7', 1.05, false);
        this.spawnBurst(this.px, this.py, '#4ade80', 12, 'spark');
        if (pet.skillKind === 'heal_pulse') {
          const r = 135;
          this.forEachEnemyInRect(this.px - r, this.py - r, this.px + r, this.py + r, (e) => {
            const dx = e.x - this.px;
            const dy = e.y - this.py;
            if (dx * dx + dy * dy <= r * r) this.damageEnemy(e, dmg, false, 300, dx, dy);
          });
        }
        break;
      }
      case 'spirit_vortex': {
        soundEngine.petAttack('heavy');
        const r = 175;
        this.slashes.push({
          x: aimX,
          y: aimY,
          angle: 0,
          arc: Math.PI * 2,
          radius: r * 0.7,
          life: 0.34,
          maxLife: 0.34,
          color: '#a855f7',
          trailColor: '#fde047',
          kind: 'mandala_burst',
          intensity: 1,
        });
        this.forEachEnemyInRect(aimX - r, aimY - r, aimX + r, aimY + r, (e) => {
          const dx = aimX - e.x;
          const dy = aimY - e.y;
          const dSq = dx * dx + dy * dy;
          if (dSq <= r * r && dSq > 16) {
            const d = Math.sqrt(dSq);
            if (!e.isBoss) {
              e.vx += (dx / d) * 240;
              e.vy += (dy / d) * 240;
            }
            this.damageEnemy(e, dmg, false, 40, -dx, -dy);
          }
        });
        break;
      }
      case 'foxfire_volley':
      case 'star_barrage': {
        soundEngine.petAttack('light');
        for (let k = -1; k <= 1; k++) {
          const a = angle + k * 0.24;
          this.projectiles.push({
            ...hitPool(pet.skillKind === 'foxfire_volley' ? 'homing' : 'none', 1),
            angle: a,
            vx: Math.cos(a) * 440,
            vy: Math.sin(a) * 440,
            radius: 10,
            damage: Math.round(dmg * 0.65),
          });
        }
        break;
      }
      case 'wind_feather': {
        for (let k = -1; k <= 1; k += 2) {
          const a = angle + k * 0.14;
          this.projectiles.push({
            ...hitPool('pierce', 3),
            angle: a,
            vx: Math.cos(a) * 600,
            vy: Math.sin(a) * 600,
            radius: 11,
            damage: Math.round(dmg * 0.78),
          });
        }
        break;
      }
      case 'frost_lance': {
        this.projectiles.push({ ...hitPool('freeze', 3), radius: 13 });
        break;
      }
      case 'ember_orb': {
        this.projectiles.push({ ...hitPool('nova', 2), radius: 14 });
        break;
      }
      case 'arcane_orb': {
        this.projectiles.push({ ...hitPool('homing', 2), radius: 12 });
        break;
      }
      case 'saw_dash': {
        this.slashes.push({
          x: aimX,
          y: aimY,
          angle,
          arc: 0,
          radius: 42,
          life: 0.18,
          maxLife: 0.18,
          color: '#fb923c',
          trailColor: '#fde047',
          kind: 'hit_mark',
        });
        if (nearest) this.damageEnemy(nearest, dmg, true, 160, nearest.x - this.petX, nearest.y - this.petY);
        break;
      }
      case 'bubble_burst':
      case 'gem_beam': {
        this.projectiles.push({ ...hitPool('pierce', 2), radius: pet.skillKind === 'bubble_burst' ? 14 : 10 });
        break;
      }
    }
  }

  public addCurse() {
    if (this.phase !== 'playing') return;
    if (this.curseLevel >= 10) {
      this.addFloatingText(this.px, this.py - 34, 'KUTUKAN MAKS!', '#f43f5e', 1.15, true);
      return;
    }
    this.curseLevel += 1;
    soundEngine.curseActivate();
    this.screenFlash = 0.24;
    this.screenFlashColor = '#e11d48';
    this.trauma = Math.min(1, this.trauma + 0.32);
    this.slashes.push({
      x: this.px,
      y: this.py,
      angle: 0,
      arc: Math.PI * 2,
      radius: 120,
      life: 0.36,
      maxLife: 0.36,
      color: '#f43f5e',
      trailColor: '#fde047',
      kind: 'mandala_burst',
      intensity: 2,
    });
    this.spawnBurst(this.px, this.py, '#f43f5e', 18, 'ember');
    this.addFloatingText(this.px, this.py - 38, `KUTUKAN +${this.curseLevel}`, '#fb7185', 1.32, true);
    this.showBanner(
      `KUTUKAN TINGKAT ${this.curseLevel}`,
      `+${this.curseLevel * 25}% Magatama · +${this.curseLevel * 18}% XP · +${this.curseLevel * 15}% Skor · Musuh lebih ganas!`,
      2.2
    );
    this.emitHud();
  }

  private getEventMeta(ev: EndlessEventType): { name: string; sub: string; duration: number; color: string } {
    switch (ev) {
      case 'blood_moon_frenzy':
        return {
          name: 'Gerhana Merah',
          sub: 'Yokai membanjir +55% · Hadiah +50% Magatama, XP & Skor!',
          duration: 12,
          color: '#fb7185',
        };
      case 'treasure_rush':
        return {
          name: 'Hujan Emas',
          sub: 'Yokai Emas muncul! Buru untuk jackpot Magatama!',
          duration: 11,
          color: '#fde047',
        };
      case 'elite_ambush':
        return {
          name: 'Serbuan Elit',
          sub: 'Pasukan Elit mengepung — kalahkan untuk Peti Pusaka!',
          duration: 12,
          color: '#c084fc',
        };
      case 'spirit_overload':
        return {
          name: 'Luapan Spirit',
          sub: 'Regenerasi Spirit 3.5× lebih cepat — lepas Ultimate!',
          duration: 14,
          color: '#38bdf8',
        };
    }
  }

  private updateEndlessEvents(dt: number) {
    if (this.activeEvent) {
      this.activeEventTimer -= dt;
      if (this.activeEvent === 'treasure_rush') {
        this.eventSpawnAccum += dt;
        if (this.eventSpawnAccum >= 1.75) {
          this.eventSpawnAccum = 0;
          const a = Math.random() * Math.PI * 2;
          const d = 300 + Math.random() * 140;
          this.spawnGhostAt(this.px + Math.cos(a) * d, this.py + Math.sin(a) * d, undefined, false, true);
        }
      }
      if (this.activeEventTimer <= 0) {
        const finished = this.activeEvent;
        this.activeEvent = null;
        this.activeEventTimer = 0;
        this.activeEventDuration = 0;
        this.eventsCleared += 1;
        this.nextEventTimer = Math.max(28, 44 - Math.min(12, this.stageDef.id * 1.2));
        const bonusCoins = Math.round((45 + this.stageDef.id * 22) * (1 + this.curseLevel * 0.25));
        this.runCoins += bonusCoins;
        this.save.coins += bonusCoins;
        this.saveDirty = true;
        this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.round(this.pStats.maxHp * 0.1));
        if (finished === 'elite_ambush') {
          this.pushPickup({ x: this.px + 34, y: this.py, vx: 40, vy: -70, kind: 'chest', value: 1, life: 60 });
        } else if (finished === 'treasure_rush') {
          this.magnetPullTimer = Math.max(this.magnetPullTimer, 2.2);
        }
        soundEngine.levelUp();
        this.addFloatingText(this.px, this.py - 46, `EVENT SELESAI! +${bonusCoins}`, '#fde047', 1.28, true);
        this.emitHud();
      }
      return;
    }

    this.nextEventTimer -= dt;
    if (this.nextEventTimer <= 0) {
      const pool: EndlessEventType[] = ['blood_moon_frenzy', 'treasure_rush', 'elite_ambush', 'spirit_overload'];
      const candidates = pool.filter((ev) => ev !== this.lastEventType);
      const picked = candidates[Math.floor(Math.random() * candidates.length)];
      this.lastEventType = picked;
      const meta = this.getEventMeta(picked);
      this.activeEvent = picked;
      this.activeEventDuration = meta.duration;
      this.activeEventTimer = meta.duration;
      this.eventSpawnAccum = 0;

      soundEngine.eventStart(picked);
      this.screenFlash = 0.22;
      this.screenFlashColor = meta.color;
      this.trauma = Math.min(1, this.trauma + 0.28);
      this.showBanner(`EVENT: ${meta.name.toUpperCase()}!`, meta.sub, 2.5);

      if (picked === 'elite_ambush') {
        const eliteCount = 2 + (this.stageDef.id >= 4 ? 1 : 0);
        for (let i = 0; i < eliteCount; i++) {
          const a = (i / eliteCount) * Math.PI * 2 + Math.random() * 0.4;
          this.spawnGhostAt(this.px + Math.cos(a) * 340, this.py + Math.sin(a) * 280, undefined, true, false);
        }
      } else if (picked === 'treasure_rush') {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2 + Math.random() * 0.5;
          this.spawnGhostAt(this.px + Math.cos(a) * 310, this.py + Math.sin(a) * 250, undefined, false, true);
        }
      } else if (picked === 'spirit_overload') {
        this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + 35);
      }
      this.emitHud();
    }
  }

  public summonBoss(bossIndex?: number) {
    if (this.phase !== 'playing') return;
    const existingBoss = this.enemies.find((e) => e.isBoss && e.state !== 'ko');
    if (existingBoss) return;
    const idx = bossIndex ?? getNextUnbeatenBossIndex(this.save.defeatedBosses);
    const boss = getBossByIndex(idx);
    const angle = Math.random() * Math.PI * 2;
    const bx = Math.max(220, Math.min(WORLD_WIDTH - 220, this.px + Math.cos(angle) * 280));
    const by = Math.max(220, Math.min(WORLD_HEIGHT - 220, this.py + Math.sin(angle) * 240));
    this.spawnBossEntity(boss, bx, by);
  }

  public triggerUltimate() {
    if (this.phase !== 'playing') return;
    if (this.pSpirit < 100) return;
    this.pSpirit = 0;
    const ult = getUltimateById(this.selectedUltimate);
    const activeWeapon = this.getActiveWeapon();
    const wLevel = this.save.weaponLevels[activeWeapon.id] ?? 1;
    const { damage: baseUltDmg } = calculateAttackDamage(activeWeapon, wLevel, this.pStats, 0.01, 1.0);
    const aimAngle = this.getAimAngle();

    soundEngine.ultimate(ult.id);
    this.speedLinesTimer = 0.72;
    this.impactFrameMax = 0.085;
    this.impactFrameTimer = this.impactFrameMax;
    this.impactFrameX = this.px;
    this.impactFrameY = this.py;
    this.impactFrameAccent = ult.primaryColor;
    this.screenFlash = 0.52;
    this.screenFlashColor = ult.accentColor;
    this.trauma = Math.min(1, this.trauma + 0.85);
    this.hitstop = 0.075;
    this.pInvuln = Math.max(this.pInvuln, 1.15);
    this.showBanner(`${ult.name}!`, ult.subtitle, 1.5);

    this.groundMarks.push({
      x: this.px,
      y: this.py + 4,
      angle: aimAngle,
      radius: 190,
      color: ult.primaryColor,
      life: 2.8,
      maxLife: 2.8,
      kind: 'scorch',
    });

    if (ult.id === 'malevolent_shrine') {
      // Sukuna-inspired expanding blood domain with 4 rapid multi-wave Dismantle flurries!
      this.slashes.push({
        x: this.px,
        y: this.py - 12,
        angle: 0,
        arc: Math.PI * 2,
        radius: 440,
        life: 1.35,
        maxLife: 1.35,
        color: '#ef4444',
        trailColor: '#991b1b',
        kind: 'malevolent_shrine',
        intensity: 5,
      });
      this.shrineDomainDmg = Math.round(baseUltDmg * 1.45);
      this.shrineDomainWavesLeft = 4;
      this.shrineDomainTimer = 0.05;
      this.spawnBurst(this.px, this.py, '#ef4444', 36, 'spark');
      this.emitHud();
      return;
    }

    if (ult.id === 'infinite_void_purple') {
      // Gojo-inspired Hollow Purple: converging red+blue flash then colossal erasure orb!
      this.slashes.push({
        x: this.px,
        y: this.py - 14,
        angle: 0,
        arc: Math.PI * 2,
        radius: 260,
        life: 0.55,
        maxLife: 0.55,
        color: '#a855f7',
        trailColor: '#ef4444',
        secondaryColor: '#38bdf8',
        kind: 'void_domain',
        intensity: 5,
      });
      this.projectiles.push({
        active: true,
        fromPlayer: true,
        x: this.px + Math.cos(aimAngle) * 38,
        y: this.py - 14 + Math.sin(aimAngle) * 38,
        vx: Math.cos(aimAngle) * 320,
        vy: Math.sin(aimAngle) * 320,
        radius: 78,
        damage: Math.round(baseUltDmg * 4.4),
        isCrit: true,
        life: 1.7,
        maxLife: 1.7,
        color: '#9333ea',
        trailColor: '#e879f9',
        secondaryColor: '#38bdf8',
        effect: 'vortex',
        pierceLeft: 99,
        hitIds: this.acquireHitSet(),
        returning: false,
        angle: aimAngle,
        shape: 'hollow_purple',
      });
      this.spawnBurst(this.px, this.py, '#c084fc', 42, 'spark');
      this.emitHud();
      return;
    }

    if (ult.id === 'excalibur_starfall') {
      // Fate-inspired colossal Excalibur holy beam + 12 Gate of Babylon golden homing swords!
      const beamLen = 780;
      const beamW = 68;
      this.slashes.push({
        x: this.px,
        y: this.py - 14,
        angle: aimAngle,
        arc: 0,
        radius: beamLen,
        width: beamW,
        life: 0.72,
        maxLife: 0.72,
        color: '#fde047',
        trailColor: '#f59e0b',
        kind: 'excalibur_beam',
        intensity: 5,
      });
      this.hitLineEnemies(this.px, this.py, aimAngle, beamLen, beamW * 1.15, Math.round(baseUltDmg * 4.1), 'nova', 320);
      this.breakUrnsInRadius(this.px + Math.cos(aimAngle) * 260, this.py + Math.sin(aimAngle) * 260, 160);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const gx = this.px + Math.cos(a) * 64;
        const gy = this.py - 22 + Math.sin(a) * 48;
        this.slashes.push({
          x: gx,
          y: gy,
          angle: a,
          arc: 0,
          radius: 22,
          life: 0.42,
          maxLife: 0.42,
          color: '#fde047',
          trailColor: '#f59e0b',
          accentColor: '#ffffff',
          kind: 'portal_gate',
        });
        if (this.projectiles.length < MAX_PROJECTILES) {
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: gx,
            y: gy,
            vx: Math.cos(a) * 600,
            vy: Math.sin(a) * 600,
            radius: 14,
            damage: Math.round(baseUltDmg * 1.45),
            isCrit: true,
            life: 1.35,
            maxLife: 1.35,
            color: '#fde047',
            trailColor: '#ffffff',
            secondaryColor: '#f59e0b',
            effect: 'homing',
            pierceLeft: 4,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'blade',
          });
        }
      }
      this.spawnBurst(this.px, this.py, '#fde047', 48, 'spark');
      this.emitHud();
      return;
    }

    if (ult.id === 'shinra_bankai') {
      // Bleach-inspired Senbonzakura/Hyorinmaru: freeze storm, heal 20% HP, 20 homing sakura-ice petals!
      const heal = Math.round(this.pStats.maxHp * 0.2);
      this.pHp = Math.min(this.pStats.maxHp, this.pHp + heal);
      this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
      this.addFloatingText(this.px, this.py - 36, `+${heal} HP`, '#6ee7b7', 1.25, false);
      this.slashes.push({
        x: this.px,
        y: this.py - 10,
        angle: 0,
        arc: Math.PI * 2,
        radius: 420,
        life: 0.92,
        maxLife: 0.92,
        color: '#7dd3fc',
        trailColor: '#fb7185',
        kind: 'bankai_storm',
        intensity: 5,
      });
      const r = 430;
      const rSq = r * r;
      this.forEachEnemyInRect(this.px - r, this.py - r, this.px + r, this.py + r, (enemy) => {
        const dx = enemy.x - this.px;
        const dy = enemy.y - this.py;
        if (dx * dx + dy * dy <= rSq) {
          enemy.freezeTimer = Math.max(enemy.freezeTimer, 3.6);
          this.damageEnemy(enemy, Math.round(baseUltDmg * 2.4), true, dx, dy, 190);
        }
      });
      for (let i = 0; i < 20; i++) {
        if (this.projectiles.length >= MAX_PROJECTILES) break;
        const a = (i / 20) * Math.PI * 2;
        this.projectiles.push({
          active: true,
          fromPlayer: true,
          x: this.px + Math.cos(a) * 28,
          y: this.py - 12 + Math.sin(a) * 28,
          vx: Math.cos(a) * 440,
          vy: Math.sin(a) * 440,
          radius: 12,
          damage: Math.round(baseUltDmg * 1.1),
          isCrit: true,
          life: 1.9,
          maxLife: 1.9,
          color: i % 2 === 0 ? '#fda4af' : '#bae6fd',
          trailColor: i % 2 === 0 ? '#f43f5e' : '#0284c7',
          effect: 'homing',
          pierceLeft: 2,
          hitIds: this.acquireHitSet(),
          returning: false,
          angle: a,
          shape: 'petal',
        });
      }
      this.spawnBurst(this.px, this.py, '#bae6fd', 40, 'spark');
      this.spawnBurst(this.px, this.py, '#fda4af', 42, 'petal');
      this.emitHud();
      return;
    }

    // Default: Tsukuyomi Cleave
    this.slashes.push({
      x: this.px,
      y: this.py - 18,
      angle: 0,
      arc: Math.PI * 2,
      radius: 360,
      life: 0.78,
      maxLife: 0.78,
      color: '#fde047',
      trailColor: '#e11d48',
      kind: 'tsukuyomi_eclipse',
      intensity: 5,
    });
    this.slashes.push({
      x: this.px,
      y: this.py,
      angle: 0,
      arc: Math.PI * 2,
      radius: 310,
      life: 0.58,
      maxLife: 0.58,
      color: '#fde047',
      trailColor: '#e11d48',
      kind: 'mandala_burst',
      intensity: 5,
    });
    this.slashes.push({
      x: this.px,
      y: this.py,
      angle: Math.PI * 0.25,
      arc: Math.PI * 2,
      radius: 290,
      life: 0.42,
      maxLife: 0.42,
      color: '#ffffff',
      trailColor: '#f43f5e',
      kind: 'x_cleave',
      intensity: 5,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.slashes.push({
        x: this.px + Math.cos(a) * 44,
        y: this.py + Math.sin(a) * 44,
        angle: a,
        arc: Math.PI * 0.96,
        radius: 235 + (i % 2) * 65,
        life: 0.44,
        maxLife: 0.44,
        color: i % 2 === 0 ? '#fde047' : '#fb7185',
        trailColor: '#e11d48',
        kind: 'crescent',
        intensity: 5,
      });
    }

    const ultR = 400;
    const ultRSq = ultR * ultR;
    this.forEachEnemyInRect(this.px - ultR, this.py - ultR, this.px + ultR, this.py + ultR, (enemy) => {
      const dx = enemy.x - this.px;
      const dy = enemy.y - this.py;
      if (dx * dx + dy * dy <= ultRSq) {
        this.damageEnemy(enemy, Math.round(baseUltDmg * 3.5), true, dx, dy, 370);
      }
    });
    this.spawnBurst(this.px, this.py, '#fde047', 46, 'spark');
    this.spawnBurst(this.px, this.py, '#fb7185', 36, 'petal');
    this.emitHud();
  }

  private getActiveWeapon(): WeaponDef {
    const id = this.save.equippedSlots[this.activeSlot] ?? this.save.equippedSlots[0] ?? 'wpn_01';
    return getWeaponById(id);
  }

  private showBanner(text: string, sub: string, duration = 2.0) {
    this.bannerText = text;
    this.bannerSub = sub;
    this.bannerTimer = duration;
  }

  private seedAmbientTitleWisps() {
    this.enemies = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.spawnGhostAt(WORLD_CENTER_X + Math.cos(a) * 260, WORLD_CENTER_Y + Math.sin(a) * 200, 1);
    }
  }

  private spawnGhostAt(x: number, y: number, tierOverride?: number, isElite = false, isGolden = false) {
    // Use tight, distinct enemy rosters per Stage (with small vanguard chance on late waves)
    const stageMin = this.stageDef.ghostTierMin ?? 1;
    const stageMax = this.stageDef.ghostTierMax ?? 8;
    const isVanguard = tierOverride === undefined && this.stageWaveCount >= 3 && stageMax < 8 && Math.random() < 0.2;
    const useMin = tierOverride !== undefined ? tierOverride : isVanguard ? stageMax + 1 : stageMin;
    const useMax = tierOverride !== undefined ? tierOverride : isVanguard ? stageMax + 1 : stageMax;
    const pool = tierOverride !== undefined
      ? pickGhostPoolForTier(tierOverride)
      : pickGhostPoolForRange(useMin, useMax);
    const biome = this.world.getBiomeAt(x, y);
    const cacheKey = `${useMin}_${useMax}_${biome}`;
    let biomeMatches = this.ghostBiomePoolCache.get(cacheKey);
    if (!biomeMatches) {
      biomeMatches = pool.filter((g) => g.biome === biome);
      this.ghostBiomePoolCache.set(cacheKey, biomeMatches);
    }
    const list = biomeMatches.length >= 2 && Math.random() < 0.5 ? biomeMatches : pool;
    const def = list[Math.floor(Math.random() * list.length)];
    const ascension = this.stageDef.loopLevel ?? 0;
    const tierDelta = Math.max(0, this.difficultyTier - this.stageDef.recommendedTier);
    const curseHpMult = 1 + this.curseLevel * 0.12;
    const curseDmgMult = 1 + this.curseLevel * 0.08;
    const curseSpdMult = 1 + this.curseLevel * 0.025;
    const lateMin = Math.max(0, (this.elapsed - 300) / 60);
    const lateHpMult = 1 + lateMin * 0.14 + (lateMin > 3 ? (lateMin - 3) * 0.08 : 0);
    const lateDmgMult = 1 + lateMin * 0.06;
    const lateSpdMult = Math.min(1.38, 1 + lateMin * 0.035);
    const hpScale =
      (1 + tierDelta * 0.18) *
      this.stageDef.enemyHpMult *
      curseHpMult *
      lateHpMult *
      (isElite ? 4.6 : isGolden ? 2.4 : 1);
    const maxHp = Math.round(def.hp * hpScale);

    this.enemies.push({
      id: this.nextEntityId++,
      isBoss: false,
      isElite,
      isGolden,
      ascension,
      ghostDef: def,
      x: Math.max(120, Math.min(WORLD_WIDTH - 120, x)),
      y: Math.max(120, Math.min(WORLD_HEIGHT - 120, y)),
      vx: 0,
      vy: 0,
      hp: maxHp,
      ghostHp: maxHp,
      maxHp,
      radius: Math.round(14 * def.size * (isElite ? 1.48 : isGolden ? 1.22 : 1) * (1 + Math.min(0.24, ascension * 0.07))),
      speed:
        def.speed *
        Math.min(2.35, (1 + tierDelta * 0.028) * this.stageDef.enemySpeedMult * curseSpdMult * lateSpdMult) *
        (isElite ? 1.15 : isGolden ? 1.24 : 1),
      damage: Math.round(
        def.damage *
          (1 + tierDelta * 0.1) *
          this.stageDef.enemyDamageMult *
          curseDmgMult *
          lateDmgMult *
          (isElite ? 1.6 : isGolden ? 0.8 : 1)
      ),
      facing: 1,
      hitFlash: 0,
      burnTimer: 0,
      freezeTimer: 0,
      aiTimer: 0.6 + Math.random() * 1.4,
      state: 'idle',
      stateTimer: 0,
      telegraphAngle: 0,
      telegraphX: x,
      telegraphY: y,
      patternIndex: 0,
      phase: 1,
      koTimer: 0,
      animSeed: Math.random() * 100,
    });
  }

  private spawnBossEntity(boss: BossDef, x: number, y: number) {
    const ascension = this.stageDef.loopLevel ?? 0;
    const withinLoop = (this.stageDef.id - 1) % 5;
    const tierDelta = Math.max(0, this.difficultyTier - this.stageDef.recommendedTier);
    const milestoneHp = this.stageDef.milestone === 'calamity' ? 1.38 : this.stageDef.milestone === 'elite' ? 1.18 : 1.0;
    const milestoneDmg = this.stageDef.milestone === 'calamity' ? 1.2 : this.stageDef.milestone === 'elite' ? 1.1 : 1.0;
    let scaledHp: number;
    let scaledDmg: number;
    if (this.stageDef.id <= STAGES.length) {
      scaledHp = Math.round(boss.hp * (1 + tierDelta * 0.1) * milestoneHp);
      scaledDmg = Math.round(boss.damage * (1 + tierDelta * 0.05) * milestoneDmg);
    } else {
      // Anchor endless bosses to Stage 5's climax boss so Stage 6 never drops below Stage 5!
      const refBoss = BOSSES[BOSSES.length - 1];
      const refStage = STAGES[STAGES.length - 1];
      const stageHpRatio = this.stageDef.enemyHpMult / refStage.enemyHpMult;
      const stageDmgRatio = this.stageDef.enemyDamageMult / refStage.enemyDamageMult;
      const bossFlavor = 0.92 + (boss.index / BOSSES.length) * 0.22;
      scaledHp = Math.round(refBoss.hp * 1.15 * stageHpRatio * bossFlavor * (1 + tierDelta * 0.1));
      scaledDmg = Math.round(refBoss.damage * 1.08 * stageDmgRatio * (1 + tierDelta * 0.05));
    }
    const speedMult = Math.min(1.9, 1 + ascension * 0.12 + withinLoop * 0.02);
    const radius = Math.round(18 * boss.scale * 0.62);
    this.enemies.push({
      id: this.nextEntityId++,
      isBoss: true,
      ascension,
      bossDef: boss,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: scaledHp,
      ghostHp: scaledHp,
      maxHp: scaledHp,
      radius,
      speed: boss.speed * speedMult,
      damage: scaledDmg,
      facing: 1,
      hitFlash: 0,
      burnTimer: 0,
      freezeTimer: 0,
      aiTimer: 1.5,
      state: 'idle',
      stateTimer: 0,
      telegraphAngle: 0,
      telegraphX: x,
      telegraphY: y,
      patternIndex: 0,
      phase: 1,
      koTimer: 0,
      animSeed: Math.random() * 100,
    });

    soundEngine.bossSpawn();
    this.trauma = 0.72;
    this.speedLinesTimer = 0.38;
    this.screenFlash = 0.32;
    this.screenFlashColor = boss.accentColor;
    const loopTag = ascension > 0 ? ` [Alam +${ascension}]` : '';
    this.showBanner(`BOS #${boss.index}: ${boss.name}${loopTag}`, boss.epithet, 3.0);
    this.spawnBurst(x, y, boss.accentColor, 20, 'ember');
    // Defer React HUD update to end of tick so it doesn't stall mid-update
    this.hudEmitTimer = 0;
  }

  private advanceToNextStage() {
    const nextStageId = this.stageDef.id + 1;
    this.selectedStage = nextStageId;
    this.stageDef = getStageById(nextStageId);
    this.world = generateWorld(this.worldSeed + nextStageId * 1337, nextStageId);
    this.rebuildWorldCaches();
    this.ghostBiomePoolCache.clear();
    this.pendingGhostSpawns = [];
    this.enemies = [];
    // Rescue any uncollected treasure chests before clearing pickups on stage advance!
    let rescuedChests = 0;
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (p.kind === 'chest') rescuedChests += 1;
      else if (p.kind === 'coin') {
        this.runCoins += p.value;
        this.save.coins += p.value;
      } else if (p.kind === 'xp') {
        this.pXp += p.value * this.pStats.xpMult * this.stageDef.xpMult * this.cachedSynergy.xpMult;
      }
    }

    this.releaseAllProjectileHitSets();
    this.projectiles = [];
    this.telegraphs = [];
    this.lightnings = [];
    this.slashes = [];
    this.pickups = [];
    this.shrineCooldowns.clear();
    this.magnetPullTimer = 0;
    this.px = WORLD_CENTER_X;
    this.py = WORLD_CENTER_Y + 20;
    this.camX = this.px;
    this.camY = this.py;
    this.pInvuln = Math.max(this.pInvuln, 2.2);
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.round(this.pStats.maxHp * 0.25));
    this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
    this.stageWaveCount = 0;
    this.stageKills = 0;
    this.stageBossesDefeated = 0;
    this.stageBossDefeated = false;
    this.bossAutoSpawnedIndices.clear();
    this.waveTimer = 25;
    this.spawnTimer = 0.5;
    this.difficultyTier = Math.max(this.difficultyTier + 1, this.stageDef.recommendedTier);
    this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
    this.save.bestStage = Math.max(this.save.bestStage, nextStageId);
    if (!this.newBestStage && nextStageId > this.runStartBestStage) {
      this.newBestStage = true;
    }
    this.saveDirty = true;

    if (rescuedChests > 0) {
      this.pendingAutoChests += rescuedChests - 1;
      this.openChest();
    }

    soundEngine.levelUp();
    this.screenFlash = 0.55;
    this.screenFlashColor = this.stageDef.accentColor;
    this.speedLinesTimer = 0.7;
    const msTag =
      this.stageDef.milestone === 'calamity'
        ? '☠ ALAM BENCANA · '
        : this.stageDef.milestone === 'elite'
        ? '★ GERBANG ELIT · '
        : '';
    this.showBanner(
      `${msTag}STAGE ${this.stageDef.id}: ${this.stageDef.name}`,
      this.newBestStage ? `${this.stageDef.subtitle} · REKOR STAGE BARU!` : this.stageDef.subtitle,
      3.0
    );

    this.atlas.warmBosses(BOSSES, this.stageDef.bossIndexStart, this.stageDef.bossIndexEnd);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.35;
      this.spawnGhostAt(this.px + Math.cos(a) * 320, this.py + Math.sin(a) * 265);
    }
    this.emitHud();
  }

  // Event binding
  private onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (
      ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(key)
    ) {
      e.preventDefault();
    }

    if (this.phase === 'title') {
      if (key === 'enter' || key === ' ') {
        this.startNewRun();
      }
      return;
    }

    if (key === 'escape' || key === 'p') {
      this.togglePause();
      return;
    }
    if (key === 'm') {
      this.toggleMute();
      return;
    }
    if (key === 'tab' || key === 'u') {
      if (this.phase === 'armory') this.setPhase('playing');
      else if (this.phase === 'playing' || this.phase === 'paused' || this.phase === 'bestiary') this.setPhase('armory');
      return;
    }
    if (key === 'b') {
      if (this.phase === 'bestiary') this.setPhase('playing');
      else if (this.phase === 'playing' || this.phase === 'paused' || this.phase === 'armory') this.setPhase('bestiary');
      return;
    }

    if (this.phase === 'levelup') {
      if (key === '1' && this.draftChoices[0]) this.selectDraftChoice(this.draftChoices[0]);
      else if (key === '2' && this.draftChoices[1]) this.selectDraftChoice(this.draftChoices[1]);
      else if (key === '3' && this.draftChoices[2]) this.selectDraftChoice(this.draftChoices[2]);
      else if (key === 'r') this.rerollDraft();
      return;
    }
    if (this.phase === 'chest') {
      if (key === 'enter' || key === ' ' || key === 'escape') this.closeChestModal();
      return;
    }

    if (this.phase !== 'playing') return;

    this.keys.add(key);

    if (key === ' ' || key === 'shift') {
      this.dashBuffer = 0.14;
    }
    if (key === 'j') {
      this.attackBuffer = 0.14;
    }
    if (key === 'r') {
      this.toggleAutoAttack();
    }
    if (key === 'q' || key === 'e') {
      this.triggerUltimate();
    }
    if (key === 'u') {
      this.cycleUltimate();
    }
    if (key === 'g') {
      this.summonBoss();
    }
    if (key === 'c') {
      this.addCurse();
    }
    if (key === 'f') {
      this.tryInteract();
    }
    if (key >= '1' && key <= '5') {
      this.selectWeaponSlot(parseInt(key, 10) - 1);
    }
  };

  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase());
  };

  private onMouseMove = (e: MouseEvent) => {
    this.mouseScreenX = e.clientX;
    this.mouseScreenY = e.clientY;
    this.pointerActive = true;
  };

  private onMouseDown = (e: MouseEvent) => {
    if (this.phase !== 'playing') return;
    if (e.button === 0) {
      soundEngine.unlock();
      this.mouseDown = true;
      this.mouseScreenX = e.clientX;
      this.mouseScreenY = e.clientY;
      this.pointerActive = true;
      this.attackBuffer = 0.12;
    }
  };

  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 0) this.mouseDown = false;
  };

  private onWheel = (e: WheelEvent) => {
    if (this.phase !== 'playing') return;
    const n = this.save.equippedSlots.length;
    if (n <= 1) return;
    const dir = e.deltaY > 0 ? 1 : -1;
    this.activeSlot = (this.activeSlot + dir + n) % n;
    this.emitHud();
  };

  private onBlur = () => {
    this.keys.clear();
    this.mouseDown = false;
    this.touchMoveX = 0;
    this.touchMoveY = 0;
  };

  private onContextMenu = (e: Event) => {
    e.preventDefault();
  };

  // Public Mobile Touch Controls API
  public setMoveInput(dx: number, dy: number) {
    const m = Math.hypot(dx, dy);
    if (m > 1) {
      this.touchMoveX = dx / m;
      this.touchMoveY = dy / m;
    } else {
      this.touchMoveX = dx;
      this.touchMoveY = dy;
    }
  }

  public triggerDash() {
    if (this.phase !== 'playing') return;
    soundEngine.unlock();
    this.dashBuffer = 0.16;
  }

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove, { passive: true });
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    this.canvas.addEventListener('contextmenu', this.onContextMenu);
    window.addEventListener('mouseup', this.onMouseUp, { passive: true });
    window.addEventListener('wheel', this.onWheel, { passive: true });
    window.addEventListener('blur', this.onBlur);
    document.addEventListener('visibilitychange', this.onBlur);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.canvas);
  }

  private unbindEvents() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    this.canvas.removeEventListener('mousedown', this.onMouseDown);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onBlur);
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    this.canvasLeft = rect.left;
    this.canvasTop = rect.top;
    // Smart DPR cap: ultra-crisp on PC (up to 1.75x) and adaptive 60fps scaling on phones
    const rawDpr = window.devicePixelRatio || 1;
    const dpr = Math.min(rawDpr, this.isMobileDevice ? this.getMobileDprCap() : 1.75);
    this.viewW = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.viewH = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
    this.bakeVignettes();
  }

  private bakeVignettes() {
    const w = this.viewW;
    const h = this.viewH;
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(cx, cy);

    // Cinematic Donghua atmospheric vignette (pre-baked once per resize — zero per-frame gradient!)
    const vig = document.createElement('canvas');
    vig.width = w;
    vig.height = h;
    const vctx = vig.getContext('2d')!;
    const vGrad = vctx.createRadialGradient(cx, cy, maxR * 0.42, cx, cy, maxR * 1.02);
    vGrad.addColorStop(0, 'rgba(6, 8, 16, 0)');
    vGrad.addColorStop(0.68, 'rgba(6, 8, 16, 0.18)');
    vGrad.addColorStop(1, 'rgba(4, 6, 12, 0.62)');
    vctx.fillStyle = vGrad;
    vctx.fillRect(0, 0, w, h);
    this.vignetteCanvas = vig;

    // Soft crimson low-HP radial danger pulse
    const dVig = document.createElement('canvas');
    dVig.width = w;
    dVig.height = h;
    const dctx = dVig.getContext('2d')!;
    const dGrad = dctx.createRadialGradient(cx, cy, maxR * 0.36, cx, cy, maxR * 0.98);
    dGrad.addColorStop(0, 'rgba(190, 18, 60, 0)');
    dGrad.addColorStop(0.7, 'rgba(190, 18, 60, 0.25)');
    dGrad.addColorStop(1, 'rgba(159, 18, 57, 0.78)');
    dctx.fillStyle = dGrad;
    dctx.fillRect(0, 0, w, h);
    this.dangerVignetteCanvas = dVig;
  }

  private screenToWorld(clientX: number, clientY: number) {
    // Use cached canvas origin (zero layout reflow per aim query!)
    const sx = clientX - this.canvasLeft;
    const sy = clientY - this.canvasTop;
    return {
      x: this.camX - this.viewW / 2 + sx,
      y: this.camY - this.viewH / 2 + sy,
    };
  }

  public tryInteract() {
    // Check nearby healing shrine (independent per-shrine cooldown!)
    for (const s of this.world.shrines) {
      if (Math.hypot(this.px - s.x, this.py - s.y) < 75) {
        const rem = this.shrineCooldowns.get(s.id) ?? 0;
        if (rem <= 0) {
          const healAmt = Math.round(this.pStats.maxHp * 0.5);
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + healAmt);
          this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
          this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + 60);
          this.shrineCooldowns.set(s.id, 30);
          this.shrineBlessTimer = 4.5;
          soundEngine.sakuraBurst();
          this.screenFlash = 0.22;
          this.screenFlashColor = '#6ee7b7';
          this.slashes.push({
            x: s.x,
            y: s.y,
            angle: 0,
            arc: Math.PI * 2,
            radius: 135,
            life: 0.48,
            maxLife: 0.48,
            color: '#6ee7b7',
            trailColor: '#38bdf8',
            kind: 'mandala_burst',
            intensity: 2,
          });
          this.spawnBurst(s.x, s.y, '#67e8f9', 30, 'spark');
          this.spawnBurst(s.x, s.y, '#6ee7b7', 16, 'petal');
          this.addFloatingText(this.px, this.py - 30, `BERKAH KUIL! +${healAmt} HP`, '#6ee7b7', 1.28, true);
          this.emitHud();
        } else {
          this.addFloatingText(s.x, s.y - 36, `Mengisi ${Math.ceil(rem)}d`, '#94a3b8', 1.0, false);
        }
        return;
      }
    }
    // Check nearby boss altar
    for (const a of this.world.bossAltars) {
      if (Math.hypot(this.px - a.x, this.py - a.y) < 95) {
        this.summonBoss(a.bossIndex);
        return;
      }
    }
  }

  private update(dt: number) {
    // Always decay camera shake & screen flash in real time
    this.trauma = Math.max(0, this.trauma - dt * 2.1);
    this.screenFlash = Math.max(0, this.screenFlash - dt * 2.8);
    this.speedLinesTimer = Math.max(0, this.speedLinesTimer - dt);
    this.impactFrameTimer = Math.max(0, this.impactFrameTimer - dt);
    for (let i = this.groundMarks.length - 1; i >= 0; i--) {
      this.groundMarks[i].life -= dt;
      if (this.groundMarks[i].life <= 0) this.groundMarks.splice(i, 1);
    }
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) {
        this.bannerText = null;
        this.bannerSub = null;
      }
    }

    if (this.phase === 'title') {
      this.titleTime += dt;
      // Smooth figure-8 camera tour across the moonlit Torii shrine courtyard
      this.camX = WORLD_CENTER_X + Math.sin(this.titleTime * 0.22) * 180;
      this.camY = WORLD_CENTER_Y - 40 + Math.sin(this.titleTime * 0.44) * 55;
      this.updateAmbientParticles(dt);
      this.updateParticles(dt);
      // Gentle idle floating animation for background title wisps
      for (const e of this.enemies) {
        const a = this.titleTime * 0.35 + e.animSeed;
        e.x += Math.cos(a) * dt * 16;
        e.y += Math.sin(a * 1.2) * dt * 14;
      }
      return;
    }

    if (this.phase !== 'playing') return;

    // Sim-level hitstop freeze (renders flashes & particles while pausing physics)
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      this.updateParticles(dt * 0.35);
      return;
    }

    if (this.defeatedLastBossDelay > 0) {
      this.defeatedLastBossDelay -= dt;
      this.updateParticles(dt);
      this.updateSlashes(dt);
      this.updateFloatingTexts(dt);
      if (this.defeatedLastBossDelay <= 0) {
        this.finishRun('defeat');
      }
      return;
    }

    this.elapsed += dt;
    this.eliteHitstopCd = Math.max(0, this.eliteHitstopCd - dt);
    this.lightningFlash = Math.max(0, this.lightningFlash - dt * 2.5);
    this.lifestealCd = Math.max(0, this.lifestealCd - dt);
    this.magnetPullTimer = Math.max(0, this.magnetPullTimer - dt);
    this.perfectDodgeCd = Math.max(0, this.perfectDodgeCd - dt);
    this.dodgeFeverTimer = Math.max(0, this.dodgeFeverTimer - dt);
    this.shrineBlessTimer = Math.max(0, this.shrineBlessTimer - dt);
    if (this.shrineCooldowns.size > 0) {
      for (const [id, cd] of this.shrineCooldowns) {
        if (cd <= dt) this.shrineCooldowns.delete(id);
        else this.shrineCooldowns.set(id, cd - dt);
      }
    }
    this.pInvuln = Math.max(0, this.pInvuln - dt);
    this.pHitFlash = Math.max(0, this.pHitFlash - dt);
    const feverCdBoost = (this.dodgeFeverTimer > 0 ? 1.22 : 1.0) * (this.combo >= 25 ? 1.14 : 1.0);
    this.attackCooldown = Math.max(0, this.attackCooldown - dt * feverCdBoost);
    this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.attackBuffer = Math.max(0, this.attackBuffer - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);

    // Passive HP & Spirit regeneration (boosted during Shrine Blessing & Spirit Overload!)
    const blessRegen = this.shrineBlessTimer > 0 ? 8 : 0;
    const spiritEventMult = this.activeEvent === 'spirit_overload' ? 3.5 : 1;
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + (this.pStats.hpRegen + blessRegen) * dt);
    this.pGhostHp += (this.pHp - this.pGhostHp) * Math.min(1, dt * 4.5);
    this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + this.pStats.spiritRegen * spiritEventMult * dt);

    if (!this.newBestTime && this.runStartBestTime > 0 && this.elapsed > this.runStartBestTime) {
      this.newBestTime = true;
      soundEngine.comboMilestone(50);
      this.addFloatingText(this.px, this.py - 56, 'REKOR WAKTU BARU!', '#fde047', 1.38, true);
      this.showBanner('REKOR WAKTU BARU!', 'Terus bertahan sampai batasmu!', 2.2);
    }
    if (!this.newBestScore && this.runStartBestScore > 0 && this.score > this.runStartBestScore) {
      this.newBestScore = true;
      this.addFloatingText(this.px, this.py - 46, 'REKOR SKOR BARU!', '#fde047', 1.32, true);
    }

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) {
        this.combo = 0;
        this.comboMilestoneAwarded = 0;
      }
    }

    // Pending endless stage transition timer (cleanly tied to sim clock, pause-safe)
    if (this.stageTransitionTimer > 0) {
      this.stageTransitionTimer -= dt;
      this.updateParticles(dt);
      this.updateSlashes(dt);
      this.updateFloatingTexts(dt);
      this.updatePickups(dt);
      if (this.stageTransitionTimer <= 0) {
        this.advanceToNextStage();
      }
      return;
    }

    // Wave Director: 25s escalating waves so each stage feels like a real survival chapter
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.waveNumber += 1;
      this.stageWaveCount += 1;
      this.waveTimer = 25;
      const eliteAngle = Math.random() * Math.PI * 2;
      // Spawn stage final boss when this stage's target waves hit (avoid stacking elite + boss on the exact same frame)
      const hasActiveBoss = this.enemies.some((e) => e.isBoss && e.state !== 'ko');
      const spawningStageBoss = !hasActiveBoss && !this.stageBossDefeated && this.stageWaveCount >= this.stageDef.targetWaves;
      const burst = Math.min(20, 6 + this.stageWaveCount + Math.floor((this.stageDef.loopLevel ?? 0) * 1.4) + (this.stageDef.milestone === 'calamity' ? 4 : 0));
      for (let i = 0; i < burst; i++) {
        const a = (i / burst) * Math.PI * 2;
        this.pendingGhostSpawns.push({ x: this.px + Math.cos(a) * 440, y: this.py + Math.sin(a) * 350 });
      }
      if (spawningStageBoss) {
        this.summonBoss(this.stageDef.bossIndexEnd);
      } else {
        this.spawnGhostAt(
          this.px + Math.cos(eliteAngle) * 340,
          this.py + Math.sin(eliteAngle) * 280,
          undefined,
          true
        );
        this.showBanner(`Gelombang ${this.waveNumber}`, 'Yokai Elit muncul — waspada & buru peti!', 2.0);
      }
    }

    this.updateEndlessEvents(dt);

    // Update uncapped progressive difficulty tier
    const newTier = Math.max(
      this.stageDef.recommendedTier,
      computeDifficultyTier(this.kills, this.elapsed, this.bossesDefeatedThisRun)
    );
    if (newTier > this.difficultyTier) {
      this.difficultyTier = newTier;
    }

    // Natural Boss Awakening per stage (earned kill gates for Stage 1 -> 100+)
    const stageBossSpan = Math.max(1, this.stageDef.bossIndexEnd - this.stageDef.bossIndexStart + 1);
    const nextStageBossIdx = this.stageDef.id >= 6
      ? this.stageDef.bossIndexEnd
      : Math.min(
          this.stageDef.bossIndexEnd,
          this.stageDef.bossIndexStart + Math.min(stageBossSpan - 1, this.stageBossesDefeated)
        );
    const hasActiveBoss = this.enemies.some((e) => e.isBoss && e.state !== 'ko');
    const stageKillGoal =
      this.stageDef.id >= 6
        ? 65 + Math.min(75, Math.floor(this.stageDef.id * 1.4))
        : (this.stageBossesDefeated + 1) * (38 + this.stageDef.id * 10);
    if (
      !hasActiveBoss &&
      !this.stageBossDefeated &&
      !this.bossAutoSpawnedIndices.has(nextStageBossIdx) &&
      this.stageKills >= stageKillGoal
    ) {
      this.bossAutoSpawnedIndices.add(nextStageBossIdx);
      this.summonBoss(nextStageBossIdx);
    }

    this.updatePlayer(dt);
    this.updatePet(dt);
    this.updateUltimateWaves(dt);
    this.updateActiveSkills(dt);
    this.updatePendingImpacts(dt);
    this.updatePsychicWeapons(dt);
    this.updateSpawning(dt);
    this.updateEnemies(dt);
    this.updateProjectiles(dt);
    this.updateTelegraphs(dt);
    this.updatePickups(dt);
    this.updateSlashes(dt);
    this.updateLightnings(dt);
    this.updateAfterimages(dt);
    this.updateFloatingTexts(dt);
    this.updateAmbientParticles(dt);
    this.updateParticles(dt);

    // Smooth frame-rate-independent camera tracking with subtle velocity look-ahead
    const lookX = Math.max(-44, Math.min(44, this.pvx * 0.14));
    const lookY = Math.max(-32, Math.min(32, this.pvy * 0.12));
    const targetCamX = this.px + lookX;
    const targetCamY = this.py + lookY;
    const camBlend = 1 - Math.exp(-8.8 * dt);
    this.camX += (targetCamX - this.camX) * camBlend;
    this.camY += (targetCamY - this.camY) * camBlend;
    this.camX = Math.max(this.viewW / 2, Math.min(WORLD_WIDTH - this.viewW / 2, this.camX));
    this.camY = Math.max(this.viewH / 2, Math.min(WORLD_HEIGHT - this.viewH / 2, this.camY));

    // Periodic background save flush so kills/pickups never stall frames
    this.saveFlushTimer -= dt;
    if (this.saveFlushTimer <= 0) {
      this.saveFlushTimer = 2.0;
      this.flushSaveIfDirty(false);
    }

    // Throttled HUD emission (~10 Hz)
    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.1;
      this.emitHud();
    }
  }

  private updatePlayer(dt: number) {
    let ix = this.touchMoveX;
    let iy = this.touchMoveY;
    if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
    const len = Math.hypot(ix, iy);
    if (len > 1) {
      ix /= len;
      iy /= len;
    }
    this.moveDirY = iy;

    // Trigger anime dash with afterimages
    if (this.dashBuffer > 0 && this.dashCd <= 0 && this.dashTimer <= 0) {
      this.dashBuffer = 0;
      this.dashTimer = 0.19;
      this.dashCd = this.pStats.dashCooldown;
      this.pInvuln = Math.max(this.pInvuln, 0.28);
      if (len > 0) {
        this.dashDx = ix;
        this.dashDy = iy;
      } else {
        this.dashDx = this.pFacing;
        this.dashDy = 0;
      }
      this.pSquashX = 1.28;
      this.pSquashY = 0.78;
      soundEngine.dash();
      this.spawnBurst(this.px, this.py, '#7dd3fc', 10, 'smoke');
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      const dashSpeed = 620;
      this.pvx = this.dashDx * dashSpeed;
      this.pvy = this.dashDy * dashSpeed;
      this.afterimageAccum -= dt;
      if (this.afterimageAccum <= 0) {
        this.afterimageAccum = 0.032;
        this.afterimages.push({
          x: this.px,
          y: this.py,
          facing: this.pFacing,
          life: 0.24,
          maxLife: 0.24,
          tint: '#38bdf8',
          frame: 1,
          sheetCol: Math.abs(this.dashDx) >= Math.abs(this.dashDy) * 0.55 ? 5 : this.dashDy < -0.5 ? 2 : 1,
          sheetRow: Math.abs(this.dashDx) >= Math.abs(this.dashDy) * 0.55 ? 2 : this.dashDy < -0.5 ? 0 : 2,
        });
      }
    } else {
      const speedBonus = (this.shrineBlessTimer > 0 ? 1.2 : 1.0) * (this.dodgeFeverTimer > 0 ? 1.15 : 1.0);
      const targetVx = ix * this.pStats.moveSpeed * speedBonus;
      const targetVy = iy * this.pStats.moveSpeed * speedBonus;
      this.pvx += (targetVx - this.pvx) * Math.min(1, dt * 16);
      this.pvy += (targetVy - this.pvy) * Math.min(1, dt * 16);
    }

    const oldX = this.px;
    const oldY = this.py;

    // Axis-separated sliding collision against solid terrain (deep water, mountain peaks, lava)
    const nextX = Math.max(48, Math.min(WORLD_WIDTH - 48, this.px + this.pvx * dt));
    if (!this.world.isSolidTerrainAt(nextX, this.py)) {
      this.px = nextX;
    } else {
      this.pvx *= 0.15;
    }
    const nextY = Math.max(48, Math.min(WORLD_HEIGHT - 48, this.py + this.pvy * dt));
    if (!this.world.isSolidTerrainAt(this.px, nextY)) {
      this.py = nextY;
    } else {
      this.pvy *= 0.15;
    }

    // Safety push-out if player ever lands inside a solid tile (e.g. knockback/edge case)
    if (this.world.isSolidTerrainAt(this.px, this.py)) {
      let escaped = false;
      for (let r = 24; r <= 128 && !escaped; r += 24) {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          const sx = this.px + Math.cos(a) * r;
          const sy = this.py + Math.sin(a) * r;
          if (!this.world.isSolidTerrainAt(sx, sy)) {
            this.px = sx;
            this.py = sy;
            escaped = true;
            break;
          }
        }
      }
      if (!escaped) {
        this.px = WORLD_CENTER_X;
        this.py = WORLD_CENTER_Y + 30;
      }
    }

    // Resolve solid prop collisions
    const playerRadius = 13;
    this.forEachPropInRect(this.px - 52, this.py - 52, this.px + 52, this.py + 52, (p) => {
      if (p.radius <= 0 || (p.kind === 'urn' && p.broken)) return;
      const dx = this.px - p.x;
      const dy = this.py - p.y;
      if (Math.abs(dx) > 48 || Math.abs(dy) > 48) return;
      const d = Math.hypot(dx, dy);
      const minD = playerRadius + p.radius;
      if (d > 0.001 && d < minD) {
        const push = minD - d;
        this.px += (dx / d) * push;
        this.py += (dy / d) * push;
      }
    });

    const moved = Math.hypot(this.px - oldX, this.py - oldY);
    this.pAnimDist += moved;

    // Spring squash & stretch back to (1, 1)
    this.pSquashX += (1 - this.pSquashX) * Math.min(1, dt * 14);
    this.pSquashY += (1 - this.pSquashY) * Math.min(1, dt * 14);

    // Facing based on aim or movement
    const aimAngle = this.getAimAngle();
    if (this.mouseDown || this.pointerActive) {
      this.pFacing = Math.cos(aimAngle) >= 0 ? 1 : -1;
    } else if (Math.abs(ix) > 0.1) {
      this.pFacing = ix >= 0 ? 1 : -1;
    }

    // Attack execution (supports Vampire Survivors auto-attack, held mouse, held J, or buffered edge)
    if (
      (this.autoAttack || this.mouseDown || this.keys.has('j') || this.attackBuffer > 0) &&
      this.attackCooldown <= 0
    ) {
      this.attackBuffer = 0;
      this.performAttack(aimAngle);
    }
  }

  private getAimAngle(): number {
    // When holding mouse down, always respect manual cursor aim
    if (this.mouseDown && this.pointerActive) {
      const w = this.screenToWorld(this.mouseScreenX, this.mouseScreenY);
      return Math.atan2(w.y - this.py, w.x - this.px);
    }
    // Auto-aim closest enemy when auto-attack is active or keyboard-only
    if (this.autoAttack || !this.pointerActive) {
      let best: EnemyEntity | null = null;
      let bestDSq = 640 * 640;
      this.forEachEnemyInRect(this.px - 640, this.py - 640, this.px + 640, this.py + 640, (e) => {
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDSq) {
          bestDSq = dSq;
          best = e;
        }
      });
      if (best) {
        const t = best as EnemyEntity;
        return Math.atan2(t.y - this.py, t.x - this.px);
      }
    }
    if (this.pointerActive) {
      const w = this.screenToWorld(this.mouseScreenX, this.mouseScreenY);
      return Math.atan2(w.y - this.py, w.x - this.px);
    }
    return this.pFacing >= 0 ? 0 : Math.PI;
  }

  private findNearestEnemy(maxRange = 680, excludeIds?: Set<number>): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestDSq = maxRange * maxRange;
    this.forEachEnemyInRect(this.px - maxRange, this.py - maxRange, this.px + maxRange, this.py + maxRange, (e) => {
      if (excludeIds && excludeIds.has(e.id)) return;
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      const dSq = dx * dx + dy * dy;
      if (dSq < bestDSq) {
        bestDSq = dSq;
        best = e;
      }
    });
    return best;
  }

  private breakUrnsInRadius(cx: number, cy: number, radius: number) {
    const rPad = radius + 34;
    this.forEachPropInRect(cx - rPad, cy - rPad, cx + rPad, cy + rPad, (p) => {
      if (p.kind !== 'urn' || p.broken) return;
      if (Math.hypot(p.x - cx, p.y - cy) <= radius + p.radius + 10) {
        p.broken = true;
        this.urnsBrokenRun += 1;
        this.spawnBurst(p.x, p.y - 6, '#d6b48a', 7, 'smoke');
        this.spawnBurst(p.x, p.y - 8, '#fde68a', 10, 'spark');
        soundEngine.hit(this.urnsBrokenRun % 5 === 0);
        const isJackpot = this.urnsBrokenRun % 5 === 0;
        const r = Math.random();
        if (isJackpot) {
          this.addFloatingText(p.x, p.y - 22, 'JACKPOT GUCI!', '#fde047', 1.2, true);
          this.pushPickup({ x: p.x - 10, y: p.y, vx: -55, vy: -85, kind: 'coin', value: Math.round(35 * this.stageDef.coinMult), life: 45 });
          this.pushPickup({
            x: p.x + 10,
            y: p.y,
            vx: 55,
            vy: -85,
            kind: r < 0.55 ? 'heal' : r < 0.8 ? 'magnet' : 'bomb',
            value: 32,
            life: 45,
          });
        } else if (r < 0.08) {
          this.pushPickup({ x: p.x, y: p.y, vx: 0, vy: -75, kind: 'magnet', value: 1, life: 45 });
        } else if (r < 0.14) {
          this.pushPickup({ x: p.x, y: p.y, vx: 0, vy: -75, kind: 'bomb', value: 1, life: 45 });
        } else if (r < 0.34) {
          this.pushPickup({ x: p.x, y: p.y, vx: 0, vy: -65, kind: 'heal', value: 30, life: 40 });
        } else {
          this.pushPickup({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 65, vy: -68, kind: 'coin', value: Math.round(18 * this.stageDef.coinMult), life: 40 });
        }
      }
    });
  }

  private triggerBombNova() {
    soundEngine.bossDefeat();
    this.speedLinesTimer = 0.65;
    this.screenFlash = 0.55;
    this.screenFlashColor = '#fde047';
    this.trauma = 0.9;
    this.slashes.push({
      x: this.px,
      y: this.py - 8,
      angle: 0,
      arc: Math.PI * 2,
      radius: 420,
      life: 0.65,
      maxLife: 0.65,
      color: '#f43f5e',
      trailColor: '#fb7185',
      accentColor: '#fde047',
      secondaryColor: '#ffffff',
      kind: 'domain_nova',
    });
    const bombR = 620;
    const bombRSq = bombR * bombR;
    this.forEachEnemyInRect(this.px - bombR, this.py - bombR, this.px + bombR, this.py + bombR, (e) => {
      const dx = e.x - this.px;
      const dy = e.y - this.py;
      if (dx * dx + dy * dy <= bombRSq) {
        if (e.isBoss) {
          this.damageEnemy(e, Math.round(e.maxHp * 0.14), true, dx, dy, 120);
        } else {
          this.killEnemy(e);
        }
      }
    });
    this.showBanner('LEDAKAN SEGEL!', 'Seluruh yokai di sekitar lenyap!', 1.8);
  }

  private updateUltimateWaves(dt: number) {
    if (this.shrineDomainWavesLeft <= 0) return;
    this.shrineDomainTimer -= dt;
    if (this.shrineDomainTimer <= 0) {
      this.shrineDomainWavesLeft--;
      this.shrineDomainTimer = 0.28;
      soundEngine.slash(0.75 + Math.random() * 0.45, 'katana');
      this.trauma = Math.min(1, this.trauma + 0.22);
      const r = 440;
      const rSq = r * r;
      const hitList: EnemyEntity[] = [];
      this.forEachEnemyInRect(this.px - r, this.py - r, this.px + r, this.py + r, (e) => {
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        if (dx * dx + dy * dy <= rSq) hitList.push(e);
      });
      for (let i = 0; i < hitList.length; i++) {
        const e = hitList[i];
        this.damageEnemy(e, this.shrineDomainDmg, true, e.x - this.px, e.y - this.py, 75);
      }
      // Show crisp diagonal Dismantle cuts around player & targeted enemies
      const cuts = Math.min(8, Math.max(4, hitList.length));
      for (let k = 0; k < cuts; k++) {
        const target = hitList[k % Math.max(1, hitList.length)];
        const sx = target ? target.x + (Math.random() - 0.5) * 40 : this.px + (Math.random() - 0.5) * 460;
        const sy = target ? target.y + (Math.random() - 0.5) * 40 : this.py + (Math.random() - 0.5) * 320;
        this.slashes.push({
          x: sx,
          y: sy,
          angle: Math.random() * Math.PI,
          arc: Math.PI,
          radius: 90 + Math.random() * 55,
          life: 0.22,
          maxLife: 0.22,
          color: '#ffffff',
          trailColor: '#ef4444',
          kind: 'x_cleave',
          intensity: 4,
        });
      }
    }
  }

  // Vampire Survivors Auto-Cast Active Skills Engine (all 18 anime skills + Evolutions!)
  private updateActiveSkills(dt: number) {
    // Decay orbital hit cooldowns
    for (const [eid, cd] of this.orbitalHitTimers.entries()) {
      const next = cd - dt;
      if (next <= 0) this.orbitalHitTimers.delete(eid);
      else this.orbitalHitTimers.set(eid, next);
    }

    const synergy = this.cachedSynergy;
    for (const inst of this.activeSkills) {
      const def = getSkillById(inst.skillId);

      // Continuous orbiting saw/sword damage check!
      if (def.pattern === 'orbital_saws') {
        const count = getSkillCount(def, inst.level, inst.evolved, this.pStats.bonusProjectiles, inst.bonusCount ?? 0, synergy.extraCount);
        const orbitR = getSkillArea(def, inst.level, inst.evolved, this.pStats.areaMult, inst.bonusAreaPct ?? 0, synergy.areaMult);
        const dmg = Math.round(getSkillDamage(def, inst.level, inst.evolved, inst.bonusDamagePct ?? 0, synergy.dmgMult) * this.pStats.damageMult);
        const spd = inst.evolved ? 3.8 : 2.6;
        const baseT = this.psychicTime * spd;
        const bladeR = inst.evolved ? 28 : 20;
        const pad = bladeR + 48;
        for (let b = 0; b < count; b++) {
          const a = baseT + (b / count) * Math.PI * 2;
          const bx = this.px + Math.cos(a) * orbitR;
          const by = this.py + Math.sin(a) * orbitR * 0.78 - 10;
          this.breakUrnsInRadius(bx, by, 24);
          this.forEachEnemyInRect(bx - pad, by - pad, bx + pad, by + pad, (e) => {
            if (this.orbitalHitTimers.has(e.id)) return;
            const dx = e.x - bx;
            const dy = e.y - by;
            const hitR = e.radius + bladeR;
            if (dx * dx + dy * dy <= hitR * hitR) {
              this.orbitalHitTimers.set(e.id, inst.evolved ? 0.2 : 0.34);
              const isCrit = Math.random() < this.pStats.critChance + 0.12;
              this.damageEnemy(e, isCrit ? Math.round(dmg * 1.6) : dmg, isCrit, e.x - this.px, e.y - this.py, 110);
            }
          });
        }
        inst.timer = 0.05;
        continue;
      }

      inst.timer -= dt;
      if (inst.timer <= 0) {
        const cd = getSkillCooldown(def, inst.level, inst.evolved, this.pStats.attackSpeedMult, inst.bonusCdPct ?? 0, synergy.cdMult);
        inst.timer = cd;
        this.castActiveSkill(def, inst, synergy);
      }
    }
  }

  private castActiveSkill(
    def: ActiveSkillDef,
    inst: ActiveSkillInstance,
    synergy = this.cachedSynergy
  ) {
    const dmg = Math.round(getSkillDamage(def, inst.level, inst.evolved, inst.bonusDamagePct ?? 0, synergy.dmgMult) * this.pStats.damageMult);
    const area = getSkillArea(def, inst.level, inst.evolved, this.pStats.areaMult, inst.bonusAreaPct ?? 0, synergy.areaMult);
    const count = getSkillCount(def, inst.level, inst.evolved, this.pStats.bonusProjectiles, inst.bonusCount ?? 0, synergy.extraCount);
    const baseAngle = this.getAimAngle();

    switch (def.pattern) {
      case 'kagune_lash': {
        soundEngine.slash(0.78 + Math.random() * 0.2, 'kagune');
        const len = area * 1.25;
        const spread = inst.evolved ? Math.PI * 1.65 : Math.PI * 0.92;
        for (let i = 0; i < count; i++) {
          const offset = count === 1 ? 0 : (i / (count - 1) - 0.5) * spread;
          const a = baseAngle + offset + (Math.random() - 0.5) * 0.12;
          this.slashes.push({
            x: this.px,
            y: this.py - 16,
            angle: a,
            arc: 0.36,
            radius: len,
            life: 0.28,
            maxLife: 0.28,
            color: def.color,
            trailColor: def.color,
            secondaryColor: def.secondaryColor,
            accentColor: def.accentColor,
            kind: 'kagune_lash',
            variant: (i + this.comboStep) % 4,
          });
          this.hitLineEnemies(this.px, this.py, a, len, 32, dmg, def.effect, inst.evolved ? 150 : 90);
          this.breakUrnsInRadius(this.px + Math.cos(a) * len * 0.6, this.py + Math.sin(a) * len * 0.6, 56);
        }
        break;
      }

      case 'zoltraak_beam': {
        soundEngine.shoot(0.65, 'beam');
        const beamLen = area * 2.15;
        const beamW = (inst.evolved ? 28 : 16) * Math.min(1.65, this.pStats.areaMult);
        for (let i = 0; i < count; i++) {
          const spread = count === 1 ? 0 : (i / (count - 1) - 0.5) * (inst.evolved ? 1.15 : 0.48);
          const a = baseAngle + spread;
          this.slashes.push({
            x: this.px,
            y: this.py - 16,
            angle: a,
            arc: 0,
            radius: beamLen,
            width: beamW,
            life: 0.36,
            maxLife: 0.36,
            color: def.color,
            trailColor: def.color,
            secondaryColor: def.secondaryColor,
            accentColor: def.accentColor,
            kind: 'zoltraak_beam',
          });
          this.hitLineEnemies(this.px, this.py, a, beamLen, beamW * 1.45, dmg, def.effect, 140);
          this.breakUrnsInRadius(this.px + Math.cos(a) * 140, this.py + Math.sin(a) * 140, 80);
        }
        this.trauma = Math.min(1, this.trauma + (inst.evolved ? 0.25 : 0.1));
        break;
      }

      case 'judradjim_storm':
      case 'meteor_rain': {
        const isLightning = def.pattern === 'judradjim_storm';
        const liveEnemies: EnemyEntity[] = [];
        const scanR = 520;
        const scanRSq = scanR * scanR;
        this.forEachEnemyInRect(this.px - scanR, this.py - scanR, this.px + scanR, this.py + scanR, (e) => {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          if (dx * dx + dy * dy < scanRSq) liveEnemies.push(e);
        });
        for (let i = 0; i < count; i++) {
          let tx: number;
          let ty: number;
          if (liveEnemies.length > 0 && i < liveEnemies.length) {
            const pick = liveEnemies[Math.floor(Math.random() * liveEnemies.length)];
            tx = pick.x + (Math.random() - 0.5) * 40;
            ty = pick.y + (Math.random() - 0.5) * 32;
          } else {
            const ra = Math.random() * Math.PI * 2;
            const rd = 75 + Math.random() * 290;
            tx = this.px + Math.cos(ra) * rd;
            ty = this.py + Math.sin(ra) * rd;
          }
          const delay = isLightning ? 0.24 + i * 0.06 : 0.42 + i * 0.08;
          this.pendingImpacts.push({
            x: tx,
            y: ty,
            radius: area,
            damage: dmg,
            life: delay,
            maxLife: delay,
            color: def.color,
            secondaryColor: def.secondaryColor,
            accentColor: def.accentColor,
            effect: def.effect,
            isLightning,
          });
        }
        break;
      }

      case 'blade_storm': {
        soundEngine.shoot(1.15, 'blade');
        for (let i = 0; i < count; i++) {
          const sideA = baseAngle + Math.PI * 0.5 + (i % 2 === 0 ? 0 : Math.PI);
          const off = (Math.floor(i / 2) + 1) * 18;
          const gx = this.px + Math.cos(sideA) * off - Math.cos(baseAngle) * 24;
          const gy = this.py - 22 + Math.sin(sideA) * off - Math.sin(baseAngle) * 24;
          const target = this.findNearestEnemy(680);
          const launchA = target
            ? Math.atan2(target.y - gy, target.x - gx) + (Math.random() - 0.5) * 0.28
            : baseAngle + (Math.random() - 0.5) * 0.45;
          this.slashes.push({
            x: gx,
            y: gy,
            angle: launchA,
            arc: 0,
            radius: 18,
            life: 0.38,
            maxLife: 0.38,
            color: def.color,
            trailColor: def.color,
            accentColor: def.accentColor,
            kind: 'portal_gate',
          });
          if (this.projectiles.length < MAX_PROJECTILES) {
            this.projectiles.push({
              active: true,
              fromPlayer: true,
              x: gx,
              y: gy,
              vx: Math.cos(launchA) * 680,
              vy: Math.sin(launchA) * 680,
              radius: inst.evolved ? 13 : 10,
              damage: dmg,
              isCrit: Math.random() < this.pStats.critChance + 0.1,
              life: 0.95,
              maxLife: 0.95,
              color: def.color,
              trailColor: def.accentColor,
              secondaryColor: def.secondaryColor,
              effect: def.effect,
              pierceLeft: inst.evolved ? 6 : 2,
              hitIds: this.acquireHitSet(),
              returning: false,
              angle: launchA,
              shape: 'blade',
            });
          }
        }
        break;
      }

      case 'great_cleave': {
        const isFoxfire = def.effect === 'burn' && def.category === 'mage';
        if (isFoxfire) soundEngine.shoot(0.9, 'beam');
        else soundEngine.slash(0.7, 'katana');
        for (let i = 0; i < count; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * (isFoxfire ? 0.88 : 0.72));
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 26,
            y: this.py + Math.sin(a) * 26 - 10,
            vx: Math.cos(a) * (inst.evolved ? 470 : isFoxfire ? 430 : 410),
            vy: Math.sin(a) * (inst.evolved ? 470 : isFoxfire ? 430 : 410),
            radius: Math.max(isFoxfire ? 30 : 40, area * (isFoxfire ? 0.5 : 0.62)),
            damage: dmg,
            isCrit: Math.random() < this.pStats.critChance + 0.12,
            life: inst.evolved ? 1.05 : isFoxfire ? 1.15 : 0.82,
            maxLife: inst.evolved ? 1.05 : isFoxfire ? 1.15 : 0.82,
            color: def.color,
            trailColor: def.secondaryColor,
            secondaryColor: def.accentColor,
            effect: def.effect,
            pierceLeft: 25,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: isFoxfire ? 'foxfire' : 'wave',
          });
        }
        break;
      }

      case 'domain_nova': {
        const isVoid = def.effect === 'vortex';
        const isSakura = def.effect === 'lifesteal';
        if (isVoid) soundEngine.voidImplode();
        else if (isSakura) soundEngine.sakuraBurst();
        else soundEngine.slash(0.55, 'bell');
        this.slashes.push({
          x: this.px,
          y: this.py - 8,
          angle: 0,
          arc: Math.PI * 2,
          radius: area,
          life: isVoid ? 0.54 : isSakura ? 0.52 : 0.48,
          maxLife: isVoid ? 0.54 : isSakura ? 0.52 : 0.48,
          color: def.color,
          trailColor: def.color,
          secondaryColor: def.secondaryColor,
          accentColor: def.accentColor,
          kind: isVoid ? 'void_domain' : isSakura ? 'sakura_domain' : 'domain_nova',
        });
        this.breakUrnsInRadius(this.px, this.py, area);
        const pad = area + 56;
        this.forEachEnemyInRect(this.px - pad, this.py - pad, this.px + pad, this.py + pad, (e) => {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const hitR = area + e.radius;
          if (dx * dx + dy * dy <= hitR * hitR) {
            const isCrit = Math.random() < this.pStats.critChance + 0.12;
            const kb = isVoid ? -150 : 120;
            this.damageEnemy(e, isCrit ? Math.round(dmg * 1.55) : dmg, isCrit, dx, dy, kb);
            if (def.effect === 'freeze') e.freezeTimer = 2.0;
            if (def.effect === 'burn') e.burnTimer = 2.8;
          }
        });
        break;
      }

      case 'homing_swarm': {
        soundEngine.shoot(1.3, 'shuriken');
        for (let i = 0; i < count; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = (i / count) * Math.PI * 2 + Math.random() * 0.35;
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 18,
            y: this.py + Math.sin(a) * 18 - 10,
            vx: Math.cos(a) * 380,
            vy: Math.sin(a) * 380,
            radius: inst.evolved ? 11 : 8,
            damage: dmg,
            isCrit: Math.random() < this.pStats.critChance,
            life: 1.8,
            maxLife: 1.8,
            color: def.color,
            trailColor: def.accentColor,
            secondaryColor: def.secondaryColor,
            effect: 'homing',
            pierceLeft: inst.evolved ? 2 : 0,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'petal',
          });
        }
        break;
      }

      case 'black_flash_dash': {
        soundEngine.thunder();
        const scanR = area * 1.65;
        const scanRSq = scanR * scanR;
        const candidates: EnemyEntity[] = [];
        this.forEachEnemyInRect(this.px - scanR, this.py - scanR, this.px + scanR, this.py + scanR, (e) => {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          if (dx * dx + dy * dy <= scanRSq) candidates.push(e);
        });
        for (let i = 0; i < count; i++) {
          const target = candidates.length > 0 ? candidates[i % candidates.length] : null;
          const tx = target ? target.x : this.px + Math.cos(baseAngle + (i - 0.5) * 0.4) * 140;
          const ty = target ? target.y - 8 : this.py + Math.sin(baseAngle + (i - 0.5) * 0.4) * 120;
          this.slashes.push({
            x: tx,
            y: ty,
            angle: Math.random() * Math.PI * 2,
            arc: Math.PI * 2,
            radius: inst.evolved ? 95 : 68,
            life: 0.3,
            maxLife: 0.3,
            color: def.color,
            trailColor: def.secondaryColor,
            accentColor: def.accentColor,
            kind: 'black_flash',
          });
          this.breakUrnsInRadius(tx, ty, 58);
          const pad = 82;
          this.forEachEnemyInRect(tx - pad, ty - pad, tx + pad, ty + pad, (e) => {
            const dx = e.x - tx;
            const dy = e.y - ty;
            if (dx * dx + dy * dy <= (inst.evolved ? 82 : 62) ** 2) {
              this.damageEnemy(e, Math.round(dmg * 1.5), true, dx, dy, 165);
              if (def.effect === 'lightning' && Math.random() < 0.55) {
                this.triggerChainLightning(e, Math.round(dmg * 0.5), '#ef4444');
              }
            }
          });
        }
        this.trauma = Math.min(1, this.trauma + 0.14);
        break;
      }

      case 'water_dragon': {
        soundEngine.slash(0.72, 'yari');
        for (let i = 0; i < count; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.58);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 28,
            y: this.py - 12 + Math.sin(a) * 28,
            vx: Math.cos(a) * (inst.evolved ? 430 : 370),
            vy: Math.sin(a) * (inst.evolved ? 430 : 370),
            radius: Math.max(30, area * 0.32),
            damage: dmg,
            isCrit: Math.random() < this.pStats.critChance + 0.12,
            life: 1.15,
            maxLife: 1.15,
            color: def.color,
            trailColor: def.secondaryColor,
            secondaryColor: def.accentColor,
            effect: def.effect,
            pierceLeft: 28,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'dragon',
          });
        }
        break;
      }

      case 'rasen_spiral': {
        soundEngine.shoot(0.82, 'beam');
        for (let i = 0; i < count; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.72);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 24,
            y: this.py - 12 + Math.sin(a) * 24,
            vx: Math.cos(a) * 285,
            vy: Math.sin(a) * 285,
            radius: Math.max(24, area * 0.24),
            damage: dmg,
            isCrit: Math.random() < this.pStats.critChance + 0.14,
            life: 1.4,
            maxLife: 1.4,
            color: def.color,
            trailColor: def.secondaryColor,
            secondaryColor: def.accentColor,
            effect: 'vortex',
            pierceLeft: 18,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'rasen',
          });
        }
        break;
      }

      case 'time_slash': {
        soundEngine.slash(1.25, 'katana');
        const scanR = area * 1.45;
        const scanRSq = scanR * scanR;
        const targets: EnemyEntity[] = [];
        this.forEachEnemyInRect(this.px - scanR, this.py - scanR, this.px + scanR, this.py + scanR, (e) => {
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          if (dx * dx + dy * dy <= scanRSq) targets.push(e);
        });
        for (let i = 0; i < count; i++) {
          const pick = targets.length > 0 ? targets[Math.floor(Math.random() * targets.length)] : null;
          const tx = pick ? pick.x : this.px + Math.cos(baseAngle + (i - 1) * 0.6) * 165;
          const ty = pick ? pick.y : this.py + Math.sin(baseAngle + (i - 1) * 0.6) * 140;
          const cutR = inst.evolved ? 115 : 82;
          this.slashes.push({
            x: tx,
            y: ty,
            angle: 0,
            arc: Math.PI * 2,
            radius: cutR,
            life: 0.36,
            maxLife: 0.36,
            color: def.color,
            trailColor: def.secondaryColor,
            accentColor: def.accentColor,
            kind: 'judgment_cut',
          });
          this.forEachEnemyInRect(tx - cutR, ty - cutR, tx + cutR, ty + cutR, (e) => {
            const dx = e.x - tx;
            const dy = e.y - ty;
            if (dx * dx + dy * dy <= (cutR + e.radius) ** 2) {
              e.freezeTimer = Math.max(e.freezeTimer, 0.45);
              const isCrit = Math.random() < this.pStats.critChance + 0.16;
              this.damageEnemy(e, isCrit ? Math.round(dmg * 1.55) : dmg, isCrit, dx, dy, 80);
              if (def.effect === 'lightning' && Math.random() < 0.35) {
                this.triggerChainLightning(e, Math.round(dmg * 0.45), def.accentColor);
              }
            }
          });
        }
        break;
      }

      default: {
        soundEngine.slash(1.15, 'yari');
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.55);
          this.slashes.push({
            x: this.px,
            y: this.py - 12,
            angle: a,
            arc: 0.4,
            radius: area * 1.25,
            life: 0.28,
            maxLife: 0.28,
            color: def.color,
            trailColor: def.secondaryColor,
            accentColor: def.accentColor,
            kind: 'spiral_lance',
            intensity: inst.evolved ? 5 : 3,
          });
          this.hitLineEnemies(this.px, this.py, a, area * 1.25, 28, dmg, def.effect, 130);
        }
        break;
      }
    }
  }

  private hitLineEnemies(
    ox: number,
    oy: number,
    angle: number,
    length: number,
    halfWidth: number,
    dmg: number,
    effect: WeaponEffect,
    knockback: number
  ) {
    const cos = Math.cos(-angle);
    const sin = Math.sin(-angle);
    const ex = ox + Math.cos(angle) * length;
    const ey = oy + Math.sin(angle) * length;
    const pad = halfWidth + 60;
    const minX = Math.min(ox, ex) - pad;
    const maxX = Math.max(ox, ex) + pad;
    const minY = Math.min(oy, ey) - pad;
    const maxY = Math.max(oy, ey) + pad;
    this.forEachEnemyInRect(minX, minY, maxX, maxY, (e) => {
      const rx = e.x - ox;
      const ry = e.y - oy;
      const lx = rx * cos - ry * sin;
      const ly = rx * sin + ry * cos;
      if (lx >= -12 && lx <= length + e.radius && Math.abs(ly) <= halfWidth + e.radius) {
        const isCrit = Math.random() < this.pStats.critChance + 0.08;
        this.damageEnemy(e, isCrit ? Math.round(dmg * 1.55) : dmg, isCrit, rx, ry, knockback);
        if (effect === 'burn') e.burnTimer = 2.6;
        if (effect === 'freeze') e.freezeTimer = 2.0;
        if (effect === 'lifesteal' && this.lifestealCd <= 0) {
          const cap = Math.max(2, Math.round(this.pStats.maxHp * 0.025));
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.min(cap, Math.max(1, Math.round(dmg * 0.03))));
          this.lifestealCd = 0.22;
        }
        if (effect === 'lightning' && Math.random() < 0.35) this.triggerChainLightning(e, Math.round(dmg * 0.5), '#fde047');
      }
    });
  }

  private updatePendingImpacts(dt: number) {
    for (let i = this.pendingImpacts.length - 1; i >= 0; i--) {
      const imp = this.pendingImpacts[i];
      imp.life -= dt;
      if (imp.life <= 0) {
        if (imp.isLightning) soundEngine.thunder();
        else soundEngine.meteorImpact();
        this.slashes.push({
          x: imp.x,
          y: imp.y,
          angle: 0,
          arc: Math.PI * 2,
          radius: imp.radius,
          life: imp.isLightning ? 0.34 : 0.48,
          maxLife: imp.isLightning ? 0.34 : 0.48,
          color: imp.color,
          trailColor: imp.color,
          secondaryColor: imp.secondaryColor,
          accentColor: imp.accentColor,
          kind: imp.isLightning ? 'judradjim_pillar' : 'astral_meteor',
        });
        this.spawnBurst(imp.x, imp.y, imp.accentColor, 18, imp.isLightning ? 'spark' : 'ember');
        this.trauma = Math.min(1, this.trauma + 0.14);
        this.breakUrnsInRadius(imp.x, imp.y, imp.radius);
        const pad = imp.radius + 56;
        this.forEachEnemyInRect(imp.x - pad, imp.y - pad, imp.x + pad, imp.y + pad, (e) => {
          const dx = e.x - imp.x;
          const dy = e.y - imp.y;
          const hitR = imp.radius + e.radius;
          if (dx * dx + dy * dy <= hitR * hitR) {
            const isCrit = Math.random() < this.pStats.critChance + 0.1;
            this.damageEnemy(e, isCrit ? Math.round(imp.damage * 1.6) : imp.damage, isCrit, dx, dy, 120);
            if (imp.effect === 'burn') e.burnTimer = 2.8;
            if (imp.effect === 'freeze') e.freezeTimer = 2.2;
          }
        });
        this.pendingImpacts.splice(i, 1);
      }
    }
  }

  private performAttack(angle: number) {
    const weapon = this.getActiveWeapon();
    const wLevel = this.save.weaponLevels[weapon.id] ?? 1;
    const baseCd = getWeaponCooldownAtLevel(weapon, wLevel);
    const rank = RARITY_RANK[weapon.rarity]; // 1 (common) .. 5 (mythic)
    this.attackCooldown = Math.max(0.08, baseCd / this.pStats.attackSpeedMult);
    // 4-step non-repetitive combo choreography!
    this.comboStep = (this.comboStep + 1) % 4;
    const step = this.comboStep;
    const isFinisher = step === 3;
    this.attackAnimMax =
      weapon.family === 'katana'
        ? (isFinisher ? 0.31 : 0.23) + rank * 0.014
        : weapon.family === 'yari'
        ? (isFinisher ? 0.28 : 0.21) + rank * 0.014
        : weapon.family === 'bell'
        ? (isFinisher ? 0.34 : 0.26) + rank * 0.015
        : 0.19 + rank * 0.012;
    this.attackAnimTimer = this.attackAnimMax;
    this.attackSwingDir = step % 2 === 0 ? 1 : -1;
    this.lastAimAngle = angle;
    const totalCount = weapon.projectileCount + this.pStats.bonusProjectiles;

    this.pSquashX = 1.12 + rank * 0.018;
    this.pSquashY = 0.9 - rank * 0.012;

    const pitchVar = 0.9 + Math.random() * 0.18;

    const profile = getSakugaProfile(weapon);

    // Dramatic Donghua camera punch, anime speed-lines & Ufotable impact frames on brutal strikes!
    if (rank >= 4 && isFinisher) {
      this.speedLinesTimer = Math.max(this.speedLinesTimer, rank === 5 ? 0.28 : 0.16);
      this.trauma = Math.min(1, this.trauma + (rank === 5 ? 0.42 : 0.24));
      if (profile.hasImpactFrame) {
        this.impactFrameMax = rank === 5 ? 0.07 : 0.048;
        this.impactFrameTimer = this.impactFrameMax;
        this.impactFrameX = this.px + Math.cos(angle) * 56;
        this.impactFrameY = this.py + Math.sin(angle) * 56 - 10;
        this.impactFrameAccent = weapon.trailColor;
      }
      if (rank === 5) {
        this.screenFlash = Math.max(this.screenFlash, 0.24);
        this.screenFlashColor = weapon.trailColor;
      }
    } else if (rank === 3 && isFinisher) {
      this.trauma = Math.min(1, this.trauma + 0.14);
    }

    // Distinct pattern animations for anime-inspired primary weapons!
    if (
      weapon.attackPattern === 'kagune_lash' ||
      weapon.attackPattern === 'zoltraak_beam' ||
      weapon.attackPattern === 'great_cleave' ||
      weapon.attackPattern === 'black_flash_dash' ||
      weapon.attackPattern === 'water_dragon' ||
      weapon.attackPattern === 'rasen_spiral' ||
      weapon.attackPattern === 'time_slash'
    ) {
      const { damage, isCrit } = calculateAttackDamage(weapon, wLevel, this.pStats, Math.random(), 0.94 + Math.random() * 0.16);
      const areaReach = weapon.range * this.pStats.areaMult;
      if (weapon.attackPattern === 'black_flash_dash') {
        soundEngine.thunder();
        const strikes = Math.min(5, Math.max(2, Math.ceil(totalCount * 0.7)));
        for (let i = 0; i < strikes; i++) {
          const a = angle + (strikes === 1 ? 0 : (i / (strikes - 1) - 0.5) * 0.7);
          const dist = Math.min(areaReach, 90 + i * 44);
          const tx = this.px + Math.cos(a) * dist;
          const ty = this.py - 10 + Math.sin(a) * dist;
          this.slashes.push({
            x: tx,
            y: ty,
            angle: a,
            arc: Math.PI * 2,
            radius: 68 * Math.min(1.5, this.pStats.areaMult),
            life: 0.28,
            maxLife: 0.28,
            color: weapon.color,
            trailColor: weapon.trailColor,
            accentColor: '#fda4af',
            kind: 'black_flash',
          });
          this.forEachEnemyInRect(tx - 84, ty - 84, tx + 84, ty + 84, (e) => {
            const dx = e.x - tx;
            const dy = e.y - ty;
            if (dx * dx + dy * dy <= 70 * 70) {
              this.damageEnemy(e, isCrit ? Math.round(damage * 1.4) : damage, isCrit, dx, dy, weapon.knockback);
            }
          });
          this.breakUrnsInRadius(tx, ty, 54);
        }
        return;
      }
      if (weapon.attackPattern === 'water_dragon') {
        soundEngine.slash(0.76, 'yari');
        const dragons = Math.min(4, Math.max(1, Math.ceil(totalCount * 0.6)));
        for (let i = 0; i < dragons; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = angle + (dragons === 1 ? 0 : (i / (dragons - 1) - 0.5) * 0.5);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 24,
            y: this.py - 10 + Math.sin(a) * 24,
            vx: Math.cos(a) * 410,
            vy: Math.sin(a) * 410,
            radius: 36 * Math.min(1.5, this.pStats.areaMult),
            damage,
            isCrit,
            life: 1.0,
            maxLife: 1.0,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: '#e0f2fe',
            weapon,
            effect: weapon.effect,
            pierceLeft: 24,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'dragon',
          });
        }
        return;
      }
      if (weapon.attackPattern === 'rasen_spiral') {
        soundEngine.shoot(0.84, 'beam');
        const orbs = Math.min(4, Math.max(1, Math.ceil(totalCount * 0.6)));
        for (let i = 0; i < orbs; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = angle + (orbs === 1 ? 0 : (i / (orbs - 1) - 0.5) * 0.55);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 22,
            y: this.py - 10 + Math.sin(a) * 22,
            vx: Math.cos(a) * 320,
            vy: Math.sin(a) * 320,
            radius: 26 * Math.min(1.5, this.pStats.areaMult),
            damage,
            isCrit,
            life: 1.25,
            maxLife: 1.25,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: '#ffffff',
            weapon,
            effect: 'vortex',
            pierceLeft: 18,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'rasen',
          });
        }
        return;
      }
      if (weapon.attackPattern === 'time_slash') {
        soundEngine.slash(1.22, 'katana');
        const cuts = Math.min(5, Math.max(2, Math.ceil(totalCount * 0.7)));
        for (let i = 0; i < cuts; i++) {
          const a = angle + (cuts === 1 ? 0 : (i / (cuts - 1) - 0.5) * 0.85);
          const dist = Math.min(areaReach, 95 + i * 38);
          const tx = this.px + Math.cos(a) * dist;
          const ty = this.py - 8 + Math.sin(a) * dist;
          const cutR = 76 * Math.min(1.45, this.pStats.areaMult);
          this.slashes.push({
            x: tx,
            y: ty,
            angle: 0,
            arc: Math.PI * 2,
            radius: cutR,
            life: 0.34,
            maxLife: 0.34,
            color: weapon.color,
            trailColor: '#1e1b4b',
            accentColor: '#ffffff',
            kind: 'judgment_cut',
          });
          this.forEachEnemyInRect(tx - cutR, ty - cutR, tx + cutR, ty + cutR, (e) => {
            const dx = e.x - tx;
            const dy = e.y - ty;
            if (dx * dx + dy * dy <= (cutR + e.radius) ** 2) {
              this.damageEnemy(e, damage, isCrit, dx, dy, weapon.knockback);
              if (weapon.effect === 'lightning' && Math.random() < 0.3) {
                this.triggerChainLightning(e, Math.round(damage * 0.45), weapon.color);
              }
            }
          });
          this.breakUrnsInRadius(tx, ty, cutR * 0.65);
        }
        return;
      }
      if (weapon.attackPattern === 'kagune_lash') {
        soundEngine.slash(0.82, 'kagune');
        const whips = Math.min(6, Math.max(2, totalCount));
        for (let i = 0; i < whips; i++) {
          const a = angle + (i / (whips - 1) - 0.5) * 0.95;
          this.slashes.push({
            x: this.px,
            y: this.py - 14,
            angle: a,
            arc: 0.4,
            radius: areaReach * 1.15,
            life: 0.28,
            maxLife: 0.28,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: '#ffffff',
            accentColor: '#fde047',
            kind: 'kagune_lash',
            variant: (i + step) % 4,
          });
          this.hitLineEnemies(this.px, this.py, a, areaReach * 1.15, 28, damage, weapon.effect, weapon.knockback);
          this.breakUrnsInRadius(this.px + Math.cos(a) * areaReach * 0.6, this.py + Math.sin(a) * areaReach * 0.6, 52);
        }
        return;
      }
      if (weapon.attackPattern === 'zoltraak_beam') {
        soundEngine.shoot(0.7, 'beam');
        const beams = Math.min(5, Math.max(1, Math.ceil(totalCount * 0.6)));
        for (let i = 0; i < beams; i++) {
          const a = angle + (beams === 1 ? 0 : (i / (beams - 1) - 0.5) * 0.42);
          this.slashes.push({
            x: this.px,
            y: this.py - 14,
            angle: a,
            arc: 0,
            radius: Math.max(360, areaReach * 1.6),
            width: (14 + rank * 3) * this.pStats.areaMult,
            life: 0.34,
            maxLife: 0.34,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: 'zoltraak_beam',
          });
          this.hitLineEnemies(this.px, this.py, a, Math.max(360, areaReach * 1.6), 24 * this.pStats.areaMult, damage, weapon.effect, weapon.knockback);
          this.breakUrnsInRadius(this.px + Math.cos(a) * 160, this.py + Math.sin(a) * 160, 75);
        }
        return;
      }
      if (weapon.attackPattern === 'great_cleave') {
        soundEngine.slash(0.74, 'katana');
        const waves = Math.min(5, Math.max(1, Math.ceil(totalCount * 0.6)));
        for (let i = 0; i < waves; i++) {
          if (this.projectiles.length >= MAX_PROJECTILES) break;
          const a = angle + (waves === 1 ? 0 : (i / (waves - 1) - 0.5) * 0.55);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 20,
            y: this.py + Math.sin(a) * 20 - 10,
            vx: Math.cos(a) * 430,
            vy: Math.sin(a) * 430,
            radius: Math.max(34, 48 * this.pStats.areaMult),
            damage,
            isCrit,
            life: 0.85,
            maxLife: 0.85,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            weapon,
            effect: weapon.effect,
            pierceLeft: 20,
            hitIds: this.acquireHitSet(),
            returning: false,
            angle: a,
            shape: 'wave',
          });
        }
        this.breakUrnsInRadius(this.px + Math.cos(angle) * 70, this.py + Math.sin(angle) * 70, 72);
        return;
      }
    }

    if (weapon.family === 'katana' || weapon.family === 'yari' || weapon.family === 'bell') {
      soundEngine.slash(pitchVar, weapon.family);
      const reach = weapon.range * this.pStats.areaMult * (isFinisher ? 1.18 + rank * 0.04 : 1.0 + rank * 0.02);
      this.breakUrnsInRadius(this.px + Math.cos(angle) * reach * 0.45, this.py + Math.sin(angle) * reach * 0.45, reach * 0.55);
      const arc =
        weapon.family === 'bell'
          ? Math.PI * 2
          : weapon.family === 'yari'
          ? Math.PI * (0.45 + rank * 0.04)
          : Math.PI * (isFinisher ? 1.32 + rank * 0.06 : 0.96 + rank * 0.04);

      // Etch lingering floor slash fissure / scorch circle for tactile battle aftermath!
      if (isFinisher || rank >= 4) {
        this.groundMarks.push({
          x: this.px + Math.cos(angle) * (weapon.family === 'bell' ? 0 : reach * 0.45),
          y: this.py + Math.sin(angle) * (weapon.family === 'bell' ? 0 : reach * 0.45) + 4,
          angle,
          radius: reach * (weapon.family === 'bell' ? 0.85 : 0.72),
          color: weapon.trailColor,
          life: 1.8 + rank * 0.35,
          maxLife: 1.8 + rank * 0.35,
          kind: weapon.family === 'bell' || rank >= 4 ? 'scorch' : 'fissure',
        });
        if (this.groundMarks.length > 26) this.groundMarks.shift();
      }

      // 4-step NON-REPETITIVE anime combo choreography (2–4 crisp distinct layers per swing, ZERO muddy overlap!)
      const polarity = step % 2 === 0 ? 1 : -1;
      const sx = this.px + Math.cos(angle) * (weapon.family === 'bell' ? 0 : 14);
      const sy = this.py + Math.sin(angle) * (weapon.family === 'bell' ? 0 : 14) - 8;

      if (weapon.family === 'katana') {
        if (step === 0) {
          // Beat 1: Crisp diagonal Iai calligraphy draw
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc: arc * 1.04,
            radius: reach,
            life: 0.24 + rank * 0.02,
            maxLife: 0.24 + rank * 0.02,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: 'sumi_slash',
            variant: 0,
            polarity: 1,
            intensity: rank,
          });
        } else if (step === 1) {
          // Beat 2: Reverse upward rising whip cut (opposite polarity & tilt!)
          this.slashes.push({
            x: sx + Math.cos(angle) * 8,
            y: sy + Math.sin(angle) * 8,
            angle,
            arc: arc * 1.12,
            radius: reach * 1.04,
            life: 0.25 + rank * 0.022,
            maxLife: 0.25 + rank * 0.022,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#ffffff',
            kind: 'sumi_slash',
            variant: 1,
            polarity: -1,
            intensity: rank,
          });
        } else if (step === 2) {
          // Beat 3: Asymmetric scissor X-cut snap!
          const fx = this.px + Math.cos(angle) * (reach * 0.52);
          const fy = this.py + Math.sin(angle) * (reach * 0.52) - 8;
          this.slashes.push({
            x: fx,
            y: fy,
            angle,
            arc: Math.PI,
            radius: reach * 0.82,
            life: 0.26 + rank * 0.024,
            maxLife: 0.26 + rank * 0.024,
            color: weapon.trailColor,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: 'twin_cross',
            polarity: 1,
            intensity: rank,
          });
          if (rank >= 2) {
            this.slashes.push({
              x: sx,
              y: sy,
              angle: angle + 0.14,
              arc: arc * 0.88,
              radius: reach * 0.94,
              life: 0.22,
              maxLife: 0.22,
              color: weapon.color,
              trailColor: weapon.trailColor,
              secondaryColor: '#ffffff',
              accentColor: weapon.color,
              kind: 'sumi_slash',
              variant: 2,
              polarity: 1,
              intensity: Math.max(1, rank - 1),
            });
          }
        } else {
          // Beat 4: Bankai signature finisher (bespoke weapon sakuga + wild calligraphy sweep!)
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc,
            radius: reach * 1.08,
            life: 0.34 + rank * 0.03,
            maxLife: 0.34 + rank * 0.03,
            color: weapon.trailColor,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            kind: 'sakuga',
            fxStyle: profile.fxStyle,
            intensity: rank,
          });
          this.slashes.push({
            x: sx,
            y: sy,
            angle: angle - 0.12,
            arc: arc * 1.24,
            radius: reach * 1.14,
            life: 0.3 + rank * 0.025,
            maxLife: 0.3 + rank * 0.025,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: '#fde047',
            accentColor: '#ffffff',
            kind: 'sumi_slash',
            variant: 3,
            polarity: -1,
            intensity: rank + 1,
          });
          if (rank >= 4) {
            this.slashes.push({
              x: this.px + Math.cos(angle) * (reach * 0.35),
              y: this.py + Math.sin(angle) * (reach * 0.35) - 4,
              angle,
              arc: Math.PI * 2,
              radius: reach * (rank === 5 ? 1.12 : 0.88),
              life: 0.38,
              maxLife: 0.38,
              color: weapon.color,
              trailColor: weapon.trailColor,
              kind: 'mandala_burst',
              intensity: rank,
            });
          }
        }
      } else if (weapon.family === 'yari') {
        if (step === 0) {
          // Beat 1: Needle piercer lance
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc,
            radius: reach * 1.12,
            life: 0.22 + rank * 0.02,
            maxLife: 0.22 + rank * 0.02,
            color: weapon.color,
            trailColor: weapon.trailColor,
            kind: 'thrust',
            intensity: rank,
          });
        } else if (step === 1) {
          // Beat 2: Wide dragon crescent sweep
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc: Math.PI * 1.05,
            radius: reach * 0.92,
            life: 0.24 + rank * 0.02,
            maxLife: 0.24 + rank * 0.02,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#ffffff',
            kind: 'sumi_slash',
            variant: 2,
            polarity: 1,
            intensity: rank,
          });
        } else if (step === 2) {
          // Beat 3: Staggered twin diagonal spear volley
          const lanes = Math.min(3, Math.max(2, totalCount));
          for (let i = 0; i < lanes; i++) {
            const off = (i - (lanes - 1) * 0.5) * 0.2;
            this.slashes.push({
              x: sx,
              y: sy,
              angle: angle + off,
              arc: 0.38,
              radius: reach * (1.02 + (i % 2) * 0.1),
              life: 0.22 + i * 0.03,
              maxLife: 0.22 + i * 0.03,
              color: i % 2 === 0 ? '#ffffff' : weapon.color,
              trailColor: weapon.trailColor,
              kind: 'thrust',
              intensity: rank,
            });
          }
        } else {
          // Beat 4: Corkscrew vortex Spiral Lance finisher + signature sakuga!
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc: 0.48,
            radius: reach * 1.24,
            life: 0.34 + rank * 0.025,
            maxLife: 0.34 + rank * 0.025,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: 'spiral_lance',
            intensity: rank + 1,
          });
          this.slashes.push({
            x: sx,
            y: sy,
            angle,
            arc,
            radius: reach * 1.08,
            life: 0.3 + rank * 0.025,
            maxLife: 0.3 + rank * 0.025,
            color: weapon.trailColor,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            kind: 'sakuga',
            fxStyle: profile.fxStyle,
            intensity: rank,
          });
        }
      } else {
        // Bell / Fan / Scythe / Taiko / Eclipse: bespoke per-weapon choreography (zero color-swaps!)
        const isReaper = weapon.id === 'wpn_28';
        const isTaiko = weapon.id === 'wpn_29';
        const isEclipse = weapon.id === 'wpn_30';
        const isFan = weapon.id === 'wpn_27';
        if (isReaper) {
          this.slashes.push({
            x: this.px,
            y: this.py - 8,
            angle: angle + (step % 2 === 0 ? -0.35 : 0.35),
            arc: Math.PI * (isFinisher ? 2 : 1.35),
            radius: reach * (isFinisher ? 1.12 : 0.98),
            life: isFinisher ? 0.42 : 0.28,
            maxLife: isFinisher ? 0.42 : 0.28,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#ffffff',
            kind: isFinisher ? 'sakuga' : step === 2 ? 'twin_cross' : 'sumi_slash',
            fxStyle: isFinisher ? 'reaper_guillotine' : undefined,
            polarity,
            variant: step,
            intensity: rank,
          });
          if (isFinisher) {
            this.slashes.push({
              x: this.px,
              y: this.py - 8,
              angle: 0,
              arc: Math.PI * 2,
              radius: reach * 1.06,
              life: 0.48,
              maxLife: 0.48,
              color: weapon.color,
              trailColor: weapon.trailColor,
              secondaryColor: profile.secondaryColor,
              accentColor: '#f5d0fe',
              kind: 'void_domain',
            });
          }
        } else if (isTaiko) {
          if (step === 3) soundEngine.thunder();
          this.slashes.push({
            x: this.px,
            y: this.py - 8,
            angle: step === 3 ? 0 : angle,
            arc: Math.PI * 2,
            radius: reach * (isFinisher ? 1.15 : 0.96),
            life: isFinisher ? 0.44 : 0.32,
            maxLife: isFinisher ? 0.44 : 0.32,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fef08a',
            kind: step === 3 ? 'judradjim_pillar' : step === 1 ? 'sakuga' : 'ring',
            fxStyle: step === 1 ? 'raijin_tomoe' : undefined,
            intensity: rank,
          });
          if (step === 2) {
            this.slashes.push({
              x: this.px,
              y: this.py - 8,
              angle,
              arc: Math.PI * 2,
              radius: reach * 1.04,
              life: 0.34,
              maxLife: 0.34,
              color: weapon.trailColor,
              trailColor: weapon.trailColor,
              secondaryColor: profile.secondaryColor,
              kind: 'sakuga',
              fxStyle: 'thunder_rods',
              intensity: rank,
            });
          }
        } else if (isEclipse) {
          if (isFinisher) soundEngine.voidImplode();
          this.slashes.push({
            x: this.px,
            y: this.py - 8,
            angle: isFinisher ? 0 : angle,
            arc: Math.PI * 2,
            radius: reach * (isFinisher ? 1.18 : 1.0),
            life: isFinisher ? 0.52 : 0.34,
            maxLife: isFinisher ? 0.52 : 0.34,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: isFinisher ? 'void_domain' : step === 1 ? 'sakuga' : step === 2 ? 'twin_cross' : 'sakura_domain',
            fxStyle: step === 1 ? 'eclipse_sovereign' : undefined,
            polarity,
            intensity: rank,
          });
          if (isFinisher) {
            this.slashes.push({
              x: this.px,
              y: this.py - 8,
              angle,
              arc: Math.PI * 2,
              radius: reach * 1.12,
              life: 0.4,
              maxLife: 0.4,
              color: weapon.trailColor,
              trailColor: weapon.trailColor,
              secondaryColor: profile.secondaryColor,
              kind: 'sakuga',
              fxStyle: 'eclipse_sovereign',
              intensity: rank,
            });
          }
        } else if (isFan) {
          this.slashes.push({
            x: this.px,
            y: this.py - 8,
            angle: angle + (step % 2 === 0 ? -0.25 : 0.25),
            arc: Math.PI * 2,
            radius: reach * (isFinisher ? 1.14 : 0.94),
            life: isFinisher ? 0.42 : 0.3,
            maxLife: isFinisher ? 0.42 : 0.3,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            kind: step === 0 || step === 3 ? 'sakuga' : 'sumi_slash',
            fxStyle: step === 0 || step === 3 ? 'tempest_tornado' : undefined,
            variant: step,
            polarity,
            intensity: rank,
          });
        } else {
          // wpn_26 Kagura Bell: pure acoustic harmonic ripples!
          this.slashes.push({
            x: this.px,
            y: this.py - 8,
            angle,
            arc: Math.PI * 2,
            radius: reach * (isFinisher ? 1.16 : 0.95),
            life: isFinisher ? 0.42 : 0.3,
            maxLife: isFinisher ? 0.42 : 0.3,
            color: weapon.color,
            trailColor: weapon.trailColor,
            secondaryColor: profile.secondaryColor,
            accentColor: '#fde047',
            kind: isFinisher ? 'sakura_domain' : 'sakuga',
            fxStyle: isFinisher ? undefined : 'acoustic_ripple',
            intensity: rank,
          });
        }
      }

      // Check hits inside arc / ring via spatial hash grid
      const hitPad = reach + 56;
      this.forEachEnemyInRect(this.px - hitPad, this.py - hitPad, this.px + hitPad, this.py + hitPad, (e) => {
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        const hitR = reach + e.radius;
        const dSq = dx * dx + dy * dy;
        if (dSq > hitR * hitR) return;
        if (weapon.family !== 'bell') {
          const dist = Math.sqrt(dSq);
          const ea = Math.atan2(dy, dx);
          let diff = ea - angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) > arc * 0.58 + (e.radius / Math.max(24, dist))) return;
        }
        const { damage, isCrit } = calculateAttackDamage(
          weapon,
          wLevel,
          this.pStats,
          Math.random(),
          0.9 + Math.random() * 0.2
        );
        const finalDmg = isFinisher ? Math.round(damage * 1.25) : damage;
        this.damageEnemy(e, finalDmg, isCrit, dx, dy, weapon.knockback, weapon);
      });

      // Spark/petal burst radiating along strike arc
      const burstCount = 5 + rank * 3;
      this.spawnBurst(
        this.px + Math.cos(angle) * (reach * 0.55),
        this.py + Math.sin(angle) * (reach * 0.55) - 8,
        weapon.trailColor,
        burstCount,
        weapon.id === 'wpn_02' ? 'petal' : rank >= 4 ? 'ember' : 'spark'
      );

      // Subtle graceful floating forward step on melee finisher
      if (weapon.family === 'katana' && this.dashTimer <= 0) {
        this.px += Math.cos(angle) * (isFinisher ? 8 : 4);
        this.py += Math.sin(angle) * (isFinisher ? 8 : 4);
      }
      return;
    }

    // Ranged families (ofuda, shuriken, bow): launched telekinetically from floating halo array!
    soundEngine.shoot(pitchVar, weapon.family);
    const spreadTotal = Math.min(0.95, 0.14 * (totalCount - 1));
    const shape: ProjectileEntity['shape'] =
      weapon.family === 'ofuda' ? 'ofuda' : weapon.family === 'shuriken' ? 'shuriken' : 'arrow';

    // Distinct family launch VFX (never generic sword slashes on ranged casts!)
    const jitter = (Math.random() - 0.5) * 0.14;
    const castX = this.px + Math.cos(angle + jitter) * 26;
    const castY = this.py + Math.sin(angle + jitter) * 26 - 14;
    if (isFinisher || rank >= 3) {
      this.slashes.push({
        x: castX,
        y: castY,
        angle: angle + jitter,
        arc: Math.PI * 2,
        radius: weapon.id === 'wpn_25' ? 320 : 34 + rank * 16,
        life: 0.26 + rank * 0.03,
        maxLife: 0.26 + rank * 0.03,
        color: weapon.trailColor,
        trailColor: weapon.trailColor,
        secondaryColor: profile.secondaryColor,
        kind: 'sakuga',
        fxStyle: profile.fxStyle,
        intensity: rank,
      });
    } else if (weapon.family === 'ofuda') {
      this.slashes.push({
        x: castX,
        y: castY,
        angle: angle + jitter,
        arc: Math.PI * 2,
        radius: 30 + rank * 8,
        life: 0.2,
        maxLife: 0.2,
        color: weapon.color,
        trailColor: weapon.trailColor,
        secondaryColor: profile.secondaryColor,
        kind: 'sakuga',
        fxStyle: 'gale_seal',
        intensity: rank,
      });
    } else if (weapon.family === 'bow') {
      this.slashes.push({
        x: castX,
        y: castY,
        angle: angle + jitter,
        arc: Math.PI * 2,
        radius: 34 + rank * 10,
        life: 0.19,
        maxLife: 0.19,
        color: weapon.color,
        trailColor: weapon.trailColor,
        secondaryColor: profile.secondaryColor,
        kind: 'sakuga',
        fxStyle: 'starlight_snap',
        intensity: rank,
      });
    } else {
      this.slashes.push({
        x: castX,
        y: castY,
        angle: angle + jitter,
        arc: Math.PI * 1.1,
        radius: 26 + rank * 8,
        life: 0.16,
        maxLife: 0.16,
        color: weapon.color,
        trailColor: weapon.trailColor,
        secondaryColor: profile.secondaryColor,
        accentColor: '#ffffff',
        kind: 'twin_cross',
        polarity: step % 2 === 0 ? 1 : -1,
        intensity: rank,
      });
    }

    for (let i = 0; i < totalCount; i++) {
      if (this.projectiles.length >= MAX_PROJECTILES) break;
      const offset = totalCount === 1 ? 0 : -spreadTotal / 2 + (i / (totalCount - 1)) * spreadTotal;
      const a = angle + offset + (Math.random() - 0.5) * 0.05;
      const { damage, isCrit } = calculateAttackDamage(
        weapon,
        wLevel,
        this.pStats,
        Math.random(),
        0.92 + Math.random() * 0.16
      );
      this.projectiles.push({
        active: true,
        fromPlayer: true,
        x: this.px + Math.cos(a) * 24,
        y: this.py + Math.sin(a) * 24 - 10,
        vx: Math.cos(a) * weapon.projectileSpeed,
        vy: Math.sin(a) * weapon.projectileSpeed,
        radius: weapon.family === 'bow' ? 8 + rank * 0.6 : 9 + rank * 0.5,
        damage,
        isCrit,
        life: weapon.range / Math.max(180, weapon.projectileSpeed),
        maxLife: weapon.range / Math.max(180, weapon.projectileSpeed),
        color: weapon.color,
        trailColor: weapon.trailColor,
        weapon,
        pierceLeft: weapon.effect === 'pierce' || weapon.effect === 'boomerang' ? 4 : weapon.effect === 'split' ? 1 : 0,
        hitIds: this.acquireHitSet(),
        returning: false,
        angle: a,
        shape,
      });
    }
    this.spawnBurst(castX, castY, weapon.trailColor, 5 + rank * 2, rank >= 4 ? 'ember' : 'spark');
  }

  private damageEnemy(
    e: EnemyEntity,
    dmg: number,
    isCrit: boolean,
    dx: number,
    dy: number,
    knockback: number,
    weapon?: WeaponDef
  ) {
    if (e.state === 'ko') return;
    e.hp -= dmg;
    e.hitFlash = 0.08;
    const dist = Math.max(1, Math.hypot(dx, dy));
    const kb = e.isBoss ? knockback * 0.08 : knockback;
    e.vx += (dx / dist) * kb;
    e.vy += (dy / dist) * kb;

    this.combo += 1;
    if (this.combo > this.maxComboRun) {
      this.maxComboRun = this.combo;
      if (!this.newBestCombo && this.runStartBestCombo >= 15 && this.maxComboRun > this.runStartBestCombo) {
        this.newBestCombo = true;
        this.addFloatingText(this.px, this.py - 56, 'REKOR KOMBO BARU!', '#fde047', 1.35, true);
      }
    }
    this.comboTimer = 2.85;
    this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + (e.isBoss ? 3.5 : 2.2));

    // Tangible Combo Milestone Rewards (25 / 50 / 100 / 200...)
    const nextMilestone =
      this.comboMilestoneAwarded === 0
        ? 25
        : this.comboMilestoneAwarded === 25
        ? 50
        : this.comboMilestoneAwarded + 50;
    if (this.combo >= nextMilestone) {
      this.comboMilestoneAwarded = nextMilestone;
      const bonusCoins = Math.round((15 + nextMilestone * 0.45) * this.pStats.coinMult);
      this.runCoins += bonusCoins;
      this.save.coins += bonusCoins;
      this.saveDirty = true;
      this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + 15);
      soundEngine.comboMilestone(nextMilestone);
      this.slashes.push({
        x: this.px,
        y: this.py,
        angle: 0,
        arc: Math.PI * 2,
        radius: 95,
        life: 0.34,
        maxLife: 0.34,
        color: '#fde047',
        trailColor: '#fb7185',
        kind: 'mandala_burst',
        intensity: 2,
      });
      this.addFloatingText(this.px, this.py - 40, `KOMBO ×${nextMilestone}! +${bonusCoins}`, '#fde047', 1.32, true);
    }

    soundEngine.hit(isCrit);
    this.addFloatingText(
      e.x + (Math.random() - 0.5) * 18,
      e.y - e.radius - 6,
      `${dmg}${isCrit ? '!' : ''}`,
      isCrit ? '#fde047' : '#f8fafc',
      isCrit ? 1.38 : 1.0,
      isCrit
    );

    if (isCrit) {
      this.trauma = Math.min(1, this.trauma + 0.12);
      this.spawnBurst(e.x, e.y, '#fde047', 6, 'spark');
    } else {
      this.spawnBurst(e.x, e.y, weapon?.trailColor ?? '#f8fafc', 3, 'spark');
    }

    // Directional razor blade-cut glint across struck enemy at exact attack angle
    if (this.slashes.length < this.getMaxSlashes() - 4 && (isCrit || e.isBoss || e.isElite || Math.random() < 0.45)) {
      this.slashes.push({
        x: e.x + (Math.random() - 0.5) * 10,
        y: e.y - 8 + (Math.random() - 0.5) * 10,
        angle: Math.atan2(dy, dx) + (Math.random() - 0.5) * 0.9,
        arc: 0,
        radius: e.isBoss ? 36 : isCrit ? 26 : 18,
        life: 0.13,
        maxLife: 0.13,
        color: isCrit ? '#fde047' : weapon?.trailColor ?? '#e0f2fe',
        trailColor: weapon?.trailColor ?? '#ffffff',
        kind: 'hit_mark',
      });
    }

    // Apply special weapon effects
    if (weapon) {
      switch (weapon.effect) {
        case 'burn':
          e.burnTimer = 2.5;
          break;
        case 'freeze':
          e.freezeTimer = 2.0;
          break;
        case 'lifesteal':
          if (this.lifestealCd <= 0) {
            const cap = Math.max(2, Math.round(this.pStats.maxHp * 0.03));
            this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.min(cap, Math.max(1, Math.round(dmg * 0.04))));
            this.lifestealCd = 0.22;
          }
          break;
        case 'lightning':
          this.triggerChainLightning(e, Math.round(dmg * 0.6), weapon.trailColor);
          break;
        case 'vortex': {
          const vr = 140;
          const vrSq = vr * vr;
          this.forEachEnemyInRect(e.x - vr, e.y - vr, e.x + vr, e.y + vr, (other) => {
            if (other.id === e.id || other.isBoss) return;
            const dx2 = e.x - other.x;
            const dy2 = e.y - other.y;
            const dSq2 = dx2 * dx2 + dy2 * dy2;
            if (dSq2 < vrSq && dSq2 > 16) {
              const d2 = Math.sqrt(dSq2);
              other.vx += (dx2 / d2) * 180;
              other.vy += (dy2 / d2) * 180;
            }
          });
          break;
        }
        case 'nova': {
          this.spawnBurst(e.x, e.y, weapon.trailColor, 14, 'ember');
          const nr = 92;
          const nrSq = nr * nr;
          this.forEachEnemyInRect(e.x - nr, e.y - nr, e.x + nr, e.y + nr, (other) => {
            if (other.id === e.id) return;
            const dx2 = e.x - other.x;
            const dy2 = e.y - other.y;
            if (dx2 * dx2 + dy2 * dy2 < nrSq) {
              other.hp -= Math.round(dmg * 0.35);
              other.hitFlash = 0.06;
            }
          });
          break;
        }
        default:
          break;
      }
    }

    // Boss phase transitions!
    if (e.isBoss && e.hp > 0) {
      const ratio = e.hp / e.maxHp;
      if (ratio < 0.66 && e.phase === 1) {
        e.phase = 2;
        this.speedLinesTimer = 0.45;
        this.trauma = Math.min(1, this.trauma + 0.5);
        this.showBanner(`${e.bossDef!.name} MURKA!`, 'Fase 2 — Kecepatan Meningkat', 1.8);
      } else if (ratio < 0.33 && e.phase === 2) {
        e.phase = 3;
        this.speedLinesTimer = 0.6;
        this.trauma = Math.min(1, this.trauma + 0.7);
        this.showBanner(`${e.bossDef!.name} BERSERK!`, 'Fase Final — Waspada Badai!', 1.8);
      }
    }

    if (e.hp <= 0) {
      this.killEnemy(e);
    }
  }

  private triggerChainLightning(origin: EnemyEntity, dmg: number, color: string) {
    let cur = origin;
    const hit = this.acquireHitSet();
    hit.add(origin.id);
    const points: Array<{ x: number; y: number }> = [{ x: origin.x, y: origin.y }];
    for (let bounce = 0; bounce < 3; bounce++) {
      let nearest: EnemyEntity | null = null;
      let bestDSq = 180 * 180;
      this.forEachEnemyInRect(cur.x - 180, cur.y - 180, cur.x + 180, cur.y + 180, (other) => {
        if (hit.has(other.id)) return;
        const dx = other.x - cur.x;
        const dy = other.y - cur.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDSq) {
          bestDSq = dSq;
          nearest = other;
        }
      });
      if (!nearest) break;
      const target = nearest as EnemyEntity;
      hit.add(target.id);
      target.hp -= dmg;
      target.hitFlash = 0.08;
      points.push({ x: target.x, y: target.y });
      if (target.hp <= 0) this.killEnemy(target);
      cur = target;
    }
    this.releaseHitSet(hit);
    if (points.length >= 2) {
      this.lightnings.push({ points, life: 0.16, maxLife: 0.16, color, seed: Math.random() * 1000 });
    }
  }

  private killEnemy(e: EnemyEntity) {
    if (e.state === 'ko') return;
    e.state = 'ko';
    e.koTimer = e.isBoss ? 0.65 : 0.28;
    e.hp = 0;

    if (e.isBoss && e.bossDef) {
      soundEngine.bossDefeat();
      this.hitstop = 0.08;
      this.trauma = 1.0;
      this.speedLinesTimer = 0.85;
      this.screenFlash = 0.65;
      this.screenFlashColor = '#fde047';
      this.bossesDefeatedThisRun += 1;
      this.stageBossesDefeated += 1;
      const curseCoinMult = 1 + this.curseLevel * 0.25;
      const curseScoreMult = 1 + this.curseLevel * 0.15;
      const eventCoinMult = this.activeEvent === 'blood_moon_frenzy' ? 1.5 : 1;
      const eventScoreMult = this.activeEvent === 'blood_moon_frenzy' ? 1.5 : 1;
      const bonusScore = Math.round(e.bossDef.tier * 500 * (1 + (this.stageDef.loopLevel ?? 0)) * curseScoreMult * eventScoreMult);
      this.score += bonusScore;
      this.kills += 1;
      this.stageKills += 1;

      const coinGain = Math.round(e.bossDef.coins * this.pStats.coinMult * this.stageDef.coinMult * curseCoinMult * eventCoinMult);
      this.runCoins += coinGain;
      this.save.coins += coinGain;
      this.save.defeatedBosses[e.bossDef.id] = (this.save.defeatedBosses[e.bossDef.id] ?? 0) + 1;
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
      this.save.bestKills = Math.max(this.save.bestKills, this.kills);
      this.rerollsLeft += 1;

      // Advance endlessly to the NEXT harder Stage after defeating this stage's final guardian!
      const isStageFinal = e.bossDef.index === this.stageDef.bossIndexEnd;
      if (isStageFinal && !this.stageBossDefeated) {
        this.stageBossDefeated = true;
        this.save.clearedStages[this.stageDef.id] = (this.save.clearedStages[this.stageDef.id] ?? 0) + 1;
      }

      this.saveDirty = false;
      // 14% exciting bonus chance for Boss kills to unlock a locked anime pet!
      if (Math.random() < 0.14) {
        const lockedPets = PETS.filter((p) => !this.save.unlockedPets.includes(p.id));
        if (lockedPets.length > 0) {
          const dropPet = lockedPets[Math.floor(Math.random() * lockedPets.length)];
          this.save.unlockedPets.push(dropPet.id);
          this.save.petLevels[dropPet.id] = 1;
          this.addFloatingText(e.x, e.y - 46, `PET BARU: ${dropPet.name}!`, '#fde047', 1.38, true);
        }
      }
      persistSave(this.save);
      this.onSaveUpdate({ ...this.save });

      this.gainXp(Math.round(e.bossDef.xp * (1 + (this.stageDef.loopLevel ?? 0) * 0.22)));
      this.spawnBurst(e.x, e.y, e.bossDef.accentColor, 42, 'spark');
      this.spawnBurst(e.x, e.y, '#fb7185', 26, 'petal');
      // Celebratory boss jackpot fountain!
      this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -95, kind: 'chest', value: 1, life: 60 });
      this.pushPickup({ x: e.x + 28, y: e.y, vx: 40, vy: -80, kind: 'magnet', value: 1, life: 60 });
      const fountainCoins = 8;
      for (let k = 0; k < fountainCoins; k++) {
        const fa = (k / fountainCoins) * Math.PI * 2;
        this.pushPickup({
          x: e.x,
          y: e.y,
          vx: Math.cos(fa) * 140,
          vy: Math.sin(fa) * 115 - 40,
          kind: k % 2 === 0 ? 'coin' : 'xp',
          value: k % 2 === 0 ? Math.max(8, Math.round(coinGain * 0.08)) : Math.max(12, Math.round(e.bossDef.xp * 0.06)),
          life: 45,
        });
      }
      this.showBanner(
        isStageFinal ? `STAGE ${this.stageDef.id} TAKLUK!` : `${e.bossDef.name} DIKALAHKAN!`,
        isStageFinal
          ? `Melaju ke Stage ${this.stageDef.id + 1} · Semua harta ditarik otomatis!`
          : `+${coinGain} Magatama · Peti Pusaka & +1 Reroll!`,
        3.2
      );

      if (isStageFinal) {
        const clearBonus = 160 * this.stageDef.id;
        this.save.coins += clearBonus;
        this.runCoins += clearBonus;
        persistSave(this.save);
        this.onSaveUpdate({ ...this.save });
        // Give player 2.8s victory sweep + vacuum all loot so nothing is ever lost!
        this.magnetPullTimer = 2.8;
        this.stageTransitionTimer = 2.8;
      }
      this.emitHud();
      return;
    }

    if (e.ghostDef) {
      soundEngine.kill(this.combo);
      this.kills += 1;
      this.stageKills += 1;
      const curseCoinMult = 1 + this.curseLevel * 0.25;
      const curseScoreMult = 1 + this.curseLevel * 0.15;
      const eventCoinMult = this.activeEvent === 'blood_moon_frenzy' ? 1.5 : 1;
      const eventScoreMult = this.activeEvent === 'blood_moon_frenzy' ? 1.5 : 1;
      const eliteBonus = e.isElite ? 6 : e.isGolden ? 8 : 1;
      this.score += Math.round(
        (12 + e.ghostDef.tier * 8) *
          eliteBonus *
          Math.min(5, 1 + Math.floor(this.combo / 12)) *
          curseScoreMult *
          eventScoreMult
      );
      if ((e.isElite || e.isGolden) && this.eliteHitstopCd <= 0) {
        this.hitstop = Math.max(this.hitstop, e.isGolden ? 0.032 : 0.024);
        this.eliteHitstopCd = 0.85;
      }
      this.spawnBurst(
        e.x,
        e.y,
        e.isGolden || e.isElite ? '#fde047' : e.ghostDef.primaryColor,
        e.isGolden || e.isElite ? 20 : 7,
        'spark'
      );
      if (e.isElite) this.spawnBurst(e.x, e.y, '#f43f5e', 12, 'petal');

      const prevCount = this.save.discoveredGhosts[e.ghostDef.id] ?? 0;
      this.save.discoveredGhosts[e.ghostDef.id] = prevCount + 1;
      this.saveDirty = true;

      // Drops: XP orb + Magatama coin + rare heal/magnet/bomb + Elite Treasure Chest / Golden Jackpot!
      this.pushPickup({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 65,
        vy: (Math.random() - 0.5) * 65,
        kind: 'xp',
        value: Math.round(e.ghostDef.xp * (e.isElite ? 3.5 : e.isGolden ? 3.0 : 1)),
        life: 32,
      });
      if (e.isGolden) {
        const coinVal = Math.max(8, Math.round(e.ghostDef.coins * 1.6 * this.pStats.coinMult * this.stageDef.coinMult * curseCoinMult));
        for (let k = 0; k < 6; k++) {
          const fa = (k / 6) * Math.PI * 2;
          this.pushPickup({
            x: e.x,
            y: e.y,
            vx: Math.cos(fa) * 110,
            vy: Math.sin(fa) * 95 - 25,
            kind: 'coin',
            value: coinVal,
            life: 40,
          });
        }
        if (Math.random() < 0.65) {
          this.pushPickup({ x: e.x + 16, y: e.y, vx: 20, vy: -30, kind: 'magnet', value: 1, life: 45 });
        }
        this.addFloatingText(e.x, e.y - 26, 'JACKPOT EMAS!', '#fde047', 1.38, true);
      } else if (e.isElite) {
        const dropsChest = Math.random() < (this.stageDef.milestone === 'calamity' ? 0.6 : 0.45);
        if (dropsChest) {
          this.pushPickup({ x: e.x, y: e.y - 8, vx: 0, vy: -35, kind: 'chest', value: 1, life: 60 });
          this.addFloatingText(e.x, e.y - 26, 'PETI PUSAKA!', '#fde047', 1.35, true);
        } else {
          this.pushPickup({
            x: e.x,
            y: e.y - 6,
            vx: 0,
            vy: -30,
            kind: 'coin',
            value: Math.round(e.ghostDef.coins * 5 * this.pStats.coinMult * this.stageDef.coinMult * curseCoinMult * eventCoinMult),
            life: 40,
          });
          this.addFloatingText(e.x, e.y - 24, 'ELIT TUMBANG!', '#fbbf24', 1.15, true);
        }
        if (Math.random() < 0.35) {
          this.pushPickup({ x: e.x + 20, y: e.y, vx: 20, vy: -20, kind: 'magnet', value: 1, life: 50 });
        }
      } else {
        if (Math.random() < 0.62) {
          this.pushPickup({
            x: e.x + (Math.random() - 0.5) * 14,
            y: e.y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 70,
            vy: (Math.random() - 0.5) * 70,
            kind: 'coin',
            value: Math.round(e.ghostDef.coins * this.pStats.coinMult * this.stageDef.coinMult * curseCoinMult * eventCoinMult),
            life: 28,
          });
        }
        const dropRoll = Math.random();
        if (dropRoll < 0.025) {
          this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'heal', value: 18, life: 28 });
        } else if (dropRoll < 0.034) {
          this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'magnet', value: 1, life: 40 });
        } else if (dropRoll < 0.039) {
          this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'bomb', value: 1, life: 40 });
        }
      }
    }
  }

  private pushPickup(drop: PickupEntity) {
    if ((drop.kind === 'xp' || drop.kind === 'coin') && this.pickups.length >= MAX_PICKUPS) {
      for (let i = 0; i < this.pickups.length; i++) {
        const existing = this.pickups[i];
        if (existing.kind === drop.kind) {
          existing.value += drop.value;
          existing.life = Math.max(existing.life, drop.life);
          return;
        }
      }
    }
    this.pickups.push(drop);
  }

  private gainXp(amount: number) {
    const synergyXp = this.cachedSynergy.xpMult;
    const curseXpMult = 1 + this.curseLevel * 0.18;
    const eventXpMult = this.activeEvent === 'blood_moon_frenzy' ? 1.5 : 1;
    this.pXp += amount * this.pStats.xpMult * this.stageDef.xpMult * synergyXp * curseXpMult * eventXpMult;
    // Count how many levels were earned so massive boss XP bursts chain cleanly!
    let leveled = 0;
    while (this.pXp >= getXpToNextLevel(this.pLevel + leveled)) {
      this.pXp -= getXpToNextLevel(this.pLevel + leveled);
      leveled += 1;
      if (leveled >= 5) break;
    }
    if (leveled > 0) {
      if (this.phase === 'levelup' || this.phase === 'chest') {
        this.pendingLevelUps += leveled;
        return;
      }
      this.pendingLevelUps += Math.max(0, leveled - 1);
      this.pLevel += 1;
      // Clutch milestone every 5 levels: +1 reroll, brief safety invuln, and small heal!
      if (this.pLevel % 5 === 0) {
        this.rerollsLeft += 1;
        this.pInvuln = Math.max(this.pInvuln, 1.2);
        this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.round(this.pStats.maxHp * 0.12));
        this.addFloatingText(this.px, this.py - 56, '+1 REROLL & PULIH!', '#34d399', 1.28, true);
      }
      soundEngine.levelUp();
      this.screenFlash = 0.28;
      this.screenFlashColor = '#fde047';
      this.slashes.push({
        x: this.px,
        y: this.py,
        angle: 0,
        arc: Math.PI * 2,
        radius: 145,
        life: 0.42,
        maxLife: 0.42,
        color: '#fde047',
        trailColor: '#38bdf8',
        kind: 'mandala_burst',
        intensity: 3,
      });
      this.spawnBurst(this.px, this.py, '#fde047', 32, 'spark');
      this.addFloatingText(this.px, this.py - 36, `LEVEL ${this.pLevel}!`, '#fde047', 1.4, true);
      this.draftChoices = rollDraftChoices(this.activeSkills, this.maxActiveSkills, this.pStats.luckPct);
      this.phase = 'levelup';
      this.keys.clear();
      this.mouseDown = false;
      this.syncBodyState();
      this.emitHud();
    }
  }

  private updateSpawning(dt: number) {
    // Pump staggered queued spawns (max 2 per frame) so wave bursts never hitch!
    let pumped = 0;
    while (this.pendingGhostSpawns.length > 0 && pumped < 2) {
      const q = this.pendingGhostSpawns.shift()!;
      this.spawnGhostAt(q.x, q.y, q.tierOverride, q.isElite ?? false, q.isGolden ?? false);
      pumped++;
    }

    let aliveNormal = 0;
    let aliveGolden = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.isBoss && e.state !== 'ko') {
        aliveNormal++;
        if (e.isGolden) aliveGolden++;
      }
    }
    const curseSpawnMult = 1 + this.curseLevel * 0.1;
    const eventSpawnMult = this.activeEvent === 'blood_moon_frenzy' ? 1.55 : 1;
    const maxNormal = Math.min(
      120,
      Math.round((22 + this.stageWaveCount * 8 + this.difficultyTier * 2.2) * Math.min(2.4, this.stageDef.spawnRateMult) * eventSpawnMult)
    );
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && aliveNormal + this.pendingGhostSpawns.length < maxNormal) {
      const rate = Math.max(
        0.2,
        (1.15 - this.stageWaveCount * 0.06 - this.difficultyTier * 0.024) /
          (this.stageDef.spawnRateMult * curseSpawnMult * eventSpawnMult)
      );
      this.spawnTimer = rate;
      const count = Math.min(14, 2 + Math.floor(this.stageWaveCount * 0.65) + Math.floor(this.difficultyTier * 0.22));
      const eliteChance = Math.min(
        0.25,
        (this.stageWaveCount >= 2 ? 0.035 : 0.01) +
          (this.stageDef.loopLevel ?? 0) * 0.035 +
          (this.activeEvent === 'elite_ambush' ? 0.08 : 0)
      );
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = Math.max(this.viewW, this.viewH) * 0.5 + 75 + Math.random() * 140;
        const sx = this.px + Math.cos(a) * dist;
        const sy = this.py + Math.sin(a) * dist;
        const wantGold = this.activeEvent === 'treasure_rush' && aliveGolden < 6 && Math.random() < 0.38;
        const wantElite = !wantGold && Math.random() < eliteChance;
        if (wantGold) aliveGolden++;
        if (i < 2) {
          this.spawnGhostAt(sx, sy, undefined, wantElite, wantGold);
        } else {
          this.pendingGhostSpawns.push({ x: sx, y: sy, isElite: wantElite, isGolden: wantGold });
        }
      }
    }
  }

  private rebuildEnemyGrid() {
    for (let i = 0; i < this.enemyGrid.length; i++) this.enemyGrid[i].length = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.state === 'ko') continue;
      const cx = Math.max(0, Math.min(this.enemyGridCols - 1, Math.floor(e.x / ENEMY_CELL_SIZE)));
      const cy = Math.max(0, Math.min(this.enemyGridRows - 1, Math.floor(e.y / ENEMY_CELL_SIZE)));
      this.enemyGrid[cy * this.enemyGridCols + cx].push(e);
    }
  }

  private updateEnemies(dt: number) {
    this.rebuildEnemyGrid();
    let activeAttackers = 0;
    for (const e of this.enemies) {
      if (e.state === 'windup' || e.state === 'attack') activeAttackers++;
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const e = this.enemies[i];
      e.ghostHp += (e.hp - e.ghostHp) * Math.min(1, dt * 5);
      e.hitFlash = Math.max(0, e.hitFlash - dt);

      if (e.state === 'ko') {
        e.koTimer -= dt;
        e.x += e.vx * dt * 0.5;
        e.y += e.vy * dt * 0.5;
        if (e.koTimer <= 0) this.enemies.splice(i, 1);
        continue;
      }

      // Status effects
      if (e.burnTimer > 0) {
        e.burnTimer -= dt;
        if (Math.random() < dt * 4) {
          this.spawnParticle(e.x + (Math.random() - 0.5) * 18, e.y, 0, -40, 4, '#fb923c', 0.35, 'ember');
        }
        e.hp -= Math.max(4, Math.round(e.maxHp * 0.04)) * dt;
        if (e.hp <= 0) {
          this.killEnemy(e);
          continue;
        }
      }
      const speedMult = e.freezeTimer > 0 ? 0.5 : 1.0;
      if (e.freezeTimer > 0) e.freezeTimer -= dt;

      const dx = this.px - e.x;
      const dy = this.py - e.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const nx = dx / dist;
      const ny = dy / dist;
      e.facing = dx >= 0 ? 1 : -1;

      if (e.isBoss && e.bossDef) {
        this.updateBossAi(e, dt, nx, ny, dist, speedMult);
      } else if (e.ghostDef) {
        this.updateGhostAi(e, dt, nx, ny, dist, speedMult, () => {
          if (activeAttackers < this.attackTokenLimit) {
            activeAttackers++;
            return true;
          }
          return false;
        });
      }

      // Velocity damping & movement + soft enemy horde separation
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.pow(0.06, dt);
      e.vy *= Math.pow(0.06, dt);
      if (!e.isBoss) {
        for (let j = i - 1; j >= Math.max(0, i - 10); j--) {
          const o = this.enemies[j];
          if (o.isBoss || o.state === 'ko') continue;
          const sx = e.x - o.x;
          const sy = e.y - o.y;
          const minS = (e.radius + o.radius) * 0.78;
          if (Math.abs(sx) < minS && Math.abs(sy) < minS) {
            const sd = Math.hypot(sx, sy) || 1;
            if (sd < minS) {
              const push = (minS - sd) * 0.28;
              e.x += (sx / sd) * push;
              e.y += (sy / sd) * push;
              o.x -= (sx / sd) * push;
              o.y -= (sy / sd) * push;
            }
          }
        }
      }
      e.x = Math.max(60, Math.min(WORLD_WIDTH - 60, e.x));
      e.y = Math.max(60, Math.min(WORLD_HEIGHT - 60, e.y));

      // Contact damage with player
      if (dist < e.radius + 12 && this.pInvuln <= 0) {
        this.hurtPlayer(e.damage, e.x, e.y);
      }
    }
  }

  private updateGhostAi(
    e: EnemyEntity,
    dt: number,
    nx: number,
    ny: number,
    dist: number,
    speedMult: number,
    claimToken: () => boolean
  ) {
    const arch = e.ghostDef!.archetype;
    const spd = e.speed * speedMult;
    e.aiTimer -= dt;

    if (e.state === 'windup') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'attack';
        e.stateTimer = 0.28;
        if (arch === 'charger') {
          e.vx = Math.cos(e.telegraphAngle) * 430 * speedMult;
          e.vy = Math.sin(e.telegraphAngle) * 430 * speedMult;
        } else if (arch === 'kiter' || arch === 'orbiter') {
          this.spawnEnemyProjectile(e.x, e.y, e.telegraphAngle, 240, e.damage, e.ghostDef!.accentColor, 7);
        } else if (arch === 'blinker') {
          this.spawnBurst(e.x, e.y, e.ghostDef!.primaryColor, 10, 'smoke');
          e.x = e.telegraphX;
          e.y = e.telegraphY;
          this.spawnBurst(e.x, e.y, e.ghostDef!.accentColor, 12, 'spark');
        } else if (arch === 'summoner') {
          this.telegraphs.push({
            x: e.telegraphX,
            y: e.telegraphY,
            radius: 56,
            angle: 0,
            length: 0,
            life: 0.72,
            maxLife: 0.72,
            color: e.ghostDef!.accentColor,
            kind: 'circle',
            damage: Math.round(e.damage * 1.35),
            triggered: false,
            fromBoss: false,
          });
        }
      }
      return;
    }

    if (e.state === 'attack') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'idle';
        e.aiTimer = 1.4 + Math.random() * 1.2;
      }
      return;
    }

    // Idle / approach policies (6 distinct behaviors!)
    switch (arch) {
      case 'chaser':
        e.vx += nx * spd * 4.5 * dt;
        e.vy += ny * spd * 4.5 * dt;
        break;
      case 'kiter': {
        const desired = 210;
        const dir = dist > desired + 30 ? 1 : dist < desired - 30 ? -0.9 : 0;
        e.vx += (nx * dir - ny * 0.45) * spd * 4 * dt;
        e.vy += (ny * dir + nx * 0.45) * spd * 4 * dt;
        if (e.aiTimer <= 0 && dist < 440 && claimToken()) {
          e.state = 'windup';
          e.stateTimer = 0.42;
          e.telegraphAngle = Math.atan2(this.py - e.y, this.px - e.x);
        }
        break;
      }
      case 'charger':
        e.vx += nx * spd * 3.5 * dt;
        e.vy += ny * spd * 3.5 * dt;
        if (e.aiTimer <= 0 && dist < 290 && claimToken()) {
          e.state = 'windup';
          e.stateTimer = 0.48;
          e.telegraphAngle = Math.atan2(this.py - e.y, this.px - e.x);
          this.telegraphs.push({
            x: e.x,
            y: e.y,
            radius: 18,
            angle: e.telegraphAngle,
            length: 190,
            life: 0.48,
            maxLife: 0.48,
            color: '#f43f5e',
            kind: 'line',
            damage: 0,
            triggered: true,
            fromBoss: false,
          });
        }
        break;
      case 'orbiter': {
        const perp = Math.sin(this.elapsed * 0.6 + e.animSeed) > 0 ? 1 : -1;
        const radial = dist > 170 ? 0.85 : -0.3;
        e.vx += (nx * radial - ny * perp * 1.1) * spd * 4.2 * dt;
        e.vy += (ny * radial + nx * perp * 1.1) * spd * 4.2 * dt;
        if (e.aiTimer <= 0 && dist < 390 && claimToken()) {
          e.state = 'windup';
          e.stateTimer = 0.36;
          e.telegraphAngle = Math.atan2(this.py - e.y, this.px - e.x);
        }
        break;
      }
      case 'blinker':
        e.vx += nx * spd * 3.2 * dt;
        e.vy += ny * spd * 3.2 * dt;
        if (e.aiTimer <= 0 && dist > 120 && dist < 440 && claimToken()) {
          e.state = 'windup';
          e.stateTimer = 0.42;
          const a = Math.random() * Math.PI * 2;
          e.telegraphX = this.px + Math.cos(a) * 95;
          e.telegraphY = this.py + Math.sin(a) * 95;
        }
        break;
      case 'summoner': {
        const hold = dist > 260 ? 0.6 : dist < 160 ? -0.6 : 0;
        e.vx += nx * hold * spd * 3.8 * dt;
        e.vy += ny * hold * spd * 3.8 * dt;
        if (e.aiTimer <= 0 && dist < 460 && claimToken()) {
          e.state = 'windup';
          e.stateTimer = 0.5;
          e.telegraphX = this.px;
          e.telegraphY = this.py;
        }
        break;
      }
    }
  }

  private updateBossAi(
    e: EnemyEntity,
    dt: number,
    nx: number,
    ny: number,
    dist: number,
    speedMult: number
  ) {
    const boss = e.bossDef!;
    const phaseBoost = e.phase === 3 ? 1.48 : e.phase === 2 ? 1.24 : 1.0;
    const spd = e.speed * speedMult * phaseBoost;
    e.aiTimer -= dt;

    if (e.state === 'idle') {
      e.vx += nx * spd * 3.4 * dt;
      e.vy += ny * spd * 3.4 * dt;
      if (e.aiTimer <= 0 && dist < 680) {
        e.state = 'windup';
        e.stateTimer = Math.max(0.38, 0.72 / phaseBoost);
        e.telegraphAngle = Math.atan2(this.py - e.y, this.px - e.x);
        const pattern = boss.patterns[e.patternIndex % boss.patterns.length];
        e.patternIndex++;
        this.telegraphBossPattern(e, pattern);
      }
    } else if (e.state === 'windup') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        const pattern = boss.patterns[(e.patternIndex - 1 + boss.patterns.length) % boss.patterns.length];
        this.executeBossPattern(e, pattern, phaseBoost);
        e.state = 'attack';
        e.stateTimer = 0.35;
      }
    } else if (e.state === 'attack') {
      e.stateTimer -= dt;
      if (e.stateTimer <= 0) {
        e.state = 'idle';
        e.aiTimer = Math.max(1.0, 2.0 / phaseBoost);
      }
    }
  }

  private telegraphBossPattern(e: EnemyEntity, pattern: BossPattern) {
    const color = e.bossDef!.accentColor;
    if (pattern === 'dash_cleave') {
      this.telegraphs.push({
        x: e.x,
        y: e.y,
        radius: 36,
        angle: e.telegraphAngle,
        length: 360,
        life: e.stateTimer,
        maxLife: e.stateTimer,
        color: '#f43f5e',
        kind: 'line',
        damage: 0,
        triggered: true,
        fromBoss: true,
      });
    } else if (pattern === 'ring_shockwave') {
      this.telegraphs.push({
        x: e.x,
        y: e.y,
        radius: 175 + e.phase * 25,
        angle: 0,
        length: 0,
        life: e.stateTimer,
        maxLife: e.stateTimer,
        color,
        kind: 'ring',
        damage: Math.round(e.damage * 1.25),
        triggered: false,
        fromBoss: true,
      });
    } else if (pattern === 'meteor_seals') {
      const count = 3 + e.phase;
      for (let i = 0; i < count; i++) {
        const ox = i === 0 ? 0 : (Math.random() - 0.5) * 280;
        const oy = i === 0 ? 0 : (Math.random() - 0.5) * 220;
        this.telegraphs.push({
          x: this.px + ox,
          y: this.py + oy,
          radius: 68,
          angle: 0,
          length: 0,
          life: e.stateTimer + 0.35 + i * 0.08,
          maxLife: e.stateTimer + 0.35 + i * 0.08,
          color: '#fb7185',
          kind: 'circle',
          damage: Math.round(e.damage * 1.3),
          triggered: false,
          fromBoss: true,
        });
      }
    }
  }

  private executeBossPattern(e: EnemyEntity, pattern: BossPattern, phaseBoost: number) {
    const color = e.bossDef!.accentColor;
    switch (pattern) {
      case 'radial_curtain': {
        const count = 10 + e.phase * 4;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2 + e.patternIndex * 0.2;
          this.spawnEnemyProjectile(e.x, e.y, a, 210 * phaseBoost, e.damage, color, 9);
        }
        this.trauma = Math.min(1, this.trauma + 0.35);
        break;
      }
      case 'spiral_storm': {
        const count = 8 + e.phase * 3;
        for (let i = 0; i < count; i++) {
          const a = e.telegraphAngle + (i / count) * Math.PI * 2;
          this.spawnEnemyProjectile(e.x, e.y, a, 240 * phaseBoost, e.damage, e.bossDef!.primaryColor, 10);
        }
        break;
      }
      case 'sweep_arc': {
        const count = 5 + e.phase * 2;
        for (let i = 0; i < count; i++) {
          const off = -0.75 + (i / (count - 1)) * 1.5;
          this.spawnEnemyProjectile(e.x, e.y, e.telegraphAngle + off, 290 * phaseBoost, e.damage, '#f43f5e', 11);
        }
        this.slashes.push({
          x: e.x,
          y: e.y,
          angle: e.telegraphAngle,
          arc: 1.8,
          radius: 170,
          life: 0.26,
          maxLife: 0.26,
          color: '#f43f5e',
          trailColor: color,
          kind: 'crescent',
        });
        break;
      }
      case 'dash_cleave':
        e.vx = Math.cos(e.telegraphAngle) * 560 * phaseBoost;
        e.vy = Math.sin(e.telegraphAngle) * 560 * phaseBoost;
        this.trauma = Math.min(1, this.trauma + 0.45);
        this.spawnBurst(e.x, e.y, color, 18, 'ember');
        break;
      case 'ring_shockwave':
      case 'meteor_seals':
        // Handled by active telegraph eruption
        break;
    }
  }

  private spawnEnemyProjectile(
    x: number,
    y: number,
    angle: number,
    speed: number,
    damage: number,
    color: string,
    radius: number
  ) {
    this.projectiles.push({
      active: true,
      fromPlayer: false,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      damage,
      isCrit: false,
      life: 2.8,
      maxLife: 2.8,
      color,
      trailColor: '#ffffff',
      pierceLeft: 0,
      hitIds: this.acquireHitSet(),
      returning: false,
      angle,
      shape: 'orb',
    });
  }

  private hurtPlayer(rawDmg: number, fromX: number, fromY: number) {
    if (this.pInvuln > 0 || this.defeatedLastBossDelay > 0) return;
    const dmg = Math.max(1, Math.round(rawDmg * (1 - this.pStats.armorPct)));
    this.pHp = Math.max(0, this.pHp - dmg);
    this.pInvuln = 0.48;
    this.pHitFlash = 0.18;
    this.trauma = Math.min(1, this.trauma + 0.42);
    this.screenFlash = 0.25;
    this.screenFlashColor = '#e11d48';
    soundEngine.playerHurt();

    const dx = this.px - fromX;
    const dy = this.py - fromY;
    const d = Math.max(1, Math.hypot(dx, dy));
    this.pvx += (dx / d) * 260;
    this.pvy += (dy / d) * 260;
    this.addFloatingText(this.px, this.py - 26, `-${dmg}`, '#fb7185', 1.15, true);
    this.spawnBurst(this.px, this.py, '#f43f5e', 12, 'spark');

    if (this.pHp <= 0) {
      this.defeatedLastBossDelay = 0.55;
      this.spawnBurst(this.px, this.py, '#e11d48', 35, 'petal');
    }
    this.emitHud();
  }

  private finishRun(outcome: 'victory' | 'defeat') {
    this.outcome = outcome;
    const roundedScore = Math.round(this.score);
    const roundedTime = Math.floor(this.elapsed);
    this.newBestScore = this.newBestScore || roundedScore > this.runStartBestScore;
    this.newBestTime = this.newBestTime || roundedTime > Math.floor(this.runStartBestTime);
    this.newBestStage = this.newBestStage || this.stageDef.id > this.runStartBestStage;
    this.newBestCombo = this.newBestCombo || this.maxComboRun > this.runStartBestCombo;
    this.save.bestScore = Math.max(this.save.bestScore, roundedScore);
    this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
    this.save.bestKills = Math.max(this.save.bestKills, this.kills);
    this.save.bestTimeSec = Math.max(this.save.bestTimeSec, roundedTime);
    this.save.bestStage = Math.max(this.save.bestStage, this.stageDef.id);
    this.save.bestCombo = Math.max(this.save.bestCombo, this.maxComboRun);
    persistSave(this.save);
    this.onSaveUpdate({ ...this.save });
    this.phase = 'gameover';
    this.syncBodyState();
    this.emitHud();
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        const pEff = p.effect ?? p.weapon?.effect;
        if (pEff === 'boomerang' && !p.returning) {
          p.returning = true;
          p.life = 0.9;
          p.hitIds.clear();
        } else {
          this.releaseHitSet(p.hitIds);
          this.projectiles.splice(i, 1);
          continue;
        }
      }

      const pEffActive = p.effect ?? p.weapon?.effect;
      if (p.fromPlayer && p.returning) {
        const dx = this.px - p.x;
        const dy = this.py - p.y;
        const d = Math.max(1, Math.hypot(dx, dy));
        if (d < 22) {
          this.releaseHitSet(p.hitIds);
          this.projectiles.splice(i, 1);
          continue;
        }
        p.vx = (dx / d) * 560;
        p.vy = (dy / d) * 560;
      } else if (p.fromPlayer && pEffActive === 'homing') {
        let nearest: EnemyEntity | null = null;
        let bestDSq = 380 * 380;
        const cx0 = Math.max(0, Math.floor((p.x - 380) / ENEMY_CELL_SIZE));
        const cx1 = Math.min(this.enemyGridCols - 1, Math.floor((p.x + 380) / ENEMY_CELL_SIZE));
        const cy0 = Math.max(0, Math.floor((p.y - 380) / ENEMY_CELL_SIZE));
        const cy1 = Math.min(this.enemyGridRows - 1, Math.floor((p.y + 380) / ENEMY_CELL_SIZE));
        for (let cy = cy0; cy <= cy1; cy++) {
          const rowOff = cy * this.enemyGridCols;
          for (let cx = cx0; cx <= cx1; cx++) {
            const cell = this.enemyGrid[rowOff + cx];
            for (let k = 0; k < cell.length; k++) {
              const e = cell[k];
              if (e.state === 'ko' || p.hitIds.has(e.id)) continue;
              const ddx = e.x - p.x;
              const ddy = e.y - p.y;
              const dSq = ddx * ddx + ddy * ddy;
              if (dSq < bestDSq) {
                bestDSq = dSq;
                nearest = e;
              }
            }
          }
        }
        if (nearest) {
          const desiredA = Math.atan2(nearest.y - p.y, nearest.x - p.x);
          const spd = Math.hypot(p.vx, p.vy);
          const curA = Math.atan2(p.vy, p.vx);
          let diff = desiredA - curA;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          const nextA = curA + diff * Math.min(1, dt * 8.5);
          p.vx = Math.cos(nextA) * spd;
          p.vy = Math.sin(nextA) * spd;
        }
      }

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle = Math.atan2(p.vy, p.vx);

      // Vortex suction pull for Rasen-Cakra and Hollow Purple orbs!
      if (p.fromPlayer && (p.shape === 'rasen' || p.shape === 'hollow_purple')) {
        const pullR = p.shape === 'hollow_purple' ? 210 : 128;
        const pullRSq = pullR * pullR;
        const pullStr = p.shape === 'hollow_purple' ? 320 : 195;
        this.forEachEnemyInRect(p.x - pullR, p.y - pullR, p.x + pullR, p.y + pullR, (e) => {
          const dx = p.x - e.x;
          const dy = p.y - e.y;
          const dSq = dx * dx + dy * dy;
          if (dSq > 16 && dSq < pullRSq) {
            const d = Math.sqrt(dSq);
            const f = e.isBoss ? 0.25 : 1;
            e.x += (dx / d) * pullStr * f * dt;
            e.y += (dy / d) * pullStr * f * dt;
          }
        });
      }

      if (Math.random() < dt * 20) {
        this.spawnParticle(p.x, p.y, -p.vx * 0.08, -p.vy * 0.08, p.fromPlayer ? 3 : 2.5, p.trailColor, 0.16, 'spark');
      }

      if (p.fromPlayer) {
        if ((p.shape === 'wave' || p.shape === 'blade' || p.shape === 'dragon' || p.shape === 'hollow_purple') && Math.random() < dt * 15) {
          this.breakUrnsInRadius(p.x, p.y, p.radius);
        }
        let destroyed = false;
        const pad = p.radius + 52;
        const cx0 = Math.max(0, Math.floor((p.x - pad) / ENEMY_CELL_SIZE));
        const cx1 = Math.min(this.enemyGridCols - 1, Math.floor((p.x + pad) / ENEMY_CELL_SIZE));
        const cy0 = Math.max(0, Math.floor((p.y - pad) / ENEMY_CELL_SIZE));
        const cy1 = Math.min(this.enemyGridRows - 1, Math.floor((p.y + pad) / ENEMY_CELL_SIZE));
        for (let cy = cy0; cy <= cy1 && !destroyed; cy++) {
          const rowOff = cy * this.enemyGridCols;
          for (let cx = cx0; cx <= cx1 && !destroyed; cx++) {
            const cell = this.enemyGrid[rowOff + cx];
            for (let k = 0; k < cell.length; k++) {
              const e = cell[k];
              if (e.state === 'ko' || p.hitIds.has(e.id)) continue;
              const hitR = e.radius + p.radius;
              const ddx = e.x - p.x;
              const ddy = e.y - p.y;
              if (ddx * ddx + ddy * ddy < hitR * hitR) {
                p.hitIds.add(e.id);
                this.damageEnemy(e, p.damage, p.isCrit, p.vx, p.vy, p.weapon?.knockback ?? 90, p.weapon);

                if (pEffActive === 'split' && !p.returning && this.projectiles.length < MAX_PROJECTILES) {
                  for (const side of [-0.5, 0.5]) {
                    if (this.projectiles.length >= MAX_PROJECTILES) break;
                    const a = p.angle + side;
                    const splitHits = this.acquireHitSet();
                    splitHits.add(e.id);
                    this.projectiles.push({
                      ...p,
                      x: e.x,
                      y: e.y,
                      vx: Math.cos(a) * 440,
                      vy: Math.sin(a) * 440,
                      damage: Math.round(p.damage * 0.55),
                      life: 0.36,
                      maxLife: 0.36,
                      pierceLeft: 0,
                      hitIds: splitHits,
                      returning: false,
                      weapon: undefined,
                    });
                  }
                }

                if (p.pierceLeft > 0) {
                  p.pierceLeft--;
                } else {
                  destroyed = true;
                  break;
                }
              }
            }
          }
        }
        if (destroyed) {
          this.releaseHitSet(p.hitIds);
          this.projectiles.splice(i, 1);
        }
      } else {
        const hitR = 12 + p.radius;
        const ddx = this.px - p.x;
        const ddy = this.py - p.y;
        const dSq = ddx * ddx + ddy * ddy;
        // Perfect Dodge / Graze reward when dashing cleanly through danger!
        if (this.dashTimer > 0 && this.perfectDodgeCd <= 0 && dSq < (hitR + 28) * (hitR + 28)) {
          this.perfectDodgeCd = 0.65;
          this.dodgeFeverTimer = 2.6;
          this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + 18);
          this.hitstop = Math.max(this.hitstop, 0.032);
          soundEngine.perfectDodge();
          this.slashes.push({
            x: this.px,
            y: this.py,
            angle: 0,
            arc: Math.PI * 2,
            radius: 58,
            life: 0.28,
            maxLife: 0.28,
            color: '#7dd3fc',
            trailColor: '#fde047',
            kind: 'mandala_burst',
            intensity: 2,
          });
          this.spawnBurst(this.px, this.py, '#7dd3fc', 14, 'spark');
          this.addFloatingText(this.px, this.py - 30, 'DASH SEMPURNA! +18 SPIRIT', '#7dd3fc', 1.25, true);
        } else if (dSq < hitR * hitR) {
          this.hurtPlayer(p.damage, p.x, p.y);
          this.releaseHitSet(p.hitIds);
          this.projectiles.splice(i, 1);
        }
      }
    }
  }

  private updateTelegraphs(dt: number) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const t = this.telegraphs[i];
      t.life -= dt;
      if (t.life <= 0) {
        if (!t.triggered) {
          t.triggered = true;
          this.spawnBurst(t.x, t.y, t.color, t.fromBoss ? 24 : 14, 'ember');
          if (t.fromBoss) this.trauma = Math.min(1, this.trauma + 0.35);
          if (Math.hypot(this.px - t.x, this.py - t.y) < t.radius + 10) {
            this.hurtPlayer(t.damage, t.x, t.y);
          }
        }
        this.telegraphs.splice(i, 1);
      }
    }
  }

  private updatePickups(dt: number) {
    const vacuumActive = this.magnetPullTimer > 0;
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.pickups.splice(i, 1);
        continue;
      }
      const dx = this.px - p.x;
      const dy = this.py - p.y;
      const d = Math.hypot(dx, dy);
      if (vacuumActive && (p.kind === 'xp' || p.kind === 'coin' || p.kind === 'heal')) {
        // Real sweeping vortex vacuum pull across the whole map!
        const speed = 780 + Math.min(480, d * 0.55);
        if (d > 1) {
          p.vx += ((dx / d) * speed - p.vx) * Math.min(1, dt * 11);
          p.vy += ((dy / d) * speed - p.vy) * Math.min(1, dt * 11);
        }
      } else if (d < this.pStats.magnetRange && d > 1) {
        const pull = 380 + (1 - d / this.pStats.magnetRange) * 320;
        p.vx += (dx / d) * pull * dt * 6.5;
        p.vy += (dy / d) * pull * dt * 6.5;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const damp = vacuumActive && (p.kind === 'xp' || p.kind === 'coin') ? 0.45 : 0.08;
      p.vx *= Math.pow(damp, dt);
      p.vy *= Math.pow(damp, dt);

      if (d < 28) {
        soundEngine.pickup(p.kind);
        if (p.kind === 'xp') {
          this.spawnBurst(this.px, this.py - 8, '#38bdf8', 2, 'spark');
          this.gainXp(p.value);
        } else if (p.kind === 'coin') {
          this.runCoins += p.value;
          this.save.coins += p.value;
          this.saveDirty = true;
          this.spawnBurst(this.px, this.py - 8, '#fde047', 3, 'spark');
          if (p.value >= 25) {
            this.addFloatingText(this.px, this.py - 22, `+${p.value}`, '#fde047', 1.0, false);
          }
        } else if (p.kind === 'heal') {
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + p.value);
          this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
          this.spawnBurst(this.px, this.py - 6, '#34d399', 10, 'spark');
          this.addFloatingText(this.px, this.py - 22, `+${p.value} HP`, '#6ee7b7', 1.08, false);
        } else if (p.kind === 'magnet') {
          // Trigger glorious sweeping vortex pull instead of teleporting orbs!
          this.magnetPullTimer = 2.6;
          this.slashes.push({
            x: this.px,
            y: this.py,
            angle: 0,
            arc: Math.PI * 2,
            radius: 170,
            life: 0.42,
            maxLife: 0.42,
            color: '#38bdf8',
            trailColor: '#e0f2fe',
            kind: 'mandala_burst',
            intensity: 2,
          });
          this.spawnBurst(this.px, this.py, '#38bdf8', 18, 'spark');
          this.addFloatingText(this.px, this.py - 28, 'MAGNET ROH!', '#38bdf8', 1.28, true);
        } else if (p.kind === 'bomb') {
          this.triggerBombNova();
        } else if (p.kind === 'chest') {
          this.pickups.splice(i, 1);
          this.openChest();
          return;
        }
        this.pickups.splice(i, 1);
      }
    }
  }

  private updateSlashes(dt: number) {
    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }
    const maxSlashes = this.getMaxSlashes();
    if (this.slashes.length > maxSlashes) {
      this.slashes.splice(0, this.slashes.length - maxSlashes);
    }
  }

  private updateLightnings(dt: number) {
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
    }
    if (this.lightnings.length > MAX_LIGHTNINGS) {
      this.lightnings.splice(0, this.lightnings.length - MAX_LIGHTNINGS);
    }
  }

  private updateAfterimages(dt: number) {
    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }
  }

  private updateFloatingTexts(dt: number) {
    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= Math.pow(0.2, dt);
      if (t.life <= 0) this.texts.splice(i, 1);
    }
    if (this.texts.length > MAX_FLOATING_TEXTS) {
      this.texts.splice(0, this.texts.length - MAX_FLOATING_TEXTS);
    }
  }

  private updateAmbientParticles(dt: number) {
    const weather = this.stageDef.weather;
    this.ambientTimer -= dt;
    this.weatherTimer -= dt;

    // Periodic lightning crackle during rain_storm!
    if (weather === 'rain_storm' && this.weatherTimer <= 0) {
      this.weatherTimer = 5.5 + Math.random() * 6.5;
      if (this.phase === 'playing' || this.phase === 'title') {
        this.lightningFlash = 0.65;
      }
    }

    const baseRate = weather === 'rain_storm' ? 0.015 : weather === 'blizzard' ? 0.028 : 0.065;
    const rateMult = !this.isMobileDevice || this.mobileQualityTier === 2 ? 1.0 : this.mobileQualityTier === 1 ? 1.65 : 2.9;
    const rate = baseRate * rateMult;
    if (this.ambientTimer <= 0) {
      this.ambientTimer = rate;
      const biome = this.world.getBiomeAt(this.camX, this.camY);
      const sx = this.camX + (Math.random() - 0.5) * (this.viewW + 220);
      const sy = this.camY - this.viewH / 2 - 20;

      if (weather === 'rain_storm') {
        this.spawnParticle(sx, sy, -155, 560 + Math.random() * 140, 2, 'rgba(186, 230, 253, 0.7)', 1.25, 'rain');
      } else if (weather === 'blizzard') {
        this.spawnParticle(sx, sy, -95 + Math.random() * 35, 110 + Math.random() * 55, 3.5, '#e0f2fe', 4.0, 'snow');
      } else if (weather === 'ash_embers') {
        this.spawnParticle(sx, this.camY + this.viewH / 2 + 12, (Math.random() - 0.5) * 45, -75 - Math.random() * 45, 3.5, Math.random() < 0.5 ? '#fb923c' : '#fde047', 3.4, 'ember');
        if ((!this.isMobileDevice || this.mobileQualityTier > 0) && Math.random() < 0.45) {
          this.spawnParticle(sx, sy, -22, 48, 2.5, 'rgba(148, 163, 184, 0.45)', 4.5, 'snow');
        }
      } else if (weather === 'eclipse_void') {
        this.spawnParticle(sx, this.camY + (Math.random() - 0.5) * this.viewH, (Math.random() - 0.5) * 32, -24, 3.5, Math.random() < 0.5 ? '#c084fc' : '#f43f5e', 3.2, 'spark');
      } else if (weather === 'mist_fireflies') {
        this.spawnParticle(sx, this.camY + (Math.random() - 0.5) * this.viewH, (Math.random() - 0.5) * 24, -18, 3.2, Math.random() < 0.5 ? '#5eead4' : '#fde047', 3.8, 'spark');
      } else {
        const col =
          biome === 'autumn'
            ? Math.random() < 0.5 ? '#f97316' : '#dc2626'
            : biome === 'shrine'
            ? Math.random() < 0.5 ? '#fda4af' : '#fecdd3'
            : biome === 'snow'
            ? '#e0f2fe'
            : '#86efac';
        this.spawnParticle(sx, sy, -26 + Math.random() * 14, 34 + Math.random() * 20, 4, col, 4.6, 'petal');
      }
    }
  }

  private spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    maxLife: number,
    kind: Particle['kind']
  ) {
    const p = this.particles[this.particleCursor];
    this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
    p.active = true;
    p.x = x;
    p.y = y;
    p.vx = vx;
    p.vy = vy;
    p.size = size;
    p.color = color;
    p.life = maxLife;
    p.maxLife = maxLife;
    p.gravity = kind === 'spark' ? 90 : 0;
    p.kind = kind;
  }

  private spawnBurst(x: number, y: number, color: string, count: number, kind: Particle['kind']) {
    const scaled =
      !this.isMobileDevice || this.mobileQualityTier === 2
        ? count
        : Math.max(2, Math.round(count * (this.mobileQualityTier === 1 ? 0.7 : 0.45)));
    for (let i = 0; i < scaled; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 210;
      this.spawnParticle(
        x,
        y,
        Math.cos(a) * spd,
        Math.sin(a) * spd,
        2.5 + Math.random() * 3.5,
        color,
        0.28 + Math.random() * 0.34,
        kind
      );
    }
  }

  private updateParticles(dt: number) {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.gravity * dt;
    }
  }

  private addFloatingText(x: number, y: number, text: string, color: string, scale: number, isCrit: boolean) {
    this.texts.push({ x, y, vy: isCrit ? -92 : -62, text, color, scale, life: isCrit ? 0.72 : 0.56, maxLife: isCrit ? 0.72 : 0.56, isCrit });
  }

  private emitHud() {
    const activeBoss = this.enemies.find((e) => e.isBoss && e.state !== 'ko');
    const nextBossIdx = getNextUnbeatenBossIndex(this.save.defeatedBosses);
    const nextBossDef = getBossByIndex(nextBossIdx);
    const nearbyShrineObj = this.world.shrines.find((s) => Math.hypot(this.px - s.x, this.py - s.y) < 75);
    const nearShrine = Boolean(nearbyShrineObj);
    const nearShrineCooldownSec = nearbyShrineObj ? Math.ceil(this.shrineCooldowns.get(nearbyShrineObj.id) ?? 0) : 0;
    const nearAltar = this.world.bossAltars.find((a) => Math.hypot(this.px - a.x, this.py - a.y) < 95);
    const stageKillGoal =
      this.stageDef.id >= 6
        ? 65 + Math.min(75, Math.floor(this.stageDef.id * 1.4))
        : (this.stageBossesDefeated + 1) * (38 + this.stageDef.id * 10);
    let aliveEnemies = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].state !== 'ko') aliveEnemies++;
    }

    const synergy = this.cachedSynergy;
    const hudSkills: HudSkillState[] = this.activeSkills.map((inst) => {
      const def = getSkillById(inst.skillId);
      const cd = getSkillCooldown(def, inst.level, inst.evolved, this.pStats.attackSpeedMult, inst.bonusCdPct ?? 0, synergy.cdMult);
      return {
        skillId: def.id,
        name: inst.evolved ? def.evolvedName : def.name,
        level: inst.level,
        maxLevel: def.maxLevel,
        evolved: inst.evolved,
        color: def.color,
        accentColor: def.accentColor,
        cooldownRatio: def.pattern === 'orbital_saws' ? 1 : Math.max(0, Math.min(1, 1 - inst.timer / Math.max(0.1, cd))),
        bonusSummary: formatSkillBonusSummary(inst),
      };
    });

    const threat = getThreatInfo(this.elapsed, this.stageDef.id, this.curseLevel);
    const activeEventMeta = this.activeEvent ? this.getEventMeta(this.activeEvent) : null;

    this.onHudUpdate({
      phase: this.phase,
      characterId: this.selectedCharacter,
      stageId: this.stageDef.id,
      stageName: this.stageDef.name,
      stageLoop: this.stageDef.loopLevel ?? 0,
      buildLabel: synergy.label,
      buildColor: synergy.color,
      buildBonusText: synergy.bonusText,
      weather: this.stageDef.weather,
      hp: Math.round(this.pHp),
      ghostHp: Math.round(this.pGhostHp),
      maxHp: Math.round(this.pStats.maxHp),
      spirit: Math.round(this.pSpirit),
      maxSpirit: this.pMaxSpirit,
      xp: Math.round(this.pXp),
      xpToNext: getXpToNextLevel(this.pLevel),
      level: this.pLevel,
      coins: this.save.coins,
      runCoins: this.runCoins,
      score: Math.round(this.score),
      bestScore: Math.max(this.save.bestScore, Math.round(this.score)),
      kills: this.kills,
      enemyCount: aliveEnemies,
      combo: this.combo,
      comboTimer: this.comboTimer,
      maxComboRun: this.maxComboRun,
      difficultyTier: this.difficultyTier,
      waveNumber: this.waveNumber,
      biome: this.world.getBiomeAt(this.px, this.py),
      elapsed: this.elapsed,
      curseLevel: this.curseLevel,
      threatLabel: threat.label,
      threatColor: threat.color,
      activeEvent: this.activeEvent,
      activeEventName: activeEventMeta?.name ?? null,
      activeEventTimer: Math.max(0, this.activeEventTimer),
      activeEventDuration: this.activeEventDuration,
      eventsCleared: this.eventsCleared,
      newBestTime: this.newBestTime,
      newBestScore: this.newBestScore,
      newBestStage: this.newBestStage,
      newBestCombo: this.newBestCombo,
      equippedPetId: this.save.equippedPet,
      petName: getPetById(this.save.equippedPet)?.name ?? null,
      petRarity: getPetById(this.save.equippedPet)?.rarity ?? null,
      petColor: getPetById(this.save.equippedPet)?.primaryColor ?? null,
      petCooldownRatio: (() => {
        const pet = getPetById(this.save.equippedPet);
        if (!pet) return 0;
        const cd = getPetCooldownAtLevel(pet, this.save.petLevels[pet.id] ?? 1);
        return Math.max(0, Math.min(1, 1 - this.petTimer / Math.max(0.2, cd)));
      })(),
      activeSlot: this.activeSlot,
      equippedSlots: [...this.save.equippedSlots],
      activeSkills: hudSkills,
      autoAttack: this.autoAttack,
      dashReadyRatio: Math.max(0, Math.min(1, 1 - this.dashCd / Math.max(0.1, this.pStats.dashCooldown))),
      ultReady: this.pSpirit >= 100,
      ultId: this.selectedUltimate,
      ultName: getUltimateById(this.selectedUltimate).name,
      ultColor: getUltimateById(this.selectedUltimate).primaryColor,
      rerollsLeft: this.rerollsLeft,
      boss: activeBoss && activeBoss.bossDef
        ? {
            id: activeBoss.bossDef.id,
            index: activeBoss.bossDef.index,
            name: activeBoss.bossDef.name,
            epithet: activeBoss.bossDef.epithet,
            hp: Math.max(0, Math.round(activeBoss.hp)),
            ghostHp: Math.max(0, Math.round(activeBoss.ghostHp)),
            maxHp: activeBoss.maxHp,
            phase: activeBoss.phase,
            tier: activeBoss.bossDef.tier,
            color: activeBoss.bossDef.accentColor,
          }
        : null,
      bossesDefeatedCount: Object.keys(this.save.defeatedBosses).length,
      discoveredGhostCount: Object.keys(this.save.discoveredGhosts).length,
      draftChoices: this.draftChoices,
      chestRewards: this.chestRewards,
      outcome: this.outcome,
      nextBossIndex: nextBossIdx,
      nextBossKillsLeft: Math.max(0, nextBossDef.killRequirement - this.kills),
      nearShrine,
      nearShrineCooldownSec,
      nearAltarBossIndex: nearAltar?.bossIndex ?? null,
      stageKills: this.stageKills,
      stageKillGoal,
      comboFeverActive: this.combo >= 25 || this.dodgeFeverTimer > 0,
      muted: this.save.muted,
      bannerText: this.bannerText,
      bannerSub: this.bannerSub,
    });
  }

  // ==================== RENDERING ====================
  private render() {
    const ctx = this.ctx;
    ctx.imageSmoothingEnabled = false;
    this.renderNow = performance.now();

    const shakeAmt = this.trauma * this.trauma * 15;
    const shakeX = (Math.random() - 0.5) * 2 * shakeAmt;
    const shakeY = (Math.random() - 0.5) * 2 * shakeAmt;

    const left = Math.floor(this.camX - this.viewW / 2 + shakeX);
    const top = Math.floor(this.camY - this.viewH / 2 + shakeY);

    ctx.fillStyle = '#0d131a';
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    ctx.save();
    ctx.translate(-left, -top);

    this.renderTerrain(ctx, left, top);
    this.renderGroundDecals(ctx, left, top);
    this.renderTelegraphs(ctx);
    this.renderPickups(ctx, left, top);
    this.renderAfterimages(ctx);
    this.renderDepthSortedWorld(ctx, left, top);
    this.renderProjectiles(ctx);
    this.renderSlashes(ctx, left, top);
    this.renderLightnings(ctx);
    this.renderParticles(ctx, left, top);
    this.renderLanternGlows(ctx, left, top);
    this.renderFloatingTexts(ctx);

    ctx.restore();

    // Atmospheric moonlight tint & vignette
    this.renderAtmosphere(ctx);

    // Anime Speed Lines overlay during Ultimate / Boss Phase!
    if (this.speedLinesTimer > 0) {
      this.renderSpeedLines(ctx, Math.min(1, this.speedLinesTimer * 2));
    }

    // Impact Screen Flash
    if (this.screenFlash > 0) {
      ctx.fillStyle = this.screenFlashColor;
      ctx.globalAlpha = this.screenFlash * 0.42;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      ctx.globalAlpha = 1;
    }

    // High-Contrast Anime IMPACT FRAME on Mythic/Legendary finishers & Ultimate!
    if (this.impactFrameTimer > 0 && this.impactFrameMax > 0) {
      const progress = this.impactFrameTimer / this.impactFrameMax;
      const sx = this.impactFrameX - left;
      const sy = this.impactFrameY - top;
      renderImpactFrame(ctx, this.viewW, this.viewH, sx, sy, this.impactFrameAccent, progress);
    }

    // Subtle atmospheric screen tint during dynamic endless events (single cheap rect, zero perf hit)
    if (this.phase === 'playing' && this.activeEvent) {
      if (this.activeEvent === 'blood_moon_frenzy') {
        const pulse = 0.08 + Math.sin(this.renderNow * 0.005) * 0.03;
        ctx.fillStyle = `rgba(190,18,60,${pulse.toFixed(3)})`;
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      } else if (this.activeEvent === 'treasure_rush') {
        ctx.fillStyle = 'rgba(253,224,71,0.05)';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      } else if (this.activeEvent === 'spirit_overload') {
        ctx.fillStyle = 'rgba(56,189,248,0.06)';
        ctx.fillRect(0, 0, this.viewW, this.viewH);
      }
    }

    // Soft pre-baked radial low-HP crimson danger pulse (zero flat edge bars!)
    if (this.phase === 'playing' && this.pHp / this.pStats.maxHp < 0.3 && this.dangerVignetteCanvas) {
      const pulse = 0.28 + Math.sin(this.renderNow * 0.0085) * 0.14;
      ctx.globalAlpha = pulse;
      ctx.drawImage(this.dangerVignetteCanvas, 0, 0);
      ctx.globalAlpha = 1;
    }

    // Diegetic off-screen landmark compass chevrons (Chests, Active Boss, Ready Shrine when hurt)
    if (this.phase === 'playing') {
      this.renderWaypointIndicators(ctx, left, top);
    }

    // Live minimap canvas draw throttled at ~10 Hz using real frame dt
    if (this.minimapCanvas && this.phase === 'playing') {
      this.minimapTimer -= this.lastFrameDt;
      if (this.minimapTimer <= 0) {
        this.minimapTimer = 0.1;
        this.renderMinimap(this.minimapCanvas);
      }
    }
  }

  private bakeTerrainChunk(cx: number, cy: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = TERRAIN_CHUNK_PX;
    canvas.height = TERRAIN_CHUNK_PX;
    const ctx = canvas.getContext('2d')!;
    const ts = TERRAIN_CELL_SIZE;
    const baseGx = cx * TERRAIN_CHUNK_CELLS;
    const baseGy = cy * TERRAIN_CHUNK_CELLS;
    const grid = this.world.terrainGrid;
    const elev = this.world.elevation;

    for (let ly = 0; ly < TERRAIN_CHUNK_CELLS; ly++) {
      const gy = baseGy + ly;
      if (gy >= this.terrainRows) continue;
      for (let lx = 0; lx < TERRAIN_CHUNK_CELLS; lx++) {
        const gx = baseGx + lx;
        if (gx >= this.terrainCols) continue;
        const idx = gy * this.terrainCols + gx;
        const biome = this.biomeCache[idx];
        const tId = grid[idx];
        const terrain = TERRAIN_FROM_ID[tId] ?? 'ground';
        const e = elev[idx];
        const x = lx * ts;
        const y = ly * ts;
        const h = ((gx * 73856093) ^ (gy * 19349663)) & 31;
        const southId = gy + 1 < this.terrainRows ? grid[(gy + 1) * this.terrainCols + gx] : tId;
        const northId = gy > 0 ? grid[(gy - 1) * this.terrainCols + gx] : tId;
        const isFrozen = biome === 'snow';

        if (terrain === 'water') {
          ctx.fillStyle = isFrozen ? '#2d5c78' : biome === 'marsh' ? '#0b3838' : '#0b2f4a';
          ctx.fillRect(x, y, ts, ts);
          // Deep current contour bands
          ctx.fillStyle = isFrozen ? 'rgba(224,242,254,0.18)' : 'rgba(56,189,248,0.12)';
          ctx.fillRect(x + ((h * 3) % 20), y + ((h * 5) % 28), 32, 8);
          if (northId !== TERRAIN_ID.water) {
            ctx.fillStyle = isFrozen ? 'rgba(224,242,254,0.38)' : 'rgba(125,211,252,0.3)';
            ctx.fillRect(x, y, ts, 6);
            ctx.fillStyle = 'rgba(0,0,0,0.22)';
            ctx.fillRect(x, y + 6, ts, 4);
          }
          if (southId !== TERRAIN_ID.water) {
            ctx.fillStyle = isFrozen ? 'rgba(186,230,253,0.28)' : 'rgba(125,211,252,0.22)';
            ctx.fillRect(x, y + ts - 4, ts, 4);
          }
        } else if (terrain === 'shallow') {
          ctx.fillStyle = isFrozen ? '#4c84a1' : biome === 'marsh' ? '#135452' : '#145374';
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = isFrozen ? 'rgba(240,249,255,0.25)' : 'rgba(125,211,252,0.22)';
          ctx.fillRect(x + ((h * 7) % 26), y + ((h * 11) % 30), 22, 6);
          if ((h & 3) === 0) {
            ctx.fillStyle = 'rgba(203,213,225,0.22)';
            ctx.fillRect(x + 14 + (h % 20), y + 20 + ((h * 3) % 24), 6, 4);
          }
        } else if (terrain === 'lava') {
          ctx.fillStyle = '#3b0b0b';
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = '#9a1c1c';
          ctx.fillRect(x + 4, y + 4, ts - 8, ts - 8);
          ctx.fillStyle = (h & 1) === 0 ? '#ea580c' : '#f97316';
          ctx.fillRect(x + 8, y + ((h * 3) % 18) + 6, ts - 16, 22);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(x + ((h * 5) % 26) + 8, y + ((h * 7) % 28) + 10, 14, 5);
          if (northId !== TERRAIN_ID.lava) {
            ctx.fillStyle = 'rgba(0,0,0,0.45)';
            ctx.fillRect(x, y, ts, 7);
          }
        } else if (terrain === 'bridge') {
          // Underlying water/lava peeking beneath timber bridge
          ctx.fillStyle = biome === 'volcanic' ? '#5c1414' : '#0b2f4a';
          ctx.fillRect(x, y, ts, ts);
          // Warm dark cedar deck & planks
          ctx.fillStyle = '#5c3a21';
          ctx.fillRect(x + 4, y + 2, ts - 8, ts - 4);
          ctx.fillStyle = '#7c5131';
          for (let py = 4; py < ts - 4; py += 8) {
            ctx.fillRect(x + 6, y + py, ts - 12, 5);
          }
          // Vermilion/gold lacquered side rails
          ctx.fillStyle = '#9f1239';
          ctx.fillRect(x + 3, y, 5, ts);
          ctx.fillRect(x + ts - 8, y, 5, ts);
          ctx.fillStyle = '#fde047';
          ctx.fillRect(x + 4, y + 6, 3, 4);
          ctx.fillRect(x + ts - 7, y + ts - 10, 3, 4);
        } else if (terrain === 'road') {
          ctx.fillStyle = (h & 3) === 0 ? '#464352' : '#3d3a47';
          ctx.fillRect(x, y, ts, ts);
          // Stepped flagstone pavers
          ctx.fillStyle = 'rgba(255,255,255,0.05)';
          ctx.fillRect(x + 4, y + 4, ts - 8, 2);
          ctx.fillRect(x + 6, y + 32, ts - 12, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.2)';
          ctx.fillRect(x, y + ts - 3, ts, 3);
          ctx.fillRect(x + ts - 2, y, 2, ts);
          if (southId === TERRAIN_ID.plateau || northId === TERRAIN_ID.plateau) {
            // Stone steps transition to plateau
            ctx.fillStyle = 'rgba(226,232,240,0.16)';
            for (let sy = 8; sy < ts; sy += 14) ctx.fillRect(x + 4, y + sy, ts - 8, 4);
          }
        } else if (terrain === 'sand') {
          ctx.fillStyle = isFrozen ? '#c7d2de' : biome === 'volcanic' ? '#3d3533' : '#9c8b68';
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = isFrozen ? 'rgba(255,255,255,0.25)' : 'rgba(255,248,220,0.16)';
          ctx.fillRect(x + ((h * 5) % 24), y + ((h * 9) % 28), 28, 5);
          if ((h & 2) === 0) {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            ctx.fillRect(x + ((h * 11) % 44), y + ((h * 7) % 44), 5, 3);
          }
        } else if (terrain === 'plateau') {
          ctx.fillStyle = BIOME_LABELS[biome].floorAlt;
          ctx.fillRect(x, y, ts, ts);
          // Elevated sunlit plateau tint
          ctx.fillStyle = isFrozen ? 'rgba(240,249,255,0.22)' : 'rgba(255,255,255,0.08)';
          ctx.fillRect(x, y, ts, ts);
          // Subtle cliff drop-off south wall & ground shadow
          if (southId !== TERRAIN_ID.plateau && southId !== TERRAIN_ID.peak) {
            ctx.fillStyle = '#1f1d28';
            ctx.fillRect(x, y + ts - 18, ts, 18);
            ctx.fillStyle = '#332f40';
            ctx.fillRect(x + 2, y + ts - 18, ts - 4, 5);
            ctx.fillStyle = 'rgba(0,0,0,0.34)';
            ctx.fillRect(x, y + ts - 4, ts, 4);
            // Crag vertical striations
            ctx.fillStyle = 'rgba(255,255,255,0.06)';
            for (let rx = 8; rx < ts - 4; rx += 14) ctx.fillRect(x + rx, y + ts - 14, 3, 12);
          }
          if (northId !== TERRAIN_ID.plateau && northId !== TERRAIN_ID.peak) {
            ctx.fillStyle = 'rgba(255,255,255,0.16)';
            ctx.fillRect(x, y, ts, 3);
          }
          if (h > 20) {
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            ctx.fillRect(x + ((h * 5) % 30), y + ((h * 7) % 24), 18, 12);
          }
        } else if (terrain === 'peak') {
          ctx.fillStyle = isFrozen ? '#94a3b8' : biome === 'volcanic' ? '#231b1c' : '#2a2d3a';
          ctx.fillRect(x, y, ts, ts);
          // Faceted mountain crest & snow/magma highlight
          ctx.fillStyle = isFrozen ? '#e2e8f0' : biome === 'volcanic' ? '#452424' : '#3d4254';
          ctx.beginPath();
          ctx.moveTo(x + 4, y + ts - 6);
          ctx.lineTo(x + ts * 0.45, y + 6);
          ctx.lineTo(x + ts - 6, y + ts - 6);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = isFrozen ? '#f8fafc' : biome === 'volcanic' ? '#9a3412' : '#586078';
          ctx.beginPath();
          ctx.moveTo(x + ts * 0.45, y + 6);
          ctx.lineTo(x + ts * 0.62, y + 26);
          ctx.lineTo(x + ts * 0.24, y + 28);
          ctx.closePath();
          ctx.fill();
          if (southId !== TERRAIN_ID.peak) {
            ctx.fillStyle = 'rgba(0,0,0,0.38)';
            ctx.fillRect(x, y + ts - 8, ts, 8);
          }
        } else {
          // Ground base with subtle elevation brightness modulation
          ctx.fillStyle = BIOME_LABELS[biome].floor;
          ctx.fillRect(x, y, ts, ts);
          if (e > 0.56) {
            ctx.fillStyle = 'rgba(255,255,255,0.045)';
            ctx.fillRect(x, y, ts, ts);
          } else if (e < 0.4) {
            ctx.fillStyle = 'rgba(0,0,0,0.09)';
            ctx.fillRect(x, y, ts, ts);
          }
          // Organic dithered ground patches
          if (h > 21) {
            ctx.fillStyle = BIOME_LABELS[biome].floorAlt;
            ctx.fillRect(x + ((h * 5) % 24), y + ((h * 7) % 24), 32, 22);
          } else if (h < 7) {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            ctx.fillRect(x + ((h * 9) % 26), y + ((h * 11) % 26), 24, 18);
          }
          // Biome surface accents (petals, moss, zen gravel, embers, snowdrifts, eclipse runes)
          if (h > 14) {
            ctx.fillStyle =
              biome === 'shrine'
                ? 'rgba(251, 113, 133, 0.36)'
                : biome === 'autumn'
                ? 'rgba(249, 115, 22, 0.38)'
                : biome === 'eclipse'
                ? 'rgba(192, 132, 252, 0.28)'
                : biome === 'snow'
                ? 'rgba(224, 242, 254, 0.32)'
                : biome === 'volcanic'
                ? 'rgba(251, 146, 60, 0.34)'
                : biome === 'marsh'
                ? 'rgba(94, 234, 212, 0.24)'
                : 'rgba(134, 239, 172, 0.24)';
            ctx.fillRect(x + ((h * 11) % 44), y + ((h * 17) % 44), 6, 3);
            ctx.fillRect(x + ((h * 7) % 48), y + ((h * 13) % 48), 4, 3);
          }
          if (biome === 'eclipse' && h === 29) {
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.26)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 16, y + 16, 32, 32);
          }
        }
      }
    }
    return canvas;
  }

  private renderTerrain(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const cx0 = Math.max(0, Math.floor(left / TERRAIN_CHUNK_PX));
    const cx1 = Math.min(this.chunkCols - 1, Math.floor((left + this.viewW) / TERRAIN_CHUNK_PX));
    const cy0 = Math.max(0, Math.floor(top / TERRAIN_CHUNK_PX));
    const cy1 = Math.min(this.chunkRows - 1, Math.floor((top + this.viewH) / TERRAIN_CHUNK_PX));

    const maxBake = this.isMobileDevice || this.emaFrameMs > 24 ? 1 : 2;
    let bakedThisFrame = 0;
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const key = cy * this.chunkCols + cx;
        let chunk = this.terrainChunkCache.get(key);
        if (!chunk) {
          if (bakedThisFrame < maxBake) {
            chunk = this.bakeTerrainChunk(cx, cy);
            this.terrainChunkCache.set(key, chunk);
            bakedThisFrame++;
          } else {
            ctx.fillStyle = BIOME_LABELS[this.biomeCache[cy * TERRAIN_CHUNK_CELLS * this.terrainCols + cx * TERRAIN_CHUNK_CELLS] ?? 'shrine'].floor;
            ctx.fillRect(cx * TERRAIN_CHUNK_PX, cy * TERRAIN_CHUNK_PX, TERRAIN_CHUNK_PX, TERRAIN_CHUNK_PX);
            continue;
          }
        }
        ctx.drawImage(chunk, cx * TERRAIN_CHUNK_PX, cy * TERRAIN_CHUNK_PX);
      }
    }

    // LRU memory bound so exploring the vast 6400×6400 world never bloats mobile RAM
    const maxChunks = !this.isMobileDevice ? 42 : this.mobileQualityTier === 0 ? 16 : 22;
    if (this.terrainChunkCache.size > maxChunks) {
      const centerCx = (cx0 + cx1) * 0.5;
      const centerCy = (cy0 + cy1) * 0.5;
      for (const k of this.terrainChunkCache.keys()) {
        if (this.terrainChunkCache.size <= maxChunks - 4) break;
        const kx = k % this.chunkCols;
        const ky = Math.floor(k / this.chunkCols);
        if (Math.abs(kx - centerCx) > 3 || Math.abs(ky - centerCy) > 3) {
          this.terrainChunkCache.delete(k);
        }
      }
    }

    // Lightweight animated shimmer pass ONLY on visible water / lava cells
    const ts = TERRAIN_CELL_SIZE;
    const gx0 = Math.max(0, Math.floor(left / ts));
    const gx1 = Math.min(this.terrainCols - 1, Math.floor((left + this.viewW) / ts));
    const gy0 = Math.max(0, Math.floor(top / ts));
    const gy1 = Math.min(this.terrainRows - 1, Math.floor((top + this.viewH) / ts));
    const grid = this.world.terrainGrid;
    const t = this.renderNow * 0.0028;

    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    for (let gy = gy0; gy <= gy1; gy++) {
      const row = gy * this.terrainCols;
      for (let gx = gx0; gx <= gx1; gx++) {
        const id = grid[row + gx];
        if (id === TERRAIN_ID.water || id === TERRAIN_ID.shallow) {
          const wave = Math.sin(t + gx * 1.3 + gy * 0.9);
          if (wave > 0.35) {
            ctx.fillRect(gx * ts + 10 + wave * 12, gy * ts + 22 + ((gx + gy) & 1) * 14, 18, 2);
          }
        }
      }
    }
    ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
    for (let gy = gy0; gy <= gy1; gy++) {
      const row = gy * this.terrainCols;
      for (let gx = gx0; gx <= gx1; gx++) {
        if (grid[row + gx] === TERRAIN_ID.lava) {
          const pulse = Math.sin(t * 1.5 + gx * 1.7 + gy);
          if (pulse > 0.2) {
            ctx.fillRect(gx * ts + 14, gy * ts + 24, 14 + pulse * 10, 4);
          }
        }
      }
    }

    // Grand central courtyard circular crest motif
    if (
      Math.abs(this.camX - WORLD_CENTER_X) < this.viewW &&
      Math.abs(this.camY - WORLD_CENTER_Y) < this.viewH
    ) {
      ctx.save();
      ctx.strokeStyle = 'rgba(225, 29, 72, 0.34)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(WORLD_CENTER_X, WORLD_CENTER_Y, 195, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(WORLD_CENTER_X, WORLD_CENTER_Y, 130, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderGroundDecals(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const right = left + this.viewW + 140;
    const bottom = top + this.viewH + 140;
    this.forEachPropInRect(left - 140, top - 140, right, bottom, (p) => {
      if (p.kind !== 'pond' && p.kind !== 'boss_altar' && p.kind !== 'lava_crack' && p.kind !== 'lily_pad') return;
      if (p.x < left - 140 || p.x > right || p.y < top - 140 || p.y > bottom) return;
      if (p.kind === 'lily_pad') {
        const lp = this.atlas.props.get('lily_pad');
        if (lp) {
          const w = lp.width * 1.8;
          const h = lp.height * 1.8;
          ctx.drawImage(lp, Math.round(p.x - w / 2), Math.round(p.y - h / 2), Math.round(w), Math.round(h));
        }
      } else if (p.kind === 'pond') {
        ctx.fillStyle = '#0e4a5f';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 46, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(103, 232, 249, 0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x - 10, p.y - 6, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'lava_crack') {
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 146, 60, 0.65)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x - 24, p.y - 6);
        ctx.lineTo(p.x - 6, p.y + 4);
        ctx.lineTo(p.x + 12, p.y - 4);
        ctx.lineTo(p.x + 26, p.y + 7);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.72)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === 'boss_altar' && p.bossIndex) {
        const defeated = Boolean(this.save.defeatedBosses[`boss_${p.bossIndex.toString().padStart(2, '0')}`]);
        const pulse = 0.55 + Math.sin(this.renderNow * 0.004 + p.bossIndex) * 0.25;
        ctx.save();
        ctx.strokeStyle = defeated ? 'rgba(52, 211, 153, 0.5)' : `rgba(244, 63, 94, ${pulse})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 58, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 38, 0, Math.PI * 2);
        ctx.stroke();
        // Rotating rune marks
        ctx.translate(p.x, p.y);
        ctx.rotate(this.renderNow * 0.0007);
        ctx.fillStyle = defeated ? '#34d399' : '#fde047';
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.fillRect(Math.cos(a) * 48 - 3, Math.sin(a) * 48 - 3, 6, 6);
        }
        ctx.restore();
      }
    });

    // Lingering sakuga battle marks on courtyard floor (slash fissures & scorched runes)
    for (let i = 0; i < this.groundMarks.length; i++) {
      const m = this.groundMarks[i];
      if (m.x < left - 180 || m.x > left + this.viewW + 180 || m.y < top - 180 || m.y > top + this.viewH + 180) {
        continue;
      }
      const alpha = Math.max(0, Math.min(1, m.life / m.maxLife));
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.rotate(m.angle);
      if (m.kind === 'scorch') {
        ctx.scale(1, 0.5);
        ctx.globalAlpha = alpha * 0.34;
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = alpha * 0.16;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(0, 0, m.radius * 0.86, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.globalAlpha = alpha * 0.5;
        ctx.strokeStyle = '#090b12';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(-m.radius * 0.55, 0);
        ctx.lineTo(m.radius * 0.55, 0);
        ctx.stroke();
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private renderTelegraphs(ctx: CanvasRenderingContext2D) {
    const now = this.renderNow * 0.0025;
    for (const t of this.telegraphs) {
      const progress = Math.max(0, Math.min(1, 1 - t.life / t.maxLife));
      ctx.save();
      if (t.kind === 'line') {
        ctx.translate(t.x, t.y);
        ctx.rotate(t.angle);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.18)';
        ctx.fillRect(0, -t.radius * 0.5, t.length, t.radius);
        ctx.fillStyle = t.color;
        ctx.globalAlpha = 0.3 + progress * 0.3;
        ctx.fillRect(0, -t.radius * 0.45, t.length * progress, t.radius * 0.9);
        ctx.globalAlpha = 0.88;
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(0, -t.radius * 0.5, t.length, t.radius);
      } else {
        ctx.translate(t.x, t.y);
        ctx.strokeStyle = t.color;
        ctx.lineWidth = t.kind === 'ring' ? 4 : 2.5;
        ctx.fillStyle = t.color;
        ctx.globalAlpha = 0.14 + progress * 0.28;
        ctx.beginPath();
        ctx.arc(0, 0, t.radius * progress, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.92;
        ctx.beginPath();
        ctx.arc(0, 0, t.radius, 0, Math.PI * 2);
        ctx.stroke();
        // Rotating inner Xianxia danger rune ring for boss telegraphs
        if (t.fromBoss) {
          ctx.rotate(now);
          ctx.globalAlpha = 0.72;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([8, 6]);
          ctx.beginPath();
          ctx.arc(0, 0, t.radius * 0.84, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
      ctx.restore();
    }
    // Telegraph circles for pending Judradjim / Meteor impacts
    for (const imp of this.pendingImpacts) {
      const progress = Math.max(0, Math.min(1, 1 - imp.life / imp.maxLife));
      ctx.save();
      ctx.translate(imp.x, imp.y);
      ctx.scale(1, 0.56);
      drawOrnateMagicCircle(ctx, imp.radius, now * 1.4, imp.color, imp.accentColor, 0.75, 6);
      ctx.fillStyle = imp.color;
      ctx.globalAlpha = 0.16 + progress * 0.28;
      ctx.beginPath();
      ctx.arc(0, 0, imp.radius * progress, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderPickups(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const now = this.renderNow;
    const right = left + this.viewW + 40;
    const bottom = top + this.viewH + 40;
    for (const p of this.pickups) {
      if (p.x < left - 40 || p.x > right || p.y < top - 40 || p.y > bottom) continue;
      const bob = Math.sin(now * 0.0065 + p.x * 0.07) * 3.2;
      const py = p.y + bob;
      ctx.save();
      if (p.kind === 'xp') {
        // Luminous jade-cyan spirit crystal diamond
        ctx.drawImage(this.glowSpriteCyan, p.x - 16, py - 16, 32, 32);
        ctx.translate(p.x, py);
        ctx.fillStyle = '#0c4a6e';
        ctx.beginPath();
        ctx.moveTo(0, -7);
        ctx.lineTo(5.5, 0);
        ctx.lineTo(0, 7);
        ctx.lineTo(-5.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(0, -5.5);
        ctx.lineTo(4.2, 0);
        ctx.lineTo(0, 5.5);
        ctx.lineTo(-4.2, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(-1.5, -3, 2, 3);
      } else if (p.kind === 'coin') {
        // Spinning gilded Magatama coin orb
        const spinW = Math.max(0.32, Math.abs(Math.cos(now * 0.0055 + p.x)));
        ctx.drawImage(this.glowSprite, p.x - 16, py - 16, 32, 32);
        ctx.translate(p.x, py);
        ctx.scale(spinW, 1);
        ctx.fillStyle = '#92400e';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-1, -1.2, 2.8, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'magnet') {
        const pulse = 1 + Math.sin(now * 0.012) * 0.16;
        ctx.drawImage(this.glowSpriteCyan, p.x - 28, py - 28, 56, 56);
        ctx.translate(p.x, py);
        ctx.scale(pulse, pulse);
        drawStarFlare(ctx, 0, 0, 14, '#38bdf8', now * 0.004);
        ctx.fillStyle = '#0ea5e9';
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(9, 0);
        ctx.lineTo(0, 10);
        ctx.lineTo(-9, 0);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawStarFlare(ctx, 0, 0, 6, '#ffffff', 0);
      } else if (p.kind === 'bomb') {
        ctx.drawImage(this.glowSpriteRose, p.x - 28, py - 28, 56, 56);
        ctx.translate(p.x, py);
        ctx.fillStyle = '#7f1d1d';
        ctx.beginPath();
        ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawStarFlare(ctx, 0, -10, 6 + Math.sin(now * 0.02) * 2, '#fef08a', now * 0.015);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-2, -12, 4, 5);
      } else if (p.kind === 'chest') {
        // Ornate golden spirit treasure chest with soaring light beacon pillar!
        const pulse = 1 + Math.sin(now * 0.009) * 0.08;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.24 + Math.sin(now * 0.007) * 0.08;
        ctx.fillStyle = '#fde047';
        ctx.fillRect(p.x - 10, py - 110, 20, 118);
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(p.x - 4, py - 95, 8, 102);
        ctx.restore();
        ctx.drawImage(this.glowSprite, p.x - 42, py - 42, 84, 84);
        ctx.translate(p.x, py);
        ctx.scale(pulse, pulse);
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#5c2d0e';
        ctx.fillRect(-12, -8, 24, 16);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-11, -6, 22, 13);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-12, -8, 24, 4);
        ctx.fillRect(-12, 5, 24, 3);
        ctx.fillRect(-3.5, -3, 7, 7);
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(-1.5, -1, 3, 3);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-12, -8, 24, 16);
      } else {
        // Radiant emerald spirit lotus heal bloom!
        ctx.drawImage(this.glowSpriteCyan, p.x - 22, py - 22, 44, 44);
        ctx.translate(p.x, py);
        ctx.rotate(Math.sin(now * 0.004 + p.x) * 0.14);
        for (let k = 0; k < 4; k++) {
          ctx.save();
          ctx.rotate((k * Math.PI) / 2);
          ctx.fillStyle = k % 2 === 0 ? '#34d399' : '#6ee7b7';
          ctx.beginPath();
          ctx.ellipse(0, -5, 3.2, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        drawStarFlare(ctx, 0, 0, 6.5, '#fef9c3', now * 0.005);
      }
      ctx.restore();
    }
  }

  private renderAfterimages(ctx: CanvasRenderingContext2D) {
    const isAkari = this.selectedCharacter === 'akari';
    const sheet = this.atlas.playerSheet;
    const useSheet = isAkari && this.atlas.playerSheetLoaded && sheet;
    const charFrames = this.atlas.characterFrames[this.selectedCharacter] ?? this.atlas.playerFrames;
    for (const a of this.afterimages) {
      const ratio = a.life / a.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = ratio * 0.52;
      ctx.translate(a.x, a.y);
      ctx.drawImage(this.glowSpriteCyan, -36, -54, 72, 72);
      if (useSheet) {
        const drawW = 63;
        const drawH = 72;
        ctx.scale(a.facing, 1);
        ctx.drawImage(sheet, a.sheetCol * 112, a.sheetRow * 128, 112, 128, -drawW / 2, -drawH + 10, drawW, drawH);
      } else {
        const sprite = charFrames[a.frame] ?? charFrames[0];
        ctx.scale(a.facing * 2.1, 2.1);
        ctx.drawImage(sprite, -12, -22);
      }
      ctx.restore();
    }
  }

  private renderDepthSortedWorld(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const list = this.drawList;
    const pool = this.drawListPool;
    let count = 0;
    const pushItem = (y: number, prop: WorldProp | null, enemy: EnemyEntity | null, isPlayer: boolean, isPet = false) => {
      let slot = pool[count];
      if (!slot) {
        slot = { y, prop, enemy, isPlayer, isPet };
        pool[count] = slot;
      } else {
        slot.y = y;
        slot.prop = prop;
        slot.enemy = enemy;
        slot.isPlayer = isPlayer;
        slot.isPet = isPet;
      }
      list[count] = slot;
      count++;
    };
    const right = left + this.viewW + 120;
    const bottom = top + this.viewH + 120;

    // World Props via 512x512 spatial buckets (skip flat ground decals & broken urns)
    this.forEachPropInRect(left - 140, top - 140, right + 40, bottom + 40, (p) => {
      if (p.kind === 'pond' || p.kind === 'boss_altar' || p.kind === 'lava_crack' || p.kind === 'lily_pad') return;
      if (p.kind === 'urn' && p.broken) return;
      if (p.x < left - 140 || p.x > right + 40 || p.y < top - 140 || p.y > bottom + 40) return;
      pushItem(
        p.y + (p.kind === 'torii' || p.kind === 'arch_ruin' ? 18 : p.kind === 'mountain_peak' ? 12 : 0),
        p,
        null,
        false
      );
    });

    // Enemies (80 Ghosts & 20 Colossal Bosses!)
    const eRight = left + this.viewW + 240;
    const eBottom = top + this.viewH + 240;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.x < left - 240 || e.x > eRight || e.y < top - 240 || e.y > eBottom) continue;
      pushItem(e.y, null, e, false);
    }

    // Player Hunter (Akari) & Equipped Anime Pet Companion!
    if (this.phase !== 'title') {
      pushItem(this.py, null, null, true);
      if (this.save.equippedPet) {
        pushItem(this.petY, null, null, false, true);
      }
    }

    list.length = count;
    list.sort((a, b) => a.y - b.y);
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.isPlayer) {
        this.drawPlayer(ctx);
      } else if (item.isPet) {
        const pet = getPetById(this.save.equippedPet);
        if (pet) {
          drawPet(ctx, pet, this.petX, this.petY, this.psychicTime, this.petFacing, this.petAttackPulse);
        }
      } else if (item.enemy) {
        this.drawEnemy(ctx, item.enemy);
      } else if (item.prop) {
        const p = item.prop;
        const cached = this.propRenderCache.get(p.id);
        if (!cached) continue;
        const drawX = Math.round(p.x);
        const drawY = Math.round(p.y);
        ctx.drawImage(this.shadowSprite, drawX - Math.round(cached.sw * 0.5), drawY - 6, cached.sw, 20);
        // Diegetic glowing blessing ring under ready healing shrines!
        if (p.kind === 'shrine') {
          const cd = this.shrineCooldowns.get(p.id) ?? 0;
          if (cd <= 0) {
            const pulse = 0.35 + Math.sin(this.renderNow * 0.005 + p.id) * 0.16;
            ctx.strokeStyle = `rgba(110, 231, 183, ${pulse})`;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.ellipse(p.x, p.y - 2, 34, 18, 0, 0, Math.PI * 2);
            ctx.stroke();
          } else {
            ctx.globalAlpha = 0.65;
            ctx.drawImage(cached.sprite, drawX - cached.halfW, drawY - cached.hOff, cached.w, cached.h);
            ctx.globalAlpha = 1;
            continue;
          }
        }
        ctx.drawImage(cached.sprite, drawX - cached.halfW, drawY - cached.hOff, cached.w, cached.h);
      }
    }
  }

  // Number of floating psychic weapons orbiting the mage per rarity tier
  private getPsychicBladeCount(weapon: WeaponDef): number {
    const rank = RARITY_RANK[weapon.rarity];
    if (rank === 1) return 2; // Starter/basic still gets a sleek main + spirit echo!
    if (rank === 2) return 3;
    if (rank === 3) return 5;
    if (rank === 4) return 7;
    return 9; // Mythic God-Emperor sword domain!
  }

  private updatePsychicWeapons(dt: number) {
    this.psychicTime += dt;
    const weapon = this.getActiveWeapon();
    const rank = RARITY_RANK[weapon.rarity];
    const desiredCount = this.getPsychicBladeCount(weapon);
    const aimA = this.getAimAngle();

    // Spring-lag behind movement velocity for true telekinetic weight
    const targetLagX = -this.pvx * 0.085;
    const targetLagY = -this.pvy * 0.065;
    this.psychicLagX += (targetLagX - this.psychicLagX) * Math.min(1, dt * 7);
    this.psychicLagY += (targetLagY - this.psychicLagY) * Math.min(1, dt * 7);

    while (this.psychicBlades.length < desiredCount) {
      this.psychicBlades.push({
        x: this.px,
        y: this.py - 28,
        angle: aimA,
        scale: 1,
        trailX: new Float32Array(MAX_BLADE_TRAIL),
        trailY: new Float32Array(MAX_BLADE_TRAIL),
        trailHead: 0,
        trailCount: 0,
      });
    }
    if (this.psychicBlades.length > desiredCount) {
      this.psychicBlades.length = desiredCount;
    }

    const baseWeaponScale =
      weapon.family === 'yari'
        ? 1.06
        : weapon.family === 'katana'
        ? 1.0
        : weapon.family === 'bow'
        ? 0.96
        : weapon.family === 'bell'
        ? 0.98
        : 0.9;

    const attacking = this.attackAnimTimer > 0 && this.attackAnimMax > 0;
    const atkP = attacking ? 1 - this.attackAnimTimer / this.attackAnimMax : 0; // 0 -> 1
    const maxTrail = attacking ? 5 + rank : 3 + Math.min(3, rank);

    for (let i = 0; i < desiredCount; i++) {
      const b = this.psychicBlades[i];
      const isLead = i === 0;
      const cloneIdx = i - 1;
      const cloneCount = Math.max(1, desiredCount - 1);
      const wave = this.psychicTime * (1.8 + rank * 0.25) + i * 1.15;

      // Bespoke per-weapon resting orbit geometry across ALL 30 weapons!
      const profile = getSakugaProfile(weapon);
      const slot = computeOrbitSlot(
        profile.formation,
        i,
        desiredCount,
        this.px + this.psychicLagX,
        this.py + this.psychicLagY,
        aimA,
        this.psychicTime * profile.orbitSpeed,
        rank
      );
      let tx = slot.tx;
      let ty = slot.ty;
      let ta = slot.ta;
      let ts = baseWeaponScale * slot.scaleMult;

      // Choreographed brutal telekinetic attack motion when casting!
      if (attacking) {
        const delay = isLead ? 0 : Math.min(0.32, i * 0.04);
        const localP = Math.max(0, Math.min(1, (atkP - delay) / Math.max(0.25, 1 - delay)));
        const ease = 1 - Math.pow(1 - localP, 3);
        const launchAngle = this.lastAimAngle;
        const flipSwing = Math.cos(launchAngle) < 0 ? -1 : 1;

        if (weapon.family === 'katana') {
          // Whip across a massive floating arc far away from her body!
          const sweepDir = (i % 2 === 0 ? 1 : -1) * this.attackSwingDir * flipSwing;
          const span = 1.65 + rank * 0.12;
          const arcA = launchAngle + (-span * 0.68 + ease * span * 1.36) * sweepDir;
          const orbitDist = (isLead ? 68 : 54 + (i % 3) * 18) + rank * 5;
          tx = this.px + Math.cos(arcA) * orbitDist;
          ty = this.py - 12 + Math.sin(arcA) * orbitDist * 0.78;
          ta = arcA + Math.PI * 0.28 * sweepDir;
          ts *= 1 + Math.sin(localP * Math.PI) * (0.28 + rank * 0.05);
        } else if (weapon.family === 'yari') {
          // Snap into lance formation and meteor-thrust straight ahead!
          const thrustDist = Math.sin(localP * Math.PI) * (88 + rank * 14);
          const lane = isLead ? 0 : ((i % 2 === 0 ? 1 : -1) * Math.ceil(i / 2) * 14);
          tx = this.px + Math.cos(launchAngle) * (22 + thrustDist) - Math.sin(launchAngle) * lane;
          ty = this.py - 12 + Math.sin(launchAngle) * (22 + thrustDist) + Math.cos(launchAngle) * lane;
          ta = launchAngle;
          ts *= 1 + Math.sin(localP * Math.PI) * 0.24;
        } else if (weapon.family === 'bell') {
          // Expand violently into a blazing ritual storm ring around her!
          const ringA = (i / desiredCount) * Math.PI * 2 + ease * Math.PI * (1.2 + rank * 0.25);
          const ringR = 54 + Math.sin(localP * Math.PI) * (42 + rank * 9);
          tx = this.px + Math.cos(ringA) * ringR;
          ty = this.py - 10 + Math.sin(ringA) * ringR * 0.72;
          ta = ringA + Math.PI * 0.5;
          ts *= 1 + Math.sin(localP * Math.PI) * 0.25;
        } else {
          // Ranged array: fan wide in front of her and pulse backward on telekinetic launch!
          const spread = Math.min(1.8, 0.55 + desiredCount * 0.14);
          const f = desiredCount === 1 ? 0.5 : i / (desiredCount - 1);
          const fanA = launchAngle - spread * 0.5 + f * spread;
          const recoil = -Math.sin(localP * Math.PI) * (10 + rank * 2);
          const rDist = 42 + rank * 4 + recoil;
          tx = this.px + Math.cos(fanA) * rDist;
          ty = this.py - 14 + Math.sin(fanA) * rDist * 0.85;
          ta = launchAngle + (f - 0.5) * 0.15;
          ts *= 1 + Math.sin(localP * Math.PI) * 0.2;
        }
      }

      // Snappy lerp during attack, silky telekinetic drift when idling
      const followRate = attacking ? 26 : 9.5;
      b.x += (tx - b.x) * Math.min(1, dt * followRate);
      b.y += (ty - b.y) * Math.min(1, dt * followRate);
      let dAngle = ta - b.angle;
      while (dAngle > Math.PI) dAngle -= Math.PI * 2;
      while (dAngle < -Math.PI) dAngle += Math.PI * 2;
      b.angle += dAngle * Math.min(1, dt * (attacking ? 28 : 10));
      b.scale += (ts - b.scale) * Math.min(1, dt * 14);

      // Zero-GC circular ring buffer ribbon trail
      b.trailX[b.trailHead] = b.x;
      b.trailY[b.trailHead] = b.y;
      b.trailHead = (b.trailHead + 1) % MAX_BLADE_TRAIL;
      if (b.trailCount < maxTrail) b.trailCount++;
      else if (b.trailCount > maxTrail) b.trailCount = maxTrail;
    }

    // Ambient Donghua spirit motes rising from floating blade array
    if (this.phase === 'playing') {
      this.weaponTipAccum += 1;
      const emitEvery = Math.max(4, 16 - rank * 2.5);
      if (this.weaponTipAccum >= emitEvery && this.psychicBlades.length > 0) {
        this.weaponTipAccum = 0;
        const pick = this.psychicBlades[Math.floor(Math.random() * this.psychicBlades.length)];
        this.spawnParticle(
          pick.x + (Math.random() - 0.5) * 14,
          pick.y + (Math.random() - 0.5) * 14,
          (Math.random() - 0.5) * 20,
          -18 - Math.random() * 24,
          1.8 + rank * 0.45,
          Math.random() > 0.4 ? weapon.trailColor : '#fef08a',
          0.32 + Math.random() * 0.28,
          rank >= 4 && Math.random() > 0.55 ? 'ember' : 'spark'
        );
      }
    }
  }

  // Rotating Chinese Xianxia / Bagua spirit circle under the mage OR vertically behind her back!
  private drawPsychicCircle(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    radius: number,
    weapon: WeaponDef,
    isVerticalHalo: boolean,
    now: number
  ) {
    const rank = RARITY_RANK[weapon.rarity];
    const attacking = this.attackAnimTimer > 0;
    const speedBoost = attacking ? 2.4 : 1.0;
    const rot = now * 0.0012 * (0.65 + rank * 0.22) * speedBoost;
    const pulse = 1 + Math.sin(now * 0.006) * (attacking ? 0.1 : 0.04);

    ctx.save();
    ctx.translate(cx, cy);
    if (!isVerticalHalo) {
      ctx.scale(1, 0.44);
    }
    ctx.scale(pulse, pulse);

    // Soft glowing center wash (pure flat translucent ellipse, zero heavy blur!)
    ctx.globalAlpha = isVerticalHalo ? 0.1 + rank * 0.025 : 0.14 + rank * 0.03;
    ctx.fillStyle = weapon.trailColor;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.fill();

    // Outer primary ring
    ctx.rotate(rot);
    ctx.globalAlpha = (isVerticalHalo ? 0.36 : 0.52) + rank * 0.07;
    ctx.strokeStyle = weapon.trailColor;
    ctx.lineWidth = 1.6 + rank * 0.45;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright white core ring
    ctx.strokeStyle = weapon.color;
    ctx.lineWidth = 1.2 + rank * 0.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
    ctx.stroke();

    // Cardinal compass ticks (common+)
    const tickCount = rank === 1 ? 4 : rank === 2 ? 6 : 8;
    ctx.strokeStyle = '#fef9c3';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < tickCount; i++) {
      const a = (i / tickCount) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.78, Math.sin(a) * radius * 0.78);
      ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
      ctx.stroke();
    }

    // Rare+: Rotating geometric Xianxia star / Bagua polygon
    if (rank >= 2) {
      ctx.save();
      ctx.rotate(-rot * 2.1);
      ctx.strokeStyle = rank >= 4 ? '#fde047' : weapon.color;
      ctx.lineWidth = 1.2 + (rank >= 4 ? 0.6 : 0);
      const pts = rank >= 3 ? 4 : 3;
      for (let s = 0; s < 2; s++) {
        ctx.beginPath();
        for (let k = 0; k <= pts; k++) {
          const a = (k / pts) * Math.PI * 2 + (s * Math.PI) / pts;
          const x = Math.cos(a) * radius * 0.78;
          const y = Math.sin(a) * radius * 0.78;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    }

    // Legendary/Mythic: Orbiting blazing rune beads around outer halo!
    if (rank >= 4) {
      const orbCount = rank === 5 ? 8 : 6;
      for (let i = 0; i < orbCount; i++) {
        const a = (i / orbCount) * Math.PI * 2 - rot * 1.6;
        const ox = Math.cos(a) * (radius * 1.12);
        const oy = Math.sin(a) * (radius * 1.12);
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.beginPath();
        ctx.arc(ox, oy, rank === 5 ? 3.4 : 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  private drawPsychicBladesLayer(ctx: CanvasRenderingContext2D, layer: 'back' | 'front', weapon: WeaponDef, dead: boolean) {
    if (dead || this.psychicBlades.length === 0) return;
    const rank = RARITY_RANK[weapon.rarity];
    const wSprite = this.atlas.getWeaponSprite(weapon);
    const attacking = this.attackAnimTimer > 0;
    const midY = this.py - 12;

    for (let i = 0; i < this.psychicBlades.length; i++) {
      const b = this.psychicBlades[i];
      const isBack = attacking ? i > 0 && b.y < midY - 6 : i > 0;
      if ((layer === 'back' && !isBack) || (layer === 'front' && isBack)) continue;

      const isLead = i === 0;
      const facingLeft = Math.cos(b.angle) < 0;

      // Buttery-smooth tapered luminous Donghua silk ribbon trail from zero-GC ring buffer!
      if (b.trailCount >= 2) {
        drawTaperedRibbon(
          ctx,
          b.trailX,
          b.trailY,
          b.trailHead,
          b.trailCount,
          MAX_BLADE_TRAIL,
          (attacking ? 5.6 + rank * 1.45 : 2.6 + rank * 0.62) * (isLead ? 1.15 : 0.78),
          weapon.trailColor,
          attacking ? '#ffffff' : weapon.color,
          (attacking ? 0.78 : 0.34) * (isLead ? 1 : 0.78)
        );
      }

      // Faint psychic telekinesis tether filament linking her aura to lead & rare+ orbiting blades
      if (isLead || rank >= 3) {
        ctx.save();
        ctx.globalAlpha = attacking ? 0.42 : 0.16 + rank * 0.03;
        ctx.strokeStyle = rank >= 5 ? '#fde047' : weapon.trailColor;
        ctx.lineWidth = isLead ? 1.6 : 1.0;
        const startX = this.px + (facingLeft ? -8 : 8);
        const startY = this.py - 18;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + b.x) * 0.5, Math.min(startY, b.y) - 10, b.x, b.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.save();
      ctx.translate(Math.round(b.x), Math.round(b.y));
      ctx.rotate(b.angle);
      if (facingLeft) ctx.scale(1, -1);
      ctx.scale(b.scale, b.scale);

      // Lead blade stays opaque & crisp; spectral echoes glow vividly like ethereal clones!
      ctx.globalAlpha = isLead ? 1.0 : attacking ? 0.92 : 0.68 + rank * 0.05;

      // Energy aura glow hugging floating weapon
      ctx.save();
      ctx.globalAlpha = (isLead ? 0.24 : 0.18) + rank * 0.04 + (attacking ? 0.22 : 0);
      ctx.fillStyle = isLead ? weapon.trailColor : weapon.color;
      ctx.beginPath();
      ctx.ellipse(20, 0, 22, 6 + rank * 1.2 + (attacking ? 4 : 0), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Detailed pixel weapon canvas (pivot at 12,16 -> center nicely around floating anchor)
      ctx.drawImage(wSprite, -22, -16);

      // Tip razor glint on attack or high-tier weapons
      if (attacking || rank >= 4) {
        ctx.save();
        ctx.globalAlpha = attacking ? 0.9 : 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(18, -1.5, 14, 2.5);
        ctx.restore();
      }

      ctx.restore();
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const speed = Math.hypot(this.pvx, this.pvy);
    const moving = speed > 15;
    const dead = this.defeatedLastBossDelay > 0;
    const now = this.renderNow;
    const aimA = this.getAimAngle();
    const activeWeapon = this.getActiveWeapon();
    const rank = RARITY_RANK[activeWeapon.rarity];
    const hoverBob = dead ? 0 : Math.sin(now * 0.0045) * (rank >= 3 ? 3.5 : 1.5) - (rank >= 4 ? 3 : 0);

    const profile = getSakugaProfile(activeWeapon);
    const charDef = getCharacterById('akari');
    const isAttacking = this.attackAnimTimer > 0;
    const hasKagune = this.hasKagune;
    const kaguneSkill = this.kaguneSkill;
    const hasMageSkill = this.hasMageSkill;

    // 1. Unique ground pressure aura tailored to the equipped Weapon Family!
    if (!dead) {
      drawWeaponFamilyGroundAura(
        ctx,
        Math.round(this.px),
        Math.round(this.py + 5),
        28 + rank * 6.5,
        activeWeapon.family,
        activeWeapon.trailColor,
        activeWeapon.color,
        rank,
        this.psychicTime,
        isAttacking,
        aimA
      );
      // Combo overdrive ki-flame spikes scaling at combo 15 / 30 / 50!
      drawComboOverdriveAura(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.combo,
        this.psychicTime,
        activeWeapon.trailColor
      );
    }

    // 2. Dynamic evolving back halo (build synergy wings/halos + Frieren mage halo + weapon seal!)
    if (!dead && this.cachedSynergy.count >= 2 && this.cachedSynergy.dominantArchetype) {
      drawBuildBackAura(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.cachedSynergy.dominantArchetype,
        this.cachedSynergy.count,
        this.psychicTime,
        isAttacking
      );
    } else if (!dead && hasMageSkill) {
      drawMageHalo(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.psychicTime,
        '#38bdf8',
        '#fde047',
        isAttacking
      );
    } else if (!dead && rank >= 2) {
      this.drawPsychicCircle(
        ctx,
        Math.round(this.px),
        Math.round(this.py - 26 + hoverBob),
        19 + rank * 5.2,
        activeWeapon,
        true,
        now
      );
    }

    // Tokyo Ghoul Rinkaku Kagune back tentacles when Akari owns sk_kagune!
    if (!dead && hasKagune && kaguneSkill) {
      ctx.drawImage(this.glowSpriteRose, Math.round(this.px - 68), Math.round(this.py - 84 + hoverBob), 136, 136);
      const kCount = Math.min(6, 3 + Math.floor(kaguneSkill.level / 2) + (kaguneSkill.evolved ? 2 : 0));
      drawKaguneBackTentacles(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        aimA,
        this.psychicTime,
        kCount,
        kaguneSkill.evolved,
        isAttacking,
        '#be123c',
        '#fb7185'
      );
    }

    // 2b. Dual celestial flowing silk ribbons ("hagoromo") behind hero shoulders!
    if (!dead) {
      drawCelestialRibbons(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.pvx,
        this.pvy,
        this.psychicTime,
        profile.ribbonColor,
        profile.secondaryColor,
        rank,
        isAttacking
      );
    }

    // 3. Back layer floating psychic weapons & motion ribbons (world-space coords!)
    this.drawPsychicBladesLayer(ctx, 'back', activeWeapon, dead);

    ctx.save();
    ctx.translate(Math.round(this.px), Math.round(this.py));

    // Ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 5, dead ? 24 : Math.max(12, 18 - rank), dead ? 9 : 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blink softly during invulnerability
    if (this.pInvuln > 0 && Math.floor(now / 60) % 2 === 0 && this.dashTimer <= 0 && !dead) {
      ctx.globalAlpha = 0.58;
    }

    // Diegetic ground aiming arc pointing toward target direction
    if (!dead) {
      ctx.save();
      ctx.strokeStyle = charDef.accentColor;
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 2, 28 + rank * 1.5, aimA - 0.36, aimA + 0.36);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle aura flash when hurt or casting high-tier finisher
    if ((this.pHitFlash > 0 || (this.attackAnimTimer > 0 && rank >= 4)) && !dead) {
      ctx.save();
      ctx.fillStyle = this.pHitFlash > 0 ? 'rgba(255, 255, 255, 0.45)' : activeWeapon.trailColor;
      ctx.globalAlpha = this.pHitFlash > 0 ? 0.5 : 0.24;
      ctx.beginPath();
      ctx.ellipse(0, -18 + hoverBob, 24, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const sheet = this.atlas.playerSheet;
    if (this.selectedCharacter === 'akari' && this.atlas.playerSheetLoaded && sheet) {
      let col = 4;
      let row = 0;
      let flipX = false;

      if (dead) {
        col = 3;
        row = 3;
      } else if (this.pHitFlash > 0) {
        col = 2;
        row = 3;
        flipX = this.pFacing < 0;
      } else if (this.attackAnimTimer > 0) {
        col = this.comboStep % 2 === 0 ? 0 : 1;
        row = 3;
        flipX = this.pFacing < 0;
      } else if (moving) {
        const stride = Math.floor(this.pAnimDist / 24) % 4;
        const movingUp = this.moveDirY < -0.45 && Math.abs(this.pvx) < Math.abs(this.pvy) * 0.9;
        const movingHoriz = Math.abs(this.pvx) >= Math.abs(this.pvy) * 0.55;
        if (movingUp) {
          col = 2;
          row = 0;
        } else if (movingHoriz) {
          col = 4 + stride;
          row = speed > 140 || this.dashTimer > 0 ? 2 : 1;
          flipX = this.pFacing < 0;
        } else {
          col = stride;
          row = speed > 140 || this.dashTimer > 0 ? 2 : 1;
        }
      } else {
        col = 4 + (Math.floor(now / 220) % 4);
        row = 0;
        flipX = this.pFacing < 0;
      }

      const drawW = 63;
      const drawH = 72;
      const lean = dead ? 0 : Math.max(-0.11, Math.min(0.11, this.pvx * 0.00038));
      const breath = moving || dead ? 0 : Math.sin(now * 0.0052) * 0.025;
      ctx.save();
      ctx.translate(0, hoverBob);
      ctx.rotate(lean);
      ctx.scale((flipX ? -1 : 1) * this.pSquashX * (1 - breath * 0.6), this.pSquashY * (1 + breath));
      ctx.drawImage(sheet, col * 112, row * 128, 112, 128, -drawW / 2, -drawH + 10, drawW, drawH);
      ctx.restore();
    } else {
      const frames = this.atlas.characterFrames[this.selectedCharacter] ?? this.atlas.playerFrames;
      const frameIdx = moving ? (Math.floor(this.pAnimDist / 26) % 2 === 0 ? 1 : 2) : 0;
      const sprite = frames[frameIdx] ?? frames[0];
      const lean = dead ? 0 : Math.max(-0.11, Math.min(0.11, this.pvx * 0.00038));
      const breath = moving || dead ? 0 : Math.sin(now * 0.0052) * 0.025;
      ctx.save();
      ctx.translate(0, hoverBob);
      ctx.rotate(lean);
      ctx.scale(this.pFacing * this.pSquashX * (1 - breath * 0.6) * 2.15, this.pSquashY * (1 + breath) * 2.15);
      ctx.drawImage(sprite, -12, -24);
      ctx.restore();
    }

    ctx.restore();

    // 4. Rising spirit wisps spiraling upward around hero
    if (!dead) {
      drawRisingAuraWisps(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.psychicTime,
        activeWeapon.trailColor,
        charDef.accentColor,
        rank + (this.combo >= 30 ? 1 : 0)
      );
    }

    // 5. Continuous orbiting active skills (ornate spinning Chakra Glaive blades!)
    if (!dead) {
      const synergy = this.cachedSynergy;
      for (const inst of this.activeSkills) {
        const def = getSkillById(inst.skillId);
        if (def.pattern !== 'orbital_saws') continue;
        const count = getSkillCount(def, inst.level, inst.evolved, this.pStats.bonusProjectiles, inst.bonusCount ?? 0, synergy.extraCount);
        const orbitR = getSkillArea(def, inst.level, inst.evolved, this.pStats.areaMult, inst.bonusAreaPct ?? 0, synergy.areaMult);
        const spd = inst.evolved ? 3.8 : 2.6;
        const baseT = this.psychicTime * spd;
        for (let b = 0; b < count; b++) {
          const a = baseT + (b / count) * Math.PI * 2;
          const bx = this.px + Math.cos(a) * orbitR;
          const by = this.py + Math.sin(a) * orbitR * 0.78 - 10;
          const sz = inst.evolved ? 22 : 16;
          // Pre-baked ambient bloom sprite
          ctx.drawImage(this.glowSpriteCyan, bx - sz * 1.8, by - sz * 1.8, sz * 3.6, sz * 3.6);
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(this.psychicTime * 11.5 + b);
          // Dark ink rim ring
          ctx.strokeStyle = '#090b12';
          ctx.lineWidth = inst.evolved ? 6 : 4.5;
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.62, 0, Math.PI * 2);
          ctx.stroke();
          // 4 sweeping curved crescent scythe teeth!
          for (let k = 0; k < 4; k++) {
            const ka = (k * Math.PI) / 2;
            drawTaperedCrescent(ctx, sz * 0.78, ka - 0.55, ka + 0.55, sz * 0.42, 0.14, k % 2 === 0 ? def.color : def.accentColor, 8);
            drawTaperedCrescent(ctx, sz * 0.84, ka - 0.42, ka + 0.42, sz * 0.18, -0.1, '#ffffff', 6);
          }
          drawStarFlare(ctx, 0, 0, sz * 0.56, '#ffffff', 0.4);
          ctx.restore();
        }
      }
    }

    // 6. Foreground floating lead/attacking psychic weapons & motion ribbons
    this.drawPsychicBladesLayer(ctx, 'front', activeWeapon, dead);
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyEntity) {
    const now = this.renderNow;
    const tSec = now * 0.005 + e.animSeed;
    let floatBob = Math.sin(tSec) * (e.isBoss ? 7 : 3.5);
    let tilt = Math.max(-0.18, Math.min(0.18, e.vx * 0.00055));
    let squashX = 1;
    let squashY = 1;

    // Family-specific living locomotion & personality
    const fam = e.isBoss ? e.bossDef?.family : e.ghostDef?.family;
    if (fam === 'umbrella' || fam === 'kappa' || fam === 'tanuki') {
      const hop = Math.abs(Math.sin(tSec * 1.4));
      floatBob = -hop * (e.isBoss ? 12 : 8);
      squashX = 1 + (1 - hop) * 0.1 - hop * 0.06;
      squashY = 1 - (1 - hop) * 0.1 + hop * 0.08;
    } else if (fam === 'moth' || fam === 'crane' || fam === 'tengu') {
      const flap = Math.sin(tSec * 2.2);
      floatBob = Math.sin(tSec * 1.1) * (e.isBoss ? 10 : 6);
      squashX = 1 + flap * 0.06;
      squashY = 1 - flap * 0.04;
    } else if (fam === 'wisp' || fam === 'yurei' || fam === 'mask') {
      floatBob = Math.sin(tSec * 0.9) * (e.isBoss ? 9 : 6);
      tilt += Math.sin(tSec * 0.8) * 0.08;
    } else if (fam === 'oni' || fam === 'samurai') {
      const stomp = Math.sin(tSec * 1.6);
      floatBob = Math.abs(stomp) * -3;
      tilt += stomp * 0.045;
    }

    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));

    const koRatio = e.state === 'ko' ? Math.max(0, e.koTimer / (e.isBoss ? 0.65 : 0.28)) : 1;
    if (e.state === 'ko') {
      ctx.globalAlpha = koRatio;
      ctx.rotate((1 - koRatio) * (e.isBoss ? 0.5 : 1.1) * e.facing);
    }

    // Pre-baked soft contact shadow (zero per-enemy beginPath/ellipse/fill!)
    const shW = Math.round(e.radius * 2.2);
    const shH = Math.round(e.radius * 0.82);
    ctx.drawImage(this.shadowSprite, Math.round(-shW / 2), Math.round((e.isBoss ? 16 : 6) - shH / 2), shW, shH);

    if (e.isBoss && e.bossDef) {
      // Dramatic rotating boss floor sigil + blazing berserk aura + 3 orbiting comet spirit orbs!
      const pulse = 1 + Math.sin(now * 0.0065) * 0.065;
      const bossCol = e.phase === 3 ? '#f43f5e' : e.phase === 2 ? '#fb923c' : e.bossDef.accentColor;
      const auraGlow = e.phase === 3 ? this.glowSpriteRose : e.phase === 2 ? this.glowSpriteOrange : this.glowSpriteViolet;
      if (e.phase >= 2) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = (e.phase === 3 ? 0.55 : 0.35) * koRatio;
        const gSz = Math.round(e.radius * (3.2 + Math.sin(now * 0.01) * 0.25));
        ctx.drawImage(auraGlow, Math.round(-gSz / 2), Math.round(-28 - gSz / 2), gSz, gSz);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(0, 8);
      ctx.scale(1, 0.45);
      drawOrnateMagicCircle(ctx, e.radius * 1.28 * pulse, now * 0.0011, bossCol, '#fde047', 0.7 * koRatio, 6);
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let orb = 0; orb < 3; orb++) {
        const oa = now * (0.0024 + (e.phase - 1) * 0.0008) + (orb * Math.PI * 2) / 3;
        const rx = e.radius * 1.12;
        const ry = e.radius * 0.46;
        const ox = Math.cos(oa) * rx;
        const oy = Math.sin(oa) * ry - 24;
        const tx = Math.cos(oa - 0.52) * rx;
        const ty = Math.sin(oa - 0.52) * ry - 24;
        // Luminous comet tail
        ctx.globalAlpha = 0.5 * koRatio;
        ctx.strokeStyle = bossCol;
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(ox, oy);
        ctx.stroke();
        // Glowing orb core + star glint
        ctx.globalAlpha = 0.92 * koRatio;
        ctx.drawImage(auraGlow, Math.round(ox - 18), Math.round(oy - 18), 36, 36);
        drawStarFlare(ctx, ox, oy, 7.5 + e.phase * 1.2, '#fef9c3', oa * 2);
      }
      ctx.restore();

      // Upgraded 72x72 boss sprite with crisp silhouette hit-flash!
      const sprite = this.atlas.getBossSprite(e.bossDef);
      const drawScale = e.bossDef.scale * 0.86;
      ctx.save();
      ctx.translate(0, Math.round(floatBob - 28));
      ctx.rotate(tilt);
      ctx.scale(e.facing * drawScale * squashX, drawScale * squashY);
      ctx.drawImage(sprite, -36, -40);
      if (e.hitFlash > 0) {
        const flash = this.atlas.getBossFlashSprite(e.bossDef);
        ctx.globalAlpha = 0.72;
        ctx.drawImage(flash, -36, -40);
      } else if (e.state === 'windup') {
        const flash = this.atlas.getBossFlashSprite(e.bossDef);
        ctx.globalAlpha = 0.25 + Math.sin(now * 0.025) * 0.12;
        ctx.drawImage(flash, -36, -40);
      }
      ctx.restore();
    } else if (e.ghostDef) {
      const asc = e.ascension ?? 0;
      if (e.isElite || e.isGolden || asc > 0) {
        const pulse = 1 + Math.sin(now * 0.01 + e.animSeed) * 0.1;
        const auraColor = e.isGolden
          ? '#fde047'
          : e.isElite
          ? '#fb7185'
          : asc === 1
          ? '#c084fc'
          : asc === 2
          ? '#f43f5e'
          : '#fde047';
        if (e.isElite || e.isGolden) {
          ctx.drawImage(this.glowSprite, Math.round(-e.radius * 2.1), Math.round(-e.radius * 2.1 + 4), Math.round(e.radius * 4.2), Math.round(e.radius * 4.2));
        }
        ctx.save();
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = e.isGolden || e.isElite ? 2.4 : 1.6;
        ctx.globalAlpha = (e.isGolden || e.isElite ? 0.9 : 0.6) * koRatio;
        ctx.beginPath();
        ctx.arc(0, 4, e.radius * (e.isGolden || e.isElite ? 1.18 : 1.05) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Upgraded 36x36 ghost sprite with crisp silhouette hit-flash & freeze tint!
      const sprite = this.atlas.getGhostSprite(e.ghostDef);
      const ascScale = 1 + Math.min(0.24, asc * 0.07);
      const drawScale = e.ghostDef.size * (e.isElite ? 2.0 : e.isGolden ? 1.68 : 1.45) * ascScale;
      ctx.save();
      ctx.translate(0, Math.round(floatBob - 8));
      ctx.rotate(tilt);
      ctx.scale(e.facing * drawScale * squashX, drawScale * squashY);
      ctx.drawImage(sprite, -18, -18);
      if (e.isGolden) {
        const flash = this.atlas.getGhostFlashSprite(e.ghostDef);
        ctx.globalAlpha = 0.28 + Math.sin(now * 0.02 + e.animSeed) * 0.14;
        ctx.drawImage(flash, -18, -18);
      }
      if (e.hitFlash > 0) {
        const flash = this.atlas.getGhostFlashSprite(e.ghostDef);
        ctx.globalAlpha = 0.78;
        ctx.drawImage(flash, -18, -18);
      } else if (e.freezeTimer > 0) {
        const frz = this.atlas.getGhostFreezeSprite(e.ghostDef);
        ctx.globalAlpha = 0.42;
        ctx.drawImage(frz, -18, -18);
      } else if (e.state === 'windup') {
        const flash = this.atlas.getGhostFlashSprite(e.ghostDef);
        ctx.globalAlpha = 0.28 + Math.sin(now * 0.03) * 0.14;
        ctx.drawImage(flash, -18, -18);
      }
      ctx.restore();

      // Compact enemy HP bar when damaged, Elite, or Golden Treasure Yokai
      if ((e.hp < e.maxHp || e.isElite || e.isGolden) && e.state !== 'ko') {
        const bw = e.isElite ? 44 : e.isGolden ? 38 : 32;
        ctx.fillStyle = 'rgba(9, 11, 18, 0.85)';
        ctx.fillRect(-bw / 2 - 1, -e.radius - 18, bw + 2, 5);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-bw / 2, -e.radius - 17, Math.max(0, (e.ghostHp / e.maxHp) * bw), 3);
        ctx.fillStyle = e.isGolden || e.isElite ? '#fde047' : '#f43f5e';
        ctx.fillRect(-bw / 2, -e.radius - 17, Math.max(0, (e.hp / e.maxHp) * bw), 3);
      }
    }

    ctx.restore();
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    const now = this.renderNow;
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (p.shape === 'wave') {
        const t = Math.max(0, Math.min(1, p.life / p.maxLife));
        drawGreatCleaveWave(ctx, p.x, p.y, p.angle, p.radius, t, p.color, p.trailColor, p.secondaryColor ?? '#ffffff');
        continue;
      }
      if (p.shape === 'dragon') {
        const t = Math.max(0, Math.min(1, p.life / p.maxLife));
        drawWaterDragonWave(ctx, p.x, p.y, p.angle, p.radius, t, this.psychicTime, p.color, p.trailColor, p.secondaryColor ?? '#e0f2fe');
        continue;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.shape === 'foxfire') {
        drawFoxfireOrb(ctx, p.radius, this.psychicTime, p.color, p.trailColor, p.secondaryColor ?? '#fef08a');
        ctx.restore();
        continue;
      }
      if (p.shape === 'rasen') {
        drawRasenShurikenOrb(ctx, p.radius, this.psychicTime, p.color, p.trailColor, p.secondaryColor ?? '#ffffff');
        ctx.restore();
        continue;
      }
      if (p.shape === 'hollow_purple') {
        drawHollowPurpleCore(ctx, p.radius, this.psychicTime);
        ctx.restore();
        continue;
      }
      if (p.shape === 'blade') {
        // Gate of Babylon ornate golden flying sword with tapered speed wake!
        ctx.globalAlpha = 0.42;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.moveTo(-42, 0);
        ctx.lineTo(-8, -5.5);
        ctx.lineTo(-8, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        // Dark ink blade silhouette
        ctx.fillStyle = '#090b12';
        ctx.beginPath();
        ctx.moveTo(23, 0);
        ctx.lineTo(-10, -5.5);
        ctx.lineTo(-10, 5.5);
        ctx.closePath();
        ctx.fill();
        // Luminous double-edged steel/gold blade
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(20, 0);
        ctx.lineTo(-8, -3.5);
        ctx.lineTo(-8, 3.5);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = p.color;
        ctx.fillRect(-10, -1, 22, 2);
        // Ornate crossguard & pommel
        ctx.fillStyle = p.trailColor;
        ctx.fillRect(-11, -8, 4, 16);
        ctx.fillRect(-19, -2, 8, 4);
        drawStarFlare(ctx, 19, 0, 7, '#ffffff', 0.25);
      } else if (p.shape === 'ofuda') {
        // Ornate paper talisman with glowing wake & vermilion border
        ctx.globalAlpha = 0.35;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.moveTo(-28, 0);
        ctx.lineTo(-6, -6);
        ctx.lineTo(-6, 6);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#090b12';
        ctx.fillRect(-10, -7, 20, 14);
        ctx.fillStyle = p.color;
        ctx.fillRect(-9, -6, 18, 12);
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-7.5, -4.5, 15, 9);
        ctx.fillStyle = '#7f1d1d';
        ctx.fillRect(-5, -1.5, 10, 3);
        ctx.fillRect(-1, -4, 2, 8);
      } else if (p.shape === 'shuriken') {
        ctx.rotate(now * 0.024);
        for (let k = 0; k < 4; k++) {
          const ka = (k * Math.PI) / 2;
          drawTaperedCrescent(ctx, 10, ka - 0.55, ka + 0.55, 6.2, 0.12, p.color, 6);
        }
        drawStarFlare(ctx, 0, 0, 8, '#ffffff', 0);
      } else if (p.shape === 'arrow') {
        // Tapered spirit arrow with glowing wings & crystal head
        ctx.globalAlpha = 0.38;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.moveTo(-36, 0);
        ctx.lineTo(-8, -4.5);
        ctx.lineTo(-8, 4.5);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.moveTo(-16, -6);
        ctx.lineTo(-8, 0);
        ctx.lineTo(-16, 6);
        ctx.lineTo(-11, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-12, -1.4, 22, 2.8);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(6, -5.5);
        ctx.lineTo(9, 0);
        ctx.lineTo(6, 5.5);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'petal') {
        // Luminous swirling sakura/spirit dart with tapered tail
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.moveTo(-24, 0);
        ctx.lineTo(0, -5);
        ctx.lineTo(0, 5);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(11, 0);
        ctx.quadraticCurveTo(0, -7.5, -9, -3.5);
        ctx.lineTo(-5, 0);
        ctx.lineTo(-9, 3.5);
        ctx.quadraticCurveTo(0, 7.5, 11, 0);
        ctx.closePath();
        ctx.fill();
        drawStarFlare(ctx, 4, 0, 5.5, '#ffffff', 0.3);
      } else {
        // Glowing spirit orb with aura & crisp star core
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = p.trailColor;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 1.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        drawStarFlare(ctx, 0, 0, p.radius * 1.15, '#ffffff', now * 0.008);
      }
      ctx.restore();
    }
  }

  // Sweeping Donghua/anime crescent sword slash ribbons, Sumi-e calligraphy cuts, Twin Cross, Spiral Lance, Sakuga FX!
  private renderSlashes(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const viewRight = left + this.viewW;
    const viewBottom = top + this.viewH;
    for (let idx = 0; idx < this.slashes.length; idx++) {
      const s = this.slashes[idx];
      const pad = s.radius + 52;
      if (s.x + pad < left || s.x - pad > viewRight || s.y + pad < top || s.y - pad > viewBottom) continue;
      const t = Math.max(0, s.life / s.maxLife);
      const inten = s.intensity ?? 1;

      // Self-transforming world-space VFX
      if (s.kind === 'tsukuyomi_eclipse') {
        drawTsukuyomiEclipse(ctx, s.x, s.y, s.radius, t);
        continue;
      }
      if (s.kind === 'sakuga' && s.fxStyle) {
        drawSakugaEffect(
          ctx,
          s.fxStyle,
          s.x,
          s.y,
          s.angle,
          s.radius,
          t,
          s.trailColor,
          s.secondaryColor ?? '#ffffff',
          inten
        );
        continue;
      }
      if (s.kind === 'sumi_slash') {
        drawSumiSlash(
          ctx,
          s.x,
          s.y,
          s.angle,
          s.radius,
          s.arc,
          t,
          s.trailColor,
          s.secondaryColor ?? s.color,
          s.accentColor ?? '#ffffff',
          s.variant ?? 0,
          s.polarity ?? 1,
          inten
        );
        continue;
      }
      if (s.kind === 'twin_cross') {
        drawTwinCrossSlash(
          ctx,
          s.x,
          s.y,
          s.angle,
          s.radius,
          t,
          s.trailColor,
          s.secondaryColor ?? s.color,
          s.accentColor ?? '#fde047',
          s.polarity ?? 1,
          inten
        );
        continue;
      }
      if (s.kind === 'spiral_lance') {
        drawSpiralLance(
          ctx,
          s.x,
          s.y,
          s.angle,
          s.radius,
          t,
          s.trailColor,
          s.secondaryColor ?? s.color,
          s.accentColor ?? '#fde047',
          inten
        );
        continue;
      }
      if (s.kind === 'hit_mark') {
        drawHitSlashMark(ctx, s.x, s.y, s.angle, s.radius, t, s.color);
        continue;
      }
      if (s.kind === 'kagune_lash') {
        drawKaguneLash(ctx, s.x, s.y, s.angle, s.radius, t, s.color, s.secondaryColor ?? '#fecdd3', s.accentColor ?? '#fde047', s.variant ?? 0);
        continue;
      }
      if (s.kind === 'zoltraak_beam') {
        drawZoltraakBeam(ctx, s.x, s.y, s.angle, s.radius, s.width ?? 18, t, s.color, s.secondaryColor ?? '#e0f2fe', s.accentColor ?? '#fde047');
        continue;
      }
      if (s.kind === 'judradjim_pillar') {
        drawJudradjimPillar(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#fef08a', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'astral_meteor') {
        drawAstralMeteor(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#bae6fd', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'great_wave') {
        drawGreatCleaveWave(ctx, s.x, s.y, s.angle, s.radius, t, s.color, s.secondaryColor ?? '#e0f2fe', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'domain_nova') {
        drawDomainNova(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#fde047', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'void_domain') {
        drawVoidDomain(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#c084fc', s.accentColor ?? '#fde047');
        continue;
      }
      if (s.kind === 'sakura_domain') {
        drawSakuraDomain(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#fbcfe8', s.accentColor ?? '#fde047');
        continue;
      }
      if (s.kind === 'portal_gate') {
        drawPortalGate(ctx, s.x, s.y, s.angle, 1.0, t, s.color, s.accentColor ?? '#fde047');
        continue;
      }
      if (s.kind === 'black_flash') {
        drawBlackFlashStrike(ctx, s.x, s.y, s.angle, s.radius, t, s.color, s.accentColor ?? '#fda4af');
        continue;
      }
      if (s.kind === 'judgment_cut') {
        drawJudgmentCutGrid(ctx, s.x, s.y, s.radius, t, s.color, s.trailColor, s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'malevolent_shrine') {
        drawMalevolentShrineDomain(ctx, s.x, s.y, s.radius, t);
        continue;
      }
      if (s.kind === 'excalibur_beam') {
        drawExcaliburBeam(ctx, s.x, s.y, s.angle, s.radius, s.width ?? 64, t);
        continue;
      }
      if (s.kind === 'bankai_storm') {
        drawBankaiBlossomStorm(ctx, s.x, s.y, s.radius, t);
        continue;
      }

      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = Math.pow(t, 0.65);

      if (s.kind === 'mandala_burst') {
        const r = s.radius * (0.3 + (1 - t) * 0.8);
        drawOrnateMagicCircle(ctx, r, (1 - t) * 2.2, s.trailColor, inten >= 4 ? '#fde047' : s.color, Math.pow(t, 0.55), 8);
        if (inten >= 4) {
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + (1 - t) * 1.1;
            drawStarFlare(ctx, Math.cos(a) * r * 1.05, Math.sin(a) * r * 1.05, 12 * t + 3, '#ffffff', a);
          }
        }
        drawStarFlare(ctx, 0, 0, r * 0.36 * t + 4, '#ffffff', (1 - t) * 3);
      } else if (s.kind === 'x_cleave') {
        const len = s.radius * (0.78 + (1 - t) * 0.52);
        const wOuter = (18 + inten * 3.5) * t;
        const wCore = (7 + inten * 1.2) * t;
        for (const diag of [-0.68, 0.68]) {
          ctx.save();
          ctx.rotate(diag);
          ctx.fillStyle = '#090b12';
          ctx.beginPath();
          ctx.moveTo(-len * 1.04, 0);
          ctx.lineTo(0, -wOuter * 1.25);
          ctx.lineTo(len * 1.04, 0);
          ctx.lineTo(0, wOuter * 1.25);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = s.trailColor;
          ctx.beginPath();
          ctx.moveTo(-len, 0);
          ctx.lineTo(0, -wOuter);
          ctx.lineTo(len, 0);
          ctx.lineTo(0, wOuter);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.moveTo(-len * 0.92, 0);
          ctx.lineTo(0, -wCore);
          ctx.lineTo(len * 0.92, 0);
          ctx.lineTo(0, wCore);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
        drawStarFlare(ctx, 0, 0, (24 + inten * 6) * t, '#ffffff', 0.4);
      } else if (s.kind === 'ring') {
        const r = s.radius * (0.38 + (1 - t) * 0.72);
        drawOrnateMagicCircle(ctx, r, (1 - t) * 1.8, s.trailColor, s.color, Math.pow(t, 0.58), 6);
      } else if (s.kind === 'thrust') {
        const len = s.radius * (0.88 + (1 - t) * 0.3);
        const w = (15 + inten * 2.8) * t;
        ctx.fillStyle = '#090b12';
        ctx.beginPath();
        ctx.moveTo(-18, -w * 1.28);
        ctx.lineTo(len * 1.04, 0);
        ctx.lineTo(-18, w * 1.28);
        ctx.lineTo(4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = s.trailColor;
        ctx.beginPath();
        ctx.moveTo(-16, -w);
        ctx.lineTo(len, 0);
        ctx.lineTo(-16, w);
        ctx.lineTo(6, 0);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-8, -w * 0.38);
        ctx.lineTo(len * 0.96, 0);
        ctx.lineTo(-8, w * 0.38);
        ctx.closePath();
        ctx.fill();
        drawStarFlare(ctx, len * 0.92, 0, 12 * t + 2, '#ffffff', 0);
      } else {
        const rOuter = s.radius * (0.94 + (1 - t) * 0.16);
        const startA = -s.arc * 0.5;
        const endA = s.arc * 0.5;
        const thick = (26 + inten * 4.8) * t;
        // Ink rim + tapered crescent ribbon + bright leading razor crest!
        drawTaperedCrescent(ctx, rOuter - 4, startA, endA, thick * 1.18, 0.14, '#090b12', 18);
        drawTaperedCrescent(ctx, rOuter, startA, endA, thick, 0.08, s.trailColor, 18);
        drawTaperedCrescent(ctx, rOuter + 3, startA + 0.08, endA - 0.08, thick * 0.52, -0.04, s.color, 16);
        drawTaperedCrescent(ctx, rOuter + 6, startA + 0.16, endA - 0.16, thick * 0.24, -0.18, '#ffffff', 14);
        if (inten >= 3) {
          ctx.globalAlpha = Math.pow(t, 0.8) * 0.7;
          drawTaperedCrescent(ctx, rOuter + 14 + (1 - t) * 18, startA + 0.12, endA - 0.12, thick * 0.26, 0, inten === 5 ? '#fde047' : s.color, 14);
        }
        drawStarFlare(ctx, rOuter + 6, 0, (10 + inten * 1.8) * t, '#ffffff', (1 - t) * 3);
      }
      ctx.restore();
    }
  }

  private renderLightnings(ctx: CanvasRenderingContext2D) {
    for (const l of this.lightnings) {
      const t = l.life / l.maxLife;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = t;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 6 * t;
      ctx.beginPath();
      for (let i = 0; i < l.points.length; i++) {
        const pt = l.points[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const prev = l.points[i - 1];
          const jx = Math.sin(l.seed + i * 17.3 + Math.floor(t * 6) * 9.1) * 16;
          const jy = Math.cos(l.seed + i * 13.7 + Math.floor(t * 6) * 7.4) * 16;
          ctx.lineTo((prev.x + pt.x) * 0.5 + jx, (prev.y + pt.y) * 0.5 + jy);
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.2 * t;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const minX = left - 36;
    const minY = top - 36;
    const right = left + this.viewW + 36;
    const bottom = top + this.viewH + 36;

    // Single-pass zero-GC partition (eliminates 3× full scans over MAX_PARTICLES!)
    const rainIdx = this.pRainIdx;
    const stdIdx = this.pStdIdx;
    const glowIdx = this.pGlowIdx;
    rainIdx.length = 0;
    stdIdx.length = 0;
    glowIdx.length = 0;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      if (p.x < minX || p.x > right || p.y < minY || p.y > bottom) continue;
      if (p.kind === 'rain') rainIdx.push(i);
      else if (p.kind === 'spark' || p.kind === 'ember') glowIdx.push(i);
      else stdIdx.push(i);
    }

    if (rainIdx.length === 0 && stdIdx.length === 0 && glowIdx.length === 0) return;

    // Batch all rain streaks into ONE single stroke call
    if (rainIdx.length > 0) {
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.54)';
      ctx.lineWidth = 1.4;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      for (let k = 0; k < rainIdx.length; k++) {
        const p = this.particles[rainIdx[k]];
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + p.vx * 0.032, p.y + p.vy * 0.032);
      }
      ctx.stroke();
    }

    // Standard petals, snow & smoke
    for (let k = 0; k < stdIdx.length; k++) {
      const p = this.particles[stdIdx[k]];
      ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.fillStyle = p.color;
      if (p.kind === 'petal') {
        const s = p.size;
        const wobble = Math.sin(p.life * 6) * s * 0.6;
        ctx.beginPath();
        ctx.moveTo(p.x - s, p.y + wobble);
        ctx.lineTo(p.x, p.y - s * 0.65);
        ctx.lineTo(p.x + s, p.y - wobble);
        ctx.lineTo(p.x, p.y + s * 0.65);
        ctx.closePath();
        ctx.fill();
      } else {
        const hs = p.size * 0.5;
        ctx.fillRect(p.x - hs, p.y - hs, p.size, p.size);
      }
    }

    // Luminous additive pass for sparks & embers (Donghua Ufotable glow pop!)
    if (glowIdx.length > 0) {
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < glowIdx.length; k++) {
        const p = this.particles[glowIdx[k]];
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.fillStyle = p.color;
        const s = p.size * (p.kind === 'ember' ? 1.15 : 1);
        const hs = s * 0.5;
        ctx.fillRect(p.x - hs, p.y - hs, s, s);
      }
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.globalAlpha = 1;
  }

  private renderLanternGlows(ctx: CanvasRenderingContext2D, left: number, top: number) {
    if (this.isMobileDevice && this.mobileQualityTier === 0) return;
    const now = this.renderNow * 0.005;
    const minX = left - 96;
    const minY = top - 96;
    const right = left + this.viewW + 96;
    const bottom = top + this.viewH + 96;
    ctx.globalCompositeOperation = 'lighter';
    this.forEachPropInRect(minX, minY, right, bottom, (p) => {
      if (p.kind !== 'lantern') return;
      if (p.x < minX || p.x > right || p.y < minY || p.y > bottom) return;
      const size = Math.round(108 + Math.sin(now + p.x * 0.05) * 8);
      const half = size >> 1;
      const spr =
        p.biome === 'marsh' || p.biome === 'snow'
          ? this.glowSpriteCyan
          : p.biome === 'volcanic'
          ? this.glowSpriteOrange
          : p.biome === 'eclipse'
          ? this.glowSpriteViolet
          : this.glowSprite;
      ctx.globalAlpha = 0.72 + Math.sin(now * 1.4 + p.y * 0.04) * 0.14;
      ctx.drawImage(spr, Math.round(p.x) - half, Math.round(p.y) - 14 - half, size, size);
    });
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }

  private renderFloatingTexts(ctx: CanvasRenderingContext2D) {
    if (this.texts.length === 0) return;
    ctx.textAlign = 'center';
    let lastFont = '';
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      const alpha = Math.max(0, Math.min(1, t.life / t.maxLife));
      const font = t.isCrit ? '700 18px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      if (font !== lastFont) {
        ctx.font = font;
        lastFont = font;
      }
      ctx.globalAlpha = alpha;
      const x = Math.round(t.x);
      const y = Math.round(t.y);
      if (t.isCrit) {
        const punch = t.life > t.maxLife * 0.78 ? 1.24 : 1.0;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.1);
        ctx.scale(t.scale * punch, t.scale * punch);
        ctx.fillStyle = '#080a12';
        ctx.fillText(t.text, 1.5, 1.5);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, 0, 0);
        ctx.restore();
      } else {
        ctx.fillStyle = '#080a12';
        ctx.fillText(t.text, x + 1, y + 1);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  private renderAtmosphere(ctx: CanvasRenderingContext2D) {
    // Stage sky tint wash + distant lightning flash during storms!
    ctx.fillStyle = this.stageDef.skyTint;
    ctx.fillRect(0, 0, this.viewW, this.viewH);

    // Subtle drifting Donghua moonlight god-ray diagonal veil
    const sway = Math.sin(this.renderNow * 0.00045) * 48;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(254, 240, 210, 0.025)';
    ctx.beginPath();
    ctx.moveTo(this.viewW * 0.14 + sway, 0);
    ctx.lineTo(this.viewW * 0.34 + sway, 0);
    ctx.lineTo(this.viewW * 0.08 + sway, this.viewH);
    ctx.lineTo(-this.viewW * 0.12 + sway, this.viewH);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(this.viewW * 0.62 - sway * 0.6, 0);
    ctx.lineTo(this.viewW * 0.78 - sway * 0.6, 0);
    ctx.lineTo(this.viewW * 0.52 - sway * 0.6, this.viewH);
    ctx.lineTo(this.viewW * 0.36 - sway * 0.6, this.viewH);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    if (this.lightningFlash > 0) {
      ctx.fillStyle = '#e0f2fe';
      ctx.globalAlpha = this.lightningFlash * 0.24;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      ctx.globalAlpha = 1;
    }

    // Silky pre-baked soft radial vignette (skipped on low-tier mobile to save full-screen fill-rate)
    if (this.vignetteCanvas && (!this.isMobileDevice || this.mobileQualityTier > 0)) {
      ctx.drawImage(this.vignetteCanvas, 0, 0);
    }
  }

  private renderSpeedLines(ctx: CanvasRenderingContext2D, alpha: number) {
    ctx.save();
    ctx.globalAlpha = alpha * 0.62;
    ctx.strokeStyle = '#ffffff';
    const cx = this.viewW * 0.5;
    const cy = this.viewH * 0.5;
    const maxR = Math.hypot(cx, cy);
    const spin = this.renderNow * 0.008;
    const count = 24;
    const step = (Math.PI * 2) / count;

    // Batch thin and thick speed lines into 2 stroke calls instead of 36 separate strokes
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      if (i % 3 === 0) continue;
      const a = i * step + spin;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const inner = maxR * (0.44 + ((i * 37) % 10) * 0.024);
      ctx.moveTo(cx + ca * inner, cy + sa * inner);
      ctx.lineTo(cx + ca * maxR, cy + sa * maxR);
    }
    ctx.stroke();

    ctx.lineWidth = 3.2;
    ctx.beginPath();
    for (let i = 0; i < count; i += 3) {
      const a = i * step + spin;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const inner = maxR * (0.42 + ((i * 37) % 10) * 0.024);
      ctx.moveTo(cx + ca * inner, cy + sa * inner);
      ctx.lineTo(cx + ca * maxR, cy + sa * maxR);
    }
    ctx.stroke();
    ctx.restore();
  }

  private renderWaypointIndicators(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const cx = this.viewW * 0.5;
    const cy = this.viewH * 0.5;
    const margin = 42;
    const right = left + this.viewW;
    const bottom = top + this.viewH;
    const pulse = 1 + Math.sin(this.renderNow * 0.009) * 0.12;

    const drawChevron = (tx: number, ty: number, color: string, label: string, size = 10) => {
      if (tx >= left + 24 && tx <= right - 24 && ty >= top + 24 && ty <= bottom - 24) return;
      const sx = tx - left;
      const sy = ty - top;
      const dx = sx - cx;
      const dy = sy - cy;
      const angle = Math.atan2(dy, dx);
      const maxX = Math.max(40, cx - margin);
      const maxY = Math.max(40, cy - margin);
      const t = Math.min(maxX / Math.max(1, Math.abs(dx)), maxY / Math.max(1, Math.abs(dy)));
      const ix = cx + dx * t;
      const iy = cy + dy * t;
      const distM = Math.round(Math.hypot(tx - this.px, ty - this.py) / 32);

      ctx.save();
      ctx.translate(ix, iy);
      ctx.save();
      ctx.rotate(angle);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = '#090b12';
      ctx.beginPath();
      ctx.moveTo(size + 3, 0);
      ctx.lineTo(-size, -size * 0.85);
      ctx.lineTo(-size * 0.45, 0);
      ctx.lineTo(-size, size * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(size, 0);
      ctx.lineTo(-size * 0.72, -size * 0.65);
      ctx.lineTo(-size * 0.25, 0);
      ctx.lineTo(-size * 0.72, size * 0.65);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.font = '700 10px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090b12';
      ctx.fillText(`${label} ${distM}m`, 1, size + 12);
      ctx.fillStyle = color;
      ctx.fillText(`${label} ${distM}m`, 0, size + 11);
      ctx.restore();
    };

    // 1. Uncollected Golden Treasure Chests (never miss an offscreen chest!)
    for (let i = 0; i < this.pickups.length; i++) {
      const p = this.pickups[i];
      if (p.kind === 'chest') {
        drawChevron(p.x, p.y, '#fde047', 'PETI', 11);
      }
    }

    // 2. Active Boss off-screen
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.isBoss && e.state !== 'ko') {
        drawChevron(e.x, e.y, '#fb7185', 'BOS', 12);
      }
    }

    // 3. Nearest Ready Healing Shrine when HP < 55%
    if (this.pHp / this.pStats.maxHp < 0.55) {
      let best: { x: number; y: number } | null = null;
      let bestD = Infinity;
      for (let i = 0; i < this.world.shrines.length; i++) {
        const s = this.world.shrines[i];
        if ((this.shrineCooldowns.get(s.id) ?? 0) > 0) continue;
        const d = Math.hypot(s.x - this.px, s.y - this.py);
        if (d < bestD) {
          bestD = d;
          best = s;
        }
      }
      if (best) drawChevron(best.x, best.y, '#6ee7b7', 'KUIL', 10);
    }
  }

  private renderMinimap(c: HTMLCanvasElement) {
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const w = c.width;
    const h = c.height;

    if (!this.minimapBase || this.minimapBase.width !== w || this.minimapBase.height !== h) {
      const base = document.createElement('canvas');
      base.width = w;
      base.height = h;
      const bctx = base.getContext('2d')!;
      bctx.fillStyle = '#090d16';
      bctx.fillRect(0, 0, w, h);
      const step = 3;
      const grid = this.world.terrainGrid;
      for (let my = 0; my < h; my += step) {
        const gy = Math.min(this.terrainRows - 1, Math.floor((my / h) * this.terrainRows));
        for (let mx = 0; mx < w; mx += step) {
          const gx = Math.min(this.terrainCols - 1, Math.floor((mx / w) * this.terrainCols));
          const idx = gy * this.terrainCols + gx;
          const b = this.biomeCache[idx] ?? 'shrine';
          const tid = grid[idx];
          if (tid === TERRAIN_ID.water) bctx.fillStyle = '#0c4a6e';
          else if (tid === TERRAIN_ID.shallow) bctx.fillStyle = '#0284c7';
          else if (tid === TERRAIN_ID.lava) bctx.fillStyle = '#dc2626';
          else if (tid === TERRAIN_ID.peak) bctx.fillStyle = '#64748b';
          else if (tid === TERRAIN_ID.plateau) bctx.fillStyle = BIOME_LABELS[b].floorAlt;
          else if (tid === TERRAIN_ID.bridge) bctx.fillStyle = '#a16207';
          else if (tid === TERRAIN_ID.sand) bctx.fillStyle = '#a89268';
          else bctx.fillStyle = BIOME_LABELS[b].floor;
          bctx.fillRect(mx, my, step, step);
        }
      }
      bctx.strokeStyle = 'rgba(203, 213, 225, 0.28)';
      bctx.lineWidth = 2;
      bctx.beginPath();
      bctx.moveTo(w / 2, 0);
      bctx.lineTo(w / 2, h);
      bctx.moveTo(0, h / 2);
      bctx.lineTo(w, h / 2);
      bctx.stroke();
      this.minimapBase = base;
    }

    ctx.drawImage(this.minimapBase, 0, 0);

    // Healing shrines (cyan dots)
    ctx.fillStyle = '#38bdf8';
    for (const s of this.world.shrines) {
      ctx.fillRect((s.x / WORLD_WIDTH) * w - 1.5, (s.y / WORLD_HEIGHT) * h - 1.5, 3, 3);
    }

    // 20 Boss Altars (crimson / emerald if cleared)
    for (const a of this.world.bossAltars) {
      const done = Boolean(this.save.defeatedBosses[`boss_${a.bossIndex.toString().padStart(2, '0')}`]);
      ctx.fillStyle = done ? '#34d399' : '#f43f5e';
      ctx.fillRect((a.x / WORLD_WIDTH) * w - 2, (a.y / WORLD_HEIGHT) * h - 2, 4, 4);
    }

    // Enemies
    ctx.fillStyle = '#fda4af';
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      if (e.isBoss) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc((e.x / WORLD_WIDTH) * w, (e.y / WORLD_HEIGHT) * h, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fda4af';
      } else {
        ctx.fillRect((e.x / WORLD_WIDTH) * w - 1, (e.y / WORLD_HEIGHT) * h - 1, 2, 2);
      }
    }

    // Player indicator
    const px = (this.px / WORLD_WIDTH) * w;
    const py = (this.py / WORLD_HEIGHT) * h;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(px, py, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

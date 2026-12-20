import { soundEngine } from './audio';
import {
  ACTIVE_SKILLS,
  BIOME_LABELS,
  BOSSES,
  GHOSTS,
  META_UPGRADES,
  STAGES,
  getBossByIndex,
  getCharacterById,
  getSkillById,
  getStageById,
  getWeaponById,
} from './catalog';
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
  getWeaponCooldownAtLevel,
  getXpToNextLevel,
  loadSave,
  persistSave,
  pickGhostPoolForRange,
  pickGhostPoolForTier,
  rollDraftChoices,
  unlockWeaponInSave,
} from './rules';
import {
  computeOrbitSlot,
  drawCelestialRibbons,
  drawDomainNova,
  drawGreatCleaveWave,
  drawJudradjimPillar,
  drawKaguneBackTentacles,
  drawKaguneLash,
  drawMageHalo,
  drawOrnateMagicCircle,
  drawPortalGate,
  drawRisingAuraWisps,
  drawSakugaEffect,
  drawStarFlare,
  drawTaperedCrescent,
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
  GamePhase,
  GhostDef,
  HudSkillState,
  HudSnapshot,
  PersistentSave,
  PlayerStatsSnapshot,
  StageDef,
  WeaponDef,
  WeaponEffect,
  WorldData,
  WorldProp,
} from './types';
import {
  WORLD_CENTER_X,
  WORLD_CENTER_Y,
  WORLD_HEIGHT,
  WORLD_TILE_SIZE,
  WORLD_WIDTH,
  generateWorld,
} from './world';

interface EnemyEntity {
  id: number;
  isBoss: boolean;
  isElite?: boolean;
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
  shape: 'ofuda' | 'shuriken' | 'arrow' | 'orb' | 'petal' | 'blade' | 'wave';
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
    | 'great_wave'
    | 'domain_nova'
    | 'portal_gate';
  intensity?: number;
  fxStyle?: SakugaFxStyle;
  secondaryColor?: string;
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

interface PsychicBladeState {
  x: number;
  y: number;
  angle: number;
  scale: number;
  trail: Array<{ x: number; y: number }>;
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

const MAX_PARTICLES = 520;
const PROP_BUCKET_SIZE = 512;
const MAX_SLASHES = 64;
const MAX_LIGHTNINGS = 16;
const MAX_FLOATING_TEXTS = 28;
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
  private waveTimer = 18;
  private stageKills = 0;
  private stageBossesDefeated = 0;
  private stageTransitionTimer = 0;
  private bossesDefeatedThisRun = 0;
  private stageBossDefeated = false;
  private draftChoices: DraftChoice[] = [];
  private chestRewards: ChestReward[] = [];
  private rerollsLeft = 3;
  private spawnTimer = 0.6;
  private pendingGhostSpawns: Array<{ x: number; y: number; tierOverride?: number; isElite?: boolean }> = [];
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
  private shrineCooldown = 0;

  // Performance caches (zero per-frame gradient/noise/bucket allocations!)
  private terrainCols = Math.ceil(WORLD_WIDTH / 64);
  private terrainRows = Math.ceil(WORLD_HEIGHT / 64);
  private biomeCache: BiomeId[] = [];
  private roadCache: Uint8Array = new Uint8Array(0);
  private propBucketCols = Math.ceil(WORLD_WIDTH / PROP_BUCKET_SIZE);
  private propBucketRows = Math.ceil(WORLD_HEIGHT / PROP_BUCKET_SIZE);
  private propBuckets: WorldProp[][] = [];
  private drawList: Array<{ y: number; prop: WorldProp | null; enemy: EnemyEntity | null; isPlayer: boolean }> = [];
  private renderNow = 0;
  private glowSprite: HTMLCanvasElement;
  private glowSpriteRose: HTMLCanvasElement;
  private glowSpriteCyan: HTMLCanvasElement;
  private minimapBase: HTMLCanvasElement | null = null;
  private minimapTimer = 0;

  constructor(
    canvas: HTMLCanvasElement,
    onHudUpdate: (snap: HudSnapshot) => void,
    onSaveUpdate: (save: PersistentSave) => void
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) throw new Error('Canvas2D context unavailable');
    this.ctx = ctx;
    this.onHudUpdate = onHudUpdate;
    this.onSaveUpdate = onSaveUpdate;

    this.save = loadSave();
    this.selectedCharacter = 'akari';
    this.save.selectedCharacter = 'akari';
    this.selectedStage = this.save.selectedStage;
    this.stageDef = getStageById(this.selectedStage);
    soundEngine.muted = this.save.muted;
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
    this.glowSprite = bakeGlow(251, 191, 36, 0.28, 0.11);
    this.glowSpriteRose = bakeGlow(244, 63, 94, 0.28, 0.1);
    this.glowSpriteCyan = bakeGlow(56, 189, 248, 0.26, 0.1);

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
      const rawDt = (ts - this.lastTs) / 1000;
      this.lastTs = ts;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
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
    this.minimapBase = null;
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

  public randomizeWorld() {
    this.worldSeed = Math.floor(Math.random() * 9999999) + 1;
    this.world = generateWorld(this.worldSeed, this.selectedStage);
    this.rebuildWorldCaches();
    if (this.phase === 'title') {
      this.seedAmbientTitleWisps();
    }
    this.showBanner('Dunia Baru Terbentuk', `Benih #${this.worldSeed % 10000} · ${this.stageDef.name}`, 2.0);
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

    this.kills = 0;
    this.runCoins = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.elapsed = 0;
    this.difficultyTier = Math.max(1, this.stageDef.recommendedTier);
    this.waveNumber = 1;
    this.stageWaveCount = 0;
    this.waveTimer = 18;
    this.stageKills = 0;
    this.stageBossesDefeated = 0;
    this.stageTransitionTimer = 0;
    this.bossesDefeatedThisRun = 0;
    this.stageBossDefeated = false;
    this.bossAutoSpawnedIndices.clear();
    this.ghostBiomePoolCache.clear();
    this.enemies = [];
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
    soundEngine.levelUp();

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

    this.spawnBurst(this.px, this.py, choice.accent, 26, 'spark');
    this.draftChoices = [];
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
    this.phase = 'playing';
    this.syncBodyState();
    this.emitHud();
  }

  private openChest() {
    soundEngine.bossDefeat();
    const rewards: ChestReward[] = [];
    const bonusCoins = Math.round((85 + this.waveNumber * 28) * this.pStats.coinMult * this.stageDef.coinMult);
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
        pick.bonusAreaPct = (pick.bonusAreaPct ?? 0) + 0.18;
        pick.bonusDamagePct = (pick.bonusDamagePct ?? 0) + 0.22;
        rewards.push({
          title: `Supercharge: ${def.name}`,
          description: '+18% Area & +22% Damage untuk build inti!',
          accent: '#38bdf8',
          kind: 'skill_level',
        });
      }
    }

    const heal = Math.round(this.pStats.maxHp * 0.35);
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + heal);
    this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
    rewards.push({
      title: `Pulih +${heal} HP`,
      description: 'Energi spiritual mengisi kembali tubuhmu.',
      accent: '#34d399',
      kind: 'heal',
    });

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
    soundEngine.ultimate();
    this.speedLinesTimer = 0.72;
    this.impactFrameMax = 0.085;
    this.impactFrameTimer = this.impactFrameMax;
    this.impactFrameX = this.px;
    this.impactFrameY = this.py;
    this.impactFrameAccent = '#f43f5e';
    this.screenFlash = 0.55;
    this.screenFlashColor = '#fda4af';
    this.trauma = Math.min(1, this.trauma + 0.85);
    this.hitstop = 0.075;
    this.pInvuln = Math.max(this.pInvuln, 1.0);
    this.showBanner('Tsukuyomi Cleave!', 'Tebasan Bulan Merah', 1.4);
    this.groundMarks.push({
      x: this.px,
      y: this.py + 4,
      angle: 0,
      radius: 175,
      color: '#f43f5e',
      life: 2.8,
      maxLife: 2.8,
      kind: 'scorch',
    });

    // Colossal Donghua sword storm + central celestial mandala burst
    this.slashes.push({
      x: this.px,
      y: this.py,
      angle: 0,
      arc: Math.PI * 2,
      radius: 300,
      life: 0.56,
      maxLife: 0.56,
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
      radius: 260,
      life: 0.36,
      maxLife: 0.36,
      color: '#ffffff',
      trailColor: '#f43f5e',
      kind: 'x_cleave',
      intensity: 5,
    });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      this.slashes.push({
        x: this.px + Math.cos(a) * 40,
        y: this.py + Math.sin(a) * 40,
        angle: a,
        arc: Math.PI * 0.9,
        radius: 220 + (i % 2) * 60,
        life: 0.38,
        maxLife: 0.38,
        color: i % 2 === 0 ? '#fde047' : '#fb7185',
        trailColor: '#e11d48',
        kind: 'crescent',
        intensity: 5,
      });
    }

    const activeWeapon = this.getActiveWeapon();
    const wLevel = this.save.weaponLevels[activeWeapon.id] ?? 1;
    for (const enemy of this.enemies) {
      if (enemy.state === 'ko') continue;
      const dist = Math.hypot(enemy.x - this.px, enemy.y - this.py);
      if (dist <= 390) {
        const { damage } = calculateAttackDamage(activeWeapon, wLevel, this.pStats, 0.01, 1.0);
        this.damageEnemy(enemy, Math.round(damage * 3.4), true, enemy.x - this.px, enemy.y - this.py, 360);
      }
    }
    this.spawnBurst(this.px, this.py, '#fde047', 40, 'spark');
    this.spawnBurst(this.px, this.py, '#fb7185', 32, 'petal');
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

  private spawnGhostAt(x: number, y: number, tierOverride?: number, isElite = false) {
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
    const hpScale = (1 + tierDelta * 0.16) * this.stageDef.enemyHpMult * (isElite ? 4.2 : 1);
    const maxHp = Math.round(def.hp * hpScale);

    this.enemies.push({
      id: this.nextEntityId++,
      isBoss: false,
      isElite,
      ascension,
      ghostDef: def,
      x: Math.max(120, Math.min(WORLD_WIDTH - 120, x)),
      y: Math.max(120, Math.min(WORLD_HEIGHT - 120, y)),
      vx: 0,
      vy: 0,
      hp: maxHp,
      ghostHp: maxHp,
      maxHp,
      radius: Math.round(14 * def.size * (isElite ? 1.48 : 1) * (1 + Math.min(0.24, ascension * 0.07))),
      speed: def.speed * Math.min(2.15, (1 + tierDelta * 0.025) * this.stageDef.enemySpeedMult) * (isElite ? 1.15 : 1),
      damage: Math.round(def.damage * (1 + tierDelta * 0.08) * this.stageDef.enemyDamageMult * (isElite ? 1.5 : 1)),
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
    const hpMult = Math.pow(1.62, ascension) * (1 + Math.max(0, this.difficultyTier - this.stageDef.recommendedTier) * 0.08);
    const speedMult = Math.min(1.85, 1 + ascension * 0.14);
    const dmgMult = Math.pow(1.32, ascension);
    const scaledHp = Math.round(boss.hp * hpMult);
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
      damage: Math.round(boss.damage * dmgMult),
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
    this.projectiles = [];
    this.telegraphs = [];
    this.lightnings = [];
    this.slashes = [];
    this.pickups = [];
    this.px = WORLD_CENTER_X;
    this.py = WORLD_CENTER_Y + 20;
    this.camX = this.px;
    this.camY = this.py;
    this.pInvuln = Math.max(this.pInvuln, 2.2);
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.round(this.pStats.maxHp * 0.35));
    this.stageWaveCount = 0;
    this.stageKills = 0;
    this.stageBossesDefeated = 0;
    this.stageBossDefeated = false;
    this.bossAutoSpawnedIndices.clear();
    this.waveTimer = 18;
    this.spawnTimer = 0.5;
    this.difficultyTier = Math.max(this.difficultyTier + 1, this.stageDef.recommendedTier);
    this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
    this.saveDirty = true;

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
      this.stageDef.subtitle,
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
    if (key === 'g') {
      this.summonBoss();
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
  };

  private bindEvents() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('mousemove', this.onMouseMove);
    this.canvas.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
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
    window.removeEventListener('mouseup', this.onMouseUp);
    window.removeEventListener('wheel', this.onWheel);
    window.removeEventListener('blur', this.onBlur);
    document.removeEventListener('visibilitychange', this.onBlur);
  }

  private handleResize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    this.viewW = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.viewH = Math.max(240, Math.round(rect.height || window.innerHeight));
    this.canvas.width = Math.round(this.viewW * dpr);
    this.canvas.height = Math.round(this.viewH * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.ctx.imageSmoothingEnabled = false;
  }

  private screenToWorld(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: this.camX - this.viewW / 2 + sx,
      y: this.camY - this.viewH / 2 + sy,
    };
  }

  private tryInteract() {
    // Check nearby healing shrine
    for (const s of this.world.shrines) {
      if (Math.hypot(this.px - s.x, this.py - s.y) < 75 && this.shrineCooldown <= 0) {
        this.pHp = this.pStats.maxHp;
        this.pGhostHp = this.pStats.maxHp;
        this.pSpirit = 100;
        this.shrineCooldown = 12;
        soundEngine.levelUp();
        this.spawnBurst(s.x, s.y, '#67e8f9', 26, 'spark');
        this.addFloatingText(this.px, this.py - 28, 'HP & SPIRIT PULIH!', '#6ee7b7', 1.25, false);
        this.emitHud();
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
    this.shrineCooldown = Math.max(0, this.shrineCooldown - dt);
    this.pInvuln = Math.max(0, this.pInvuln - dt);
    this.pHitFlash = Math.max(0, this.pHitFlash - dt);
    this.attackCooldown = Math.max(0, this.attackCooldown - dt);
    this.attackAnimTimer = Math.max(0, this.attackAnimTimer - dt);
    this.dashCd = Math.max(0, this.dashCd - dt);
    this.attackBuffer = Math.max(0, this.attackBuffer - dt);
    this.dashBuffer = Math.max(0, this.dashBuffer - dt);

    // Passive HP & Spirit regeneration
    this.pHp = Math.min(this.pStats.maxHp, this.pHp + this.pStats.hpRegen * dt);
    this.pGhostHp += (this.pHp - this.pGhostHp) * Math.min(1, dt * 4.5);
    this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + this.pStats.spiritRegen * dt);

    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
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

    // Vampire Survivors Wave Director: snappy 18s waves to climb Stage 1 -> 100+ relentlessly!
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.waveNumber += 1;
      this.stageWaveCount += 1;
      this.waveTimer = 18;
      const eliteAngle = Math.random() * Math.PI * 2;
      // Spawn stage final boss when this stage's target waves hit (avoid stacking elite + boss on the exact same frame)
      const hasActiveBoss = this.enemies.some((e) => e.isBoss && e.state !== 'ko');
      const spawningStageBoss = !hasActiveBoss && !this.stageBossDefeated && this.stageWaveCount >= this.stageDef.targetWaves;
      const burst = Math.min(18, 5 + this.stageWaveCount + Math.floor((this.stageDef.loopLevel ?? 0) * 1.2) + (this.stageDef.milestone === 'calamity' ? 4 : 0));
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
        this.showBanner(`Gelombang ${this.waveNumber}`, 'Yokai Elit muncul — jatuhkan Peti Pusaka!', 2.0);
      }
    }

    // Update uncapped progressive difficulty tier
    const newTier = Math.max(
      this.stageDef.recommendedTier,
      computeDifficultyTier(this.kills, this.elapsed, this.bossesDefeatedThisRun)
    );
    if (newTier > this.difficultyTier) {
      this.difficultyTier = newTier;
    }

    // Natural Boss Awakening per stage (snappy boss pacing for Stage 1 -> 100+!)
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
        ? 26 + Math.min(24, Math.floor(this.stageDef.id * 0.4))
        : (this.stageBossesDefeated + 1) * (18 + this.stageDef.id * 3);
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

    // Smooth damped camera tracking player
    const targetCamX = this.px;
    const targetCamY = this.py;
    this.camX += (targetCamX - this.camX) * Math.min(1, dt * 8.5);
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 8.5);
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
    let ix = 0;
    let iy = 0;
    if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
    if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
    if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
    if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
    const len = Math.hypot(ix, iy);
    if (len > 0) {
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
      const targetVx = ix * this.pStats.moveSpeed;
      const targetVy = iy * this.pStats.moveSpeed;
      this.pvx += (targetVx - this.pvx) * Math.min(1, dt * 16);
      this.pvy += (targetVy - this.pvy) * Math.min(1, dt * 16);
    }

    const oldX = this.px;
    const oldY = this.py;
    this.px += this.pvx * dt;
    this.py += this.pvy * dt;

    // Resolve world bounds & solid prop collisions
    this.px = Math.max(48, Math.min(WORLD_WIDTH - 48, this.px));
    this.py = Math.max(48, Math.min(WORLD_HEIGHT - 48, this.py));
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
      let bestDist = 640;
      for (const e of this.enemies) {
        if (e.state === 'ko') continue;
        const d = Math.hypot(e.x - this.px, e.y - this.py);
        if (d < bestDist) {
          bestDist = d;
          best = e;
        }
      }
      if (best) return Math.atan2(best.y - this.py, best.x - this.px);
    }
    if (this.pointerActive) {
      const w = this.screenToWorld(this.mouseScreenX, this.mouseScreenY);
      return Math.atan2(w.y - this.py, w.x - this.px);
    }
    return this.pFacing >= 0 ? 0 : Math.PI;
  }

  private findNearestEnemy(maxRange = 680, excludeIds?: Set<number>): EnemyEntity | null {
    let best: EnemyEntity | null = null;
    let bestDist = maxRange;
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      if (excludeIds && excludeIds.has(e.id)) continue;
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    return best;
  }

  private breakUrnsInRadius(cx: number, cy: number, radius: number) {
    const rPad = radius + 34;
    this.forEachPropInRect(cx - rPad, cy - rPad, cx + rPad, cy + rPad, (p) => {
      if (p.kind !== 'urn' || p.broken) return;
      if (Math.hypot(p.x - cx, p.y - cy) <= radius + p.radius + 10) {
        p.broken = true;
        this.spawnBurst(p.x, p.y - 6, '#fde68a', 10, 'spark');
        soundEngine.hit(false);
        const r = Math.random();
        if (r < 0.08) {
          this.pickups.push({ x: p.x, y: p.y, vx: 0, vy: -30, kind: 'magnet', value: 1, life: 45 });
        } else if (r < 0.14) {
          this.pickups.push({ x: p.x, y: p.y, vx: 0, vy: -30, kind: 'bomb', value: 1, life: 45 });
        } else if (r < 0.34) {
          this.pickups.push({ x: p.x, y: p.y, vx: 0, vy: -25, kind: 'heal', value: 30, life: 40 });
        } else {
          this.pickups.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 40, vy: -25, kind: 'coin', value: Math.round(18 * this.stageDef.coinMult), life: 40 });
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
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      const dist = Math.hypot(e.x - this.px, e.y - this.py);
      if (dist <= 620) {
        if (e.isBoss) {
          this.damageEnemy(e, Math.round(e.maxHp * 0.14), true, e.x - this.px, e.y - this.py, 120);
        } else {
          this.killEnemy(e);
        }
      }
    }
    this.showBanner('LEDakan SEGEL!', 'Seluruh yokai di sekitar lenyap!', 1.8);
  }

  // Vampire Survivors Auto-Cast Active Skills Engine (all 12 anime skills + Evolutions!)
  private updateActiveSkills(dt: number) {
    // Decay orbital hit cooldowns
    for (const [eid, cd] of this.orbitalHitTimers.entries()) {
      const next = cd - dt;
      if (next <= 0) this.orbitalHitTimers.delete(eid);
      else this.orbitalHitTimers.set(eid, next);
    }

    const synergy = computeBuildSynergy(this.activeSkills);
    for (const inst of this.activeSkills) {
      const def = getSkillById(inst.skillId);

      // Continuous orbiting saw/sword damage check!
      if (def.pattern === 'orbital_saws') {
        const count = getSkillCount(def, inst.level, inst.evolved, this.pStats.bonusProjectiles, inst.bonusCount ?? 0, synergy.extraCount);
        const orbitR = getSkillArea(def, inst.level, inst.evolved, this.pStats.areaMult, inst.bonusAreaPct ?? 0, synergy.areaMult);
        const dmg = Math.round(getSkillDamage(def, inst.level, inst.evolved, inst.bonusDamagePct ?? 0, synergy.dmgMult) * this.pStats.damageMult);
        const spd = inst.evolved ? 3.8 : 2.6;
        const baseT = this.psychicTime * spd;
        for (let b = 0; b < count; b++) {
          const a = baseT + (b / count) * Math.PI * 2;
          const bx = this.px + Math.cos(a) * orbitR;
          const by = this.py + Math.sin(a) * orbitR * 0.78 - 10;
          this.breakUrnsInRadius(bx, by, 24);
          for (const e of this.enemies) {
            if (e.state === 'ko' || this.orbitalHitTimers.has(e.id)) continue;
            if (Math.hypot(e.x - bx, e.y - by) <= e.radius + (inst.evolved ? 28 : 20)) {
              this.orbitalHitTimers.set(e.id, inst.evolved ? 0.2 : 0.34);
              const isCrit = Math.random() < this.pStats.critChance + 0.12;
              this.damageEnemy(e, isCrit ? Math.round(dmg * 1.6) : dmg, isCrit, e.x - this.px, e.y - this.py, 110);
            }
          }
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
    synergy = computeBuildSynergy(this.activeSkills)
  ) {
    const dmg = Math.round(getSkillDamage(def, inst.level, inst.evolved, inst.bonusDamagePct ?? 0, synergy.dmgMult) * this.pStats.damageMult);
    const area = getSkillArea(def, inst.level, inst.evolved, this.pStats.areaMult, inst.bonusAreaPct ?? 0, synergy.areaMult);
    const count = getSkillCount(def, inst.level, inst.evolved, this.pStats.bonusProjectiles, inst.bonusCount ?? 0, synergy.extraCount);
    const baseAngle = this.getAimAngle();

    switch (def.pattern) {
      case 'kagune_lash': {
        soundEngine.slash(0.78 + Math.random() * 0.2);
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
          });
          this.hitLineEnemies(this.px, this.py, a, len, 32, dmg, def.effect, inst.evolved ? 150 : 90);
          this.breakUrnsInRadius(this.px + Math.cos(a) * len * 0.6, this.py + Math.sin(a) * len * 0.6, 56);
        }
        break;
      }

      case 'zoltraak_beam': {
        soundEngine.shoot(0.65);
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
        for (let k = 0; k < this.enemies.length; k++) {
          const e = this.enemies[k];
          if (e.state !== 'ko' && Math.hypot(e.x - this.px, e.y - this.py) < 520) {
            liveEnemies.push(e);
          }
        }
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
        soundEngine.shoot(1.15);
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
            hitIds: new Set(),
            returning: false,
            angle: launchA,
            shape: 'blade',
          });
        }
        break;
      }

      case 'great_cleave': {
        soundEngine.slash(0.7);
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.72);
          this.projectiles.push({
            active: true,
            fromPlayer: true,
            x: this.px + Math.cos(a) * 26,
            y: this.py + Math.sin(a) * 26 - 10,
            vx: Math.cos(a) * (inst.evolved ? 470 : 410),
            vy: Math.sin(a) * (inst.evolved ? 470 : 410),
            radius: Math.max(40, area * 0.62),
            damage: dmg,
            isCrit: Math.random() < this.pStats.critChance + 0.12,
            life: inst.evolved ? 1.05 : 0.82,
            maxLife: inst.evolved ? 1.05 : 0.82,
            color: def.color,
            trailColor: def.secondaryColor,
            secondaryColor: def.accentColor,
            effect: def.effect,
            pierceLeft: 25,
            hitIds: new Set(),
            returning: false,
            angle: a,
            shape: 'wave',
          });
        }
        break;
      }

      case 'domain_nova': {
        soundEngine.slash(0.55);
        this.slashes.push({
          x: this.px,
          y: this.py - 8,
          angle: 0,
          arc: Math.PI * 2,
          radius: area,
          life: 0.48,
          maxLife: 0.48,
          color: def.color,
          trailColor: def.color,
          secondaryColor: def.secondaryColor,
          accentColor: def.accentColor,
          kind: 'domain_nova',
        });
        this.breakUrnsInRadius(this.px, this.py, area);
        for (const e of this.enemies) {
          if (e.state === 'ko') continue;
          const dx = e.x - this.px;
          const dy = e.y - this.py;
          const d = Math.hypot(dx, dy);
          if (d <= area + e.radius) {
            const isCrit = Math.random() < this.pStats.critChance + 0.12;
            const kb = def.effect === 'vortex' ? -150 : 120;
            this.damageEnemy(e, isCrit ? Math.round(dmg * 1.55) : dmg, isCrit, dx, dy, kb);
            if (def.effect === 'freeze') e.freezeTimer = 2.0;
            if (def.effect === 'burn') e.burnTimer = 2.8;
          }
        }
        break;
      }

      case 'homing_swarm': {
        soundEngine.shoot(1.3);
        for (let i = 0; i < count; i++) {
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
            hitIds: new Set(),
            returning: false,
            angle: a,
            shape: 'petal',
          });
        }
        break;
      }

      default: {
        soundEngine.slash(1.1);
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (count === 1 ? 0 : (i / (count - 1) - 0.5) * 0.55);
          this.slashes.push({
            x: this.px,
            y: this.py - 12,
            angle: a,
            arc: 0.4,
            radius: area * 1.2,
            life: 0.25,
            maxLife: 0.25,
            color: def.color,
            trailColor: def.secondaryColor,
            kind: 'thrust',
            intensity: inst.evolved ? 5 : 3,
          });
          this.hitLineEnemies(this.px, this.py, a, area * 1.2, 26, dmg, def.effect, 130);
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
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      const rx = e.x - ox;
      const ry = e.y - oy;
      const lx = rx * cos - ry * sin;
      const ly = rx * sin + ry * cos;
      if (lx >= -12 && lx <= length + e.radius && Math.abs(ly) <= halfWidth + e.radius) {
        const isCrit = Math.random() < this.pStats.critChance + 0.08;
        this.damageEnemy(e, isCrit ? Math.round(dmg * 1.55) : dmg, isCrit, rx, ry, knockback);
        if (effect === 'burn') e.burnTimer = 2.6;
        if (effect === 'freeze') e.freezeTimer = 2.0;
        if (effect === 'lifesteal') this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.max(1, Math.round(dmg * 0.04)));
        if (effect === 'lightning' && Math.random() < 0.35) this.triggerChainLightning(e, Math.round(dmg * 0.5), '#fde047');
      }
    }
  }

  private updatePendingImpacts(dt: number) {
    for (let i = this.pendingImpacts.length - 1; i >= 0; i--) {
      const imp = this.pendingImpacts[i];
      imp.life -= dt;
      if (imp.life <= 0) {
        this.slashes.push({
          x: imp.x,
          y: imp.y,
          angle: 0,
          arc: Math.PI * 2,
          radius: imp.radius,
          life: imp.isLightning ? 0.32 : 0.42,
          maxLife: imp.isLightning ? 0.32 : 0.42,
          color: imp.color,
          trailColor: imp.color,
          secondaryColor: imp.secondaryColor,
          accentColor: imp.accentColor,
          kind: 'judradjim_pillar',
        });
        this.spawnBurst(imp.x, imp.y, imp.accentColor, 18, imp.isLightning ? 'spark' : 'ember');
        this.trauma = Math.min(1, this.trauma + 0.14);
        this.breakUrnsInRadius(imp.x, imp.y, imp.radius);
        for (const e of this.enemies) {
          if (e.state === 'ko') continue;
          const d = Math.hypot(e.x - imp.x, e.y - imp.y);
          if (d <= imp.radius + e.radius) {
            const isCrit = Math.random() < this.pStats.critChance + 0.1;
            this.damageEnemy(e, isCrit ? Math.round(imp.damage * 1.6) : imp.damage, isCrit, e.x - imp.x, e.y - imp.y, 120);
            if (imp.effect === 'burn') e.burnTimer = 2.8;
            if (imp.effect === 'freeze') e.freezeTimer = 2.2;
          }
        }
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
    this.comboStep = (this.comboStep + 1) % 3;
    const isFinisher = this.comboStep === 2;
    this.attackAnimMax =
      weapon.family === 'katana'
        ? 0.25 + rank * 0.015
        : weapon.family === 'yari'
        ? 0.22 + rank * 0.015
        : weapon.family === 'bell'
        ? 0.28 + rank * 0.016
        : 0.19 + rank * 0.012;
    this.attackAnimTimer = this.attackAnimMax;
    this.attackSwingDir = this.comboStep % 2 === 0 ? 1 : -1;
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
    if (weapon.attackPattern === 'kagune_lash' || weapon.attackPattern === 'zoltraak_beam' || weapon.attackPattern === 'great_cleave') {
      const { damage, isCrit } = calculateAttackDamage(weapon, wLevel, this.pStats, Math.random(), 0.94 + Math.random() * 0.16);
      const areaReach = weapon.range * this.pStats.areaMult;
      if (weapon.attackPattern === 'kagune_lash') {
        soundEngine.slash(0.8);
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
          });
          this.hitLineEnemies(this.px, this.py, a, areaReach * 1.15, 28, damage, weapon.effect, weapon.knockback);
          this.breakUrnsInRadius(this.px + Math.cos(a) * areaReach * 0.6, this.py + Math.sin(a) * areaReach * 0.6, 52);
        }
        return;
      }
      if (weapon.attackPattern === 'zoltraak_beam') {
        soundEngine.shoot(0.68);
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
        soundEngine.slash(0.74);
        const waves = Math.min(5, Math.max(1, Math.ceil(totalCount * 0.6)));
        for (let i = 0; i < waves; i++) {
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
            hitIds: new Set(),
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
      soundEngine.slash(pitchVar);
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

      // Bespoke per-weapon SAKUGA signature strike VFX (all 30 weapons look truly distinct!)
      this.slashes.push({
        x: this.px + Math.cos(angle) * (weapon.family === 'bell' ? 0 : 14),
        y: this.py + Math.sin(angle) * (weapon.family === 'bell' ? 0 : 14) - 8,
        angle,
        arc,
        radius: reach * (weapon.family === 'yari' ? 1.08 : 1.02),
        life: (weapon.family === 'bell' ? 0.36 : 0.28) + rank * 0.03,
        maxLife: (weapon.family === 'bell' ? 0.36 : 0.28) + rank * 0.03,
        color: weapon.trailColor,
        trailColor: weapon.trailColor,
        secondaryColor: profile.secondaryColor,
        kind: 'sakuga',
        fxStyle: profile.fxStyle,
        intensity: rank,
      });

      // Primary telekinetic weapon strikes (staggered phantoms multiply with rarity!)
      for (let i = 0; i < totalCount; i++) {
        const offsetAngle =
          totalCount === 1 ? 0 : (i - (totalCount - 1) / 2) * (weapon.family === 'yari' ? 0.22 : 0.45);
        const a = angle + offsetAngle;
        this.slashes.push({
          x: this.px + Math.cos(a) * (weapon.family === 'bell' ? 0 : 12),
          y: this.py + Math.sin(a) * (weapon.family === 'bell' ? 0 : 12) - 8,
          angle: a,
          arc,
          radius: reach,
          life: (weapon.family === 'bell' ? 0.3 : 0.22) + rank * 0.025,
          maxLife: (weapon.family === 'bell' ? 0.3 : 0.22) + rank * 0.025,
          color: weapon.color,
          trailColor: weapon.trailColor,
          kind: weapon.family === 'bell' ? 'ring' : weapon.family === 'yari' ? 'thrust' : 'crescent',
          intensity: rank,
        });
      }

      // Rare+: secondary phantom echo slash!
      if (rank >= 2) {
        this.slashes.push({
          x: this.px + Math.cos(angle) * 20,
          y: this.py + Math.sin(angle) * 20 - 8,
          angle: angle + (this.attackSwingDir * 0.35),
          arc: arc * 0.9,
          radius: reach * 0.88,
          life: 0.2 + rank * 0.02,
          maxLife: 0.2 + rank * 0.02,
          color: '#ffffff',
          trailColor: weapon.color,
          kind: weapon.family === 'bell' ? 'mandala_burst' : weapon.family === 'yari' ? 'thrust' : 'crescent',
          intensity: rank,
        });
      }

      // Epic+: brutal cross-cleave impact flash at strike focal point!
      if (rank >= 3 && (isFinisher || rank >= 4)) {
        const fx = this.px + Math.cos(angle) * (reach * 0.62);
        const fy = this.py + Math.sin(angle) * (reach * 0.62) - 8;
        this.slashes.push({
          x: fx,
          y: fy,
          angle: angle + Math.PI * 0.15 * this.attackSwingDir,
          arc: Math.PI * 2,
          radius: reach * (0.48 + rank * 0.08),
          life: 0.24 + rank * 0.025,
          maxLife: 0.24 + rank * 0.025,
          color: weapon.color,
          trailColor: weapon.trailColor,
          kind: 'x_cleave',
          intensity: rank,
        });
      }

      // Legendary / Mythic: colossal expanding Bagua mandala shockwave & echoing blade storm!
      if (rank >= 4) {
        const mx = this.px + Math.cos(angle) * (weapon.family === 'bell' ? 0 : reach * 0.35);
        const my = this.py + Math.sin(angle) * (weapon.family === 'bell' ? 0 : reach * 0.35) - 4;
        this.slashes.push({
          x: mx,
          y: my,
          angle: angle,
          arc: Math.PI * 2,
          radius: reach * (rank === 5 ? 1.18 : 0.92),
          life: rank === 5 ? 0.44 : 0.34,
          maxLife: rank === 5 ? 0.44 : 0.34,
          color: weapon.color,
          trailColor: weapon.trailColor,
          kind: 'mandala_burst',
          intensity: rank,
        });
        // Extra sweeping phantom blade arcs framing the strike like Donghua sword domain!
        const extra = rank === 5 ? 2 : 1;
        for (let k = 0; k < extra; k++) {
          const sa = angle + (k === 0 ? -1 : 1) * (weapon.family === 'yari' ? 0.24 : 0.68);
          this.slashes.push({
            x: this.px + Math.cos(sa) * 18,
            y: this.py + Math.sin(sa) * 18 - 8,
            angle: sa,
            arc: Math.PI * (weapon.family === 'yari' ? 0.35 : 0.85),
            radius: reach * (1.06 + k * 0.1),
            life: 0.28 + k * 0.05,
            maxLife: 0.28 + k * 0.05,
            color: k % 2 === 0 ? '#fef08a' : weapon.color,
            trailColor: weapon.trailColor,
            kind: weapon.family === 'yari' ? 'thrust' : weapon.family === 'bell' ? 'ring' : 'crescent',
            intensity: rank,
          });
        }
      }

      // Common finisher: crisp spirit ripple ring so even starter weapons feel super satisfying!
      if (rank === 1 && isFinisher) {
        this.slashes.push({
          x: this.px + Math.cos(angle) * (reach * 0.45),
          y: this.py + Math.sin(angle) * (reach * 0.45) - 6,
          angle,
          arc: Math.PI * 2,
          radius: reach * 0.56,
          life: 0.24,
          maxLife: 0.24,
          color: '#ffffff',
          trailColor: weapon.trailColor,
          kind: 'ring',
          intensity: 2,
        });
      }

      // Check hits inside arc / ring
      for (const e of this.enemies) {
        if (e.state === 'ko') continue;
        const dx = e.x - this.px;
        const dy = e.y - this.py;
        const dist = Math.hypot(dx, dy);
        if (dist > reach + e.radius) continue;
        if (weapon.family !== 'bell') {
          const ea = Math.atan2(dy, dx);
          let diff = ea - angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          if (Math.abs(diff) > arc * 0.58 + (e.radius / Math.max(24, dist))) continue;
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
      }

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
    soundEngine.shoot(pitchVar);
    const spreadTotal = Math.min(0.95, 0.14 * (totalCount - 1));
    const shape: ProjectileEntity['shape'] =
      weapon.family === 'ofuda' ? 'ofuda' : weapon.family === 'shuriken' ? 'shuriken' : 'arrow';

    // Psychic casting rune ring + bespoke SAKUGA launch effect for ALL ranged weapons!
    const castX = this.px + Math.cos(angle) * 26;
    const castY = this.py + Math.sin(angle) * 26 - 14;
    this.slashes.push({
      x: castX,
      y: castY,
      angle,
      arc: Math.PI * 2,
      radius: weapon.id === 'wpn_25' ? 320 : 34 + rank * 16,
      life: 0.26 + rank * 0.035,
      maxLife: 0.26 + rank * 0.035,
      color: weapon.trailColor,
      trailColor: weapon.trailColor,
      secondaryColor: profile.secondaryColor,
      kind: 'sakuga',
      fxStyle: profile.fxStyle,
      intensity: rank,
    });
    if (rank >= 4) {
      this.slashes.push({
        x: castX,
        y: castY,
        angle,
        arc: Math.PI * 0.85,
        radius: 58 + rank * 14,
        life: 0.24,
        maxLife: 0.24,
        color: '#ffffff',
        trailColor: weapon.trailColor,
        kind: 'x_cleave',
        intensity: rank,
      });
    }

    for (let i = 0; i < totalCount; i++) {
      const offset = totalCount === 1 ? 0 : -spreadTotal / 2 + (i / (totalCount - 1)) * spreadTotal;
      const a = angle + offset;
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
        hitIds: new Set<number>(),
        returning: false,
        angle: a,
        shape,
      });
    }
    this.spawnBurst(castX, castY, weapon.trailColor, 5 + rank * 3, rank >= 4 ? 'ember' : 'spark');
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
    this.comboTimer = 2.6;
    this.pSpirit = Math.min(this.pMaxSpirit, this.pSpirit + (e.isBoss ? 3.5 : 2.2));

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
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + Math.max(1, Math.round(dmg * 0.06)));
          break;
        case 'lightning':
          this.triggerChainLightning(e, Math.round(dmg * 0.6), weapon.trailColor);
          break;
        case 'vortex':
          for (const other of this.enemies) {
            if (other.id === e.id || other.state === 'ko' || other.isBoss) continue;
            const d2 = Math.hypot(e.x - other.x, e.y - other.y);
            if (d2 < 140 && d2 > 4) {
              other.vx += ((e.x - other.x) / d2) * 180;
              other.vy += ((e.y - other.y) / d2) * 180;
            }
          }
          break;
        case 'nova':
          this.spawnBurst(e.x, e.y, weapon.trailColor, 14, 'ember');
          for (const other of this.enemies) {
            if (other.id === e.id || other.state === 'ko') continue;
            if (Math.hypot(e.x - other.x, e.y - other.y) < 92) {
              other.hp -= Math.round(dmg * 0.35);
              other.hitFlash = 0.06;
            }
          }
          break;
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
    const hit = new Set<number>([origin.id]);
    const points: Array<{ x: number; y: number }> = [{ x: origin.x, y: origin.y }];
    for (let bounce = 0; bounce < 3; bounce++) {
      let nearest: EnemyEntity | null = null;
      let bestD = 180;
      for (const other of this.enemies) {
        if (hit.has(other.id) || other.state === 'ko') continue;
        const d = Math.hypot(other.x - cur.x, other.y - cur.y);
        if (d < bestD) {
          bestD = d;
          nearest = other;
        }
      }
      if (!nearest) break;
      hit.add(nearest.id);
      nearest.hp -= dmg;
      nearest.hitFlash = 0.08;
      points.push({ x: nearest.x, y: nearest.y });
      if (nearest.hp <= 0) this.killEnemy(nearest);
      cur = nearest;
    }
    if (points.length >= 2) {
      this.lightnings.push({ points, life: 0.16, maxLife: 0.16, color });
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
      const bonusScore = e.bossDef.tier * 500 * (1 + (this.stageDef.loopLevel ?? 0));
      this.score += bonusScore;
      this.kills += 1;
      this.stageKills += 1;

      const coinGain = Math.round(e.bossDef.coins * this.pStats.coinMult * this.stageDef.coinMult);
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
      persistSave(this.save);
      this.onSaveUpdate({ ...this.save });

      this.gainXp(Math.round(e.bossDef.xp * (1 + (this.stageDef.loopLevel ?? 0) * 0.45)));
      this.spawnBurst(e.x, e.y, e.bossDef.accentColor, 42, 'spark');
      this.spawnBurst(e.x, e.y, '#fb7185', 26, 'petal');
      this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'chest', value: 1, life: 60 });
      this.pushPickup({ x: e.x + 28, y: e.y, vx: 20, vy: -20, kind: 'magnet', value: 1, life: 60 });
      this.showBanner(
        isStageFinal ? `STAGE ${this.stageDef.id} TAKLUK!` : `${e.bossDef.name} DIKALAHKAN!`,
        isStageFinal
          ? `Melaju ke Stage ${this.stageDef.id + 1} · Musuh lebih kuat!`
          : `+${coinGain} Magatama · Peti Pusaka & +1 Reroll!`,
        3.2
      );

      if (isStageFinal) {
        const clearBonus = 250 * this.stageDef.id;
        this.save.coins += clearBonus;
        this.runCoins += clearBonus;
        persistSave(this.save);
        this.onSaveUpdate({ ...this.save });
        this.stageTransitionTimer = 1.25;
      }
      this.emitHud();
      return;
    }

    if (e.ghostDef) {
      soundEngine.kill();
      this.kills += 1;
      this.stageKills += 1;
      const eliteBonus = e.isElite ? 6 : 1;
      this.score += (12 + e.ghostDef.tier * 8) * eliteBonus * Math.min(5, 1 + Math.floor(this.combo / 12));
      if (e.isElite && this.eliteHitstopCd <= 0) {
        this.hitstop = Math.max(this.hitstop, 0.024);
        this.eliteHitstopCd = 0.85;
      }
      this.spawnBurst(e.x, e.y, e.isElite ? '#fde047' : e.ghostDef.primaryColor, e.isElite ? 18 : 7, 'spark');
      if (e.isElite) this.spawnBurst(e.x, e.y, '#f43f5e', 12, 'petal');

      const prevCount = this.save.discoveredGhosts[e.ghostDef.id] ?? 0;
      this.save.discoveredGhosts[e.ghostDef.id] = prevCount + 1;
      this.saveDirty = true;

      // Drops: XP orb + Magatama coin + rare heal/magnet/bomb + Elite Treasure Chest!
      this.pushPickup({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 65,
        vy: (Math.random() - 0.5) * 65,
        kind: 'xp',
        value: Math.round(e.ghostDef.xp * (e.isElite ? 5 : 1)),
        life: 32,
      });
      if (e.isElite) {
        this.pushPickup({ x: e.x, y: e.y - 8, vx: 0, vy: -35, kind: 'chest', value: 1, life: 60 });
        if (Math.random() < 0.5) {
          this.pushPickup({ x: e.x + 20, y: e.y, vx: 20, vy: -20, kind: 'magnet', value: 1, life: 50 });
        }
        this.addFloatingText(e.x, e.y - 26, 'PETI PUSAKA!', '#fde047', 1.35, true);
      } else {
        if (Math.random() < 0.65) {
          this.pushPickup({
            x: e.x + (Math.random() - 0.5) * 14,
            y: e.y + (Math.random() - 0.5) * 14,
            vx: (Math.random() - 0.5) * 70,
            vy: (Math.random() - 0.5) * 70,
            kind: 'coin',
            value: Math.round(e.ghostDef.coins * this.pStats.coinMult * this.stageDef.coinMult),
            life: 28,
          });
        }
        const dropRoll = Math.random();
        if (dropRoll < 0.045) {
          this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'heal', value: 24, life: 28 });
        } else if (dropRoll < 0.056) {
          this.pushPickup({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'magnet', value: 1, life: 40 });
        } else if (dropRoll < 0.062) {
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
    this.pXp += amount * this.pStats.xpMult * this.stageDef.xpMult;
    const req = getXpToNextLevel(this.pLevel);
    if (this.pXp >= req) {
      this.pXp -= req;
      this.pLevel += 1;
      soundEngine.levelUp();
      this.spawnBurst(this.px, this.py, '#fde047', 28, 'spark');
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
      this.spawnGhostAt(q.x, q.y, q.tierOverride, q.isElite ?? false);
      pumped++;
    }

    let aliveNormal = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.isBoss && e.state !== 'ko') aliveNormal++;
    }
    const maxNormal = Math.min(108, Math.round((22 + this.stageWaveCount * 8 + this.difficultyTier * 2.2) * Math.min(2.4, this.stageDef.spawnRateMult)));
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && aliveNormal + this.pendingGhostSpawns.length < maxNormal) {
      const rate = Math.max(0.24, (1.15 - this.stageWaveCount * 0.06 - this.difficultyTier * 0.024) / this.stageDef.spawnRateMult);
      this.spawnTimer = rate;
      const count = Math.min(12, 2 + Math.floor(this.stageWaveCount * 0.65) + Math.floor(this.difficultyTier * 0.22));
      const eliteChance = Math.min(0.22, (this.stageWaveCount >= 2 ? 0.035 : 0.01) + (this.stageDef.loopLevel ?? 0) * 0.035);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = Math.max(this.viewW, this.viewH) * 0.5 + 75 + Math.random() * 140;
        const sx = this.px + Math.cos(a) * dist;
        const sy = this.py + Math.sin(a) * dist;
        if (i < 2) {
          this.spawnGhostAt(sx, sy, undefined, Math.random() < eliteChance);
        } else {
          this.pendingGhostSpawns.push({ x: sx, y: sy, isElite: Math.random() < eliteChance });
        }
      }
    }
  }

  private updateEnemies(dt: number) {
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
      hitIds: new Set(),
      returning: false,
      angle,
      shape: 'orb',
    });
  }

  private hurtPlayer(rawDmg: number, fromX: number, fromY: number) {
    if (this.pInvuln > 0 || this.defeatedLastBossDelay > 0) return;
    const dmg = Math.max(1, Math.round(rawDmg * (1 - this.pStats.armorPct)));
    this.pHp = Math.max(0, this.pHp - dmg);
    this.pInvuln = 0.72;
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
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
    this.save.bestKills = Math.max(this.save.bestKills, this.kills);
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
          this.projectiles.splice(i, 1);
          continue;
        }
        p.vx = (dx / d) * 560;
        p.vy = (dy / d) * 560;
      } else if (p.fromPlayer && pEffActive === 'homing') {
        let nearest: EnemyEntity | null = null;
        let bestD = 380;
        for (const e of this.enemies) {
          if (e.state === 'ko' || p.hitIds.has(e.id)) continue;
          const d = Math.hypot(e.x - p.x, e.y - p.y);
          if (d < bestD) {
            bestD = d;
            nearest = e;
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

      if (Math.random() < dt * 24) {
        this.spawnParticle(p.x, p.y, -p.vx * 0.08, -p.vy * 0.08, p.fromPlayer ? 3 : 2.5, p.trailColor, 0.16, 'spark');
      }

      if (p.fromPlayer) {
        if (p.shape === 'wave' || p.shape === 'blade') {
          this.breakUrnsInRadius(p.x, p.y, p.radius);
        }
        let destroyed = false;
        for (const e of this.enemies) {
          if (e.state === 'ko' || p.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
            p.hitIds.add(e.id);
            this.damageEnemy(e, p.damage, p.isCrit, p.vx, p.vy, p.weapon?.knockback ?? 90, p.weapon);

            if (pEffActive === 'split' && !p.returning) {
              for (const side of [-0.5, 0.5]) {
                const a = p.angle + side;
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
                  hitIds: new Set([e.id]),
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
        if (destroyed) this.projectiles.splice(i, 1);
      } else {
        if (Math.hypot(this.px - p.x, this.py - p.y) < 12 + p.radius) {
          this.hurtPlayer(p.damage, p.x, p.y);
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
      if (d < this.pStats.magnetRange && d > 1) {
        const pull = 360 + (1 - d / this.pStats.magnetRange) * 280;
        p.vx += (dx / d) * pull * dt * 6;
        p.vy += (dy / d) * pull * dt * 6;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.08, dt);
      p.vy *= Math.pow(0.08, dt);

      if (d < 26) {
        soundEngine.pickup();
        if (p.kind === 'xp') {
          this.gainXp(p.value);
        } else if (p.kind === 'coin') {
          this.runCoins += p.value;
          this.save.coins += p.value;
          this.saveDirty = true;
        } else if (p.kind === 'heal') {
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + p.value);
          this.addFloatingText(this.px, this.py - 20, `+${p.value} HP`, '#6ee7b7', 1.0, false);
        } else if (p.kind === 'magnet') {
          // Pull every single XP & coin orb on the map straight into the hunter!
          for (const other of this.pickups) {
            if (other.kind === 'xp' || other.kind === 'coin') {
              const odx = this.px - other.x;
              const ody = this.py - other.y;
              const od = Math.max(1, Math.hypot(odx, ody));
              other.vx = (odx / od) * 900;
              other.vy = (ody / od) * 900;
              other.x = this.px + (Math.random() - 0.5) * 80;
              other.y = this.py + (Math.random() - 0.5) * 80;
            }
          }
          this.addFloatingText(this.px, this.py - 28, 'MAGNET ROH!', '#38bdf8', 1.25, true);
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
    if (this.slashes.length > MAX_SLASHES) {
      this.slashes.splice(0, this.slashes.length - MAX_SLASHES);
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

    const rate = weather === 'rain_storm' ? 0.015 : weather === 'blizzard' ? 0.028 : 0.065;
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
        if (Math.random() < 0.45) {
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
    for (let i = 0; i < count; i++) {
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
    const nearShrine = this.world.shrines.some((s) => Math.hypot(this.px - s.x, this.py - s.y) < 75);
    const nearAltar = this.world.bossAltars.find((a) => Math.hypot(this.px - a.x, this.py - a.y) < 95);
    let aliveEnemies = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      if (this.enemies[i].state !== 'ko') aliveEnemies++;
    }

    const synergy = computeBuildSynergy(this.activeSkills);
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
      difficultyTier: this.difficultyTier,
      waveNumber: this.waveNumber,
      biome: this.world.getBiomeAt(this.px, this.py),
      elapsed: this.elapsed,
      activeSlot: this.activeSlot,
      equippedSlots: [...this.save.equippedSlots],
      activeSkills: hudSkills,
      autoAttack: this.autoAttack,
      dashReadyRatio: Math.max(0, Math.min(1, 1 - this.dashCd / Math.max(0.1, this.pStats.dashCooldown))),
      ultReady: this.pSpirit >= 100,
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
      nearAltarBossIndex: nearAltar?.bossIndex ?? null,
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
    this.renderPickups(ctx);
    this.renderAfterimages(ctx);
    this.renderDepthSortedWorld(ctx, left, top);
    this.renderProjectiles(ctx);
    this.renderSlashes(ctx);
    this.renderLightnings(ctx);
    this.renderParticles(ctx);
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

    // Low-HP crimson peripheral danger pulse (zero per-frame radial gradient!)
    if (this.phase === 'playing' && this.pHp / this.pStats.maxHp < 0.3) {
      const pulse = 0.2 + Math.sin(this.renderNow * 0.008) * 0.08;
      ctx.globalAlpha = pulse;
      ctx.fillStyle = '#be123c';
      ctx.fillRect(0, 0, this.viewW, 28);
      ctx.fillRect(0, this.viewH - 28, this.viewW, 28);
      ctx.fillRect(0, 28, 28, this.viewH - 56);
      ctx.fillRect(this.viewW - 28, 28, 28, this.viewH - 56);
      ctx.globalAlpha = 1;
    }

    // Live minimap canvas draw throttled at ~10 Hz
    if (this.minimapCanvas && this.phase === 'playing') {
      this.minimapTimer -= 0.016;
      if (this.minimapTimer <= 0) {
        this.minimapTimer = 0.1;
        this.renderMinimap(this.minimapCanvas);
      }
    }
  }

  private renderTerrain(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const ts = WORLD_TILE_SIZE * 2; // 64px terrain blocks for silky smooth 60fps
    const startX = Math.floor(left / ts) * ts;
    const startY = Math.floor(top / ts) * ts;
    const endX = left + this.viewW + ts;
    const endY = top + this.viewH + ts;

    for (let y = startY; y < endY; y += ts) {
      const gy = Math.floor(y / ts);
      if (gy < 0 || gy >= this.terrainRows) continue;
      for (let x = startX; x < endX; x += ts) {
        const gx = Math.floor(x / ts);
        if (gx < 0 || gx >= this.terrainCols) continue;
        const idx = gy * this.terrainCols + gx;
        const biome = this.biomeCache[idx];
        const road = this.roadCache[idx] === 1;
        const h = ((gx * 73856093) ^ (gy * 19349663)) & 31;

        if (road) {
          ctx.fillStyle = (h & 3) === 0 ? '#413e4a' : '#3a3843';
          ctx.fillRect(x, y, ts, ts);
          ctx.fillStyle = 'rgba(255,255,255,0.035)';
          ctx.fillRect(x + 6, y + 6, ts - 12, 2);
          ctx.fillStyle = 'rgba(0,0,0,0.16)';
          ctx.fillRect(x, y + ts - 2, ts, 2);
          ctx.fillRect(x + ts - 2, y, 2, ts);
        } else {
          ctx.fillStyle = BIOME_LABELS[biome].floor;
          ctx.fillRect(x, y, ts, ts);
          // Organic dithered ground patches (no harsh chessboard!)
          if (h > 22) {
            ctx.fillStyle = BIOME_LABELS[biome].floorAlt;
            ctx.fillRect(x + ((h * 5) % 24), y + ((h * 7) % 24), 30, 22);
          } else if (h < 7) {
            ctx.fillStyle = 'rgba(0,0,0,0.12)';
            ctx.fillRect(x + ((h * 9) % 26), y + ((h * 11) % 26), 24, 18);
          }
          if (h > 15) {
            ctx.fillStyle =
              biome === 'shrine'
                ? 'rgba(251, 113, 133, 0.34)'
                : biome === 'autumn'
                ? 'rgba(249, 115, 22, 0.36)'
                : biome === 'eclipse'
                ? 'rgba(192, 132, 252, 0.28)'
                : biome === 'snow'
                ? 'rgba(224, 242, 254, 0.3)'
                : biome === 'volcanic'
                ? 'rgba(251, 146, 60, 0.32)'
                : biome === 'marsh'
                ? 'rgba(94, 234, 212, 0.22)'
                : 'rgba(134, 239, 172, 0.22)';
            ctx.fillRect(x + ((h * 11) % 44), y + ((h * 17) % 44), 5, 3);
            ctx.fillRect(x + ((h * 7) % 48), y + ((h * 13) % 48), 4, 3);
          }
          if (biome === 'eclipse' && h === 29) {
            ctx.strokeStyle = 'rgba(192, 132, 252, 0.24)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 16, y + 16, 32, 32);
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
      if (p.kind !== 'pond' && p.kind !== 'boss_altar' && p.kind !== 'lava_crack') return;
      if (p.x < left - 140 || p.x > right || p.y < top - 140 || p.y > bottom) return;
      if (p.kind === 'pond') {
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
    for (const t of this.telegraphs) {
      const progress = Math.max(0, Math.min(1, 1 - t.life / t.maxLife));
      ctx.save();
      if (t.kind === 'line') {
        ctx.translate(t.x, t.y);
        ctx.rotate(t.angle);
        ctx.fillStyle = 'rgba(244, 63, 94, 0.22)';
        ctx.fillRect(0, -t.radius * 0.5, t.length, t.radius);
        ctx.strokeStyle = t.color;
        ctx.lineWidth = 2;
        ctx.strokeRect(0, -t.radius * 0.5, t.length * progress, t.radius);
      } else {
        ctx.strokeStyle = t.color;
        ctx.lineWidth = t.kind === 'ring' ? 4 : 2.5;
        ctx.fillStyle = t.color;
        ctx.globalAlpha = 0.14 + progress * 0.24;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius * progress, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.9;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    // Telegraph circles for pending Judradjim / Meteor impacts
    for (const imp of this.pendingImpacts) {
      const progress = Math.max(0, Math.min(1, 1 - imp.life / imp.maxLife));
      ctx.save();
      ctx.strokeStyle = imp.accentColor;
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(imp.x, imp.y, imp.radius, imp.radius * 0.56, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = imp.color;
      ctx.globalAlpha = 0.14 + progress * 0.22;
      ctx.beginPath();
      ctx.ellipse(imp.x, imp.y, imp.radius * progress, imp.radius * 0.56 * progress, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  private renderPickups(ctx: CanvasRenderingContext2D) {
    const now = performance.now();
    const bob = Math.sin(now * 0.008) * 3;
    for (const p of this.pickups) {
      ctx.save();
      if (p.kind === 'xp') {
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(p.x - 4, p.y - 4 + bob, 8, 8);
        ctx.fillStyle = '#e0f2fe';
        ctx.fillRect(p.x - 2, p.y - 2 + bob, 4, 4);
      } else if (p.kind === 'coin') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(p.x - 1, p.y - 1 + bob, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'magnet') {
        const pulse = 1 + Math.sin(now * 0.012) * 0.18;
        ctx.translate(p.x, p.y + bob);
        ctx.scale(pulse, pulse);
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
      } else if (p.kind === 'bomb') {
        ctx.fillStyle = '#991b1b';
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(p.x - 2, p.y - 12 + bob, 4, 5);
      } else if (p.kind === 'chest') {
        // Ornate golden spirit treasure chest with beacon aura!
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.72)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y + bob, 16 + Math.sin(now * 0.01) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#78350f';
        ctx.fillRect(p.x - 11, p.y - 7 + bob, 22, 15);
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(p.x - 11, p.y - 7 + bob, 22, 4);
        ctx.fillRect(p.x - 3, p.y - 3 + bob, 6, 6);
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(p.x - 11, p.y - 7 + bob, 22, 15);
      } else {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(p.x - 6, p.y - 3 + bob, 12, 6);
        ctx.fillRect(p.x - 3, p.y - 6 + bob, 6, 12);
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
      ctx.globalAlpha = ratio * 0.42;
      ctx.translate(a.x, a.y);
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
    list.length = 0;
    const right = left + this.viewW + 120;
    const bottom = top + this.viewH + 120;

    // World Props via 512x512 spatial buckets (skip flat ground decals & broken urns)
    this.forEachPropInRect(left - 120, top - 120, right, bottom, (p) => {
      if (p.kind === 'pond' || p.kind === 'boss_altar' || p.kind === 'lava_crack') return;
      if (p.kind === 'urn' && p.broken) return;
      if (p.x < left - 120 || p.x > right || p.y < top - 120 || p.y > bottom) return;
      list.push({
        y: p.y + (p.kind === 'torii' ? 18 : 0),
        prop: p,
        enemy: null,
        isPlayer: false,
      });
    });

    // Enemies (80 Ghosts & 20 Colossal Bosses!)
    const eRight = left + this.viewW + 240;
    const eBottom = top + this.viewH + 240;
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e.x < left - 240 || e.x > eRight || e.y < top - 240 || e.y > eBottom) continue;
      list.push({ y: e.y, prop: null, enemy: e, isPlayer: false });
    }

    // Player Hunter (Akari)
    if (this.phase !== 'title') {
      list.push({ y: this.py, prop: null, enemy: null, isPlayer: true });
    }

    list.sort((a, b) => a.y - b.y);
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item.isPlayer) {
        this.drawPlayer(ctx);
      } else if (item.enemy) {
        this.drawEnemy(ctx, item.enemy);
      } else if (item.prop) {
        const p = item.prop;
        const spriteKey = p.kind === 'tree' ? `tree_${p.biome}` : p.kind;
        const sprite = this.atlas.props.get(spriteKey) ?? this.atlas.props.get('rock');
        if (!sprite) continue;
        const scale = p.kind === 'torii' ? 2.4 : p.kind === 'urn' ? 1.5 : 2.0;
        const w = sprite.width * scale;
        const h = sprite.height * scale;
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, w * 0.28, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(sprite, Math.round(p.x - w / 2), Math.round(p.y - h + 8), Math.round(w), Math.round(h));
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
        trail: [],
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

      // Motion ribbon trail points
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > maxTrail) {
        b.trail.splice(0, b.trail.length - maxTrail);
      }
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

      // Tapered luminous Donghua motion ribbon trail following every levitating blade!
      if (b.trail.length >= 2) {
        ctx.save();
        for (let t = 1; t < b.trail.length; t++) {
          const frac = t / b.trail.length;
          const p0 = b.trail[t - 1];
          const p1 = b.trail[t];
          ctx.globalAlpha = frac * (attacking ? 0.62 : 0.24) * (isLead ? 1 : 0.72);
          ctx.strokeStyle = frac > 0.72 && attacking ? '#ffffff' : weapon.trailColor;
          ctx.lineWidth = (attacking ? 5 + rank * 1.4 : 2 + rank * 0.6) * frac;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();
        }
        ctx.restore();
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
    let hasKagune = false;
    let kaguneSkill: ActiveSkillInstance | undefined;
    let hasMageSkill = false;
    for (let i = 0; i < this.activeSkills.length; i++) {
      const sk = this.activeSkills[i];
      const pat = getSkillById(sk.skillId).pattern;
      if (pat === 'kagune_lash') {
        hasKagune = true;
        kaguneSkill = sk;
      } else if (pat === 'zoltraak_beam' || pat === 'judradjim_storm') {
        hasMageSkill = true;
      }
    }

    // 1. Ground psychic Bagua circle directly on the floor under Akari!
    if (!dead) {
      this.drawPsychicCircle(ctx, Math.round(this.px), Math.round(this.py + 5), 26 + rank * 6.5, activeWeapon, false, now);
    }

    // 2. Dynamic back halo (Frieren-style ornate seal when Akari equips mage skills, or weapon rank >= 2!)
    if (!dead && hasMageSkill) {
      drawMageHalo(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.psychicTime,
        '#38bdf8',
        '#fde047',
        this.attackAnimTimer > 0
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
        this.attackAnimTimer > 0,
        '#be123c',
        '#fb7185'
      );
    }

    // 2b. Dual celestial flowing silk ribbons ("hagoromo") behind hero shoulders!
    if (!dead && this.selectedCharacter !== 'kagune') {
      drawCelestialRibbons(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.pvx,
        this.pvy,
        this.psychicTime,
        this.selectedCharacter === 'kuro' ? '#e11d48' : profile.ribbonColor,
        this.selectedCharacter === 'sylpha' ? '#fef08a' : profile.secondaryColor,
        rank,
        this.attackAnimTimer > 0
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
      ctx.save();
      ctx.translate(0, hoverBob);
      ctx.scale((flipX ? -1 : 1) * this.pSquashX, this.pSquashY);
      ctx.drawImage(sheet, col * 112, row * 128, 112, 128, -drawW / 2, -drawH + 10, drawW, drawH);
      ctx.restore();
    } else {
      const frames = this.atlas.characterFrames[this.selectedCharacter] ?? this.atlas.playerFrames;
      const frameIdx = moving ? (Math.floor(this.pAnimDist / 26) % 2 === 0 ? 1 : 2) : 0;
      const sprite = frames[frameIdx] ?? frames[0];
      ctx.save();
      ctx.translate(0, hoverBob);
      ctx.scale(this.pFacing * this.pSquashX * 2.15, this.pSquashY * 2.15);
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
        this.selectedCharacter === 'kagune' ? '#f43f5e' : activeWeapon.trailColor,
        charDef.accentColor,
        rank
      );
    }

    // 5. Continuous orbiting active skills (ornate spinning Chakra Glaive blades!)
    if (!dead) {
      const synergy = computeBuildSynergy(this.activeSkills);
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
    const floatBob = Math.sin(this.renderNow * 0.005 + e.animSeed) * (e.isBoss ? 8 : 4);
    ctx.save();
    ctx.translate(Math.round(e.x), Math.round(e.y));

    const koRatio = e.state === 'ko' ? Math.max(0, e.koTimer / (e.isBoss ? 0.65 : 0.28)) : 1;
    if (e.state === 'ko') {
      ctx.globalAlpha = koRatio;
      ctx.rotate((1 - koRatio) * (e.isBoss ? 0.5 : 1.1) * e.facing);
    }

    // Contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.ellipse(0, e.isBoss ? 18 : 6, e.radius * 0.95, e.radius * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();

    if (e.isBoss && e.bossDef) {
      // Dramatic boss aura ring pulsing beneath colossal boss!
      const pulse = 1 + Math.sin(this.renderNow * 0.007) * 0.08;
      ctx.save();
      ctx.strokeStyle = e.phase === 3 ? '#f43f5e' : e.phase === 2 ? '#fb923c' : e.bossDef.accentColor;
      ctx.lineWidth = e.phase >= 2 ? 4 : 2.5;
      ctx.globalAlpha = 0.65 * koRatio;
      ctx.beginPath();
      ctx.arc(0, 6, e.radius * 1.18 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      const sprite = this.atlas.getBossSprite(e.bossDef);
      const drawScale = e.bossDef.scale * 0.96;
      ctx.save();
      ctx.translate(0, floatBob - 28);
      ctx.scale(e.facing * drawScale, drawScale);
      ctx.drawImage(sprite, -28, -32);
      if (e.hitFlash > 0 || e.state === 'windup') {
        ctx.globalAlpha = e.hitFlash > 0 ? 0.55 : 0.25;
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.bossDef.accentColor;
        ctx.fillRect(-20, -24, 40, 40);
      }
      ctx.restore();
    } else if (e.ghostDef) {
      const asc = e.ascension ?? 0;
      if (e.isElite || asc > 0) {
        const pulse = 1 + Math.sin(this.renderNow * 0.01 + e.animSeed) * 0.1;
        const auraColor = e.isElite
          ? '#fde047'
          : asc === 1
          ? '#c084fc'
          : asc === 2
          ? '#f43f5e'
          : '#fde047';
        if (e.isElite) {
          ctx.drawImage(this.glowSprite, -e.radius * 2.1, -e.radius * 2.1 + 4, e.radius * 4.2, e.radius * 4.2);
        }
        ctx.save();
        ctx.strokeStyle = auraColor;
        ctx.lineWidth = e.isElite ? 2.6 : 1.7;
        ctx.globalAlpha = (e.isElite ? 0.85 : 0.6) * koRatio;
        ctx.beginPath();
        ctx.arc(0, 4, e.radius * (e.isElite ? 1.18 : 1.05) * pulse, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      const sprite = this.atlas.getGhostSprite(e.ghostDef);
      const ascScale = 1 + Math.min(0.24, asc * 0.07);
      const drawScale = e.ghostDef.size * (e.isElite ? 2.3 : 1.65) * ascScale;
      ctx.save();
      ctx.translate(0, floatBob - 8);
      ctx.scale(e.facing * drawScale, drawScale);
      ctx.drawImage(sprite, -14, -14);
      if (e.hitFlash > 0 || e.freezeTimer > 0 || e.state === 'windup') {
        ctx.globalAlpha = e.hitFlash > 0 ? 0.6 : 0.28;
        ctx.fillStyle = e.hitFlash > 0 ? '#ffffff' : e.freezeTimer > 0 ? '#67e8f9' : '#fda4af';
        ctx.fillRect(-10, -10, 20, 20);
      }
      ctx.restore();

      // Compact enemy HP bar when damaged or Elite
      if ((e.hp < e.maxHp || e.isElite) && e.state !== 'ko') {
        const bw = e.isElite ? 44 : 32;
        ctx.fillStyle = 'rgba(9, 11, 18, 0.85)';
        ctx.fillRect(-bw / 2 - 1, -e.radius - 18, bw + 2, 5);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-bw / 2, -e.radius - 17, Math.max(0, (e.ghostHp / e.maxHp) * bw), 3);
        ctx.fillStyle = e.isElite ? '#fde047' : '#f43f5e';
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
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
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

  // Sweeping Donghua/anime crescent sword slash ribbons, X-cleaves, Sakuga FX, Kagune, Zoltraak & Domain Novas!
  private renderSlashes(ctx: CanvasRenderingContext2D) {
    for (const s of this.slashes) {
      const t = Math.max(0, s.life / s.maxLife);
      const inten = s.intensity ?? 1;

      // Self-transforming world-space VFX (fixes previous double-translate/rotate bug!)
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
      if (s.kind === 'kagune_lash') {
        drawKaguneLash(ctx, s.x, s.y, s.angle, s.radius, t, s.color, s.secondaryColor ?? '#fecdd3', s.accentColor ?? '#fde047');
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
      if (s.kind === 'great_wave') {
        drawGreatCleaveWave(ctx, s.x, s.y, s.angle, s.radius, t, s.color, s.secondaryColor ?? '#e0f2fe', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'domain_nova') {
        drawDomainNova(ctx, s.x, s.y, s.radius, t, s.color, s.secondaryColor ?? '#fde047', s.accentColor ?? '#ffffff');
        continue;
      }
      if (s.kind === 'portal_gate') {
        drawPortalGate(ctx, s.x, s.y, s.angle, 1.0, t, s.color, s.accentColor ?? '#fde047');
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
      ctx.globalAlpha = t;
      ctx.strokeStyle = l.color;
      ctx.lineWidth = 5 * t;
      ctx.beginPath();
      for (let i = 0; i < l.points.length; i++) {
        const pt = l.points[i];
        if (i === 0) ctx.moveTo(pt.x, pt.y);
        else {
          const prev = l.points[i - 1];
          ctx.lineTo((prev.x + pt.x) / 2 + (Math.random() - 0.5) * 20, (prev.y + pt.y) / 2 + (Math.random() - 0.5) * 20);
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 * t;
      ctx.stroke();
      ctx.restore();
    }
  }

  private renderParticles(ctx: CanvasRenderingContext2D) {
    // Batch all rain streaks into ONE single stroke call for huge FPS gain!
    let hasRain = false;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.52)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active || p.kind !== 'rain') continue;
      hasRain = true;
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.vx * 0.032, p.y + p.vy * 0.032);
    }
    if (hasRain) {
      ctx.globalAlpha = 0.72;
      ctx.stroke();
    }

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active || p.kind === 'rain') continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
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
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  private renderLanternGlows(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const now = this.renderNow * 0.005;
    for (let i = 0; i < this.world.lanterns.length; i++) {
      const l = this.world.lanterns[i];
      if (l.x < left - 90 || l.x > left + this.viewW + 90 || l.y < top - 90 || l.y > top + this.viewH + 90) {
        continue;
      }
      const size = 96 + Math.sin(now + i) * 6;
      ctx.drawImage(this.glowSprite, Math.round(l.x - size / 2), Math.round(l.y - 14 - size / 2), Math.round(size), Math.round(size));
    }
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

    if (this.lightningFlash > 0) {
      ctx.fillStyle = '#e0f2fe';
      ctx.globalAlpha = this.lightningFlash * 0.24;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      ctx.globalAlpha = 1;
    }

    // Lightweight edge atmospheric framing (zero full-screen software bitmap blit!)
    const gx = Math.max(0, Math.min(this.terrainCols - 1, Math.floor(this.camX / 64)));
    const gy = Math.max(0, Math.min(this.terrainRows - 1, Math.floor(this.camY / 64)));
    const biome = this.biomeCache[gy * this.terrainCols + gx] ?? 'shrine';
    ctx.fillStyle = BIOME_LABELS[biome].fog;
    ctx.fillRect(0, 0, this.viewW, 18);
    ctx.fillRect(0, this.viewH - 18, this.viewW, 18);
    ctx.fillRect(0, 18, 18, this.viewH - 36);
    ctx.fillRect(this.viewW - 18, 18, 18, this.viewH - 36);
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
      const step = 4;
      for (let my = 0; my < h; my += step) {
        const gy = Math.min(this.terrainRows - 1, Math.floor((my / h) * this.terrainRows));
        for (let mx = 0; mx < w; mx += step) {
          const gx = Math.min(this.terrainCols - 1, Math.floor((mx / w) * this.terrainCols));
          const b = this.biomeCache[gy * this.terrainCols + gx] ?? 'shrine';
          bctx.fillStyle = BIOME_LABELS[b].floor;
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

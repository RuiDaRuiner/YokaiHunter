import { soundEngine } from './audio';
import {
  BIOME_LABELS,
  BOSSES,
  LEVEL_UPGRADES,
  META_UPGRADES,
  getBossByIndex,
  getWeaponById,
} from './catalog';
import {
  applyLevelUpgrade,
  calculateAttackDamage,
  computeDifficultyTier,
  computeMetaUpgradeCost,
  computePlayerStatsFromSave,
  computeWeaponUpgradeCost,
  getNextUnbeatenBossIndex,
  getWeaponCooldownAtLevel,
  getXpToNextLevel,
  loadSave,
  persistSave,
  pickGhostPoolForTier,
  unlockWeaponInSave,
} from './rules';
import {
  computeOrbitSlot,
  drawCelestialRibbons,
  drawRisingAuraWisps,
  drawSakugaEffect,
  getSakugaProfile,
  renderImpactFrame,
  type SakugaFxStyle,
} from './sakuga';
import { SpriteAtlas } from './sprites';
import type {
  BiomeId,
  BossDef,
  BossPattern,
  GamePhase,
  GhostDef,
  HudSnapshot,
  LevelUpgradeDef,
  PersistentSave,
  PlayerStatsSnapshot,
  WeaponDef,
  WorldData,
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
  weapon?: WeaponDef;
  pierceLeft: number;
  hitIds: Set<number>;
  returning: boolean;
  angle: number;
  shape: 'ofuda' | 'shuriken' | 'arrow' | 'orb' | 'petal';
}

interface SlashVfx {
  x: number;
  y: number;
  angle: number;
  arc: number;
  radius: number;
  life: number;
  maxLife: number;
  color: string;
  trailColor: string;
  kind: 'crescent' | 'thrust' | 'ring' | 'x_cleave' | 'mandala_burst' | 'sakuga';
  intensity?: number;
  fxStyle?: SakugaFxStyle;
  secondaryColor?: string;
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
  kind: 'xp' | 'coin' | 'heal';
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
  kind: 'spark' | 'petal' | 'ring' | 'smoke' | 'ember' | 'snow';
}

const MAX_PARTICLES = 900;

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

  // Run metrics
  private kills = 0;
  private runCoins = 0;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private difficultyTier = 1;
  private bossesDefeatedThisRun = 0;
  private levelUpChoices: LevelUpgradeDef[] = [];
  private spawnTimer = 0.8;
  private nextEntityId = 1;
  private bannerText: string | null = null;
  private bannerSub: string | null = null;
  private bannerTimer = 0;
  private defeatedLastBossDelay = 0;
  private bossAutoSpawnedIndices = new Set<number>();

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
  private attackTokenLimit = 4;
  private shrineCooldown = 0;

  // Performance caches (zero per-frame gradient/noise allocations!)
  private terrainCols = Math.ceil(WORLD_WIDTH / 64);
  private terrainRows = Math.ceil(WORLD_HEIGHT / 64);
  private biomeCache: BiomeId[] = [];
  private roadCache: Uint8Array = new Uint8Array(0);
  private glowSprite: HTMLCanvasElement;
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
    soundEngine.muted = this.save.muted;
    this.pStats = computePlayerStatsFromSave(this.save);
    this.world = generateWorld(20261220);
    this.atlas = new SpriteAtlas();

    // Precompute 64px terrain biome & road caches once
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

    // Pre-bake reusable lantern warm glow sprite
    const gs = document.createElement('canvas');
    gs.width = 128;
    gs.height = 128;
    const gctx = gs.getContext('2d')!;
    const grad = gctx.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    grad.addColorStop(0.45, 'rgba(251, 146, 60, 0.11)');
    grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 128, 128);
    this.glowSprite = gs;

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
    this.unbindEvents();
    this.resizeObserver?.disconnect();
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

  public startNewRun() {
    soundEngine.unlock();
    this.save = loadSave();
    this.pStats = computePlayerStatsFromSave(this.save);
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
    this.activeSlot = 0;
    this.attackCooldown = 0;
    this.dashCooldownReset();
    this.pInvuln = 0.6;
    this.pHitFlash = 0;
    this.attackAnimTimer = 0;
    this.attackSwingDir = 1;
    this.moveDirY = 0;
    this.psychicBlades = [];
    this.psychicLagX = 0;
    this.psychicLagY = 0;
    this.kills = 0;
    this.runCoins = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.elapsed = 0;
    this.difficultyTier = 1;
    this.bossesDefeatedThisRun = 0;
    this.bossAutoSpawnedIndices.clear();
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
    this.trauma = 0;
    this.speedLinesTimer = 0;
    this.keys.clear();
    this.mouseDown = false;
    this.spawnTimer = 0.5;
    this.phase = 'playing';
    this.syncBodyState();
    this.showBanner('Perburuan Dimulai', 'Jelajahi kuil & kalahkan 20 Bos Yokai', 2.6);

    // Spawn an approachable welcoming trio of Tier-1 spirits slightly outside courtyard
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.5;
      this.spawnGhostAt(this.px + Math.cos(a) * 290, this.py + Math.sin(a) * 260, 1);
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

  public selectLevelUpgrade(upgrade: LevelUpgradeDef) {
    soundEngine.unlock();
    soundEngine.levelUp();
    this.pStats = applyLevelUpgrade(this.pStats, upgrade);
    if (upgrade.statKey === 'maxHp') {
      this.pHp = Math.min(this.pStats.maxHp, this.pHp + upgrade.value);
      this.pGhostHp = Math.max(this.pGhostHp, this.pHp);
    }
    this.spawnBurst(this.px, this.py, upgrade.accent, 22, 'spark');
    this.phase = 'playing';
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
    this.pStats = computePlayerStatsFromSave(this.save);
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

  private spawnGhostAt(x: number, y: number, tierOverride?: number) {
    const tier = tierOverride ?? this.difficultyTier;
    const pool = pickGhostPoolForTier(tier);
    const biome = this.world.getBiomeAt(x, y);
    const biomeMatches = pool.filter((g) => g.biome === biome);
    const list = biomeMatches.length >= 2 && Math.random() < 0.55 ? biomeMatches : pool;
    const def = list[Math.floor(Math.random() * list.length)];
    const hpScale = 1 + (this.difficultyTier - 1) * 0.14;
    const maxHp = Math.round(def.hp * hpScale);

    this.enemies.push({
      id: this.nextEntityId++,
      isBoss: false,
      ghostDef: def,
      x: Math.max(120, Math.min(WORLD_WIDTH - 120, x)),
      y: Math.max(120, Math.min(WORLD_HEIGHT - 120, y)),
      vx: 0,
      vy: 0,
      hp: maxHp,
      ghostHp: maxHp,
      maxHp,
      radius: Math.round(14 * def.size),
      speed: def.speed * (1 + (this.difficultyTier - 1) * 0.018),
      damage: Math.round(def.damage * (1 + (this.difficultyTier - 1) * 0.06)),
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
    const radius = Math.round(18 * boss.scale * 0.62);
    this.enemies.push({
      id: this.nextEntityId++,
      isBoss: true,
      bossDef: boss,
      x,
      y,
      vx: 0,
      vy: 0,
      hp: boss.hp,
      ghostHp: boss.hp,
      maxHp: boss.hp,
      radius,
      speed: boss.speed,
      damage: boss.damage,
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
    this.trauma = 0.85;
    this.speedLinesTimer = 0.65;
    this.screenFlash = 0.4;
    this.screenFlashColor = boss.accentColor;
    this.showBanner(`BOS #${boss.index}: ${boss.name}`, boss.epithet, 3.0);
    this.spawnBurst(x, y, boss.accentColor, 40, 'ember');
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

    if (this.phase !== 'playing') return;

    this.keys.add(key);

    if (key === ' ' || key === 'shift') {
      this.dashBuffer = 0.14;
    }
    if (key === 'j') {
      this.attackBuffer = 0.14;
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    // Update progressive difficulty tier
    const newTier = computeDifficultyTier(this.kills, this.elapsed, this.bossesDefeatedThisRun);
    if (newTier > this.difficultyTier) {
      this.difficultyTier = newTier;
      this.showBanner(`Tingkat Bahaya ${newTier}`, 'Yokai lebih kuat mulai bermunculan', 2.2);
    }

    // Natural Boss Awakening on kill milestone
    const nextBossIdx = getNextUnbeatenBossIndex(this.save.defeatedBosses);
    const nextBoss = getBossByIndex(nextBossIdx);
    const hasActiveBoss = this.enemies.some((e) => e.isBoss && e.state !== 'ko');
    if (
      !hasActiveBoss &&
      !this.bossAutoSpawnedIndices.has(nextBossIdx) &&
      this.kills >= nextBoss.killRequirement
    ) {
      this.bossAutoSpawnedIndices.add(nextBossIdx);
      this.summonBoss(nextBossIdx);
    }

    this.updatePlayer(dt);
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

    // Throttled HUD emission (~15 Hz)
    this.hudEmitTimer -= dt;
    if (this.hudEmitTimer <= 0) {
      this.hudEmitTimer = 0.066;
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
    for (let i = 0; i < this.world.props.length; i++) {
      const p = this.world.props[i];
      if (p.radius <= 0) continue;
      const dx = this.px - p.x;
      const dy = this.py - p.y;
      if (Math.abs(dx) > 48 || Math.abs(dy) > 48) continue;
      const d = Math.hypot(dx, dy);
      const minD = playerRadius + p.radius;
      if (d > 0.001 && d < minD) {
        const push = minD - d;
        this.px += (dx / d) * push;
        this.py += (dy / d) * push;
      }
    }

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

    // Attack execution (supports held mouse, held J, or buffered edge)
    if (
      (this.mouseDown || this.keys.has('j') || this.attackBuffer > 0) &&
      this.attackCooldown <= 0
    ) {
      this.attackBuffer = 0;
      this.performAttack(aimAngle);
    }
  }

  private getAimAngle(): number {
    if (this.pointerActive) {
      const w = this.screenToWorld(this.mouseScreenX, this.mouseScreenY);
      return Math.atan2(w.y - this.py, w.x - this.px);
    }
    // Auto-aim closest enemy if keyboard-only
    let best: EnemyEntity | null = null;
    let bestDist = 520;
    for (const e of this.enemies) {
      if (e.state === 'ko') continue;
      const d = Math.hypot(e.x - this.px, e.y - this.py);
      if (d < bestDist) {
        bestDist = d;
        best = e;
      }
    }
    if (best) return Math.atan2(best.y - this.py, best.x - this.px);
    return this.pFacing >= 0 ? 0 : Math.PI;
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
      this.trauma = Math.min(1, this.trauma + (rank === 5 ? 0.45 : 0.25));
      this.hitstop = Math.max(this.hitstop, rank === 5 ? 0.036 : 0.02);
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

    if (weapon.family === 'katana' || weapon.family === 'yari' || weapon.family === 'bell') {
      soundEngine.slash(pitchVar);
      const reach = weapon.range * (isFinisher ? 1.18 + rank * 0.04 : 1.0 + rank * 0.02);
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
      this.hitstop = Math.max(this.hitstop, e.isBoss ? 0.032 : 0.025);
      this.trauma = Math.min(1, this.trauma + 0.16);
      this.spawnBurst(e.x, e.y, '#fde047', 10, 'spark');
    } else {
      this.spawnBurst(e.x, e.y, weapon?.trailColor ?? '#f8fafc', 5, 'spark');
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
      const bonusScore = e.bossDef.tier * 500;
      this.score += bonusScore;
      this.kills += 1;

      const coinGain = Math.round(e.bossDef.coins * this.pStats.coinMult);
      this.runCoins += coinGain;
      this.save.coins += coinGain;
      this.save.defeatedBosses[e.bossDef.id] = (this.save.defeatedBosses[e.bossDef.id] ?? 0) + 1;
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      this.save.bestTier = Math.max(this.save.bestTier, this.difficultyTier);
      this.save.bestKills = Math.max(this.save.bestKills, this.kills);
      persistSave(this.save);
      this.onSaveUpdate({ ...this.save });

      this.gainXp(e.bossDef.xp);
      this.spawnBurst(e.x, e.y, e.bossDef.accentColor, 55, 'spark');
      this.spawnBurst(e.x, e.y, '#fb7185', 38, 'petal');
      this.pickups.push({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'heal', value: 45, life: 30 });
      this.showBanner(`${e.bossDef.name} DIKALAHKAN!`, `+${coinGain} Magatama`, 2.8);

      // Check ultimate victory (all 20 colossal bosses slain!)
      if (Object.keys(this.save.defeatedBosses).length >= BOSSES.length && e.bossDef.index === 20) {
        setTimeout(() => {
          if (this.phase === 'playing') this.finishRun('victory');
        }, 900);
      }
      this.emitHud();
      return;
    }

    if (e.ghostDef) {
      soundEngine.kill();
      this.kills += 1;
      this.score += (12 + e.ghostDef.tier * 8) * Math.min(5, 1 + Math.floor(this.combo / 12));
      this.hitstop = Math.max(this.hitstop, 0.015);
      this.spawnBurst(e.x, e.y, e.ghostDef.primaryColor, 14, 'spark');
      this.spawnBurst(e.x, e.y, e.ghostDef.accentColor, 6, 'petal');

      const prevCount = this.save.discoveredGhosts[e.ghostDef.id] ?? 0;
      this.save.discoveredGhosts[e.ghostDef.id] = prevCount + 1;

      // Drops: XP orb + Magatama coin + rare heal orb
      this.pickups.push({
        x: e.x + (Math.random() - 0.5) * 14,
        y: e.y + (Math.random() - 0.5) * 14,
        vx: (Math.random() - 0.5) * 70,
        vy: (Math.random() - 0.5) * 70,
        kind: 'xp',
        value: e.ghostDef.xp,
        life: 24,
      });
      if (Math.random() < 0.72) {
        this.pickups.push({
          x: e.x + (Math.random() - 0.5) * 14,
          y: e.y + (Math.random() - 0.5) * 14,
          vx: (Math.random() - 0.5) * 80,
          vy: (Math.random() - 0.5) * 80,
          kind: 'coin',
          value: Math.round(e.ghostDef.coins * this.pStats.coinMult),
          life: 24,
        });
      }
      if (Math.random() < 0.065) {
        this.pickups.push({ x: e.x, y: e.y, vx: 0, vy: -30, kind: 'heal', value: 22, life: 24 });
      }
    }
  }

  private gainXp(amount: number) {
    this.pXp += amount;
    const req = getXpToNextLevel(this.pLevel);
    if (this.pXp >= req) {
      this.pXp -= req;
      this.pLevel += 1;
      soundEngine.levelUp();
      this.spawnBurst(this.px, this.py, '#fde047', 28, 'spark');
      // Pick 3 random distinct upgrade scrolls
      const shuffled = [...LEVEL_UPGRADES].sort(() => Math.random() - 0.5);
      this.levelUpChoices = shuffled.slice(0, 3);
      this.phase = 'levelup';
      this.keys.clear();
      this.mouseDown = false;
      this.syncBodyState();
      this.emitHud();
    }
  }

  private updateSpawning(dt: number) {
    const aliveNormal = this.enemies.filter((e) => !e.isBoss && e.state !== 'ko').length;
    const maxNormal = Math.min(34, 10 + this.difficultyTier * 2);
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && aliveNormal < maxNormal) {
      const rate = Math.max(0.55, 1.9 - this.difficultyTier * 0.08);
      this.spawnTimer = rate;
      const count = 1 + (this.difficultyTier >= 4 ? 1 : 0) + (this.difficultyTier >= 10 ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const dist = Math.max(this.viewW, this.viewH) * 0.48 + 90 + Math.random() * 140;
        this.spawnGhostAt(this.px + Math.cos(a) * dist, this.py + Math.sin(a) * dist);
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

      // Velocity damping & movement
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vx *= Math.pow(0.06, dt);
      e.vy *= Math.pow(0.06, dt);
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
        if (p.weapon?.effect === 'boomerang' && !p.returning) {
          p.returning = true;
          p.life = 0.9;
          p.hitIds.clear();
        } else {
          this.projectiles.splice(i, 1);
          continue;
        }
      }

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
      } else if (p.fromPlayer && p.weapon?.effect === 'homing') {
        let nearest: EnemyEntity | null = null;
        let bestD = 320;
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
          const nextA = curA + diff * Math.min(1, dt * 8);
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
        let destroyed = false;
        for (const e of this.enemies) {
          if (e.state === 'ko' || p.hitIds.has(e.id)) continue;
          if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius) {
            p.hitIds.add(e.id);
            this.damageEnemy(e, p.damage, p.isCrit, p.vx, p.vy, p.weapon?.knockback ?? 90, p.weapon);

            if (p.weapon?.effect === 'split' && !p.returning) {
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

      if (d < 22) {
        soundEngine.pickup();
        if (p.kind === 'xp') {
          this.gainXp(p.value);
        } else if (p.kind === 'coin') {
          this.runCoins += p.value;
          this.save.coins += p.value;
        } else {
          this.pHp = Math.min(this.pStats.maxHp, this.pHp + p.value);
          this.addFloatingText(this.px, this.py - 20, `+${p.value} HP`, '#6ee7b7', 1.0, false);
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
  }

  private updateLightnings(dt: number) {
    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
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
  }

  private updateAmbientParticles(dt: number) {
    this.ambientTimer -= dt;
    if (this.ambientTimer <= 0) {
      this.ambientTimer = 0.09;
      const biome = this.world.getBiomeAt(this.camX, this.camY);
      const sx = this.camX + (Math.random() - 0.5) * (this.viewW + 120);
      const sy = this.camY - this.viewH / 2 - 16;
      if (biome === 'shrine') {
        this.spawnParticle(sx, sy, -18 + Math.random() * 14, 34 + Math.random() * 20, 4, Math.random() < 0.5 ? '#fda4af' : '#fecdd3', 4.5, 'petal');
      } else if (biome === 'volcanic') {
        this.spawnParticle(sx, this.camY + this.viewH / 2 + 12, (Math.random() - 0.5) * 30, -52 - Math.random() * 35, 3, Math.random() < 0.5 ? '#fb923c' : '#fde047', 3.2, 'ember');
      } else if (biome === 'snow') {
        this.spawnParticle(sx, sy, -14 + Math.random() * 28, 45 + Math.random() * 25, 3, '#e0f2fe', 4.5, 'snow');
      } else if (biome === 'marsh') {
        this.spawnParticle(sx, this.camY + (Math.random() - 0.5) * this.viewH, (Math.random() - 0.5) * 18, -14, 3, '#5eead4', 3.4, 'spark');
      } else {
        this.spawnParticle(sx, sy, -22, 28 + Math.random() * 18, 3.5, Math.random() < 0.65 ? '#86efac' : '#fef08a', 4.2, 'petal');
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

    this.onHudUpdate({
      phase: this.phase,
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
      combo: this.combo,
      comboTimer: this.comboTimer,
      difficultyTier: this.difficultyTier,
      biome: this.world.getBiomeAt(this.px, this.py),
      elapsed: this.elapsed,
      activeSlot: this.activeSlot,
      equippedSlots: [...this.save.equippedSlots],
      dashReadyRatio: Math.max(0, Math.min(1, 1 - this.dashCd / Math.max(0.1, this.pStats.dashCooldown))),
      ultReady: this.pSpirit >= 100,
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
      levelUpChoices: this.levelUpChoices,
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

    // Ufotable / One-Piece Style High-Contrast Anime IMPACT FRAME on Mythic/Legendary finishers & Ultimate!
    if (this.impactFrameTimer > 0 && this.impactFrameMax > 0) {
      const progress = this.impactFrameTimer / this.impactFrameMax;
      const sx = this.impactFrameX - left;
      const sy = this.impactFrameY - top;
      renderImpactFrame(ctx, this.viewW, this.viewH, sx, sy, this.impactFrameAccent, progress);
    }

    // Low-HP crimson peripheral danger pulse
    if (this.phase === 'playing' && this.pHp / this.pStats.maxHp < 0.3) {
      const pulse = 0.22 + Math.sin(performance.now() * 0.008) * 0.08;
      const g = ctx.createRadialGradient(
        this.viewW / 2,
        this.viewH / 2,
        Math.min(this.viewW, this.viewH) * 0.25,
        this.viewW / 2,
        this.viewH / 2,
        Math.max(this.viewW, this.viewH) * 0.65
      );
      g.addColorStop(0, 'rgba(225, 29, 72, 0)');
      g.addColorStop(1, `rgba(225, 29, 72, ${pulse})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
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
            ctx.fillStyle = 'rgba(255,255,255,0.028)';
            ctx.fillRect(x + ((h * 5) % 24), y + ((h * 7) % 24), 28, 22);
          } else if (h < 7) {
            ctx.fillStyle = 'rgba(0,0,0,0.1)';
            ctx.fillRect(x + ((h * 9) % 26), y + ((h * 11) % 26), 24, 18);
          }
          if (h > 15) {
            ctx.fillStyle =
              biome === 'shrine'
                ? 'rgba(251, 113, 133, 0.34)'
                : biome === 'snow'
                ? 'rgba(224, 242, 254, 0.28)'
                : biome === 'volcanic'
                ? 'rgba(251, 146, 60, 0.28)'
                : 'rgba(134, 239, 172, 0.2)';
            ctx.fillRect(x + ((h * 11) % 44), y + ((h * 17) % 44), 5, 3);
            ctx.fillRect(x + ((h * 7) % 48), y + ((h * 13) % 48), 4, 3);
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
    for (let i = 0; i < this.world.props.length; i++) {
      const p = this.world.props[i];
      if (p.kind !== 'pond' && p.kind !== 'boss_altar') continue;
      if (p.x < left - 140 || p.x > left + this.viewW + 140 || p.y < top - 140 || p.y > top + this.viewH + 140) {
        continue;
      }
      if (p.kind === 'pond') {
        ctx.fillStyle = '#0e4a5f';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, 46, 30, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(103, 232, 249, 0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x - 10, p.y - 6, 20, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'boss_altar' && p.bossIndex) {
        const defeated = Boolean(this.save.defeatedBosses[`boss_${p.bossIndex.toString().padStart(2, '0')}`]);
        const pulse = 0.55 + Math.sin(performance.now() * 0.004 + p.bossIndex) * 0.25;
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
        ctx.rotate(performance.now() * 0.0007);
        ctx.fillStyle = defeated ? '#34d399' : '#fde047';
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2;
          ctx.fillRect(Math.cos(a) * 48 - 3, Math.sin(a) * 48 - 3, 6, 6);
        }
        ctx.restore();
      }
    }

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
  }

  private renderPickups(ctx: CanvasRenderingContext2D) {
    const bob = Math.sin(performance.now() * 0.008) * 3;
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
      } else {
        ctx.fillStyle = '#34d399';
        ctx.fillRect(p.x - 6, p.y - 3 + bob, 12, 6);
        ctx.fillRect(p.x - 3, p.y - 6 + bob, 6, 12);
      }
      ctx.restore();
    }
  }

  private renderAfterimages(ctx: CanvasRenderingContext2D) {
    const sheet = this.atlas.playerSheet;
    const useSheet = this.atlas.playerSheetLoaded && sheet;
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
        const sprite = this.atlas.playerFrames[a.frame];
        ctx.scale(a.facing * 2, 2);
        ctx.drawImage(sprite, -12, -22);
      }
      ctx.restore();
    }
  }

  private renderDepthSortedWorld(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const drawList: Array<{ y: number; draw: () => void }> = [];

    // World Props
    for (let i = 0; i < this.world.props.length; i++) {
      const p = this.world.props[i];
      if (p.kind === 'pond' || p.kind === 'boss_altar') continue;
      if (p.x < left - 120 || p.x > left + this.viewW + 120 || p.y < top - 120 || p.y > top + this.viewH + 120) {
        continue;
      }
      drawList.push({
        y: p.y + (p.kind === 'torii' ? 18 : 0),
        draw: () => {
          const spriteKey = p.kind === 'tree' ? `tree_${p.biome}` : p.kind;
          const sprite = this.atlas.props.get(spriteKey) ?? this.atlas.props.get('rock');
          if (!sprite) return;
          const scale = p.kind === 'torii' ? 2.4 : 2.0;
          const w = sprite.width * scale;
          const h = sprite.height * scale;
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.beginPath();
          ctx.ellipse(p.x, p.y + 4, w * 0.28, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.drawImage(sprite, Math.round(p.x - w / 2), Math.round(p.y - h + 8), Math.round(w), Math.round(h));
        },
      });
    }

    // Enemies (80 Ghosts & 20 Colossal Bosses!)
    for (const e of this.enemies) {
      if (e.x < left - 240 || e.x > left + this.viewW + 240 || e.y < top - 240 || e.y > top + this.viewH + 240) {
        continue;
      }
      drawList.push({
        y: e.y,
        draw: () => this.drawEnemy(ctx, e),
      });
    }

    // Player Hunter
    if (this.phase !== 'title') {
      drawList.push({
        y: this.py,
        draw: () => this.drawPlayer(ctx),
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    for (let i = 0; i < drawList.length; i++) drawList[i].draw();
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
    const now = performance.now();
    const aimA = this.getAimAngle();
    const activeWeapon = this.getActiveWeapon();
    const rank = RARITY_RANK[activeWeapon.rarity];
    const hoverBob = dead ? 0 : Math.sin(now * 0.0045) * (rank >= 3 ? 3.5 : 1.5) - (rank >= 4 ? 3 : 0);

    const profile = getSakugaProfile(activeWeapon);

    // 1. Ground psychic Bagua circle directly on the floor under the mage!
    if (!dead) {
      this.drawPsychicCircle(ctx, Math.round(this.px), Math.round(this.py + 5), 26 + rank * 6.5, activeWeapon, false, now);
    }

    // 2. Back halo mandala behind her shoulders (Epic/Legendary/Mythic + subtle Rare!)
    if (!dead && rank >= 2) {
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

    // 2b. Dual celestial flowing silk ribbons ("hagoromo") behind her shoulders!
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
        this.attackAnimTimer > 0
      );
    }

    // 3. Back layer floating psychic weapons & motion ribbons (world-space coords!)
    this.drawPsychicBladesLayer(ctx, 'back', activeWeapon, dead);

    ctx.save();
    ctx.translate(Math.round(this.px), Math.round(this.py));

    // Ground contact shadow (shrinks softly as she levitates!)
    ctx.fillStyle = 'rgba(0, 0, 0, 0.44)';
    ctx.beginPath();
    ctx.ellipse(0, 5, dead ? 24 : Math.max(12, 18 - rank), dead ? 9 : 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Blink softly during invulnerability
    if (this.pInvuln > 0 && Math.floor(now / 60) % 2 === 0 && this.dashTimer <= 0 && !dead) {
      ctx.globalAlpha = 0.58;
    }

    // Diegetic ground aiming arc pointing toward psychic target direction
    if (!dead) {
      ctx.save();
      ctx.strokeStyle = rank >= 4 ? 'rgba(253, 224, 71, 0.85)' : 'rgba(253, 224, 71, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 2, 28 + rank * 1.5, aimA - 0.36, aimA + 0.36);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle psychic aura flash when hurt or casting high-tier finisher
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
    if (this.atlas.playerSheetLoaded && sheet) {
      // Schoolgirl sprite sheet (8x4 grid, 112x128 cells):
      // Row 0: (0) Front, (1) Right, (2) Back, (3) Left, (4..7) Idle 0..3
      // Row 1: (0..3) Walk Front, (4..7) Walk Side (right)
      // Row 2: (0..3) Run Front,  (4..7) Run Side (right)
      // Row 3: (0) Action 0, (1) Action 1, (2) Hurt, (3) Die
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
        // Raised-hand telekinetic command pose!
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
      const frameIdx = moving ? (Math.floor(this.pAnimDist / 26) % 2 === 0 ? 1 : 2) : 0;
      const sprite = this.atlas.playerFrames[frameIdx];
      ctx.save();
      ctx.translate(0, hoverBob);
      ctx.scale(this.pFacing * this.pSquashX * 2, this.pSquashY * 2);
      ctx.drawImage(sprite, -12, -23);
      ctx.restore();
    }

    ctx.restore();

    // 4. Rising Xianxia double-helix spirit wisps spiraling upward around mage body
    if (!dead) {
      drawRisingAuraWisps(
        ctx,
        Math.round(this.px),
        Math.round(this.py + hoverBob),
        this.psychicTime,
        activeWeapon.trailColor,
        profile.secondaryColor,
        rank
      );
    }

    // 5. Foreground floating lead/attacking psychic weapons & motion ribbons (in front of character!)
    this.drawPsychicBladesLayer(ctx, 'front', activeWeapon, dead);
  }

  private drawEnemy(ctx: CanvasRenderingContext2D, e: EnemyEntity) {
    const floatBob = Math.sin(performance.now() * 0.005 + e.animSeed) * (e.isBoss ? 8 : 4);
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
      const pulse = 1 + Math.sin(performance.now() * 0.007) * 0.08;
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
      const sprite = this.atlas.getGhostSprite(e.ghostDef);
      const drawScale = e.ghostDef.size * 1.65;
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

      // Compact enemy HP bar when damaged
      if (e.hp < e.maxHp && e.state !== 'ko') {
        const bw = 32;
        ctx.fillStyle = 'rgba(9, 11, 18, 0.85)';
        ctx.fillRect(-bw / 2 - 1, -e.radius - 18, bw + 2, 5);
        ctx.fillStyle = '#fb7185';
        ctx.fillRect(-bw / 2, -e.radius - 17, Math.max(0, (e.ghostHp / e.maxHp) * bw), 3);
        ctx.fillStyle = '#f43f5e';
        ctx.fillRect(-bw / 2, -e.radius - 17, Math.max(0, (e.hp / e.maxHp) * bw), 3);
      }
    }

    ctx.restore();
  }

  private renderProjectiles(ctx: CanvasRenderingContext2D) {
    for (const p of this.projectiles) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      if (p.shape === 'ofuda') {
        ctx.fillStyle = p.color;
        ctx.fillRect(-8, -5, 16, 10);
        ctx.fillStyle = '#991b1b';
        ctx.fillRect(-4, -2, 8, 4);
      } else if (p.shape === 'shuriken') {
        ctx.rotate(performance.now() * 0.022);
        ctx.fillStyle = p.color;
        ctx.fillRect(-9, -2.5, 18, 5);
        ctx.fillRect(-2.5, -9, 5, 18);
        ctx.fillStyle = p.trailColor;
        ctx.fillRect(-3, -3, 6, 6);
      } else if (p.shape === 'arrow') {
        ctx.fillStyle = p.trailColor;
        ctx.fillRect(-16, -2.5, 22, 5);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-10, -1, 20, 2);
        ctx.fillStyle = p.color;
        ctx.fillRect(6, -4, 6, 8);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, p.radius * 0.45, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Sweeping Donghua/anime crescent sword slash ribbons, X-cleaves & exploding Bagua mandalas!
  private renderSlashes(ctx: CanvasRenderingContext2D) {
    for (const s of this.slashes) {
      const t = Math.max(0, s.life / s.maxLife);
      const inten = s.intensity ?? 1;
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.angle);
      ctx.globalAlpha = Math.pow(t, 0.65);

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
      } else if (s.kind === 'mandala_burst') {
        const r = s.radius * (0.28 + (1 - t) * 0.82);
        ctx.rotate((1 - t) * 2.2);
        // Outer blazing shockwave ring
        ctx.strokeStyle = s.trailColor;
        ctx.lineWidth = (10 + inten * 2.5) * t;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();

        // Inner bright razor ring
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (3 + inten * 0.6) * t;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
        ctx.stroke();

        // Dual counter-rotated Xianxia Bagua squares inside burst!
        ctx.strokeStyle = inten >= 4 ? '#fde047' : s.color;
        ctx.lineWidth = 2.6 * t;
        for (let sq = 0; sq < 2; sq++) {
          ctx.beginPath();
          for (let k = 0; k <= 4; k++) {
            const a = (k / 4) * Math.PI * 2 + (sq * Math.PI) / 4;
            const px = Math.cos(a) * r * 0.78;
            const py = Math.sin(a) * r * 0.78;
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
        // Radiating needle spikes for mythic/legendary brutality
        if (inten >= 4) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.2 * t;
          for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r * 0.65, Math.sin(a) * r * 0.65);
            ctx.lineTo(Math.cos(a) * r * 1.24, Math.sin(a) * r * 1.24);
            ctx.stroke();
          }
        }
      } else if (s.kind === 'x_cleave') {
        const len = s.radius * (0.75 + (1 - t) * 0.55);
        const wOuter = (14 + inten * 3) * t;
        const wCore = (5 + inten * 1) * t;
        for (const diag of [-0.68, 0.68]) {
          ctx.save();
          ctx.rotate(diag);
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
      } else if (s.kind === 'ring') {
        const r = s.radius * (0.35 + (1 - t) * 0.72);
        ctx.strokeStyle = s.trailColor;
        ctx.lineWidth = (12 + inten * 1.8) * t;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4 * t;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (s.kind === 'thrust') {
        const len = s.radius * (0.85 + (1 - t) * 0.3);
        const w = (13 + inten * 2.5) * t;
        ctx.fillStyle = s.trailColor;
        ctx.beginPath();
        ctx.moveTo(-16, -w);
        ctx.lineTo(len, 0);
        ctx.lineTo(-16, w);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-10, -w * 0.36);
        ctx.lineTo(len * 0.96, 0);
        ctx.lineTo(-10, w * 0.36);
        ctx.closePath();
        ctx.fill();
      } else {
        const rOuter = s.radius * (0.94 + (1 - t) * 0.14);
        const startA = -s.arc * 0.5;
        const endA = s.arc * 0.5;

        // Outer colored anime slash ribbon (heavier & wilder on Legendary/Mythic!)
        ctx.strokeStyle = s.trailColor;
        ctx.lineWidth = (22 + inten * 4.5) * t;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, rOuter, startA, endA);
        ctx.stroke();

        // Mid vivid blade tint
        ctx.strokeStyle = s.color;
        ctx.lineWidth = (11 + inten * 2.2) * t;
        ctx.beginPath();
        ctx.arc(0, 0, rOuter + 2, startA + 0.05, endA - 0.05);
        ctx.stroke();

        // Razor white inner core
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = (4 + inten * 0.9) * t;
        ctx.beginPath();
        ctx.arc(0, 0, rOuter + 3, startA + 0.12, endA - 0.12);
        ctx.stroke();

        // High-rarity secondary outer energy echo arc
        if (inten >= 3) {
          ctx.globalAlpha = Math.pow(t, 0.8) * 0.65;
          ctx.strokeStyle = inten === 5 ? '#fde047' : s.color;
          ctx.lineWidth = (4 + inten) * t;
          ctx.beginPath();
          ctx.arc(0, 0, rOuter + 14 + (1 - t) * 18, startA + 0.1, endA - 0.1);
          ctx.stroke();
        }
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
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 4);
        ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size);
        ctx.restore();
      } else {
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
    }
    ctx.globalAlpha = 1;
  }

  private renderLanternGlows(ctx: CanvasRenderingContext2D, left: number, top: number) {
    const now = performance.now() * 0.005;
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
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      const alpha = Math.max(0, Math.min(1, t.life / t.maxLife));
      const punch = t.life > t.maxLife * 0.78 ? 1.28 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(t.x, t.y);
      if (t.isCrit) ctx.rotate(-0.12);
      ctx.scale(t.scale * punch, t.scale * punch);
      ctx.font = t.isCrit ? '700 18px "JetBrains Mono", monospace' : '700 13px "JetBrains Mono", monospace';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(8, 10, 18, 0.94)';
      ctx.strokeText(t.text, 0, 0);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, 0, 0);
      ctx.restore();
    }
  }

  private renderAtmosphere(ctx: CanvasRenderingContext2D) {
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
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = '#ffffff';
    const cx = this.viewW / 2;
    const cy = this.viewH / 2;
    const maxR = Math.hypot(cx, cy);
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2 + performance.now() * 0.008;
      const inner = maxR * (0.42 + ((i * 37) % 10) * 0.025);
      ctx.lineWidth = (i % 3 === 0 ? 3.5 : 1.5);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }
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

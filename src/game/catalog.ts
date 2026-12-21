import type {
  ActiveSkillDef,
  AttackPattern,
  BiomeId,
  BossDef,
  BossPattern,
  CharacterDef,
  CharacterId,
  GhostArchetype,
  GhostDef,
  GhostFamily,
  LevelUpgradeDef,
  MetaUpgradeDef,
  StageDef,
  UltimateDef,
  UltimateId,
  WeaponDef,
  WeaponEffect,
  WeaponFamily,
  WeatherType,
} from './types';

// ==================== PLAYABLE CHARACTER (AKARI — MORE HEROES COMING LATER) ====================
export const CHARACTERS: CharacterDef[] = [
  {
    id: 'akari',
    name: 'Akari',
    title: 'Penyihir Kuil Sekolah',
    archetypeLabel: 'Seimbang · Pedang & Mantra',
    inspiration: 'Shrine Maiden / Anime Mage',
    primaryColor: '#e11d48',
    secondaryColor: '#f8fafc',
    accentColor: '#fde047',
    auraColor: '#fb7185',
    starterWeaponId: 'wpn_01',
    starterSkillId: 'sk_blade_gate',
    maxHpBonus: 20,
    damageMult: 1.08,
    areaMult: 1.14,
    speedMult: 1.06,
    cooldownMult: 0.94,
    bonusProjectiles: 0,
    description: 'Siswi pemburu yokai berenergi spiritual tinggi dengan selendang sutra terbang, pedang melayang, dan segel sihir anime.',
    signatureLabel: 'Mulai dengan Gerbang Seribu Bilah',
  },
];

export function getCharacterById(id: CharacterId): CharacterDef {
  return CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0];
}

// ==================== 5 SELECTABLE ANIME ULTIMATES ====================
export const ULTIMATES: UltimateDef[] = [
  {
    id: 'tsukuyomi_cleave',
    name: 'Tsukuyomi Cleave',
    subtitle: 'Tebasan Bulan Merah',
    inspiration: 'Bleach / Donghua',
    shortLabel: 'TSUKUYOMI',
    primaryColor: '#e11d48',
    secondaryColor: '#fde047',
    accentColor: '#fda4af',
    description: 'Gerhana bulan merah raksasa dengan mandala langit & 8 tebasan sabit melingkar yang melontarkan semua musuh.',
  },
  {
    id: 'malevolent_shrine',
    name: 'Kuil Tebasan Iblis',
    subtitle: 'Domain: Fukuma Mizushi',
    inspiration: 'Jujutsu Kaisen',
    shortLabel: 'SHRINE',
    primaryColor: '#dc2626',
    secondaryColor: '#09090b',
    accentColor: '#fca5a5',
    description: 'Membuka domain kuil berdarah raksasa yang mencincang seluruh yokai di arena selama 4 gelombang tebasan cepat.',
  },
  {
    id: 'infinite_void_purple',
    name: 'Hollow Purple',
    subtitle: 'Teknik Imajiner: Ungu',
    inspiration: 'Jujutsu Kaisen',
    shortLabel: 'PURPLE',
    primaryColor: '#9333ea',
    secondaryColor: '#ef4444',
    accentColor: '#38bdf8',
    description: 'Memadukan energi merah & biru lalu menembakkan bola gravitasi ungu raksasa yang menyedot & melenyapkan satu jalur.',
  },
  {
    id: 'excalibur_starfall',
    name: 'Excalibur: Gerbang Emas',
    subtitle: 'Pedang Cahaya & Hujan Bilah',
    inspiration: 'Fate Series',
    shortLabel: 'EXCALIBUR',
    primaryColor: '#fde047',
    secondaryColor: '#f59e0b',
    accentColor: '#ffffff',
    description: 'Menembakkan pilar cahaya suci Excalibur super lebar sekaligus membuka 12 portal emas penghujan pedang pelacak.',
  },
  {
    id: 'shinra_bankai',
    name: 'Senbonzakura: Badai Es',
    subtitle: 'Bankai Sakura & Glasier',
    inspiration: 'Bleach',
    shortLabel: 'BANKAI',
    primaryColor: '#7dd3fc',
    secondaryColor: '#fb7185',
    accentColor: '#fff1f2',
    description: 'Membekukan seluruh yokai sekitar, memanggil badai 20 bilah sakura-es pelacak, dan memulihkan 20% Max HP.',
  },
];

export function getUltimateById(id: UltimateId | string | undefined): UltimateDef {
  return ULTIMATES.find((u) => u.id === id) ?? ULTIMATES[0];
}

// ==================== 5 ESCALATING STAGES (VAMPIRE SURVIVORS STYLE) ====================
export const STAGES: StageDef[] = [
  {
    id: 1,
    name: 'Hutan Bambu Rembulan',
    subtitle: 'Arwah pemula · Kabut & kunang-kunang',
    primaryBiome: 'bamboo',
    secondaryBiomes: ['shrine', 'autumn'],
    weather: 'mist_fireflies',
    enemyHpMult: 1.05,
    enemySpeedMult: 0.98,
    enemyDamageMult: 1.0,
    spawnRateMult: 1.08,
    coinMult: 1.0,
    xpMult: 1.0,
    bossIndexStart: 1,
    bossIndexEnd: 4,
    targetWaves: 3,
    accentColor: '#4ade80',
    skyTint: 'rgba(10, 32, 26, 0.22)',
    recommendedTier: 1,
    ghostTierMin: 1,
    ghostTierMax: 1,
    loopLevel: 0,
  },
  {
    id: 2,
    name: 'Kuil Torii & Momiji',
    subtitle: 'Roh kuil & lentera · Badai sakura',
    primaryBiome: 'shrine',
    secondaryBiomes: ['autumn', 'bamboo'],
    weather: 'clear_petals',
    enemyHpMult: 1.65,
    enemySpeedMult: 1.08,
    enemyDamageMult: 1.28,
    spawnRateMult: 1.32,
    coinMult: 1.32,
    xpMult: 1.08,
    bossIndexStart: 5,
    bossIndexEnd: 8,
    targetWaves: 4,
    accentColor: '#fb7185',
    skyTint: 'rgba(48, 12, 26, 0.24)',
    recommendedTier: 3,
    ghostTierMin: 2,
    ghostTierMax: 3,
    loopLevel: 0,
  },
  {
    id: 3,
    name: 'Rawa Kabut & Badai',
    subtitle: 'Yokai rawa & pemburu · Hujan & kilat',
    primaryBiome: 'marsh',
    secondaryBiomes: ['bamboo', 'eclipse'],
    weather: 'rain_storm',
    enemyHpMult: 2.5,
    enemySpeedMult: 1.18,
    enemyDamageMult: 1.56,
    spawnRateMult: 1.58,
    coinMult: 1.68,
    xpMult: 1.18,
    bossIndexStart: 9,
    bossIndexEnd: 12,
    targetWaves: 4,
    accentColor: '#2dd4bf',
    skyTint: 'rgba(8, 30, 42, 0.34)',
    recommendedTier: 6,
    ghostTierMin: 4,
    ghostTierMax: 5,
    loopLevel: 0,
  },
  {
    id: 4,
    name: 'Lembah Abu & Magma',
    subtitle: 'Iblis api & es · Bara terbang',
    primaryBiome: 'volcanic',
    secondaryBiomes: ['autumn', 'eclipse'],
    weather: 'ash_embers',
    enemyHpMult: 3.75,
    enemySpeedMult: 1.26,
    enemyDamageMult: 1.88,
    spawnRateMult: 1.85,
    coinMult: 2.15,
    xpMult: 1.28,
    bossIndexStart: 13,
    bossIndexEnd: 16,
    targetWaves: 4,
    accentColor: '#fb923c',
    skyTint: 'rgba(56, 16, 10, 0.32)',
    recommendedTier: 9,
    ghostTierMin: 6,
    ghostTierMax: 6,
    loopLevel: 0,
  },
  {
    id: 5,
    name: 'Puncak Badai Gerhana',
    subtitle: 'Gerbang Elit · Pasukan gerhana & salju ungu',
    primaryBiome: 'eclipse',
    secondaryBiomes: ['snow', 'volcanic'],
    weather: 'blizzard',
    enemyHpMult: 5.4,
    enemySpeedMult: 1.35,
    enemyDamageMult: 2.24,
    spawnRateMult: 2.12,
    coinMult: 2.8,
    xpMult: 1.4,
    bossIndexStart: 17,
    bossIndexEnd: 20,
    targetWaves: 4,
    accentColor: '#c084fc',
    skyTint: 'rgba(32, 16, 56, 0.34)',
    recommendedTier: 12,
    ghostTierMin: 7,
    ghostTierMax: 8,
    loopLevel: 0,
    milestone: 'elite',
  },
];

function toRoman(num: number): string {
  const table: Array<[number, string]> = [
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = Math.max(1, num);
  let out = '';
  for (const [val, sym] of table) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export function getStageById(id: number): StageDef {
  const safeId = Math.max(1, Math.floor(id));
  if (safeId <= STAGES.length) return STAGES[safeId - 1];
  const baseIndex = (safeId - 1) % STAGES.length;
  const loop = Math.floor((safeId - 1) / STAGES.length);
  const base = STAGES[baseIndex];
  const isCalamity = safeId % 10 === 0;
  const isEliteGate = !isCalamity && safeId % 5 === 0;
  const milestone: StageDef['milestone'] = isCalamity ? 'calamity' : isEliteGate ? 'elite' : undefined;
  const milestoneHp = isCalamity ? 1.42 : isEliteGate ? 1.2 : 1.0;
  const milestoneDmg = isCalamity ? 1.18 : isEliteGate ? 1.08 : 1.0;

  // Steep, demanding endless curve engineered to challenge even maxed builds at Stage 100+
  const enemyHpMult = Number((1.0 * Math.pow(safeId, 1.36) * milestoneHp).toFixed(2));
  const enemyDamageMult = Number((0.94 * (1 + (safeId - 1) * 0.12 + Math.pow(safeId - 1, 0.78) * 0.22) * milestoneDmg).toFixed(2));
  const enemySpeedMult = Number(Math.min(2.4, 0.96 + Math.log2(safeId + 1) * 0.2).toFixed(2));
  const spawnRateMult = Number(Math.min(3.8, 1.05 + Math.log2(safeId + 1) * 0.44).toFixed(2));
  const coinMult = Number((1.0 + (safeId - 1) * 0.35 + (isCalamity ? 1.4 : 0)).toFixed(2));
  const xpMult = Number((1.0 + Math.log2(safeId + 1) * 0.16).toFixed(2));

  // Cycle curated distinct enemy tier bands as Stage climbs toward 100+
  const bandCycle: Array<[number, number]> = [
    [1, 1], [2, 3], [4, 5], [6, 6], [7, 8], [2, 4], [5, 7], [6, 8], [3, 5], [7, 8],
  ];
  const [gMin, gMax] = bandCycle[(safeId - 1) % bandCycle.length];
  const realmTitle = isCalamity
    ? 'Alam Bencana'
    : isEliteGate
    ? 'Gerbang Elit'
    : loop === 1
    ? 'Alam Terkutuk'
    : loop < 4
    ? 'Mimpi Buruk'
    : loop < 8
    ? 'Jurang Darah'
    : 'Neraka Abadi';

  return {
    ...base,
    id: safeId,
    name: `${base.name} ${toRoman(loop + 1)}`,
    subtitle: `${realmTitle} · Yokai Tier ${gMin}${gMax > gMin ? `-${gMax}` : ''}`,
    enemyHpMult,
    enemySpeedMult,
    enemyDamageMult,
    spawnRateMult,
    coinMult,
    xpMult,
    targetWaves: isCalamity ? 5 : 4,
    recommendedTier: Math.round(safeId * 1.4),
    ghostTierMin: gMin,
    ghostTierMax: gMax,
    loopLevel: loop,
    milestone,
    accentColor: isCalamity ? '#f43f5e' : isEliteGate ? '#fde047' : loop >= 4 ? '#fb923c' : '#c084fc',
  };
}

// ==================== 18 ANIME-INSPIRED AUTO-CAST SKILLS (VAMPIRE SURVIVORS) ====================
export const ACTIVE_SKILLS: ActiveSkillDef[] = [
  {
    id: 'sk_kagune',
    name: 'Rinkaku Kagune',
    evolvedName: 'Kakuja Centipede',
    category: 'ghoul',
    inspiration: 'Tokyo Ghoul',
    pattern: 'kagune_lash',
    baseDamage: 30,
    baseCooldown: 1.15,
    baseArea: 145,
    baseCount: 3,
    maxLevel: 6,
    color: '#e11d48',
    secondaryColor: '#09090b',
    accentColor: '#fda4af',
    effect: 'lifesteal',
    description: 'Tentakel Rinkaku merah mencambuk kerumunan yokai dan memulihkan HP.',
    evolvedDescription: '8 tentakel Kakuja raksasa mengamuk ke segala arah dengan sambaran bio-merah!',
  },
  {
    id: 'sk_zoltraak',
    name: 'Zoltraak Array',
    evolvedName: 'Soul-Piercing Genesis',
    category: 'mage',
    inspiration: 'Frieren',
    pattern: 'zoltraak_beam',
    baseDamage: 46,
    baseCooldown: 1.85,
    baseArea: 420,
    baseCount: 1,
    maxLevel: 6,
    color: '#38bdf8',
    secondaryColor: '#e0f2fe',
    accentColor: '#fde047',
    effect: 'pierce',
    description: 'Lingkaran sihir heksagonal menembakkan laser jiwa putih-biru penembus barisan.',
    evolvedDescription: 'Tiga lingkaran sihir agung menembakkan laser Zoltraak raksasa berputar!',
  },
  {
    id: 'sk_judradjim',
    name: 'Judradjim Storm',
    evolvedName: 'Vollzanbel Heavens',
    category: 'mage',
    inspiration: 'Frieren',
    pattern: 'judradjim_storm',
    baseDamage: 52,
    baseCooldown: 2.2,
    baseArea: 110,
    baseCount: 2,
    maxLevel: 6,
    color: '#fde047',
    secondaryColor: '#60a5fa',
    accentColor: '#ffffff',
    effect: 'lightning',
    description: 'Memanggil lingkaran langit yang menyambar kerumunan musuh dengan pilar petir.',
    evolvedDescription: 'Badai petir kiamat menyambar 8 area super besar secara beruntun!',
  },
  {
    id: 'sk_blade_gate',
    name: 'Gerbang Seribu Bilah',
    evolvedName: 'Babylon Sovereign',
    category: 'sword',
    inspiration: 'Gate of Babylon',
    pattern: 'blade_storm',
    baseDamage: 24,
    baseCooldown: 1.25,
    baseArea: 440,
    baseCount: 4,
    maxLevel: 6,
    color: '#fde047',
    secondaryColor: '#f59e0b',
    accentColor: '#ffffff',
    effect: 'pierce',
    description: 'Membuka portal emas yang menembakkan banyak pedang melayang ke seluruh penjuru.',
    evolvedDescription: 'Hujan 14 pedang legendaris emas menghujani seluruh layar tanpa henti!',
  },
  {
    id: 'sk_great_cleave',
    name: 'Iaijutsu Raksasa',
    evolvedName: 'Getsuga Eclipse',
    category: 'sword',
    inspiration: 'Bleach / Ronin',
    pattern: 'great_cleave',
    baseDamage: 48,
    baseCooldown: 1.55,
    baseArea: 210,
    baseCount: 1,
    maxLevel: 6,
    color: '#f43f5e',
    secondaryColor: '#4c0519',
    accentColor: '#fde047',
    effect: 'burn',
    description: 'Melepaskan gelombang sabit pedang super lebar yang membelah gerombolan besar.',
    evolvedDescription: 'Tebasan bulan sabit raksasa ganda menyapu satu layar penuh!',
  },
  {
    id: 'sk_orbital_saws',
    name: 'Cakra Bulan Abadi',
    evolvedName: 'Mugen Tsukuyomi Ring',
    category: 'sword',
    inspiration: 'Orbiting Blades',
    pattern: 'orbital_saws',
    baseDamage: 26,
    baseCooldown: 0.25,
    baseArea: 118,
    baseCount: 3,
    maxLevel: 6,
    color: '#f0abfc',
    secondaryColor: '#7e22ce',
    accentColor: '#fef9c3',
    effect: 'none',
    description: 'Pedang & cakra berputar permanen mengelilingi tubuh untuk mencabik yokai dekat.',
    evolvedDescription: 'Cincin ganda 8 bilah raksasa berkecepatan tinggi melindungi & memotong semua!',
  },
  {
    id: 'sk_hollow_eclipse',
    name: 'Singularity Void',
    evolvedName: 'Hollow Crimson Moon',
    category: 'domain',
    inspiration: 'JJK / Cosmic Mage',
    pattern: 'domain_nova',
    baseDamage: 42,
    baseCooldown: 3.1,
    baseArea: 175,
    baseCount: 1,
    maxLevel: 6,
    color: '#a855f7',
    secondaryColor: '#1e1b4b',
    accentColor: '#f43f5e',
    effect: 'vortex',
    description: 'Bola gravitasi raksasa yang menyedot yokai lalu meledakkan gelombang besar.',
    evolvedDescription: 'Domain gerhana raksasa menyedot & meledakkan gelombang ungu-merah seluas layar!',
  },
  {
    id: 'sk_starfall',
    name: 'Hujan Pedang Bintang',
    evolvedName: 'Cataclysm Astral',
    category: 'mage',
    inspiration: 'Anime Meteor Rain',
    pattern: 'meteor_rain',
    baseDamage: 44,
    baseCooldown: 2.35,
    baseArea: 105,
    baseCount: 3,
    maxLevel: 6,
    color: '#67e8f9',
    secondaryColor: '#0284c7',
    accentColor: '#fde047',
    effect: 'freeze',
    description: 'Menjatuhkan pedang cahaya dari langit yang meledak & membekukan area luas.',
    evolvedDescription: 'Hujan 9 meteor pedang biru raksasa membanjiri medan pertempuran!',
  },
  {
    id: 'sk_kunai_swarm',
    name: 'Kawanan Kunai Jiwa',
    evolvedName: 'Senbonzakura Swarm',
    category: 'sword',
    inspiration: 'Shinobi / Bankai',
    pattern: 'homing_swarm',
    baseDamage: 20,
    baseCooldown: 0.95,
    baseArea: 460,
    baseCount: 4,
    maxLevel: 6,
    color: '#fda4af',
    secondaryColor: '#be123c',
    accentColor: '#fff1f2',
    effect: 'homing',
    description: 'Kunai sakura otomatis mengejar target terdekat dengan sangat cepat.',
    evolvedDescription: '14 bilah sakura pemburu menghancurkan musuh hingga ujung layar!',
  },
  {
    id: 'sk_sakura_vortex',
    name: 'Badai Sakura Suci',
    evolvedName: 'Imperial Blossom Gale',
    category: 'domain',
    inspiration: 'Kimetsu / Sakura',
    pattern: 'domain_nova',
    baseDamage: 26,
    baseCooldown: 2.6,
    baseArea: 165,
    baseCount: 1,
    maxLevel: 6,
    color: '#fb7185',
    secondaryColor: '#9f1239',
    accentColor: '#fecdd3',
    effect: 'lifesteal',
    description: 'Gelombang aura kelopak sakura luas yang melukai yokai dan menyembuhkanmu.',
    evolvedDescription: 'Badai bunga sakura raksasa berdenyut kencang menyapu seluruh arena!',
  },
  {
    id: 'sk_kitsune_flame',
    name: 'Api Rubah Ekor Sembilan',
    evolvedName: 'Amaterasu Inferno',
    category: 'mage',
    inspiration: 'Nine-Tails / Foxfire',
    pattern: 'great_cleave',
    baseDamage: 36,
    baseCooldown: 1.4,
    baseArea: 165,
    baseCount: 2,
    maxLevel: 6,
    color: '#fb923c',
    secondaryColor: '#9a3412',
    accentColor: '#fef08a',
    effect: 'burn',
    description: 'Menyemburkan sabit api rubah beruntun yang membakar kerumunan yokai.',
    evolvedDescription: 'Gelombang api emas Amaterasu membakar 360 derajat tanpa ampun!',
  },
  {
    id: 'sk_frost_lance',
    name: 'Tombak Es Glasier',
    evolvedName: 'Absolute Zero Barrage',
    category: 'mage',
    inspiration: 'Cryo Mage',
    pattern: 'thrust_lance',
    baseDamage: 38,
    baseCooldown: 1.3,
    baseArea: 260,
    baseCount: 2,
    maxLevel: 6,
    color: '#7dd3fc',
    secondaryColor: '#0c4a6e',
    accentColor: '#ffffff',
    effect: 'freeze',
    description: 'Tombak es panjang menembus barisan musuh dan memperlambat langkah mereka.',
    evolvedDescription: 'Barrage 6 tombak glasier raksasa menembus & membekukan seluruh barisan!',
  },
  {
    id: 'sk_black_flash',
    name: 'Kilatan Hitam',
    evolvedName: 'Kokusen: Kiamat Merah',
    category: 'ghoul',
    inspiration: 'Jujutsu Kaisen',
    pattern: 'black_flash_dash',
    baseDamage: 56,
    baseCooldown: 1.55,
    baseArea: 220,
    baseCount: 2,
    maxLevel: 6,
    color: '#ef4444',
    secondaryColor: '#09090b',
    accentColor: '#fda4af',
    effect: 'lightning',
    description: 'Pukulan distorsi hitam-merah menyambar musuh terdekat dengan crit & petir berantai.',
    evolvedDescription: 'Rangkaian 6 Kilatan Hitam raksasa meledakkan ruang dengan critical beruntun!',
  },
  {
    id: 'sk_water_dragon',
    name: 'Naga Air Suci',
    evolvedName: 'Seiryu: Amuk Samudra',
    category: 'sword',
    inspiration: 'Demon Slayer',
    pattern: 'water_dragon',
    baseDamage: 40,
    baseCooldown: 1.5,
    baseArea: 140,
    baseCount: 1,
    maxLevel: 6,
    color: '#38bdf8',
    secondaryColor: '#0369a1',
    accentColor: '#e0f2fe',
    effect: 'freeze',
    description: 'Gelombang naga air bergelombang menerjang & membekukan barisan yokai di depan.',
    evolvedDescription: 'Tiga naga air raksasa menggulung medan tempur seperti badai samudra!',
  },
  {
    id: 'sk_rasen_shuriken',
    name: 'Rasen-Cakra Badai',
    evolvedName: 'Gudoudama: Bola Bintang',
    category: 'mage',
    inspiration: 'Naruto',
    pattern: 'rasen_spiral',
    baseDamage: 44,
    baseCooldown: 1.9,
    baseArea: 135,
    baseCount: 1,
    maxLevel: 6,
    color: '#67e8f9',
    secondaryColor: '#0284c7',
    accentColor: '#ffffff',
    effect: 'vortex',
    description: 'Melempar bola cakra angin berputar yang menyedot yokai lalu meledak kencang.',
    evolvedDescription: 'Tiga Rasen-Cakra super besar menyedot & menghancurkan seluruh gerombolan!',
  },
  {
    id: 'sk_judgment_cut',
    name: 'Tebasan Dimensi',
    evolvedName: 'Judgment Cut End',
    category: 'sword',
    inspiration: 'DMC / Anime Iai',
    pattern: 'time_slash',
    baseDamage: 46,
    baseCooldown: 1.75,
    baseArea: 230,
    baseCount: 3,
    maxLevel: 6,
    color: '#a5b4fc',
    secondaryColor: '#1e1b4b',
    accentColor: '#e0f2fe',
    effect: 'pierce',
    description: 'Membekukan sekejap musuh dalam jaring ruang lalu mengiris mereka serentak.',
    evolvedDescription: 'Retakan dimensi raksasa mengiris seluruh musuh di sekitar layar sekaligus!',
  },
  {
    id: 'sk_hinokami_blood',
    name: 'Naga Bara Hinokami',
    evolvedName: 'Kagura Dewa Surya',
    category: 'ghoul',
    inspiration: 'Demon Slayer / Blood Art',
    pattern: 'water_dragon',
    baseDamage: 48,
    baseCooldown: 1.62,
    baseArea: 150,
    baseCount: 1,
    maxLevel: 6,
    color: '#fb923c',
    secondaryColor: '#991b1b',
    accentColor: '#fef08a',
    effect: 'burn',
    description: 'Memanggil naga api merah-emas menembus musuh dan membakar mereka hidup-hidup.',
    evolvedDescription: 'Naga surya kembar menyapu medan pertempuran dengan bara neraka abadi!',
  },
  {
    id: 'sk_susanoo_shrine',
    name: 'Tebasan Susanoo',
    evolvedName: 'Susanoo: Gerhana Langit',
    category: 'domain',
    inspiration: 'Naruto / JJK',
    pattern: 'time_slash',
    baseDamage: 54,
    baseCooldown: 2.15,
    baseArea: 250,
    baseCount: 3,
    maxLevel: 6,
    color: '#c084fc',
    secondaryColor: '#3b0764',
    accentColor: '#fde047',
    effect: 'lightning',
    description: 'Menandai yokai dalam aura ungu raksasa lalu menyabet dengan petir dimensi.',
    evolvedDescription: 'Gelombang zirah Susanoo membelah seluruh musuh dengan sambaran ungu-emas!',
  },
];

export function getSkillById(id: string): ActiveSkillDef {
  return ACTIVE_SKILLS.find((s) => s.id === id) ?? ACTIVE_SKILLS[0];
}

// ==================== 80 UNIQUE GHOSTS ====================
interface RawGhostEntry {
  name: string;
  title: string;
  family: GhostFamily;
  archetype: GhostArchetype;
  biome: BiomeId;
  colors: [string, string, string, string];
  flags?: { horns?: boolean; halo?: boolean; wings?: boolean; tail?: boolean };
  size?: number;
}

const RAW_GHOSTS: RawGhostEntry[] = [
  // TIER 1 (1-10)
  { name: 'Hitodama', title: 'Api Jiwa Liar', family: 'wisp', archetype: 'orbiter', biome: 'bamboo', colors: ['#5eead4', '#0f766e', '#ccfbf1', '#ffffff'], size: 0.9 },
  { name: 'Kodama', title: 'Roh Pohon Tua', family: 'mask', archetype: 'chaser', biome: 'bamboo', colors: ['#e2e8f0', '#64748b', '#86efac', '#0f172a'], size: 0.85 },
  { name: 'Karakasa', title: 'Payung Bermata Satu', family: 'umbrella', archetype: 'charger', biome: 'bamboo', colors: ['#ef4444', '#7f1d1d', '#fde68a', '#fef08a'], size: 1.05 },
  { name: 'Chochin-Obake', title: 'Lentera Malam', family: 'lantern', archetype: 'kiter', biome: 'bamboo', colors: ['#fb923c', '#9a3412', '#fef08a', '#0f172a'], size: 1.0 },
  { name: 'Bake-Zori', title: 'Sandal Terkutuk', family: 'wisp', archetype: 'chaser', biome: 'shrine', colors: ['#d6d3d1', '#78716c', '#ef4444', '#fef08a'], size: 0.88 },
  { name: 'Mekurabe', title: 'Tengkorak Pengembara', family: 'skull', archetype: 'chaser', biome: 'shrine', colors: ['#cbd5e1', '#475569', '#f8fafc', '#f43f5e'], size: 0.95 },
  { name: 'Aobozu', title: 'Biksu Biru', family: 'yurei', archetype: 'kiter', biome: 'bamboo', colors: ['#60a5fa', '#1e3a8a', '#dbeafe', '#fde047'], size: 1.05 },
  { name: 'Kitsunebi', title: 'Api Rubah Muda', family: 'kitsune', archetype: 'orbiter', biome: 'autumn', colors: ['#fb7185', '#9f1239', '#fed7aa', '#fef08a'], flags: { tail: true }, size: 0.95 },
  { name: 'Kasa-Kitsune', title: 'Bayangan Bambu', family: 'kitsune', archetype: 'chaser', biome: 'autumn', colors: ['#f59e0b', '#78350f', '#fef3c7', '#22d3ee'], flags: { tail: true }, size: 1.0 },
  { name: 'Tsurube-Otoshi', title: 'Lentera Kepala', family: 'lantern', archetype: 'summoner', biome: 'bamboo', colors: ['#f87171', '#450a0a', '#fbbf24', '#ffffff'], size: 1.08 },

  // TIER 2 (11-20)
  { name: 'Yurei Miko', title: 'Gadis Kuil Pilu', family: 'yurei', archetype: 'kiter', biome: 'shrine', colors: ['#f1f5f9', '#e11d48', '#fda4af', '#7dd3fc'], flags: { halo: true }, size: 1.05 },
  { name: 'Nekomata', title: 'Kucing Berekor Dua', family: 'kitsune', archetype: 'blinker', biome: 'shrine', colors: ['#c084fc', '#4c1d95', '#f5d0fe', '#fde047'], flags: { tail: true, horns: false }, size: 1.02 },
  { name: 'Karasu-Tengu', title: 'Gagak Gunung', family: 'tengu', archetype: 'charger', biome: 'autumn', colors: ['#334155', '#0f172a', '#ef4444', '#fbbf24'], flags: { wings: true }, size: 1.12 },
  { name: 'Tanuki-Bo', title: 'Penipu Lampion', family: 'tanuki', archetype: 'orbiter', biome: 'autumn', colors: ['#b45309', '#451a03', '#fef3c7', '#10b981'], flags: { tail: true }, size: 1.0 },
  { name: 'Kappa', title: 'Penghuni Sungai', family: 'kappa', archetype: 'chaser', biome: 'marsh', colors: ['#34d399', '#065f46', '#fde047', '#0f172a'], size: 1.02 },
  { name: 'Inugami', title: 'Roh Anjing Setia', family: 'kitsune', archetype: 'charger', biome: 'shrine', colors: ['#94a3b8', '#1e293b', '#f43f5e', '#fef08a'], flags: { tail: true }, size: 1.08 },
  { name: 'Jorogumo-Ko', title: 'Laba-Laba Kecil', family: 'spider', archetype: 'kiter', biome: 'bamboo', colors: ['#475569', '#881337', '#fda4af', '#f43f5e'], size: 1.0 },
  { name: 'Oni-Kojin', title: 'Pengawal Gerbang', family: 'oni', archetype: 'chaser', biome: 'shrine', colors: ['#dc2626', '#450a0a', '#fbbf24', '#fef08a'], flags: { horns: true }, size: 1.15 },
  { name: 'Noh-Kamen', title: 'Topeng Berkabung', family: 'mask', archetype: 'blinker', biome: 'shrine', colors: ['#fef2f2', '#991b1b', '#e2e8f0', '#020617'], flags: { halo: true }, size: 1.0 },
  { name: 'Biwa-Bokuboku', title: 'Kecapi Berhantu', family: 'lantern', archetype: 'summoner', biome: 'autumn', colors: ['#d97706', '#451a03', '#f9a8d4', '#fde047'], size: 1.05 },

  // TIER 3 (21-30)
  { name: 'Umibozu-Ko', title: 'Bayangan Rawa', family: 'yurei', archetype: 'chaser', biome: 'marsh', colors: ['#0e7490', '#083344', '#67e8f9', '#fef08a'], size: 1.15 },
  { name: 'Rokurokubi', title: 'Leher Panjang', family: 'serpent', archetype: 'kiter', biome: 'marsh', colors: ['#a7f3d0', '#134e4a', '#f472b6', '#ffffff'], size: 1.08 },
  { name: 'Suiko', title: 'Harimau Air', family: 'kappa', archetype: 'charger', biome: 'marsh', colors: ['#2dd4bf', '#115e59', '#99f6e4', '#fb7185'], flags: { tail: true }, size: 1.1 },
  { name: 'Dorotabo', title: 'Roh Lumpur', family: 'oni', archetype: 'chaser', biome: 'marsh', colors: ['#65a30d', '#365314', '#d9f99d', '#facc15'], size: 1.12 },
  { name: 'Sazae-Oni', title: 'Cangkang Rawa', family: 'spider', archetype: 'orbiter', biome: 'marsh', colors: ['#06b6d4', '#164e63', '#f0abfc', '#ffffff'], flags: { horns: true }, size: 1.06 },
  { name: 'Nure-Onna', title: 'Ular Basah', family: 'serpent', archetype: 'blinker', biome: 'marsh', colors: ['#4ade80', '#14532d', '#fef08a', '#f43f5e'], flags: { tail: true }, size: 1.12 },
  { name: 'Gama-Yokai', title: 'Katak Kabut', family: 'tanuki', archetype: 'summoner', biome: 'marsh', colors: ['#84cc16', '#1a2e05', '#fde047', '#ef4444'], size: 1.1 },
  { name: 'Kitsune-Kiri', title: 'Rubah Kabut', family: 'kitsune', archetype: 'blinker', biome: 'marsh', colors: ['#67e8f9', '#155e75', '#e0f2fe', '#c084fc'], flags: { tail: true }, size: 1.02 },
  { name: 'Kasa-Mizu', title: 'Payung Hujan', family: 'umbrella', archetype: 'kiter', biome: 'marsh', colors: ['#38bdf8', '#0c4a6e', '#bae6fd', '#fde047'], size: 1.08 },
  { name: 'Yanagi-Baba', title: 'Nenek Willow', family: 'yurei', archetype: 'summoner', biome: 'marsh', colors: ['#6ee7b7', '#064e3b', '#ecfdf5', '#fb923c'], flags: { halo: true }, size: 1.1 },

  // TIER 4 (31-40)
  { name: 'Ashigaru-Rei', title: 'Prajurit Hantu', family: 'samurai', archetype: 'chaser', biome: 'autumn', colors: ['#64748b', '#1e293b', '#f87171', '#fef08a'], size: 1.12 },
  { name: 'Yari-Borei', title: 'Tombak Abadi', family: 'samurai', archetype: 'charger', biome: 'shrine', colors: ['#94a3b8', '#334155', '#ef4444', '#67e8f9'], flags: { horns: true }, size: 1.16 },
  { name: 'Musha-Karasu', title: 'Ksatria Gagak', family: 'tengu', archetype: 'blinker', biome: 'shrine', colors: ['#475569', '#09090b', '#fbbf24', '#ef4444'], flags: { wings: true }, size: 1.15 },
  { name: 'Tsuchigumo', title: 'Laba-Laba Tanah', family: 'spider', archetype: 'charger', biome: 'bamboo', colors: ['#7c2d12', '#1c1917', '#fb923c', '#bef264'], size: 1.16 },
  { name: 'Hannya-Mask', title: 'Topeng Dendam', family: 'mask', archetype: 'orbiter', biome: 'shrine', colors: ['#b91c1c', '#450a0a', '#fef3c7', '#fde047'], flags: { horns: true }, size: 1.08 },
  { name: 'Dokuro-Hei', title: 'Tengkorak Besi', family: 'skull', archetype: 'kiter', biome: 'volcanic', colors: ['#cbd5e1', '#3f3f46', '#f97316', '#ef4444'], flags: { horns: true }, size: 1.14 },
  { name: 'Funa-Yurei', title: 'Pelaut Tenggelam', family: 'yurei', archetype: 'orbiter', biome: 'marsh', colors: ['#38bdf8', '#1e3a8a', '#e0f2fe', '#a7f3d0'], size: 1.12 },
  { name: 'Kasha', title: 'Kucing Api Makam', family: 'kitsune', archetype: 'charger', biome: 'volcanic', colors: ['#f97316', '#7c2d12', '#fef08a', '#ffffff'], flags: { tail: true }, size: 1.14 },
  { name: 'Hone-Onna', title: 'Wanita Tulang', family: 'skull', archetype: 'blinker', biome: 'autumn', colors: ['#fce7f3', '#831843', '#e2e8f0', '#fb7185'], flags: { halo: true }, size: 1.08 },
  { name: 'Shiro-Tsuru', title: 'Bangau Arwah', family: 'crane', archetype: 'kiter', biome: 'snow', colors: ['#f8fafc', '#475569', '#f43f5e', '#0f172a'], flags: { wings: true }, size: 1.12 },

  // TIER 5 (41-50)
  { name: 'Hi-Oni', title: 'Iblis Bara', family: 'oni', archetype: 'chaser', biome: 'volcanic', colors: ['#ef4444', '#7c2d12', '#fde047', '#ffffff'], flags: { horns: true }, size: 1.2 },
  { name: 'Kazan-Kitsune', title: 'Rubah Magma', family: 'kitsune', archetype: 'kiter', biome: 'volcanic', colors: ['#fb923c', '#991b1b', '#fef08a', '#ffffff'], flags: { tail: true, halo: true }, size: 1.14 },
  { name: 'Kuro-Moth', title: 'Ngengat Abu', family: 'moth', archetype: 'orbiter', biome: 'volcanic', colors: ['#f59e0b', '#27272a', '#fdba74', '#ef4444'], flags: { wings: true }, size: 1.1 },
  { name: 'Enenra', title: 'Roh Asap Hitam', family: 'wisp', archetype: 'blinker', biome: 'volcanic', colors: ['#71717a', '#18181b', '#fb923c', '#fde047'], size: 1.12 },
  { name: 'Yama-Oni', title: 'Raksasa Gunung', family: 'oni', archetype: 'charger', biome: 'volcanic', colors: ['#991b1b', '#292524', '#f59e0b', '#fef08a'], flags: { horns: true }, size: 1.24 },
  { name: 'Shiranui', title: 'Api Laut Malam', family: 'wisp', archetype: 'summoner', biome: 'volcanic', colors: ['#f43f5e', '#4c0519', '#fbbf24', '#ffffff'], flags: { halo: true }, size: 1.06 },
  { name: 'Baku-Fire', title: 'Pemakan Mimpi', family: 'tanuki', archetype: 'kiter', biome: 'volcanic', colors: ['#fb7185', '#450a0a', '#fcd34d', '#22d3ee'], flags: { horns: true, tail: true }, size: 1.16 },
  { name: 'Kagutsuchi-Ko', title: 'Percik Dewa Api', family: 'lantern', archetype: 'orbiter', biome: 'volcanic', colors: ['#fde047', '#b91c1c', '#ffffff', '#ef4444'], flags: { halo: true }, size: 1.1 },
  { name: 'Kuro-Samurai', title: 'Ksatria Hangus', family: 'samurai', archetype: 'charger', biome: 'volcanic', colors: ['#27272a', '#991b1b', '#f97316', '#fde047'], flags: { horns: true }, size: 1.2 },
  { name: 'Hibachi-Kumo', title: 'Laba-Laba Lahar', family: 'spider', archetype: 'summoner', biome: 'volcanic', colors: ['#dc2626', '#1c1917', '#fbbf24', '#ffffff'], size: 1.18 },

  // TIER 6 (51-60)
  { name: 'Yuki-Onna', title: 'Putri Salju Abadi', family: 'yurei', archetype: 'kiter', biome: 'snow', colors: ['#e0f2fe', '#0284c7', '#bae6fd', '#38bdf8'], flags: { halo: true }, size: 1.14 },
  { name: 'Tsurara-Onna', title: 'Roh Es Tajam', family: 'serpent', archetype: 'charger', biome: 'snow', colors: ['#7dd3fc', '#0c4a6e', '#ffffff', '#e0f2fe'], size: 1.14 },
  { name: 'Kori-Tengu', title: 'Tengu Badai Es', family: 'tengu', archetype: 'blinker', biome: 'snow', colors: ['#bae6fd', '#1e3a8a', '#f8fafc', '#22d3ee'], flags: { wings: true }, size: 1.18 },
  { name: 'Shiro-Kitsune', title: 'Rubah Salju Suci', family: 'kitsune', archetype: 'orbiter', biome: 'snow', colors: ['#f8fafc', '#60a5fa', '#e11d48', '#38bdf8'], flags: { tail: true, halo: true }, size: 1.14 },
  { name: 'Fubuki-Moth', title: 'Ngengat Badai', family: 'moth', archetype: 'summoner', biome: 'snow', colors: ['#e0f2fe', '#312e81', '#a5f3fc', '#fde047'], flags: { wings: true }, size: 1.15 },
  { name: 'Kori-Oni', title: 'Iblis Gletser', family: 'oni', archetype: 'chaser', biome: 'snow', colors: ['#38bdf8', '#1e3a8a', '#e0f2fe', '#f43f5e'], flags: { horns: true }, size: 1.24 },
  { name: 'Kagami-Mask', title: 'Cermin Beku', family: 'mask', archetype: 'kiter', biome: 'snow', colors: ['#f1f5f9', '#0369a1', '#67e8f9', '#0f172a'], flags: { halo: true }, size: 1.1 },
  { name: 'Haku-Tsuru', title: 'Bangau Kristal', family: 'crane', archetype: 'orbiter', biome: 'snow', colors: ['#ffffff', '#0ea5e9', '#fde047', '#1e3a8a'], flags: { wings: true }, size: 1.18 },
  { name: 'Yuki-Samurai', title: 'Penjaga Puncak', family: 'samurai', archetype: 'charger', biome: 'snow', colors: ['#cbd5e1', '#1e40af', '#7dd3fc', '#ffffff'], flags: { horns: true }, size: 1.2 },
  { name: 'Tsurara-Dokuro', title: 'Tengkorak Es', family: 'skull', archetype: 'summoner', biome: 'snow', colors: ['#dbeafe', '#1e3a8a', '#93c5fd', '#22d3ee'], flags: { horns: true }, size: 1.16 },

  // TIER 7 (61-70)
  { name: 'Gesshoku-Oni', title: 'Iblis Gerhana', family: 'oni', archetype: 'charger', biome: 'eclipse', colors: ['#581c87', '#1e1b4b', '#f43f5e', '#fde047'], flags: { horns: true, halo: true }, size: 1.26 },
  { name: 'Kuro-Kitsune', title: 'Rubah Tujuh Ekor', family: 'kitsune', archetype: 'blinker', biome: 'eclipse', colors: ['#3b0764', '#09090b', '#c084fc', '#f43f5e'], flags: { tail: true, halo: true }, size: 1.2 },
  { name: 'Raiju-Kage', title: 'Binatang Petir', family: 'serpent', archetype: 'charger', biome: 'eclipse', colors: ['#38bdf8', '#1e1b4b', '#fde047', '#ffffff'], flags: { tail: true, horns: true }, size: 1.2 },
  { name: 'Daitengu-Hei', title: 'Panglima Tengu', family: 'tengu', archetype: 'kiter', biome: 'bamboo', colors: ['#7f1d1d', '#09090b', '#fbbf24', '#22d3ee'], flags: { wings: true, horns: true }, size: 1.24 },
  { name: 'Kage-Samurai', title: 'Ronin Bayangan', family: 'samurai', archetype: 'blinker', biome: 'eclipse', colors: ['#1e1b4b', '#09090b', '#f43f5e', '#f8fafc'], flags: { horns: true }, size: 1.22 },
  { name: 'Tsuki-Moth', title: 'Ngengat Rembulan', family: 'moth', archetype: 'orbiter', biome: 'eclipse', colors: ['#c084fc', '#1e1b4b', '#fef08a', '#ffffff'], flags: { wings: true, halo: true }, size: 1.2 },
  { name: 'Jigoku-Chochin', title: 'Lentera Neraka', family: 'lantern', archetype: 'summoner', biome: 'volcanic', colors: ['#be123c', '#09090b', '#fb923c', '#fde047'], flags: { halo: true }, size: 1.18 },
  { name: 'Boshin-Spider', title: 'Penghisap Jiwa', family: 'spider', archetype: 'blinker', biome: 'eclipse', colors: ['#701a75', '#09090b', '#e879f9', '#67e8f9'], flags: { horns: true }, size: 1.22 },
  { name: 'Kuro-Kasa', title: 'Payung Gerhana', family: 'umbrella', archetype: 'orbiter', biome: 'eclipse', colors: ['#4c1d95', '#09090b', '#f43f5e', '#fde047'], flags: { halo: true }, size: 1.16 },
  { name: 'Senko-Yurei', title: 'Arwah Cahaya', family: 'yurei', archetype: 'summoner', biome: 'snow', colors: ['#a5b4fc', '#1e1b4b', '#fef08a', '#f43f5e'], flags: { halo: true, wings: true }, size: 1.18 },

  // TIER 8 (71-80)
  { name: 'Amatsu-Wisp', title: 'Nyala Surgawi', family: 'wisp', archetype: 'orbiter', biome: 'eclipse', colors: ['#fde047', '#78350f', '#ffffff', '#ef4444'], flags: { halo: true }, size: 1.15 },
  { name: 'Kagura-Mask', title: 'Topeng Dewa Kuno', family: 'mask', archetype: 'summoner', biome: 'shrine', colors: ['#fef08a', '#991b1b', '#f43f5e', '#22d3ee'], flags: { horns: true, halo: true }, size: 1.2 },
  { name: 'Shinobi-Kappa', title: 'Pembunuh Air', family: 'kappa', archetype: 'blinker', biome: 'marsh', colors: ['#0d9488', '#042f2e', '#fde047', '#f43f5e'], flags: { tail: true }, size: 1.18 },
  { name: 'O-Dokuro', title: 'Tengkorak Raksasa', family: 'skull', archetype: 'charger', biome: 'volcanic', colors: ['#f8fafc', '#450a0a', '#ef4444', '#fde047'], flags: { horns: true, halo: true }, size: 1.28 },
  { name: 'Kinjishi-Oni', title: 'Iblis Singa Emas', family: 'oni', archetype: 'charger', biome: 'volcanic', colors: ['#f59e0b', '#7c2d12', '#fef08a', '#ffffff'], flags: { horns: true, halo: true }, size: 1.3 },
  { name: 'Kurenai-Tsuru', title: 'Bangau Darah', family: 'crane', archetype: 'blinker', biome: 'autumn', colors: ['#f43f5e', '#4c0519', '#fde68a', '#ffffff'], flags: { wings: true, halo: true }, size: 1.24 },
  { name: 'Orochi-Shita', title: 'Tunas Delapan Ular', family: 'serpent', archetype: 'kiter', biome: 'marsh', colors: ['#10b981', '#064e3b', '#f43f5e', '#fde047'], flags: { horns: true, tail: true }, size: 1.24 },
  { name: 'Tamamo-Kage', title: 'Gema Sembilan Ekor', family: 'kitsune', archetype: 'summoner', biome: 'eclipse', colors: ['#fda4af', '#881337', '#fef08a', '#22d3ee'], flags: { tail: true, halo: true }, size: 1.24 },
  { name: 'Tenshi-Tengu', title: 'Serafim Badai', family: 'tengu', archetype: 'orbiter', biome: 'snow', colors: ['#fef3c7', '#1e3a8a', '#f43f5e', '#38bdf8'], flags: { wings: true, halo: true }, size: 1.26 },
  { name: 'Shogun-Rei', title: 'Panglima Abadi', family: 'samurai', archetype: 'charger', biome: 'eclipse', colors: ['#e11d48', '#0f172a', '#fde047', '#ffffff'], flags: { horns: true, halo: true }, size: 1.32 },
];

export const GHOSTS: GhostDef[] = RAW_GHOSTS.map((raw, idx) => {
  const index = idx + 1;
  const tier = Math.floor(idx / 10) + 1;
  const hp = Math.round(42 * Math.pow(1.48, tier - 1) + (idx % 10) * 7 * tier);
  const speed = Math.round(62 + tier * 5.6 + (raw.archetype === 'charger' ? 14 : raw.archetype === 'kiter' ? -4 : 0));
  const damage = Math.round(8 + tier * 3.1);
  const xp = Math.round(10 * Math.pow(1.16, tier - 1));
  const coins = Math.round(5 + tier * 3.2);
  return {
    id: `ghost_${index.toString().padStart(2, '0')}`,
    index,
    name: raw.name,
    title: raw.title,
    tier,
    biome: raw.biome,
    family: raw.family,
    archetype: raw.archetype,
    primaryColor: raw.colors[0],
    secondaryColor: raw.colors[1],
    accentColor: raw.colors[2],
    eyeColor: raw.colors[3],
    hasHorns: Boolean(raw.flags?.horns),
    hasHalo: Boolean(raw.flags?.halo),
    hasWings: Boolean(raw.flags?.wings),
    hasTail: Boolean(raw.flags?.tail),
    size: raw.size ?? 1.0,
    hp,
    speed,
    damage,
    xp,
    coins,
  };
});

// ==================== 20 COLOSSAL BOSSES ====================
interface RawBossEntry {
  name: string;
  epithet: string;
  biome: BiomeId;
  family: GhostFamily;
  colors: [string, string, string, string];
  patterns: BossPattern[];
  scale: number;
}

const RAW_BOSSES: RawBossEntry[] = [
  { name: 'Kasa-Oja', epithet: 'Raja Payung Raksasa', biome: 'bamboo', family: 'umbrella', colors: ['#ef4444', '#450a0a', '#fde047', '#ffffff'], patterns: ['radial_curtain', 'dash_cleave'], scale: 3.4 },
  { name: 'Bakeneko-Dai', epithet: 'Kucing Siluman Kuil', biome: 'shrine', family: 'kitsune', colors: ['#c084fc', '#3b0764', '#f5d0fe', '#fde047'], patterns: ['dash_cleave', 'spiral_storm'], scale: 3.5 },
  { name: 'O-Kappa', epithet: 'Penguasa Arus Hitam', biome: 'marsh', family: 'kappa', colors: ['#10b981', '#064e3b', '#fde047', '#f43f5e'], patterns: ['ring_shockwave', 'radial_curtain'], scale: 3.6 },
  { name: 'Chochin-Tei', epithet: 'Kaisar Lentera Api', biome: 'bamboo', family: 'lantern', colors: ['#f97316', '#7c2d12', '#fef08a', '#ffffff'], patterns: ['meteor_seals', 'spiral_storm'], scale: 3.6 },
  { name: 'Kuro-Tanuki', epithet: 'Raksasa Ilusi Hutan', biome: 'autumn', family: 'tanuki', colors: ['#b45309', '#292524', '#fde047', '#34d399'], patterns: ['ring_shockwave', 'meteor_seals'], scale: 3.7 },
  { name: 'Jorogumo', epithet: 'Ratu Laba-Laba Darah', biome: 'autumn', family: 'spider', colors: ['#be123c', '#18181b', '#fda4af', '#fde047'], patterns: ['radial_curtain', 'sweep_arc'], scale: 3.8 },
  { name: 'Sojobo', epithet: 'Raja Tengu Kurama', biome: 'shrine', family: 'tengu', colors: ['#dc2626', '#0f172a', '#fbbf24', '#ffffff'], patterns: ['dash_cleave', 'sweep_arc', 'spiral_storm'], scale: 3.8 },
  { name: 'Umibozu', epithet: 'Kolosus Samudra Gelap', biome: 'marsh', family: 'yurei', colors: ['#0284c7', '#082f49', '#67e8f9', '#fef08a'], patterns: ['ring_shockwave', 'radial_curtain', 'meteor_seals'], scale: 4.1 },
  { name: 'Ibaraki-Doji', epithet: 'Panglima Tangan Besi', biome: 'volcanic', family: 'oni', colors: ['#ef4444', '#450a0a', '#fbbf24', '#ffffff'], patterns: ['dash_cleave', 'ring_shockwave', 'sweep_arc'], scale: 4.0 },
  { name: 'Noh-Kotei', epithet: 'Dewa Topeng Seribu', biome: 'shrine', family: 'mask', colors: ['#f8fafc', '#881337', '#f43f5e', '#fde047'], patterns: ['spiral_storm', 'meteor_seals', 'radial_curtain'], scale: 3.9 },
  { name: 'Shuten-Doji', epithet: 'Raja Oni Gunung Oe', biome: 'volcanic', family: 'oni', colors: ['#b91c1c', '#1c1917', '#f59e0b', '#fef08a'], patterns: ['sweep_arc', 'ring_shockwave', 'meteor_seals'], scale: 4.2 },
  { name: 'Yuki-Jotei', epithet: 'Permaisuri Badai Salju', biome: 'snow', family: 'yurei', colors: ['#7dd3fc', '#0c4a6e', '#ffffff', '#38bdf8'], patterns: ['spiral_storm', 'radial_curtain', 'ring_shockwave'], scale: 4.0 },
  { name: 'O-Tsuru', epithet: 'Bangau Bintang Suci', biome: 'snow', family: 'crane', colors: ['#f8fafc', '#1e3a8a', '#f43f5e', '#fde047'], patterns: ['sweep_arc', 'spiral_storm', 'dash_cleave'], scale: 4.1 },
  { name: 'Gashadokuro', epithet: 'Tengkorak Kelaparan', biome: 'volcanic', family: 'skull', colors: ['#e2e8f0', '#27272a', '#ef4444', '#fde047'], patterns: ['ring_shockwave', 'sweep_arc', 'meteor_seals'], scale: 4.5 },
  { name: 'Tsuchigumo-Dai', epithet: 'Titan Laba-Laba Abu', biome: 'volcanic', family: 'spider', colors: ['#9a3412', '#09090b', '#fb923c', '#bef264'], patterns: ['radial_curtain', 'dash_cleave', 'meteor_seals'], scale: 4.3 },
  { name: 'Hannya-Shogun', epithet: 'Shogun Murka Merah', biome: 'shrine', family: 'samurai', colors: ['#e11d48', '#0f172a', '#fbbf24', '#ffffff'], patterns: ['dash_cleave', 'sweep_arc', 'ring_shockwave'], scale: 4.3 },
  { name: 'Tamamo-no-Mae', epithet: 'Rubah Sembilan Ekor', biome: 'eclipse', family: 'kitsune', colors: ['#fb7185', '#4c0519', '#fde047', '#22d3ee'], patterns: ['spiral_storm', 'meteor_seals', 'radial_curtain', 'dash_cleave'], scale: 4.4 },
  { name: 'Yamata-no-Orochi', epithet: 'Naga Ular Berkepala Delapan', biome: 'marsh', family: 'serpent', colors: ['#10b981', '#022c22', '#f43f5e', '#fde047'], patterns: ['spiral_storm', 'ring_shockwave', 'sweep_arc', 'meteor_seals'], scale: 4.7 },
  { name: 'Sutoku-Tenno', epithet: 'Kaisar Tengu Gerhana', biome: 'eclipse', family: 'tengu', colors: ['#a855f7', '#09090b', '#fde047', '#f43f5e'], patterns: ['dash_cleave', 'spiral_storm', 'radial_curtain', 'meteor_seals'], scale: 4.6 },
  { name: 'Tsukuyomi-Kage', epithet: 'Dewa Bulan Berdarah', biome: 'eclipse', family: 'samurai', colors: ['#f43f5e', '#09090b', '#fef08a', '#67e8f9'], patterns: ['spiral_storm', 'dash_cleave', 'ring_shockwave', 'sweep_arc', 'meteor_seals'], scale: 5.1 },
];

export const BOSSES: BossDef[] = RAW_BOSSES.map((raw, idx) => {
  const index = idx + 1;
  const hp = Math.round(950 * Math.pow(1.24, idx));
  const speed = Math.round(50 + idx * 2.4);
  const damage = Math.round(18 + idx * 3.0);
  const xp = Math.round(95 * Math.pow(1.15, idx));
  const coins = Math.round(95 + idx * 55);
  return {
    id: `boss_${index.toString().padStart(2, '0')}`,
    index,
    name: raw.name,
    epithet: raw.epithet,
    tier: index,
    biome: raw.biome,
    family: raw.family,
    primaryColor: raw.colors[0],
    secondaryColor: raw.colors[1],
    accentColor: raw.colors[2],
    eyeColor: raw.colors[3],
    scale: raw.scale,
    hp,
    speed,
    damage,
    xp,
    coins,
    patterns: raw.patterns,
    killRequirement: 24 + idx * 28,
  };
});

// ==================== 30 ANIME-INSPIRED WEAPONS (DIVERSE ATTACK PATTERNS!) ====================
interface RawWeaponEntry {
  name: string;
  family: WeaponFamily;
  rarity: WeaponDef['rarity'];
  damage: number;
  cooldown: number;
  range: number;
  speed: number;
  count: number;
  crit: number;
  critMult: number;
  knockback: number;
  effect: WeaponEffect;
  pattern: AttackPattern;
  color: string;
  trail: string;
  cost: number;
  description: string;
}

const RAW_WEAPONS: RawWeaponEntry[] = [
  // KATANA (1-5): Wide cleaves, sakura storms, multi-blade gates, eclipsed waves!
  { name: 'Kiri-Katana', family: 'katana', rarity: 'common', damage: 26, cooldown: 0.34, range: 105, speed: 0, count: 1, crit: 0.16, critMult: 1.9, knockback: 185, effect: 'none', pattern: 'slash_arc', color: '#e2e8f0', trail: '#7dd3fc', cost: 0, description: 'Tebasan sabit cepat dengan kombo 3 tahap dan gelombang angin.' },
  { name: 'Beni-Sakura', family: 'katana', rarity: 'rare', damage: 32, cooldown: 0.38, range: 118, speed: 0, count: 2, crit: 0.18, critMult: 1.95, knockback: 205, effect: 'lifesteal', pattern: 'great_cleave', color: '#fda4af', trail: '#f43f5e', cost: 130, description: 'Gelombang sabit sakura super lebar yang menyerap HP musuh.' },
  { name: 'Raikiri-Blade', family: 'katana', rarity: 'epic', damage: 58, cooldown: 0.3, range: 138, speed: 0, count: 3, crit: 0.26, critMult: 2.25, knockback: 225, effect: 'lightning', pattern: 'blade_storm', color: '#fef08a', trail: '#38bdf8', cost: 260, description: 'Menembakkan kawanan bilah petir yang menyambar berantai.' },
  { name: 'Kagutsuchi-Edge', family: 'katana', rarity: 'legendary', damage: 86, cooldown: 0.29, range: 175, speed: 0, count: 2, crit: 0.3, critMult: 2.4, knockback: 265, effect: 'burn', pattern: 'great_cleave', color: '#fb923c', trail: '#ef4444', cost: 680, description: 'Gelombang pedang api raksasa ala Bankai yang membakar satu jalur.' },
  { name: 'Muramasa-Eclipse', family: 'katana', rarity: 'mythic', damage: 130, cooldown: 0.26, range: 215, speed: 0, count: 4, crit: 0.38, critMult: 2.65, knockback: 295, effect: 'nova', pattern: 'blade_storm', color: '#fde047', trail: '#e11d48', cost: 1600, description: 'Gerbang bilah gerhana yang melepaskan gelombang & hujan pedang merah.' },

  // OFUDA / MAGE GRIMOIRES (6-10): Zoltraak beams, Judradjim lightning, Meteor rain!
  { name: 'Kaze-Ofuda', family: 'ofuda', rarity: 'common', damage: 20, cooldown: 0.38, range: 380, speed: 410, count: 2, crit: 0.14, critMult: 1.8, knockback: 95, effect: 'homing', pattern: 'homing_swarm', color: '#fef3c7', trail: '#38bdf8', cost: 40, description: 'Mantra kertas ganda yang otomatis mengejar yokai terdekat.' },
  { name: 'Kori-Ofuda', family: 'ofuda', rarity: 'rare', damage: 32, cooldown: 0.44, range: 400, speed: 420, count: 3, crit: 0.18, critMult: 1.95, knockback: 115, effect: 'freeze', pattern: 'meteor_rain', color: '#bae6fd', trail: '#0ea5e9', cost: 140, description: 'Menjatuhkan segel es dari langit yang membekukan area luas.' },
  { name: 'Zoltraak-Scroll', family: 'ofuda', rarity: 'epic', damage: 56, cooldown: 0.56, range: 480, speed: 0, count: 1, crit: 0.22, critMult: 2.15, knockback: 160, effect: 'pierce', pattern: 'zoltraak_beam', color: '#e0f2fe', trail: '#38bdf8', cost: 340, description: 'Terinspirasi Frieren: laser sihir jiwa putih-biru penembus barisan.' },
  { name: 'Judradjim-Seal', family: 'ofuda', rarity: 'legendary', damage: 76, cooldown: 0.58, range: 460, speed: 0, count: 3, crit: 0.26, critMult: 2.3, knockback: 170, effect: 'lightning', pattern: 'judradjim_storm', color: '#fef08a', trail: '#60a5fa', cost: 820, description: 'Terinspirasi Frieren: badai petir langit di 3 area raksasa sekaligus.' },
  { name: 'Amaterasu-Grimoire', family: 'ofuda', rarity: 'mythic', damage: 114, cooldown: 0.48, range: 540, speed: 0, count: 3, crit: 0.34, critMult: 2.55, knockback: 210, effect: 'nova', pattern: 'zoltraak_beam', color: '#fef9c3', trail: '#f59e0b', cost: 1850, description: 'Tiga lingkaran sihir matahari menembakkan laser surya super lebar.' },

  // SHURIKEN / KAGUNE / KUNAI (11-15)
  { name: 'Tetsu-Kunai', family: 'shuriken', rarity: 'common', damage: 17, cooldown: 0.22, range: 360, speed: 560, count: 2, crit: 0.16, critMult: 1.9, knockback: 75, effect: 'pierce', pattern: 'homing_swarm', color: '#cbd5e1', trail: '#94a3b8', cost: 35, description: 'Lemparan kunai cepat menembus barisan hantu.' },
  { name: 'Rinkaku-Fang', family: 'shuriken', rarity: 'rare', damage: 30, cooldown: 0.36, range: 165, speed: 0, count: 3, crit: 0.22, critMult: 2.05, knockback: 140, effect: 'lifesteal', pattern: 'kagune_lash', color: '#f43f5e', trail: '#be123c', cost: 150, description: 'Terinspirasi Tokyo Ghoul: 3 tentakel Kagune merah mencambuk & sedot HP.' },
  { name: 'Fuuma-Star', family: 'shuriken', rarity: 'epic', damage: 46, cooldown: 0.28, range: 420, speed: 520, count: 3, crit: 0.25, critMult: 2.2, knockback: 120, effect: 'boomerang', pattern: 'orbital_saws', color: '#67e8f9', trail: '#06b6d4', cost: 380, description: 'Cincin shuriken raksasa berputar balik memotong seluruh kerumunan.' },
  { name: 'Centipede-Kagune', family: 'shuriken', rarity: 'legendary', damage: 68, cooldown: 0.32, range: 215, speed: 0, count: 5, crit: 0.3, critMult: 2.38, knockback: 180, effect: 'lifesteal', pattern: 'kagune_lash', color: '#e11d48', trail: '#4c0519', cost: 880, description: 'Terinspirasi Kaneki Kakuja: 5 tentakel bio-merah mengamuk super cepat.' },
  { name: 'Mugen-Chakram', family: 'shuriken', rarity: 'mythic', damage: 96, cooldown: 0.22, range: 470, speed: 620, count: 6, crit: 0.38, critMult: 2.68, knockback: 160, effect: 'boomerang', pattern: 'blade_storm', color: '#f0abfc', trail: '#e879f9', cost: 1950, description: 'Six-blade cakra bayangan melayang membombardir arena tanpa henti.' },

  // YARI / NAGINATA (16-20)
  { name: 'Take-Yari', family: 'yari', rarity: 'common', damage: 30, cooldown: 0.4, range: 135, speed: 0, count: 1, crit: 0.14, critMult: 1.85, knockback: 230, effect: 'pierce', pattern: 'thrust_lance', color: '#a7f3d0', trail: '#34d399', cost: 50, description: 'Tusukan tombak panjang menembus barisan yokai.' },
  { name: 'Suiren-Naginata', family: 'yari', rarity: 'rare', damage: 46, cooldown: 0.36, range: 155, speed: 0, count: 2, crit: 0.18, critMult: 2.05, knockback: 250, effect: 'freeze', pattern: 'great_cleave', color: '#7dd3fc', trail: '#0284c7', cost: 170, description: 'Gelombang air Naginata super lebar yang membekukan gerombolan.' },
  { name: 'Kuro-Halberd', family: 'yari', rarity: 'epic', damage: 70, cooldown: 0.38, range: 185, speed: 0, count: 1, crit: 0.24, critMult: 2.25, knockback: 280, effect: 'vortex', pattern: 'domain_nova', color: '#c4b5fd', trail: '#7c3aed', cost: 420, description: 'Pusaran gravitasi ungu menarik hantu lalu menebas seluruh area.' },
  { name: 'Ryu-Lance', family: 'yari', rarity: 'legendary', damage: 102, cooldown: 0.35, range: 210, speed: 0, count: 3, crit: 0.28, critMult: 2.4, knockback: 310, effect: 'lightning', pattern: 'thrust_lance', color: '#fde047', trail: '#06b6d4', cost: 940, description: 'Tiga tombak naga petir melesat panjang dengan ledakan listrik.' },
  { name: 'Gate-Of-Gungnir', family: 'yari', rarity: 'mythic', damage: 148, cooldown: 0.32, range: 280, speed: 0, count: 6, crit: 0.35, critMult: 2.7, knockback: 340, effect: 'nova', pattern: 'blade_storm', color: '#fef08a', trail: '#f43f5e', cost: 2100, description: 'Enam tombak legendaris ditembakkan dari portal langit serentak.' },

  // BOW / SPIRIT CANNON (21-25)
  { name: 'Hama-Yumi', family: 'bow', rarity: 'common', damage: 24, cooldown: 0.38, range: 450, speed: 640, count: 1, crit: 0.2, critMult: 2.0, knockback: 135, effect: 'pierce', pattern: 'homing_swarm', color: '#fef3c7', trail: '#f59e0b', cost: 60, description: 'Busur suci dengan panah cahaya penembus kabut.' },
  { name: 'Tsuki-Bow', family: 'bow', rarity: 'rare', damage: 38, cooldown: 0.42, range: 460, speed: 660, count: 3, crit: 0.22, critMult: 2.15, knockback: 145, effect: 'split', pattern: 'meteor_rain', color: '#e0e7ff', trail: '#818cf8', cost: 200, description: 'Hujan 3 panah bulan dari langit yang terbelah saat mendarat.' },
  { name: 'Kazan-Cannon', family: 'bow', rarity: 'epic', damage: 72, cooldown: 0.5, range: 490, speed: 0, count: 2, crit: 0.25, critMult: 2.25, knockback: 240, effect: 'burn', pattern: 'zoltraak_beam', color: '#fb923c', trail: '#dc2626', cost: 480, description: 'Meriam roh api menembakkan sinar magma super tebal.' },
  { name: 'Seiryu-Arc', family: 'bow', rarity: 'legendary', damage: 90, cooldown: 0.38, range: 520, speed: 740, count: 5, crit: 0.3, critMult: 2.45, knockback: 190, effect: 'freeze', pattern: 'meteor_rain', color: '#67e8f9', trail: '#0284c7', cost: 1050, description: 'Hujan 5 panah naga biru dari langit membekukan ratusan hantu.' },
  { name: 'Sora-Railgun', family: 'bow', rarity: 'mythic', damage: 162, cooldown: 0.44, range: 590, speed: 0, count: 2, crit: 0.38, critMult: 2.8, knockback: 310, effect: 'lightning', pattern: 'zoltraak_beam', color: '#fef9c3', trail: '#38bdf8', cost: 2300, description: 'Meriam cahaya orbital ganda penembus seluruh layar & bos raksasa.' },

  // SACRED BELL / SCYTHE / DOMAIN (26-30)
  { name: 'Suzu-Bell', family: 'bell', rarity: 'common', damage: 24, cooldown: 0.52, range: 155, speed: 0, count: 1, crit: 0.14, critMult: 1.85, knockback: 270, effect: 'nova', pattern: 'domain_nova', color: '#fde68a', trail: '#f59e0b', cost: 70, description: 'Gelombang lonceng kuil yang mendorong mundur kerumunan yokai.' },
  { name: 'Kaze-Tessen', family: 'bell', rarity: 'rare', damage: 38, cooldown: 0.46, range: 180, speed: 0, count: 2, crit: 0.18, critMult: 2.05, knockback: 260, effect: 'vortex', pattern: 'orbital_saws', color: '#6ee7b7', trail: '#10b981', cost: 220, description: 'Kipas angin besi membentuk pusaran pemotong di sekitarmu.' },
  { name: 'Kuro-Scythe', family: 'bell', rarity: 'epic', damage: 68, cooldown: 0.42, range: 195, speed: 0, count: 4, crit: 0.26, critMult: 2.3, knockback: 270, effect: 'lifesteal', pattern: 'kagune_lash', color: '#e879f9', trail: '#9333ea', cost: 520, description: 'Sabit & cambuk bayangan ungu berputar 360 derajat menyedot HP.' },
  { name: 'Raijin-Taiko', family: 'bell', rarity: 'legendary', damage: 102, cooldown: 0.5, range: 235, speed: 0, count: 4, crit: 0.3, critMult: 2.45, knockback: 320, effect: 'lightning', pattern: 'judradjim_storm', color: '#fde047', trail: '#3b82f6', cost: 1180, description: 'Dentuman drum petir yang menyambar 4 area luas di sekitar.' },
  { name: 'Tsukuyomi-Domain', family: 'bell', rarity: 'mythic', damage: 148, cooldown: 0.44, range: 270, speed: 0, count: 3, crit: 0.36, critMult: 2.75, knockback: 360, effect: 'vortex', pattern: 'domain_nova', color: '#fda4af', trail: '#fde047', cost: 2600, description: 'Domain Bulan Merah super luas yang menyedot & meluluhlantakkan layar.' },

  // NEW ANIME-INSPIRED ARSENAL (31-36: 1 per weapon family!)
  { name: 'Enma-Cursed', family: 'katana', rarity: 'legendary', damage: 94, cooldown: 0.31, range: 210, speed: 0, count: 3, crit: 0.32, critMult: 2.5, knockback: 265, effect: 'lightning', pattern: 'time_slash', color: '#c084fc', trail: '#a855f7', cost: 1120, description: 'Terinspirasi One Piece: katana terkutuk yang mengiris dimensi dengan petir ungu.' },
  { name: 'Rasen-Grimoire', family: 'ofuda', rarity: 'legendary', damage: 88, cooldown: 0.42, range: 470, speed: 460, count: 2, crit: 0.28, critMult: 2.35, knockback: 185, effect: 'vortex', pattern: 'rasen_spiral', color: '#67e8f9', trail: '#0284c7', cost: 1240, description: 'Terinspirasi Naruto: melempar bola cakra angin penyedot yokai yang meledak.' },
  { name: 'Black-Flash-Seal', family: 'shuriken', rarity: 'mythic', damage: 138, cooldown: 0.29, range: 250, speed: 0, count: 4, crit: 0.45, critMult: 2.9, knockback: 250, effect: 'lightning', pattern: 'black_flash_dash', color: '#ef4444', trail: '#09090b', cost: 2450, description: 'Terinspirasi JJK: segel Kilatan Hitam merah-pekat dengan peluang crit mematikan.' },
  { name: 'Seiryu-Trident', family: 'yari', rarity: 'epic', damage: 74, cooldown: 0.38, range: 360, speed: 420, count: 2, crit: 0.24, critMult: 2.2, knockback: 245, effect: 'freeze', pattern: 'water_dragon', color: '#38bdf8', trail: '#0369a1', cost: 580, description: 'Terinspirasi Demon Slayer: gelombang naga air biru bergulung pembeku barisan.' },
  { name: 'Excalibur-Arc', family: 'bow', rarity: 'mythic', damage: 176, cooldown: 0.46, range: 620, speed: 0, count: 2, crit: 0.4, critMult: 2.85, knockback: 330, effect: 'nova', pattern: 'zoltraak_beam', color: '#fde047', trail: '#f59e0b', cost: 2750, description: 'Terinspirasi Fate: busur suci penembak sinar emas Excalibur penembus seluruh layar.' },
  { name: 'Susanoo-Chime', family: 'bell', rarity: 'mythic', damage: 158, cooldown: 0.44, range: 290, speed: 0, count: 4, crit: 0.36, critMult: 2.75, knockback: 350, effect: 'lightning', pattern: 'time_slash', color: '#d8b4fe', trail: '#7e22ce', cost: 2900, description: 'Terinspirasi Naruto: lonceng zirah ungu raksasa yang mencabik ruang & petir.' },
];

export const WEAPONS: WeaponDef[] = RAW_WEAPONS.map((raw, idx) => ({
  id: `wpn_${(idx + 1).toString().padStart(2, '0')}`,
  index: idx + 1,
  name: raw.name,
  family: raw.family,
  rarity: raw.rarity,
  damage: raw.damage,
  cooldown: raw.cooldown,
  range: raw.range,
  projectileSpeed: raw.speed,
  projectileCount: raw.count,
  critChance: raw.crit,
  critMult: raw.critMult,
  knockback: raw.knockback,
  effect: raw.effect,
  attackPattern: raw.pattern,
  color: raw.color,
  trailColor: raw.trail,
  cost: raw.cost,
  description: raw.description,
}));

// ==================== 15 PASSIVE LEVEL-UP STAT SCROLLS ====================
export const LEVEL_UPGRADES: LevelUpgradeDef[] = [
  { id: 'upg_dmg', name: 'Jiwa Pedang Tajam', description: '+15% seluruh damage serangan', statKey: 'damagePct', value: 0.15, accent: '#f43f5e', iconType: 'blade' },
  { id: 'upg_aspd', name: 'Angin Tebasan', description: '+11% kecepatan serang & cast', statKey: 'attackSpeedPct', value: 0.11, accent: '#38bdf8', iconType: 'wind' },
  { id: 'upg_area', name: 'Domain Tak Terbatas', description: '+15% ukuran area skill & pedang', statKey: 'areaPct', value: 0.15, accent: '#c084fc', iconType: 'area' },
  { id: 'upg_proj', name: 'Gema Seribu Bilah', description: '+1 jumlah tebasan / proyektil / tentakel', statKey: 'bonusProjectiles', value: 1, accent: '#fde047', iconType: 'multi' },
  { id: 'upg_crit', name: 'Mata Elang', description: '+7% peluang Critical Hit', statKey: 'critChance', value: 0.07, accent: '#fde047', iconType: 'eye' },
  { id: 'upg_critm', name: 'Petir Penghancur', description: '+30% damage Critical Hit', statKey: 'critMult', value: 0.3, accent: '#fb923c', iconType: 'bolt' },
  { id: 'upg_hp', name: 'Berkah Kuil', description: '+28 Max HP & pulihkan 28 HP', statKey: 'maxHp', value: 28, accent: '#34d399', iconType: 'heart' },
  { id: 'upg_spd', name: 'Langkah Kaze', description: '+9% kecepatan lari', statKey: 'moveSpeedPct', value: 0.09, accent: '#67e8f9', iconType: 'boot' },
  { id: 'upg_mag', name: 'Magnet Magatama', description: '+60 jangkauan serap XP & koin', statKey: 'magnetRange', value: 60, accent: '#a78bfa', iconType: 'orb' },
  { id: 'upg_dash', name: 'Bayangan Kilat', description: '-14% cooldown Dash', statKey: 'dashCdPct', value: 0.14, accent: '#818cf8', iconType: 'dash' },
  { id: 'upg_spi', name: 'Aliran Chakra', description: '+4 regenerasi Spirit per detik', statKey: 'spiritRegen', value: 4, accent: '#2dd4bf', iconType: 'spirit' },
  { id: 'upg_reg', name: 'Darah Ghoul', description: '+1.1 regenerasi HP per detik', statKey: 'hpRegen', value: 1.1, accent: '#86efac', iconType: 'leaf' },
  { id: 'upg_arm', name: 'Zirah Rohani', description: '+6% reduksi damage diterima', statKey: 'armorPct', value: 0.06, accent: '#cbd5e1', iconType: 'shield' },
  { id: 'upg_xp', name: 'Kebijaksanaan Elf', description: '+14% perolehan XP', statKey: 'xpMult', value: 0.14, accent: '#7dd3fc', iconType: 'book' },
  { id: 'upg_luck', name: 'Keberuntungan Kitsune', description: '+12% peluang kartu & peti langka', statKey: 'luckPct', value: 0.12, accent: '#fbbf24', iconType: 'star' },
];

export const META_UPGRADES: MetaUpgradeDef[] = [
  { id: 'meta_power', name: 'Kekuatan Hunter', description: '+12% damage dasar per level', maxLevel: 15, baseCost: 50, costStep: 45, statLabel: 'DMG', valuePerLevel: 0.12 },
  { id: 'meta_vitality', name: 'Vitalitas Abadi', description: '+24 Max HP dasar per level', maxLevel: 15, baseCost: 45, costStep: 40, statLabel: 'HP', valuePerLevel: 24 },
  { id: 'meta_area', name: 'Ekspansi Domain', description: '+6% ukuran area sihir & tebasan', maxLevel: 10, baseCost: 70, costStep: 55, statLabel: 'AREA', valuePerLevel: 0.06 },
  { id: 'meta_agility', name: 'Kelincahan Shinobi', description: '+4% gerak & +5% serang per level', maxLevel: 10, baseCost: 60, costStep: 55, statLabel: 'AGI', valuePerLevel: 0.04 },
  { id: 'meta_crit', name: 'Ketajaman Jiwa', description: '+3% crit rate & +14% crit dmg', maxLevel: 10, baseCost: 70, costStep: 60, statLabel: 'CRIT', valuePerLevel: 0.03 },
  { id: 'meta_fortune', name: 'Anugerah Magatama', description: '+18% perolehan koin Magatama', maxLevel: 10, baseCost: 60, costStep: 50, statLabel: 'COIN', valuePerLevel: 0.18 },
  { id: 'meta_spirit', name: 'Aliran Tsukuyomi', description: '+3 regen Spirit & cepat Ult', maxLevel: 10, baseCost: 65, costStep: 55, statLabel: 'SPI', valuePerLevel: 3 },
  { id: 'meta_proj', name: 'Duplikasi Jiwa', description: '+1 proyektil / pedang bonus (Maks 2)', maxLevel: 2, baseCost: 380, costStep: 520, statLabel: 'PROJ', valuePerLevel: 1 },
];

export const BIOME_LABELS: Record<
  BiomeId,
  { name: string; floor: string; floorAlt: string; accent: string; fog: string; weather: WeatherType }
> = {
  bamboo: {
    name: 'Hutan Bambu Rembulan',
    floor: '#152720',
    floorAlt: '#1b3128',
    accent: '#4ade80',
    fog: 'rgba(14, 38, 30, 0.25)',
    weather: 'mist_fireflies',
  },
  shrine: {
    name: 'Kuil Torii Merah',
    floor: '#241b22',
    floorAlt: '#2e222b',
    accent: '#fb7185',
    fog: 'rgba(48, 16, 28, 0.24)',
    weather: 'clear_petals',
  },
  marsh: {
    name: 'Rawa Kabut Sunyi',
    floor: '#132329',
    floorAlt: '#182e35',
    accent: '#2dd4bf',
    fog: 'rgba(10, 36, 44, 0.30)',
    weather: 'rain_storm',
  },
  volcanic: {
    name: 'Lembah Abu Bara',
    floor: '#261614',
    floorAlt: '#331c18',
    accent: '#fb923c',
    fog: 'rgba(54, 18, 12, 0.28)',
    weather: 'ash_embers',
  },
  snow: {
    name: 'Puncak Salju Suci',
    floor: '#1c2a3a',
    floorAlt: '#243548',
    accent: '#7dd3fc',
    fog: 'rgba(20, 42, 68, 0.24)',
    weather: 'blizzard',
  },
  autumn: {
    name: 'Hutan Momiji Emas',
    floor: '#2a1a16',
    floorAlt: '#36211a',
    accent: '#f59e0b',
    fog: 'rgba(58, 28, 14, 0.24)',
    weather: 'clear_petals',
  },
  eclipse: {
    name: 'Dataran Gerhana Ungu',
    floor: '#191428',
    floorAlt: '#221b38',
    accent: '#c084fc',
    fog: 'rgba(34, 16, 56, 0.30)',
    weather: 'eclipse_void',
  },
};

export const WEATHER_LABELS: Record<WeatherType, string> = {
  clear_petals: 'Badai Kelopak',
  rain_storm: 'Hujan Deras & Kilat',
  blizzard: 'Badai Salju',
  ash_embers: 'Hujan Abu & Bara',
  eclipse_void: 'Aurora Gerhana',
  mist_fireflies: 'Kabut Kunang-Kunang',
};

export function getWeaponById(id: string): WeaponDef {
  return WEAPONS.find((w) => w.id === id) ?? WEAPONS[0];
}

export function getGhostById(id: string): GhostDef {
  return GHOSTS.find((g) => g.id === id) ?? GHOSTS[0];
}

export function getBossByIndex(index: number): BossDef {
  return BOSSES.find((b) => b.index === index) ?? BOSSES[0];
}

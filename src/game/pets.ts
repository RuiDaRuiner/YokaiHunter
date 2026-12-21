import type { PetDef, Rarity } from './types';

export const PET_SUMMON_COST = 280;

export const PETS: PetDef[] = [
  // ==================== MYTHIC (3 — Raksasa & Sangat Langka) ====================
  {
    id: 'kyubi_kurama',
    index: 1,
    name: 'Kyubi Sembilan Ekor',
    title: 'Rubah Bijuu Mitos',
    inspiration: 'Naruto · Kurama',
    rarity: 'mythic',
    archetype: 'kyubi',
    skillKind: 'bijudama',
    skillName: 'Bijudama Raya',
    skillDesc: 'Menembakkan bola chakra raksasa yang meledak hebat, membakar & mengguncang arena!',
    baseDamage: 125,
    baseCooldown: 3.1,
    scale: 2.35,
    cost: 4200,
    primaryColor: '#ff6b1a',
    secondaryColor: '#b91c1c',
    accentColor: '#fde047',
    eyeColor: '#dc2626',
    passives: { damagePct: 0.25, spiritRegen: 6, areaPct: 0.16, critMult: 0.2 },
    passiveSummary: '+25% DMG · +6 Spirit/d · +16% Area · +20% Crit DMG',
    hoverHeight: 8,
    followDist: 108,
  },
  {
    id: 'ryujin_shenron',
    index: 2,
    name: 'Naga Langit Shen',
    title: 'Naga Giok Abadi',
    inspiration: 'Dragon Ball · Spirited Away',
    rarity: 'mythic',
    archetype: 'dragon',
    skillKind: 'dragon_breath',
    skillName: 'Napas Bintang',
    skillDesc: 'Sinar naga giok menembus barisan musuh diikuti sambaran kilat surgawi.',
    baseDamage: 112,
    baseCooldown: 2.9,
    scale: 2.1,
    cost: 3900,
    primaryColor: '#10b981',
    secondaryColor: '#065f46',
    accentColor: '#fde047',
    eyeColor: '#fef08a',
    passives: { damagePct: 0.22, xpMult: 0.25, coinMult: 0.22, spiritRegen: 5 },
    passiveSummary: '+22% DMG · +25% XP · +22% Magatama · +5 Spirit/d',
    hoverHeight: 30,
    followDist: 102,
  },
  {
    id: 'kaguya_phoenix',
    index: 3,
    name: 'Phoenix Suzaku',
    title: 'Burung Api Surgawi',
    inspiration: 'One Piece · Yu Yu Hakusho',
    rarity: 'mythic',
    archetype: 'phoenix',
    skillKind: 'phoenix_nova',
    skillName: 'Sayap Amaterasu',
    skillDesc: 'Ledakan cincin api emas yang membakar yokai & memulihkan 4% HP Akari.',
    baseDamage: 105,
    baseCooldown: 3.3,
    scale: 2.0,
    cost: 3800,
    primaryColor: '#f43f5e',
    secondaryColor: '#fb923c',
    accentColor: '#fef08a',
    eyeColor: '#ffffff',
    passives: { maxHpPct: 0.2, hpRegen: 3.8, damagePct: 0.2, areaPct: 0.14 },
    passiveSummary: '+20% Max HP · +3.8 HP/d · +20% DMG · +14% Area',
    hoverHeight: 34,
    followDist: 96,
  },

  // ==================== LEGENDARY (4 — Termasuk Wyvern Raksasa Langka) ====================
  {
    id: 'wyvern_bahamut',
    index: 4,
    name: 'Wyvern Bara Langit',
    title: 'Naga Bersayap Langka',
    inspiration: 'Fairy Tail · Monster Hunter',
    rarity: 'legendary',
    archetype: 'wyvern',
    skillKind: 'wyvern_meteor',
    skillName: 'Meteor Sayap Bara',
    skillDesc: 'Hembusan naga api & jatuhan meteor lava yang menghanguskan area luas!',
    baseDamage: 98,
    baseCooldown: 3.2,
    scale: 2.05,
    cost: 2900,
    primaryColor: '#991b1b',
    secondaryColor: '#27272a',
    accentColor: '#fb923c',
    eyeColor: '#fde047',
    passives: { damagePct: 0.2, critMult: 0.22, areaPct: 0.12 },
    passiveSummary: '+20% DMG · +22% Crit DMG · +12% Area',
    hoverHeight: 38,
    followDist: 104,
  },
  {
    id: 'susanoo_chibi',
    index: 5,
    name: 'Roh Susanoo Mini',
    title: 'Zirah Samurai Chakra',
    inspiration: 'Naruto · Sasuke',
    rarity: 'legendary',
    archetype: 'susanoo',
    skillKind: 'chakra_cleave',
    skillName: 'Tebasan Indera',
    skillDesc: 'Ayunan sabit chakra ungu raksasa yang membelah gerombolan musuh.',
    baseDamage: 88,
    baseCooldown: 2.6,
    scale: 1.72,
    cost: 2600,
    primaryColor: '#7c3aed',
    secondaryColor: '#312e81',
    accentColor: '#e879f9',
    eyeColor: '#fef08a',
    passives: { armorPct: 0.14, damagePct: 0.18, areaPct: 0.1 },
    passiveSummary: '+14% Armor · +18% DMG · +10% Area',
    hoverHeight: 22,
    followDist: 86,
  },
  {
    id: 'zangetsu_wolf',
    index: 6,
    name: 'Serigala Gerhana',
    title: 'Roh Bulan Putih',
    inspiration: 'Bleach · Mononoke',
    rarity: 'legendary',
    archetype: 'wolf',
    skillKind: 'moon_fang',
    skillName: 'Taring Getsuga',
    skillDesc: 'Gelombang sabit perak-merah super cepat yang menembus semua yokai.',
    baseDamage: 84,
    baseCooldown: 2.3,
    scale: 1.56,
    cost: 2450,
    primaryColor: '#f1f5f9',
    secondaryColor: '#9f1239',
    accentColor: '#fb7185',
    eyeColor: '#f43f5e',
    passives: { critChance: 0.12, damagePct: 0.16, moveSpeedPct: 0.08 },
    passiveSummary: '+12% Crit · +16% DMG · +8% Gerak',
    hoverHeight: 6,
    followDist: 80,
  },
  {
    id: 'mahoraga_wheel',
    index: 7,
    name: 'Roda Dharma Suci',
    title: 'Shikigami Adaptasi',
    inspiration: 'Jujutsu Kaisen',
    rarity: 'legendary',
    archetype: 'wheel',
    skillKind: 'dharma_lightning',
    skillName: 'Adaptasi Kilat',
    skillDesc: 'Memanggil petir suci yang menyambar berantai ke 5 yokai sekaligus.',
    baseDamage: 78,
    baseCooldown: 2.5,
    scale: 1.52,
    cost: 2400,
    primaryColor: '#eab308',
    secondaryColor: '#713f12',
    accentColor: '#fef9c3',
    eyeColor: '#ffffff',
    passives: { armorPct: 0.12, spiritRegen: 5.5, critChance: 0.09 },
    passiveSummary: '+12% Armor · +5.5 Spirit/d · +9% Crit',
    hoverHeight: 40,
    followDist: 68,
  },

  // ==================== EPIC (5) ====================
  {
    id: 'pikari_neko',
    index: 8,
    name: 'Kucing Petir',
    title: 'Roh Volt Emas',
    inspiration: 'Pokemon · Pikachu',
    rarity: 'epic',
    archetype: 'thunder_cat',
    skillKind: 'chain_bolt',
    skillName: 'Jolt 1000 Volt',
    skillDesc: 'Sengatan listrik cepat yang melompat ke 3 musuh terdekat.',
    baseDamage: 56,
    baseCooldown: 2.2,
    scale: 1.2,
    cost: 1350,
    primaryColor: '#facc15',
    secondaryColor: '#92400e',
    accentColor: '#38bdf8',
    eyeColor: '#1e293b',
    passives: { moveSpeedPct: 0.11, atkSpeedPct: 0.1 },
    passiveSummary: '+11% Gerak · +10% Atk Spd',
    hoverHeight: 8,
    followDist: 64,
  },
  {
    id: 'calcifer_spirit',
    index: 9,
    name: 'Roh Api Perapian',
    title: 'Bara Ceria',
    inspiration: 'Howl Moving Castle',
    rarity: 'epic',
    archetype: 'flame_sprite',
    skillKind: 'ember_orb',
    skillName: 'Bola Bara',
    skillDesc: 'Melempar bola api meledak yang memberi efek bakar.',
    baseDamage: 62,
    baseCooldown: 2.5,
    scale: 1.15,
    cost: 1300,
    primaryColor: '#f97316',
    secondaryColor: '#dc2626',
    accentColor: '#fde047',
    eyeColor: '#fef9c3',
    passives: { damagePct: 0.13, areaPct: 0.11 },
    passiveSummary: '+13% DMG · +11% Area',
    hoverHeight: 24,
    followDist: 58,
  },
  {
    id: 'totoro_kodama',
    index: 10,
    name: 'Penjaga Hutan Mini',
    title: 'Roh Rimba Teduh',
    inspiration: 'My Neighbor Totoro',
    rarity: 'epic',
    archetype: 'forest_totem',
    skillKind: 'heal_pulse',
    skillName: 'Embun Rimba',
    skillDesc: 'Menyembuhkan HP Akari & mendorong mundur yokai di sekitar.',
    baseDamage: 38,
    baseCooldown: 5.2,
    scale: 1.32,
    cost: 1400,
    primaryColor: '#64748b',
    secondaryColor: '#cbd5e1',
    accentColor: '#4ade80',
    eyeColor: '#0f172a',
    passives: { maxHpPct: 0.16, hpRegen: 2.2 },
    passiveSummary: '+16% Max HP · +2.2 HP/d',
    hoverHeight: 4,
    followDist: 68,
  },
  {
    id: 'kon_fox',
    index: 11,
    name: 'Rubah Inari Mini',
    title: 'Utusan Kuil Suci',
    inspiration: 'Natsume · Inari',
    rarity: 'epic',
    archetype: 'kitsune_mini',
    skillKind: 'foxfire_volley',
    skillName: 'Api Kitsune',
    skillDesc: 'Melepaskan 3 bola api rubah pencari target otomatis.',
    baseDamage: 46,
    baseCooldown: 2.4,
    scale: 1.18,
    cost: 1320,
    primaryColor: '#f8fafc',
    secondaryColor: '#e11d48',
    accentColor: '#38bdf8',
    eyeColor: '#e11d48',
    passives: { magnetRange: 44, coinMult: 0.16 },
    passiveSummary: '+44 Magnet · +16% Magatama',
    hoverHeight: 12,
    followDist: 64,
  },
  {
    id: 'noface_shade',
    index: 12,
    name: 'Bayangan Bertopeng',
    title: 'Roh Emas Misterius',
    inspiration: 'Spirited Away',
    rarity: 'epic',
    archetype: 'noface',
    skillKind: 'spirit_vortex',
    skillName: 'Sedotan Roh',
    skillDesc: 'Menarik musuh ke satu titik & menjatuhkan percikan Magatama.',
    baseDamage: 52,
    baseCooldown: 3.4,
    scale: 1.24,
    cost: 1450,
    primaryColor: '#1e1b2e',
    secondaryColor: '#e2e8f0',
    accentColor: '#a855f7',
    eyeColor: '#fde047',
    passives: { coinMult: 0.25, luckPct: 0.1 },
    passiveSummary: '+25% Magatama · +10% Luck',
    hoverHeight: 10,
    followDist: 66,
  },

  // ==================== RARE (4) ====================
  {
    id: 'happy_wing',
    index: 13,
    name: 'Kucing Sayap Biru',
    title: 'Partner Langit',
    inspiration: 'Fairy Tail · Happy',
    rarity: 'rare',
    archetype: 'wing_cat',
    skillKind: 'wind_feather',
    skillName: 'Bulu Angin',
    skillDesc: 'Menembakkan 2 proyektil angin cepat menembus musuh.',
    baseDamage: 34,
    baseCooldown: 2.0,
    scale: 1.08,
    cost: 760,
    primaryColor: '#38bdf8',
    secondaryColor: '#e0f2fe',
    accentColor: '#fde047',
    eyeColor: '#0f172a',
    passives: { moveSpeedPct: 0.09, magnetRange: 34 },
    passiveSummary: '+9% Gerak · +34 Magnet',
    hoverHeight: 28,
    followDist: 58,
  },
  {
    id: 'puck_frost',
    index: 14,
    name: 'Roh Salju Kristal',
    title: 'Kucing Es Suci',
    inspiration: 'Re:Zero · Puck',
    rarity: 'rare',
    archetype: 'frost_spirit',
    skillKind: 'frost_lance',
    skillName: 'Tombak Es',
    skillDesc: 'Menembak es kristal yang membekukan yokai.',
    baseDamage: 38,
    baseCooldown: 2.5,
    scale: 1.08,
    cost: 780,
    primaryColor: '#cbd5e1',
    secondaryColor: '#7dd3fc',
    accentColor: '#e0f2fe',
    eyeColor: '#0284c7',
    passives: { critChance: 0.08, xpMult: 0.12 },
    passiveSummary: '+8% Crit · +12% XP',
    hoverHeight: 24,
    followDist: 58,
  },
  {
    id: 'pochita_blade',
    index: 15,
    name: 'Anjing Gergaji Mini',
    title: 'Iblis Kecil Setia',
    inspiration: 'Chainsaw Man · Pochita',
    rarity: 'rare',
    archetype: 'saw_pup',
    skillKind: 'saw_dash',
    skillName: 'Seruduk Gergaji',
    skillDesc: 'Menebas cepat musuh terdekat dengan putaran gergaji bara.',
    baseDamage: 42,
    baseCooldown: 2.1,
    scale: 1.12,
    cost: 820,
    primaryColor: '#fb923c',
    secondaryColor: '#94a3b8',
    accentColor: '#fde047',
    eyeColor: '#1e293b',
    passives: { damagePct: 0.1, atkSpeedPct: 0.08 },
    passiveSummary: '+10% DMG · +8% Atk Spd',
    hoverHeight: 6,
    followDist: 62,
  },
  {
    id: 'jiji_cat',
    index: 16,
    name: 'Kucing Hitam Penyihir',
    title: 'Familiar Bulan Sabit',
    inspiration: 'Sailor Moon · Kiki',
    rarity: 'rare',
    archetype: 'witch_cat',
    skillKind: 'arcane_orb',
    skillName: 'Bola Kutuk',
    skillDesc: 'Melepas bola sihir ungu pencari yokai terdekat.',
    baseDamage: 36,
    baseCooldown: 2.3,
    scale: 1.04,
    cost: 740,
    primaryColor: '#1e293b',
    secondaryColor: '#9333ea',
    accentColor: '#fde047',
    eyeColor: '#facc15',
    passives: { spiritRegen: 3.5, critChance: 0.07 },
    passiveSummary: '+3.5 Spirit/d · +7% Crit',
    hoverHeight: 8,
    followDist: 56,
  },

  // ==================== COMMON (4) ====================
  {
    id: 'slime_aqua',
    index: 17,
    name: 'Slime Biru Cerdas',
    title: 'Roh Air Awal',
    inspiration: 'Tensei Slime · Rimuru',
    rarity: 'common',
    archetype: 'slime',
    skillKind: 'bubble_burst',
    skillName: 'Gelembung Air',
    skillDesc: 'Tembakan air elastis yang mendorong yokai mundur.',
    baseDamage: 24,
    baseCooldown: 2.1,
    scale: 1.0,
    cost: 0,
    primaryColor: '#38bdf8',
    secondaryColor: '#0284c7',
    accentColor: '#fef08a',
    eyeColor: '#0c4a6e',
    passives: { xpMult: 0.08, magnetRange: 26 },
    passiveSummary: '+8% XP · +26 Magnet',
    hoverHeight: 4,
    followDist: 56,
  },
  {
    id: 'chopper_tanuki',
    index: 18,
    name: 'Tanuki Tabib',
    title: 'Dokter Roh Mungil',
    inspiration: 'One Piece · Chopper',
    rarity: 'common',
    archetype: 'tanuki',
    skillKind: 'herb_heal',
    skillName: 'Ramuan Segar',
    skillDesc: 'Memberi pulihan HP kecil berkala untuk Akari.',
    baseDamage: 18,
    baseCooldown: 6.2,
    scale: 1.0,
    cost: 320,
    primaryColor: '#b45309',
    secondaryColor: '#fb7185',
    accentColor: '#6ee7b7',
    eyeColor: '#1e293b',
    passives: { hpRegen: 1.4, maxHpPct: 0.08 },
    passiveSummary: '+1.4 HP/d · +8% Max HP',
    hoverHeight: 5,
    followDist: 58,
  },
  {
    id: 'soot_sprite',
    index: 19,
    name: 'Roh Jelaga Bintang',
    title: 'Penjaga Konpeito',
    inspiration: 'Spirited Away · Totoro',
    rarity: 'common',
    archetype: 'soot',
    skillKind: 'star_barrage',
    skillName: 'Bintang Kecil',
    skillDesc: 'Menembakkan 3 percikan bintang warna-warni.',
    baseDamage: 20,
    baseCooldown: 2.4,
    scale: 0.94,
    cost: 300,
    primaryColor: '#1e293b',
    secondaryColor: '#334155',
    accentColor: '#fde047',
    eyeColor: '#ffffff',
    passives: { coinMult: 0.12, moveSpeedPct: 0.06 },
    passiveSummary: '+12% Magatama · +6% Gerak',
    hoverHeight: 20,
    followDist: 52,
  },
  {
    id: 'mokona_cloud',
    index: 20,
    name: 'Awan Suci Mini',
    title: 'Roh Permata Putih',
    inspiration: 'Tsubasa · Rayearth',
    rarity: 'common',
    archetype: 'cloud',
    skillKind: 'gem_beam',
    skillName: 'Sinar Permata',
    skillDesc: 'Sinar kecil presisi dari permata dahi.',
    baseDamage: 28,
    baseCooldown: 2.2,
    scale: 0.96,
    cost: 340,
    primaryColor: '#f8fafc',
    secondaryColor: '#cbd5e1',
    accentColor: '#f43f5e',
    eyeColor: '#0f172a',
    passives: { armorPct: 0.06, spiritRegen: 2.2 },
    passiveSummary: '+6% Armor · +2.2 Spirit/d',
    hoverHeight: 16,
    followDist: 54,
  },
];

export function getPetById(id: string | null | undefined): PetDef | null {
  if (!id) return null;
  return PETS.find((p) => p.id === id) ?? null;
}

export function computePetUpgradeCost(pet: PetDef, currentLevel: number): number {
  const base =
    pet.rarity === 'mythic'
      ? 240
      : pet.rarity === 'legendary'
      ? 185
      : pet.rarity === 'epic'
      ? 135
      : pet.rarity === 'rare'
      ? 95
      : 65;
  return Math.round(base * Math.pow(1.38, Math.max(0, currentLevel - 1)));
}

export function getPetDamageAtLevel(pet: PetDef, level: number): number {
  const clamped = Math.max(1, Math.min(10, Math.floor(level)));
  return Math.round(pet.baseDamage * (1 + (clamped - 1) * 0.24));
}

export function getPetCooldownAtLevel(pet: PetDef, level: number): number {
  const clamped = Math.max(1, Math.min(10, Math.floor(level)));
  return Math.max(0.85, Number((pet.baseCooldown * (1 - (clamped - 1) * 0.04)).toFixed(2)));
}

export function rollPetGacha(
  pity: number,
  rng: () => number = Math.random
): { pet: PetDef; nextPity: number } {
  const r = rng();
  let rarity: Rarity;
  let nextPity = pity + 1;
  if (pity >= 19 || r < 0.045) {
    rarity = 'mythic';
    nextPity = 0;
  } else if (pity >= 9 || r < 0.16) {
    rarity = 'legendary';
    if (pity >= 9) nextPity = 0;
  } else if (r < 0.38) {
    rarity = 'epic';
  } else if (r < 0.68) {
    rarity = 'rare';
  } else {
    rarity = 'common';
  }
  const pool = PETS.filter((p) => p.rarity === rarity);
  const picked = pool[Math.floor(rng() * pool.length)] ?? PETS[0];
  return { pet: picked, nextPity };
}

const RARITY_RING_COLOR: Record<Rarity, string> = {
  common: '#94a3b8',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#fb923c',
  mythic: '#fde047',
};

/**
 * Draw a highly detailed animated anime/donghua pet on Canvas2D.
 * Designed for crisp 60fps rendering with zero per-frame allocations or heavy filters.
 */
export function drawPet(
  ctx: CanvasRenderingContext2D,
  pet: PetDef,
  x: number,
  y: number,
  time: number,
  facing: number,
  attackPulse = 0,
  scaleOverride?: number,
  includeShadow = true
) {
  const s = scaleOverride ?? pet.scale;
  const bob = Math.sin(time * (pet.hoverHeight > 14 ? 3.8 : 4.8) + pet.index) * (pet.hoverHeight > 14 ? 5 : 2.5);
  const dir = facing >= 0 ? 1 : -1;
  const atkScale = 1 + attackPulse * 0.18;

  ctx.save();
  ctx.translate(x, y);

  // Soft ground shadow
  if (includeShadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 6, 15 * s, 6.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rarity ground halo for Epic/Legendary/Mythic pets
  if (pet.rarity === 'mythic' || pet.rarity === 'legendary' || pet.rarity === 'epic') {
    const rPulse = 1 + Math.sin(time * 4 + pet.index) * 0.09;
    ctx.save();
    ctx.strokeStyle = RARITY_RING_COLOR[pet.rarity];
    ctx.lineWidth = pet.rarity === 'mythic' ? 2.4 : 1.6;
    ctx.globalAlpha = pet.rarity === 'mythic' ? 0.65 : 0.42;
    ctx.beginPath();
    ctx.ellipse(0, 6, 17 * s * rPulse, 7.2 * s * rPulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  ctx.translate(0, -pet.hoverHeight + bob);
  ctx.scale(dir * s * atkScale, s * atkScale);

  // Attack charge glow ring
  if (attackPulse > 0.05) {
    ctx.save();
    ctx.strokeStyle = pet.accentColor;
    ctx.lineWidth = 2.2;
    ctx.globalAlpha = attackPulse * 0.85;
    ctx.beginPath();
    ctx.arc(0, -8, 18 + (1 - attackPulse) * 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  switch (pet.archetype) {
    case 'kyubi':
      drawKyubi(ctx, pet, time, attackPulse);
      break;
    case 'wyvern':
      drawWyvern(ctx, pet, time, attackPulse);
      break;
    case 'dragon':
      drawShenron(ctx, pet, time);
      break;
    case 'phoenix':
      drawPhoenix(ctx, pet, time);
      break;
    case 'susanoo':
      drawSusanoo(ctx, pet, time);
      break;
    case 'wolf':
      drawWolf(ctx, pet, time);
      break;
    case 'wheel':
      drawDharmaWheel(ctx, pet, time);
      break;
    case 'thunder_cat':
      drawThunderCat(ctx, pet, time);
      break;
    case 'flame_sprite':
      drawFlameSprite(ctx, pet, time);
      break;
    case 'forest_totem':
      drawForestTotem(ctx, pet, time);
      break;
    case 'kitsune_mini':
      drawKitsuneMini(ctx, pet, time);
      break;
    case 'noface':
      drawNoFace(ctx, pet, time);
      break;
    case 'wing_cat':
      drawWingCat(ctx, pet, time);
      break;
    case 'frost_spirit':
      drawFrostSpirit(ctx, pet, time);
      break;
    case 'saw_pup':
      drawSawPup(ctx, pet, time);
      break;
    case 'witch_cat':
      drawWitchCat(ctx, pet, time);
      break;
    case 'tanuki':
      drawTanuki(ctx, pet, time);
      break;
    case 'slime':
      drawSlime(ctx, pet, time);
      break;
    case 'soot':
      drawSoot(ctx, pet, time);
      break;
    case 'cloud':
      drawCloud(ctx, pet, time);
      break;
  }

  ctx.restore();
}

// ==================== MYTHIC: GIGANTIC 9-TAILED KYUBI ====================
function drawKyubi(ctx: CanvasRenderingContext2D, p: PetDef, t: number, pulse: number) {
  // Pulsing chakra cloak aura behind body
  ctx.save();
  ctx.globalAlpha = 0.24 + Math.sin(t * 5) * 0.08 + pulse * 0.2;
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(-2, -11, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 9 Individually undulating billowing chakra tails fanning out majestically!
  for (let i = 0; i < 9; i++) {
    const spread = (i - 4) * 0.34;
    const wave = Math.sin(t * 3.8 + i * 0.65) * 0.16;
    const ang = -Math.PI * 0.56 + spread + wave;
    const len = 26 + (4 - Math.abs(i - 4)) * 2.4;
    const tipX = -8 + Math.cos(ang) * len;
    const tipY = -8 + Math.sin(ang) * len;
    const ctrlX = -8 + Math.cos(ang - 0.22) * (len * 0.55);
    const ctrlY = -8 + Math.sin(ang - 0.22) * (len * 0.55);
    ctx.strokeStyle = i % 2 === 0 ? p.primaryColor : '#ea580c';
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, -5);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Glowing golden-flame tail tips
    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(tipX, tipY, 2.3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Muscular fox body & paws
  ctx.fillStyle = '#7c2d12';
  ctx.beginPath();
  ctx.ellipse(-2, -5, 11.5, 8.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(-1.5, -6, 10.2, 7.2, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cream chest ruff
  ctx.fillStyle = '#ffedd5';
  ctx.beginPath();
  ctx.ellipse(5, -6.5, 4.5, 5.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Paws
  ctx.fillStyle = '#431407';
  ctx.fillRect(-10, -1, 4.5, 5);
  ctx.fillRect(3, -1, 4.5, 5);

  // Fierce Fox Head & long swept ears with black tips
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-2, -19);
  ctx.lineTo(-9, -29);
  ctx.lineTo(1, -21);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -20);
  ctx.lineTo(11, -30);
  ctx.lineTo(9, -18);
  ctx.closePath();
  ctx.fill();
  // Black ear tips
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.moveTo(-7.2, -26);
  ctx.lineTo(-9, -29);
  ctx.lineTo(-4.8, -24);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8.8, -26.5);
  ctx.lineTo(11, -30);
  ctx.lineTo(9.8, -25);
  ctx.closePath();
  ctx.fill();

  // Head silhouette + snout
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(4, -15, 7.8, 6.2, 0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(8, -17);
  ctx.lineTo(15.5, -13.5);
  ctx.lineTo(8, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.arc(14.8, -13.8, 1.4, 0, Math.PI * 2);
  ctx.fill();

  // Cheek whisker marks (iconic Kyubi stripes)
  ctx.strokeStyle = '#090b12';
  ctx.lineWidth = 1.1;
  for (let w = 0; w < 3; w++) {
    ctx.beginPath();
    ctx.moveTo(3, -13.5 + w * 1.9);
    ctx.lineTo(8, -14 + w * 1.9);
    ctx.stroke();
  }

  // Fierce glowing crimson-gold eye
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(4, -17);
  ctx.lineTo(8.8, -16);
  ctx.lineTo(5.6, -14.2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.fillRect(6.2, -16.5, 1.2, 2.1);

  // Orbiting mini chakra embers
  for (let k = 0; k < 3; k++) {
    const a = t * 3 + (k * Math.PI * 2) / 3;
    ctx.fillStyle = k === 0 ? p.accentColor : p.primaryColor;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 16, -12 + Math.sin(a) * 9, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ==================== LEGENDARY: HUGE RARE WYVERN ====================
function drawWyvern(ctx: CanvasRenderingContext2D, p: PetDef, t: number, pulse: number) {
  const flap = Math.sin(t * 5.2) * 8;

  // Back wing (sweeping bat-dragon silhouette with glowing magma membrane)
  ctx.fillStyle = '#18181b';
  ctx.beginPath();
  ctx.moveTo(-2, -12);
  ctx.lineTo(-14, -27 + flap);
  ctx.lineTo(-27, -19 + flap * 1.15);
  ctx.lineTo(-20, -9 + flap * 0.6);
  ctx.lineTo(-12, -11 + flap * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(-5, -13);
  ctx.lineTo(-14, -23 + flap);
  ctx.lineTo(-23, -17 + flap * 1.05);
  ctx.lineTo(-15, -10 + flap * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Whip tail with spiked arrow tip
  const tailWave = Math.sin(t * 4.4) * 5;
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-6, -4);
  ctx.quadraticCurveTo(-20, 4 + tailWave, -28, -4 + tailWave * 0.7);
  ctx.stroke();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.moveTo(-27, -4 + tailWave * 0.7);
  ctx.lineTo(-33, -7 + tailWave * 0.7);
  ctx.lineTo(-30, -1 + tailWave * 0.7);
  ctx.closePath();
  ctx.fill();

  // Armored body & glowing magma belly scales
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(-1, -8, 10, 7.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.ellipse(2, -5.5, 6.2, 4, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Front colossal wing
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(-8, -32 + flap);
  ctx.lineTo(-24, -28 + flap * 1.2);
  ctx.lineTo(-19, -15 + flap * 0.7);
  ctx.lineTo(-9, -11 + flap * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -13);
  ctx.lineTo(-8, -29 + flap);
  ctx.lineTo(-20, -25 + flap * 1.1);
  ctx.stroke();
  ctx.fillStyle = pulse > 0.2 ? '#fef08a' : '#dc2626';
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.moveTo(-4, -14);
  ctx.lineTo(-9, -27 + flap);
  ctx.lineTo(-18, -20 + flap * 0.9);
  ctx.lineTo(-11, -13 + flap * 0.4);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Curved neck, horned dragon head & smoking snout
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.moveTo(4, -11);
  ctx.quadraticCurveTo(9, -18, 12, -20);
  ctx.stroke();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(13, -20, 6.2, 4.4, -0.1, 0, Math.PI * 2);
  ctx.fill();
  // Horns
  ctx.fillStyle = '#e7e5e4';
  ctx.beginPath();
  ctx.moveTo(9, -23);
  ctx.lineTo(3, -31);
  ctx.lineTo(12, -24);
  ctx.closePath();
  ctx.fill();
  // Glowing yellow eye
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.moveTo(13, -22);
  ctx.lineTo(17, -21);
  ctx.lineTo(14.5, -19.2);
  ctx.closePath();
  ctx.fill();
  // Magma embers drifting from snout
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(19 + Math.sin(t * 9) * 2, -19 + Math.cos(t * 7) * 2, 1.5, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== MYTHIC: CELESTIAL DRAGON SHENRON ====================
function drawShenron(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Serpentine undulating jade body
  ctx.strokeStyle = p.secondaryColor;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const px = -26 + i * 2.8;
    const py = -12 + Math.sin(t * 3.5 + i * 0.65) * 7;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 6.2;
  ctx.stroke();

  // Golden dorsal ridge sparks
  ctx.fillStyle = p.accentColor;
  for (let i = 0; i < 6; i++) {
    const px = -24 + i * 6.5;
    const py = -16 + Math.sin(t * 3.5 + i * 1.45) * 7;
    ctx.beginPath();
    ctx.arc(px, py, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Head with antlers & whiskers
  const hx = 13;
  const hy = -12 + Math.sin(t * 3.5 + 9) * 6;
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(hx, hy, 7, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(hx - 2, hy - 4);
  ctx.lineTo(hx - 8, hy - 13);
  ctx.moveTo(hx + 2, hy - 4);
  ctx.lineTo(hx - 3, hy - 12);
  ctx.stroke();
  // Floating whiskers
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(hx + 6, hy);
  ctx.quadraticCurveTo(hx + 14, hy + Math.sin(t * 6) * 4, hx + 18, hy + 2);
  ctx.stroke();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(hx + 3, hy - 1, 1.8, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== MYTHIC: PHOENIX SUZAKU ====================
function drawPhoenix(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  const flap = Math.sin(t * 6.5) * 7;
  // Golden solar halo
  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 1.8;
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.arc(0, -14, 15 + Math.sin(t * 4) * 1.5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Flowing flame tail plumes
  for (let i = -1; i <= 1; i++) {
    ctx.strokeStyle = i === 0 ? p.accentColor : p.primaryColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -8);
    ctx.quadraticCurveTo(-18, -4 + i * 7 + Math.sin(t * 5 + i) * 3, -27, -2 + i * 10);
    ctx.stroke();
  }
  // Blazing wings
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(-14, -26 + flap);
  ctx.lineTo(-22, -14 + flap * 0.8);
  ctx.lineTo(-6, -9);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(2, -12);
  ctx.lineTo(14, -26 - flap * 0.6);
  ctx.lineTo(16, -13 - flap * 0.4);
  ctx.lineTo(4, -8);
  ctx.closePath();
  ctx.fill();
  // Regal body & crest
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.ellipse(0, -10, 7, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.arc(6, -17, 4.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.moveTo(10, -17);
  ctx.lineTo(15, -15.5);
  ctx.lineTo(10, -14);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.arc(7.5, -17.5, 1.1, 0, Math.PI * 2);
  ctx.fill();
}

function drawSusanoo(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.save();
  ctx.globalAlpha = 0.25 + Math.sin(t * 5) * 0.08;
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.arc(0, -12, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Armor torso & ribs
  ctx.fillStyle = p.secondaryColor;
  ctx.fillRect(-8, -14, 16, 15);
  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-8, -14, 16, 15);
  // Horned samurai kabuto
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.arc(0, -18, 7.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.moveTo(-2, -23);
  ctx.lineTo(-10, -30);
  ctx.lineTo(0, -25);
  ctx.lineTo(10, -30);
  ctx.lineTo(2, -23);
  ctx.closePath();
  ctx.fill();
  // Glowing eyes
  ctx.fillStyle = p.eyeColor;
  ctx.fillRect(-4.5, -18, 3, 2);
  ctx.fillRect(1.5, -18, 3, 2);
  // Floating energy blade
  ctx.strokeStyle = p.accentColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(11, -3);
  ctx.lineTo(18, -24 + Math.sin(t * 6) * 2);
  ctx.stroke();
}

function drawWolf(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Flowing crimson scarf
  ctx.strokeStyle = p.secondaryColor;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(2, -10);
  ctx.quadraticCurveTo(-12, -12 + Math.sin(t * 7) * 4, -22, -7 + Math.cos(t * 6) * 4);
  ctx.stroke();
  // Bushy tail
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.quadraticCurveTo(-19, -15 + Math.sin(t * 5) * 4, -15, -20);
  ctx.quadraticCurveTo(-9, -14, -6, -6);
  ctx.fill();
  // Body & legs
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(-1, -5, 10, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-8, -1, 3, 6);
  ctx.fillRect(3, -1, 3, 6);
  // Head & ears
  ctx.beginPath();
  ctx.ellipse(6, -13, 6.2, 5, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, -16);
  ctx.lineTo(0, -24);
  ctx.lineTo(5, -18);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(6, -17);
  ctx.lineTo(9, -25);
  ctx.lineTo(10, -16);
  ctx.fill();
  // Crescent moon mark & crimson eye
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(8, -15, 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.fillRect(8.5, -13.2, 2.2, 1.5);
}

function drawDharmaWheel(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.save();
  ctx.translate(0, -10);
  ctx.rotate(t * 1.4);
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 4, Math.sin(a) * 4);
    ctx.lineTo(Math.cos(a) * 16.5, Math.sin(a) * 16.5);
    ctx.stroke();
    ctx.fillStyle = p.accentColor;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 17.5, Math.sin(a) * 17.5, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawThunderCat(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Zigzag lightning tail
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, -6);
  ctx.lineTo(-14, -10);
  ctx.lineTo(-10, -15);
  ctx.lineTo(-18, -20 + Math.sin(t * 8) * 2);
  ctx.stroke();
  // Round cat body & ears
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -6, 8, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -13, 6.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-3, -17);
  ctx.lineTo(-6, -26);
  ctx.lineTo(1, -19);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(4, -18);
  ctx.lineTo(8, -26);
  ctx.lineTo(8, -16);
  ctx.fill();
  // Red cheeks & cute eyes
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.arc(6.5, -11.5, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(4.2, -13.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlameSprite(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  const sway = Math.sin(t * 9) * 2;
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(-10, -2);
  ctx.quadraticCurveTo(-11, -18, sway, -24);
  ctx.quadraticCurveTo(11, -18, 10, -2);
  ctx.quadraticCurveTo(0, 3, -10, -2);
  ctx.fill();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-7, -3);
  ctx.quadraticCurveTo(-8, -14, sway * 0.7, -19);
  ctx.quadraticCurveTo(8, -14, 7, -3);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(0, -7, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(-2.6, -9, 1.3, 0, Math.PI * 2);
  ctx.arc(3, -9, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawForestTotem(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Leaf umbrella
  ctx.strokeStyle = '#3f6212';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(8, -6);
  ctx.lineTo(8, -22);
  ctx.stroke();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.ellipse(8, -23 + Math.sin(t * 3) * 1.2, 8.5, 3.8, -0.15, 0, Math.PI * 2);
  ctx.fill();
  // Plump grey body + cream belly
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -9, 10, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.ellipse(1, -6, 6.8, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ears
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-5, -18);
  ctx.lineTo(-7, -25);
  ctx.lineTo(-1, -19);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(2, -18);
  ctx.lineTo(5, -25);
  ctx.lineTo(7, -18);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(-2, -14, 1.4, 0, Math.PI * 2);
  ctx.arc(4, -14, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawKitsuneMini(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Floating blue foxfire
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(-11, -19 + Math.sin(t * 6) * 3, 2.8, 0, Math.PI * 2);
  ctx.fill();
  // Twin white tails with red tips
  for (let i = 0; i < 2; i++) {
    ctx.strokeStyle = p.primaryColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-5, -5);
    ctx.quadraticCurveTo(-15, -11 + i * 5 + Math.sin(t * 5 + i) * 3, -17, -18 + i * 5);
    ctx.stroke();
    ctx.fillStyle = p.secondaryColor;
    ctx.beginPath();
    ctx.arc(-17, -18 + i * 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -6, 8, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(4, -13, 5.8, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Red shrine scarf
  ctx.fillStyle = p.secondaryColor;
  ctx.fillRect(-2, -10, 9, 2.6);
  ctx.fillStyle = p.eyeColor;
  ctx.fillRect(5, -14, 2.2, 1.4);
}

function drawNoFace(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.moveTo(-9, 3);
  ctx.quadraticCurveTo(-10, -21, 0, -23);
  ctx.quadraticCurveTo(10, -21, 9, 3);
  ctx.closePath();
  ctx.fill();
  // Pale mask
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.ellipse(2, -13, 5.2, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.fillRect(0, -17, 1.4, 9);
  ctx.fillRect(3.4, -17, 1.4, 9);
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.arc(0.7, -13.5, 1.2, 0, Math.PI * 2);
  ctx.arc(4.1, -13.5, 1.2, 0, Math.PI * 2);
  ctx.fill();
  // Floating gold coin orbs
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(13, -10 + Math.sin(t * 5) * 3, 2.2, 0, Math.PI * 2);
  ctx.fill();
}

function drawWingCat(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  const flap = Math.sin(t * 8) * 5;
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(-2, -10);
  ctx.lineTo(-14, -19 + flap);
  ctx.lineTo(-11, -9 + flap * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -7, 7.2, 6.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(3, -14, 5.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1, -18);
  ctx.lineTo(-3, -24);
  ctx.lineTo(2, -19);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(5, -14.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawFrostSpirit(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  // Orbiting ice shards
  ctx.fillStyle = p.secondaryColor;
  for (let i = 0; i < 3; i++) {
    const a = t * 2.8 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 12, -10 + Math.sin(a) * 6, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.arc(0, -10, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(-2, -12, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(2.5, -10.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawSawPup(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -7, 8.8, 6.8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Iconic tiny crest blade
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.moveTo(6, -12);
  ctx.lineTo(16, -15 + Math.sin(t * 20) * 0.6);
  ctx.lineTo(15, -9);
  ctx.lineTo(6, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(4, -9.5, 1.4, 0, Math.PI * 2);
  ctx.fill();
}

function drawWitchCat(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.strokeStyle = p.primaryColor;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-6, -5);
  ctx.quadraticCurveTo(-15, -12 + Math.sin(t * 5) * 3, -12, -20);
  ctx.stroke();
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -6, 7.2, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(3, -13, 5.6, 0, Math.PI * 2);
  ctx.fill();
  // Purple bow & crescent mark
  ctx.fillStyle = p.secondaryColor;
  ctx.fillRect(-1, -10, 7, 2.2);
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(4.5, -16, 1.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(5, -13, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawTanuki(ctx: CanvasRenderingContext2D, p: PetDef, _t: number) {
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -7, 8, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cute pink hat
  ctx.fillStyle = p.secondaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -15, 9.5, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -17, 5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(3, -9.5, 1.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawSlime(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  const sq = 1 + Math.sin(t * 6) * 0.08;
  ctx.save();
  ctx.scale(sq, 1 / sq);
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.ellipse(0, -4, 9.5, 7.2, 0, Math.PI, 0);
  ctx.lineTo(9.5, 0);
  ctx.quadraticCurveTo(0, 3, -9.5, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.globalAlpha = 0.65;
  ctx.beginPath();
  ctx.ellipse(-3, -7, 3.2, 1.8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(3.5, -4, 1.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSoot(ctx: CanvasRenderingContext2D, p: PetDef, t: number) {
  ctx.fillStyle = p.primaryColor;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + t * 1.2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6.5, -7 + Math.sin(a) * 6.5, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, -7, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(-2, -8, 2.2, 0, Math.PI * 2);
  ctx.arc(3, -8, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.arc(-1.5, -8, 1, 0, Math.PI * 2);
  ctx.arc(3.5, -8, 1, 0, Math.PI * 2);
  ctx.fill();
  // Star candy
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(9, -4, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx: CanvasRenderingContext2D, p: PetDef, _t: number) {
  ctx.fillStyle = p.primaryColor;
  ctx.beginPath();
  ctx.arc(-5, -7, 5, 0, Math.PI * 2);
  ctx.arc(0, -10, 6.2, 0, Math.PI * 2);
  ctx.arc(5, -7, 5, 0, Math.PI * 2);
  ctx.fill();
  // Forehead ruby gem
  ctx.fillStyle = p.accentColor;
  ctx.beginPath();
  ctx.arc(1, -13, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = p.eyeColor;
  ctx.beginPath();
  ctx.arc(3.5, -8, 1.2, 0, Math.PI * 2);
  ctx.fill();
}

// ==================== CACHED PORTRAIT DATA URLs ====================
const petIconCache = new Map<string, string>();

export function drawPetIconDataUrl(pet: PetDef): string {
  const cached = petIconCache.get(pet.id);
  if (cached) return cached;
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Subtle dark radial vignette backdrop matching rarity
  const grad = ctx.createRadialGradient(48, 52, 6, 48, 48, 48);
  grad.addColorStop(0, `${pet.accentColor}38`);
  grad.addColorStop(1, '#090b12');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 96, 96);

  const previewScale =
    pet.archetype === 'kyubi'
      ? 1.48
      : pet.archetype === 'wyvern'
      ? 1.38
      : pet.archetype === 'dragon'
      ? 1.45
      : pet.archetype === 'phoenix'
      ? 1.45
      : pet.archetype === 'susanoo'
      ? 1.5
      : 1.85;

  drawPet(ctx, pet, 48, 70 + Math.min(12, pet.hoverHeight * 0.3), 0.7, 1, 0, previewScale, false);

  const url = canvas.toDataURL();
  petIconCache.set(pet.id, url);
  return url;
}

import type {
  BiomeId,
  BossDef,
  BossPattern,
  GhostArchetype,
  GhostDef,
  GhostFamily,
  LevelUpgradeDef,
  MetaUpgradeDef,
  WeaponDef,
  WeaponEffect,
  WeaponFamily,
} from './types';

// Exact 80 distinct yokai specifications (8 tiers x 10 unique spirits per tier)
interface RawGhostEntry {
  name: string;
  title: string;
  family: GhostFamily;
  archetype: GhostArchetype;
  biome: BiomeId;
  colors: [string, string, string, string]; // primary, secondary, accent, eye
  flags?: { horns?: boolean; halo?: boolean; wings?: boolean; tail?: boolean };
  size?: number;
}

const RAW_GHOSTS: RawGhostEntry[] = [
  // TIER 1 (1-10): Moonlit Bamboo Outskirts
  { name: 'Hitodama', title: 'Api Jiwa Liar', family: 'wisp', archetype: 'orbiter', biome: 'bamboo', colors: ['#5eead4', '#0f766e', '#ccfbf1', '#ffffff'], size: 0.9 },
  { name: 'Kodama', title: 'Roh Pohon Tua', family: 'mask', archetype: 'chaser', biome: 'bamboo', colors: ['#e2e8f0', '#64748b', '#86efac', '#0f172a'], size: 0.85 },
  { name: 'Karakasa', title: 'Payung Bermata Satu', family: 'umbrella', archetype: 'charger', biome: 'bamboo', colors: ['#ef4444', '#7f1d1d', '#fde68a', '#fef08a'], size: 1.05 },
  { name: 'Chochin-Obake', title: 'Lentera Malam', family: 'lantern', archetype: 'kiter', biome: 'bamboo', colors: ['#fb923c', '#9a3412', '#fef08a', '#0f172a'], size: 1.0 },
  { name: 'Bake-Zori', title: 'Sandal Terkutuk', family: 'wisp', archetype: 'chaser', biome: 'shrine', colors: ['#d6d3d1', '#78716c', '#ef4444', '#fef08a'], size: 0.88 },
  { name: 'Mekurabe', title: 'Tengkorak Pengembara', family: 'skull', archetype: 'chaser', biome: 'shrine', colors: ['#cbd5e1', '#475569', '#f8fafc', '#f43f5e'], size: 0.95 },
  { name: 'Aobozu', title: 'Biksu Biru', family: 'yurei', archetype: 'kiter', biome: 'bamboo', colors: ['#60a5fa', '#1e3a8a', '#dbeafe', '#fde047'], size: 1.05 },
  { name: 'Kitsunebi', title: 'Api Rubah Muda', family: 'kitsune', archetype: 'orbiter', biome: 'shrine', colors: ['#fb7185', '#9f1239', '#fed7aa', '#fef08a'], flags: { tail: true }, size: 0.95 },
  { name: 'Kasa-Kitsune', title: 'Bayangan Bambu', family: 'kitsune', archetype: 'chaser', biome: 'bamboo', colors: ['#f59e0b', '#78350f', '#fef3c7', '#22d3ee'], flags: { tail: true }, size: 1.0 },
  { name: 'Tsurube-Otoshi', title: 'Lentera Kepala', family: 'lantern', archetype: 'summoner', biome: 'bamboo', colors: ['#f87171', '#450a0a', '#fbbf24', '#ffffff'], size: 1.08 },

  // TIER 2 (11-20): Crimson Torii Shrine
  { name: 'Yurei Miko', title: 'Gadis Kuil Pilu', family: 'yurei', archetype: 'kiter', biome: 'shrine', colors: ['#f1f5f9', '#e11d48', '#fda4af', '#7dd3fc'], flags: { halo: true }, size: 1.05 },
  { name: 'Nekomata', title: 'Kucing Berekor Dua', family: 'kitsune', archetype: 'blinker', biome: 'shrine', colors: ['#c084fc', '#4c1d95', '#f5d0fe', '#fde047'], flags: { tail: true, horns: false }, size: 1.02 },
  { name: 'Karasu-Tengu', title: 'Gagak Gunung', family: 'tengu', archetype: 'charger', biome: 'shrine', colors: ['#334155', '#0f172a', '#ef4444', '#fbbf24'], flags: { wings: true }, size: 1.12 },
  { name: 'Tanuki-Bo', title: 'Penipu Lampion', family: 'tanuki', archetype: 'orbiter', biome: 'bamboo', colors: ['#b45309', '#451a03', '#fef3c7', '#10b981'], flags: { tail: true }, size: 1.0 },
  { name: 'Kappa', title: 'Penghuni Sungai', family: 'kappa', archetype: 'chaser', biome: 'marsh', colors: ['#34d399', '#065f46', '#fde047', '#0f172a'], size: 1.02 },
  { name: 'Inugami', title: 'Roh Anjing Setia', family: 'kitsune', archetype: 'charger', biome: 'shrine', colors: ['#94a3b8', '#1e293b', '#f43f5e', '#fef08a'], flags: { tail: true }, size: 1.08 },
  { name: 'Jorogumo-Ko', title: 'Laba-Laba Kecil', family: 'spider', archetype: 'kiter', biome: 'bamboo', colors: ['#475569', '#881337', '#fda4af', '#f43f5e'], size: 1.0 },
  { name: 'Oni-Kojin', title: 'Pengawal Gerbang', family: 'oni', archetype: 'chaser', biome: 'shrine', colors: ['#dc2626', '#450a0a', '#fbbf24', '#fef08a'], flags: { horns: true }, size: 1.15 },
  { name: 'Noh-Kamen', title: 'Topeng Berkabung', family: 'mask', archetype: 'blinker', biome: 'shrine', colors: ['#fef2f2', '#991b1b', '#e2e8f0', '#020617'], flags: { halo: true }, size: 1.0 },
  { name: 'Biwa-Bokuboku', title: 'Kecapi Berhantu', family: 'lantern', archetype: 'summoner', biome: 'shrine', colors: ['#d97706', '#451a03', '#f9a8d4', '#fde047'], size: 1.05 },

  // TIER 3 (21-30): Sunken Misty Marsh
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

  // TIER 4 (31-40): Haunted Battlefield & Shrine Ruins
  { name: 'Ashigaru-Rei', title: 'Prajurit Hantu', family: 'samurai', archetype: 'chaser', biome: 'shrine', colors: ['#64748b', '#1e293b', '#f87171', '#fef08a'], size: 1.12 },
  { name: 'Yari-Borei', title: 'Tombak Abadi', family: 'samurai', archetype: 'charger', biome: 'shrine', colors: ['#94a3b8', '#334155', '#ef4444', '#67e8f9'], flags: { horns: true }, size: 1.16 },
  { name: 'Musha-Karasu', title: 'Ksatria Gagak', family: 'tengu', archetype: 'blinker', biome: 'shrine', colors: ['#475569', '#09090b', '#fbbf24', '#ef4444'], flags: { wings: true }, size: 1.15 },
  { name: 'Tsuchigumo', title: 'Laba-Laba Tanah', family: 'spider', archetype: 'charger', biome: 'bamboo', colors: ['#7c2d12', '#1c1917', '#fb923c', '#bef264'], size: 1.16 },
  { name: 'Hannya-Mask', title: 'Topeng Dendam', family: 'mask', archetype: 'orbiter', biome: 'shrine', colors: ['#b91c1c', '#450a0a', '#fef3c7', '#fde047'], flags: { horns: true }, size: 1.08 },
  { name: 'Dokuro-Hei', title: 'Tengkorak Besi', family: 'skull', archetype: 'kiter', biome: 'volcanic', colors: ['#cbd5e1', '#3f3f46', '#f97316', '#ef4444'], flags: { horns: true }, size: 1.14 },
  { name: 'Funa-Yurei', title: 'Pelaut Tenggelam', family: 'yurei', archetype: 'orbiter', biome: 'marsh', colors: ['#38bdf8', '#1e3a8a', '#e0f2fe', '#a7f3d0'], size: 1.12 },
  { name: 'Kasha', title: 'Kucing Api Makam', family: 'kitsune', archetype: 'charger', biome: 'volcanic', colors: ['#f97316', '#7c2d12', '#fef08a', '#ffffff'], flags: { tail: true }, size: 1.14 },
  { name: 'Hone-Onna', title: 'Wanita Tulang', family: 'skull', archetype: 'blinker', biome: 'shrine', colors: ['#fce7f3', '#831843', '#e2e8f0', '#fb7185'], flags: { halo: true }, size: 1.08 },
  { name: 'Shiro-Tsuru', title: 'Bangau Arwah', family: 'crane', archetype: 'kiter', biome: 'snow', colors: ['#f8fafc', '#475569', '#f43f5e', '#0f172a'], flags: { wings: true }, size: 1.12 },

  // TIER 5 (41-50): Ash Volcanic Valley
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

  // TIER 6 (51-60): Celestial Snow Peak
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

  // TIER 7 (61-70): Eclipse Sanctum Elites
  { name: 'Gesshoku-Oni', title: 'Iblis Gerhana', family: 'oni', archetype: 'charger', biome: 'volcanic', colors: ['#581c87', '#1e1b4b', '#f43f5e', '#fde047'], flags: { horns: true, halo: true }, size: 1.26 },
  { name: 'Kuro-Kitsune', title: 'Rubah Tujuh Ekor', family: 'kitsune', archetype: 'blinker', biome: 'shrine', colors: ['#3b0764', '#09090b', '#c084fc', '#f43f5e'], flags: { tail: true, halo: true }, size: 1.2 },
  { name: 'Raiju-Kage', title: 'Binatang Petir', family: 'serpent', archetype: 'charger', biome: 'snow', colors: ['#38bdf8', '#1e1b4b', '#fde047', '#ffffff'], flags: { tail: true, horns: true }, size: 1.2 },
  { name: 'Daitengu-Hei', title: 'Panglima Tengu', family: 'tengu', archetype: 'kiter', biome: 'bamboo', colors: ['#7f1d1d', '#09090b', '#fbbf24', '#22d3ee'], flags: { wings: true, horns: true }, size: 1.24 },
  { name: 'Kage-Samurai', title: 'Ronin Bayangan', family: 'samurai', archetype: 'blinker', biome: 'shrine', colors: ['#1e1b4b', '#09090b', '#f43f5e', '#f8fafc'], flags: { horns: true }, size: 1.22 },
  { name: 'Tsuki-Moth', title: 'Ngengat Rembulan', family: 'moth', archetype: 'orbiter', biome: 'snow', colors: ['#c084fc', '#1e1b4b', '#fef08a', '#ffffff'], flags: { wings: true, halo: true }, size: 1.2 },
  { name: 'Jigoku-Chochin', title: 'Lentera Neraka', family: 'lantern', archetype: 'summoner', biome: 'volcanic', colors: ['#be123c', '#09090b', '#fb923c', '#fde047'], flags: { halo: true }, size: 1.18 },
  { name: 'Boshin-Spider', title: 'Penghisap Jiwa', family: 'spider', archetype: 'blinker', biome: 'marsh', colors: ['#701a75', '#09090b', '#e879f9', '#67e8f9'], flags: { horns: true }, size: 1.22 },
  { name: 'Kuro-Kasa', title: 'Payung Gerhana', family: 'umbrella', archetype: 'orbiter', biome: 'shrine', colors: ['#4c1d95', '#09090b', '#f43f5e', '#fde047'], flags: { halo: true }, size: 1.16 },
  { name: 'Senko-Yurei', title: 'Arwah Cahaya', family: 'yurei', archetype: 'summoner', biome: 'snow', colors: ['#a5b4fc', '#1e1b4b', '#fef08a', '#f43f5e'], flags: { halo: true, wings: true }, size: 1.18 },

  // TIER 8 (71-80): Mythic Calamity Yokai
  { name: 'Amatsu-Wisp', title: 'Nyala Surgawi', family: 'wisp', archetype: 'orbiter', biome: 'snow', colors: ['#fde047', '#78350f', '#ffffff', '#ef4444'], flags: { halo: true }, size: 1.15 },
  { name: 'Kagura-Mask', title: 'Topeng Dewa Kuno', family: 'mask', archetype: 'summoner', biome: 'shrine', colors: ['#fef08a', '#991b1b', '#f43f5e', '#22d3ee'], flags: { horns: true, halo: true }, size: 1.2 },
  { name: 'Shinobi-Kappa', title: 'Pembunuh Air', family: 'kappa', archetype: 'blinker', biome: 'marsh', colors: ['#0d9488', '#042f2e', '#fde047', '#f43f5e'], flags: { tail: true }, size: 1.18 },
  { name: 'O-Dokuro', title: 'Tengkorak Raksasa', family: 'skull', archetype: 'charger', biome: 'volcanic', colors: ['#f8fafc', '#450a0a', '#ef4444', '#fde047'], flags: { horns: true, halo: true }, size: 1.28 },
  { name: 'Kinjishi-Oni', title: 'Iblis Singa Emas', family: 'oni', archetype: 'charger', biome: 'volcanic', colors: ['#f59e0b', '#7c2d12', '#fef08a', '#ffffff'], flags: { horns: true, halo: true }, size: 1.3 },
  { name: 'Kurenai-Tsuru', title: 'Bangau Darah', family: 'crane', archetype: 'blinker', biome: 'shrine', colors: ['#f43f5e', '#4c0519', '#fde68a', '#ffffff'], flags: { wings: true, halo: true }, size: 1.24 },
  { name: 'Orochi-Shita', title: 'Tunas Delapan Ular', family: 'serpent', archetype: 'kiter', biome: 'marsh', colors: ['#10b981', '#064e3b', '#f43f5e', '#fde047'], flags: { horns: true, tail: true }, size: 1.24 },
  { name: 'Tamamo-Kage', title: 'Gema Sembilan Ekor', family: 'kitsune', archetype: 'summoner', biome: 'shrine', colors: ['#fda4af', '#881337', '#fef08a', '#22d3ee'], flags: { tail: true, halo: true }, size: 1.24 },
  { name: 'Tenshi-Tengu', title: 'Serafim Badai', family: 'tengu', archetype: 'orbiter', biome: 'snow', colors: ['#fef3c7', '#1e3a8a', '#f43f5e', '#38bdf8'], flags: { wings: true, halo: true }, size: 1.26 },
  { name: 'Shogun-Rei', title: 'Panglima Abadi', family: 'samurai', archetype: 'charger', biome: 'volcanic', colors: ['#e11d48', '#0f172a', '#fde047', '#ffffff'], flags: { horns: true, halo: true }, size: 1.32 },
];

export const GHOSTS: GhostDef[] = RAW_GHOSTS.map((raw, idx) => {
  const index = idx + 1;
  const tier = Math.floor(idx / 10) + 1;
  const hp = Math.round(34 * Math.pow(1.42, tier - 1) + (idx % 10) * 6 * tier);
  const speed = Math.round(58 + tier * 5.5 + (raw.archetype === 'charger' ? 12 : raw.archetype === 'kiter' ? -4 : 0));
  const damage = Math.round(6 + tier * 2.8);
  const xp = Math.round(12 * Math.pow(1.28, tier - 1));
  const coins = Math.round(4 + tier * 3.5);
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

// Exact 20 colossal bosses (super besar!)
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
  { name: 'Kuro-Tanuki', epithet: 'Raksasa Ilusi Hutan', biome: 'bamboo', family: 'tanuki', colors: ['#b45309', '#292524', '#fde047', '#34d399'], patterns: ['ring_shockwave', 'meteor_seals'], scale: 3.7 },
  { name: 'Jorogumo', epithet: 'Ratu Laba-Laba Darah', biome: 'bamboo', family: 'spider', colors: ['#be123c', '#18181b', '#fda4af', '#fde047'], patterns: ['radial_curtain', 'sweep_arc'], scale: 3.8 },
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
  { name: 'Tamamo-no-Mae', epithet: 'Rubah Sembilan Ekor', biome: 'shrine', family: 'kitsune', colors: ['#fb7185', '#4c0519', '#fde047', '#22d3ee'], patterns: ['spiral_storm', 'meteor_seals', 'radial_curtain', 'dash_cleave'], scale: 4.4 },
  { name: 'Yamata-no-Orochi', epithet: 'Naga Ular Berkepala Delapan', biome: 'marsh', family: 'serpent', colors: ['#10b981', '#022c22', '#f43f5e', '#fde047'], patterns: ['spiral_storm', 'ring_shockwave', 'sweep_arc', 'meteor_seals'], scale: 4.7 },
  { name: 'Sutoku-Tenno', epithet: 'Kaisar Tengu Gerhana', biome: 'snow', family: 'tengu', colors: ['#a855f7', '#09090b', '#fde047', '#f43f5e'], patterns: ['dash_cleave', 'spiral_storm', 'radial_curtain', 'meteor_seals'], scale: 4.6 },
  { name: 'Tsukuyomi-Kage', epithet: 'Dewa Bulan Berdarah', biome: 'shrine', family: 'samurai', colors: ['#f43f5e', '#09090b', '#fef08a', '#67e8f9'], patterns: ['spiral_storm', 'dash_cleave', 'ring_shockwave', 'sweep_arc', 'meteor_seals'], scale: 5.1 },
];

export const BOSSES: BossDef[] = RAW_BOSSES.map((raw, idx) => {
  const index = idx + 1;
  const hp = Math.round(520 * Math.pow(1.36, idx));
  const speed = Math.round(46 + idx * 2.2);
  const damage = Math.round(14 + idx * 2.6);
  const xp = Math.round(120 * Math.pow(1.24, idx));
  const coins = Math.round(90 + idx * 55);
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
    killRequirement: 18 + idx * 22,
  };
});

// Exact 30 distinct weapons (6 families x 5 escalating ranks)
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
  color: string;
  trail: string;
  cost: number;
  description: string;
}

const RAW_WEAPONS: RawWeaponEntry[] = [
  // KATANA (1-5)
  { name: 'Kiri-Katana', family: 'katana', rarity: 'common', damage: 24, cooldown: 0.34, range: 86, speed: 0, count: 1, crit: 0.14, critMult: 1.85, knockback: 180, effect: 'none', color: '#e2e8f0', trail: '#7dd3fc', cost: 0, description: 'Tebasan sabit cepat bergaya anime dengan kombo bersih.' },
  { name: 'Beni-Sakura', family: 'katana', rarity: 'rare', damage: 38, cooldown: 0.31, range: 96, speed: 0, count: 1, crit: 0.2, critMult: 2.0, knockback: 200, effect: 'lifesteal', color: '#fda4af', trail: '#f43f5e', cost: 80, description: 'Tebasan kelopak sakura yang memulihkan HP saat mengenai musuh.' },
  { name: 'Raikiri-Blade', family: 'katana', rarity: 'epic', damage: 56, cooldown: 0.29, range: 106, speed: 0, count: 1, crit: 0.24, critMult: 2.2, knockback: 220, effect: 'lightning', color: '#fef08a', trail: '#38bdf8', cost: 260, description: 'Memanggil sambaran petir berantai ke yokai di sekitarnya.' },
  { name: 'Kagutsuchi-Edge', family: 'katana', rarity: 'legendary', damage: 82, cooldown: 0.28, range: 118, speed: 0, count: 2, crit: 0.28, critMult: 2.35, knockback: 250, effect: 'burn', color: '#fb923c', trail: '#ef4444', cost: 680, description: 'Tebasan api ganda yang membakar hantu dan meledak tajam.' },
  { name: 'Muramasa-Eclipse', family: 'katana', rarity: 'mythic', damage: 122, cooldown: 0.24, range: 138, speed: 0, count: 2, crit: 0.36, critMult: 2.6, knockback: 280, effect: 'nova', color: '#fde047', trail: '#e11d48', cost: 1600, description: 'Katana terkutuk pemotong bulan dengan gelombang sabit dahsyat.' },

  // OFUDA / TALISMAN (6-10)
  { name: 'Kaze-Ofuda', family: 'ofuda', rarity: 'common', damage: 18, cooldown: 0.38, range: 360, speed: 390, count: 2, crit: 0.12, critMult: 1.75, knockback: 90, effect: 'homing', color: '#fef3c7', trail: '#38bdf8', cost: 40, description: 'Kertas mantra ganda yang otomatis mengejar hantu terdekat.' },
  { name: 'Kori-Ofuda', family: 'ofuda', rarity: 'rare', damage: 29, cooldown: 0.36, range: 380, speed: 410, count: 3, crit: 0.16, critMult: 1.9, knockback: 110, effect: 'freeze', color: '#bae6fd', trail: '#0ea5e9', cost: 140, description: 'Segel es tiga arah yang memperlambat gerak yokai.' },
  { name: 'Kaen-Fuda', family: 'ofuda', rarity: 'epic', damage: 44, cooldown: 0.35, range: 400, speed: 420, count: 3, crit: 0.2, critMult: 2.05, knockback: 140, effect: 'burn', color: '#fed7aa', trail: '#f97316', cost: 340, description: 'Talisman api yang membakar target dan meledak di udara.' },
  { name: 'Raijin-Seal', family: 'ofuda', rarity: 'legendary', damage: 64, cooldown: 0.32, range: 420, speed: 460, count: 4, crit: 0.25, critMult: 2.25, knockback: 150, effect: 'lightning', color: '#fef08a', trail: '#a855f7', cost: 820, description: 'Empat segel guntur mengejar target dengan sambaran berantai.' },
  { name: 'Amaterasu-Scroll', family: 'ofuda', rarity: 'mythic', damage: 96, cooldown: 0.27, range: 460, speed: 500, count: 5, crit: 0.32, critMult: 2.5, knockback: 180, effect: 'nova', color: '#fef9c3', trail: '#f59e0b', cost: 1850, description: 'Lima mantra matahari yang meledakkan gelombang cahaya suci.' },

  // SHURIKEN / KUNAI (11-15)
  { name: 'Tetsu-Kunai', family: 'shuriken', rarity: 'common', damage: 15, cooldown: 0.22, range: 350, speed: 540, count: 1, crit: 0.16, critMult: 1.9, knockback: 70, effect: 'pierce', color: '#cbd5e1', trail: '#94a3b8', cost: 35, description: 'Lemparan kunai berkecepatan tinggi yang menembus satu musuh.' },
  { name: 'Kage-Shuriken', family: 'shuriken', rarity: 'rare', damage: 24, cooldown: 0.2, range: 370, speed: 560, count: 2, crit: 0.22, critMult: 2.0, knockback: 80, effect: 'split', color: '#a5b4fc', trail: '#6366f1', cost: 150, description: 'Bintang ninja ganda yang terpecah menjadi percikan energi.' },
  { name: 'Fuuma-Star', family: 'shuriken', rarity: 'epic', damage: 42, cooldown: 0.28, range: 400, speed: 500, count: 2, crit: 0.25, critMult: 2.2, knockback: 120, effect: 'boomerang', color: '#67e8f9', trail: '#06b6d4', cost: 380, description: 'Shuriken raksasa yang berputar balik memotong barisan hantu.' },
  { name: 'Akatsuki-Kunai', family: 'shuriken', rarity: 'legendary', damage: 55, cooldown: 0.18, range: 420, speed: 620, count: 3, crit: 0.3, critMult: 2.35, knockback: 110, effect: 'lifesteal', color: '#fda4af', trail: '#e11d48', cost: 880, description: 'Hujan tiga kunai merah yang menyerap esensi kehidupan.' },
  { name: 'Mugen-Chakram', family: 'shuriken', rarity: 'mythic', damage: 84, cooldown: 0.17, range: 450, speed: 600, count: 4, crit: 0.38, critMult: 2.65, knockback: 140, effect: 'boomerang', color: '#f0abfc', trail: '#e879f9', cost: 1950, description: 'Cakra bayangan abadi yang memantul bolak-balik tanpa henti.' },

  // YARI / NAGINATA (16-20)
  { name: 'Take-Yari', family: 'yari', rarity: 'common', damage: 28, cooldown: 0.42, range: 118, speed: 0, count: 1, crit: 0.12, critMult: 1.85, knockback: 220, effect: 'pierce', color: '#a7f3d0', trail: '#34d399', cost: 50, description: 'Tusukan tombak jangkauan panjang yang menembus banyak yokai.' },
  { name: 'Suiren-Naginata', family: 'yari', rarity: 'rare', damage: 44, cooldown: 0.38, range: 128, speed: 0, count: 1, crit: 0.18, critMult: 2.0, knockback: 240, effect: 'freeze', color: '#7dd3fc', trail: '#0284c7', cost: 170, description: 'Naginata air dengan sapuan lebar yang membekukan lawan.' },
  { name: 'Kuro-Halberd', family: 'yari', rarity: 'epic', damage: 66, cooldown: 0.36, range: 140, speed: 0, count: 1, crit: 0.22, critMult: 2.2, knockback: 280, effect: 'vortex', color: '#c4b5fd', trail: '#7c3aed', cost: 420, description: 'Sapuan tombak pusaran yang menarik hantu ke titik tebasan.' },
  { name: 'Ryu-Lance', family: 'yari', rarity: 'legendary', damage: 96, cooldown: 0.33, range: 156, speed: 0, count: 1, crit: 0.28, critMult: 2.4, knockback: 310, effect: 'lightning', color: '#fde047', trail: '#06b6d4', cost: 940, description: 'Tombak naga petir dengan tusukan panjang berledakan listrik.' },
  { name: 'Gungnir-Yari', family: 'yari', rarity: 'mythic', damage: 140, cooldown: 0.29, range: 172, speed: 0, count: 2, crit: 0.34, critMult: 2.65, knockback: 340, effect: 'nova', color: '#fef08a', trail: '#f43f5e', cost: 2100, description: 'Tombak legendaris kembar dengan gelombang ledakan langit.' },

  // BOW / SPIRIT CANNON (21-25)
  { name: 'Hama-Yumi', family: 'bow', rarity: 'common', damage: 22, cooldown: 0.4, range: 440, speed: 620, count: 1, crit: 0.18, critMult: 2.0, knockback: 130, effect: 'pierce', color: '#fef3c7', trail: '#f59e0b', cost: 60, description: 'Busur suci penembus kabut dengan panah cahaya tajam.' },
  { name: 'Tsuki-Bow', family: 'bow', rarity: 'rare', damage: 35, cooldown: 0.36, range: 460, speed: 660, count: 2, crit: 0.22, critMult: 2.1, knockback: 140, effect: 'split', color: '#e0e7ff', trail: '#818cf8', cost: 200, description: 'Panah bulan kembar yang terbelah saat menghantam yokai.' },
  { name: 'Kazan-Cannon', family: 'bow', rarity: 'epic', damage: 68, cooldown: 0.48, range: 470, speed: 540, count: 1, crit: 0.24, critMult: 2.25, knockback: 240, effect: 'burn', color: '#fb923c', trail: '#dc2626', cost: 480, description: 'Meriam roh api yang meledakkan area saat mengenai target.' },
  { name: 'Seiryu-Arc', family: 'bow', rarity: 'legendary', damage: 84, cooldown: 0.32, range: 500, speed: 740, count: 3, crit: 0.3, critMult: 2.4, knockback: 180, effect: 'freeze', color: '#67e8f9', trail: '#0284c7', cost: 1050, description: 'Tiga panah naga biru berkecepatan tinggi yang menembus barisan.' },
  { name: 'Sora-Railgun', family: 'bow', rarity: 'mythic', damage: 152, cooldown: 0.38, range: 560, speed: 840, count: 2, crit: 0.36, critMult: 2.75, knockback: 290, effect: 'lightning', color: '#fef9c3', trail: '#38bdf8', cost: 2300, description: 'Meriam cahaya langit penembus bos raksasa dengan kilat emas.' },

  // SACRED BELL / SCYTHE / FANS (26-30)
  { name: 'Suzu-Bell', family: 'bell', rarity: 'common', damage: 20, cooldown: 0.52, range: 130, speed: 0, count: 1, crit: 0.14, critMult: 1.85, knockback: 260, effect: 'nova', color: '#fde68a', trail: '#f59e0b', cost: 70, description: 'Gelombang lonceng kuil yang mendorong mundur semua hantu.' },
  { name: 'Kaze-Tessen', family: 'bell', rarity: 'rare', damage: 34, cooldown: 0.45, range: 150, speed: 0, count: 2, crit: 0.18, critMult: 2.0, knockback: 250, effect: 'vortex', color: '#6ee7b7', trail: '#10b981', cost: 220, description: 'Kipas besi angin yang menciptakan pusaran pemotong yokai.' },
  { name: 'Kuro-Scythe', family: 'bell', rarity: 'epic', damage: 64, cooldown: 0.42, range: 165, speed: 0, count: 1, crit: 0.26, critMult: 2.3, knockback: 270, effect: 'lifesteal', color: '#e879f9', trail: '#9333ea', cost: 520, description: 'Sabit penuai jiwa yang berputar penuh 360 derajat dan menyedot HP.' },
  { name: 'Raijin-Taiko', family: 'bell', rarity: 'legendary', damage: 94, cooldown: 0.46, range: 190, speed: 0, count: 1, crit: 0.28, critMult: 2.4, knockback: 320, effect: 'lightning', color: '#fde047', trail: '#3b82f6', cost: 1180, description: 'Dentuman drum petir yang menyambar semua yokai dalam lingkaran.' },
  { name: 'Tsukuyomi-Ring', family: 'bell', rarity: 'mythic', damage: 135, cooldown: 0.4, range: 215, speed: 0, count: 2, crit: 0.35, critMult: 2.7, knockback: 350, effect: 'vortex', color: '#fda4af', trail: '#fde047', cost: 2600, description: 'Cincin bulan penuh yang menghancurkan musuh di segala penjuru.' },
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
  color: raw.color,
  trailColor: raw.trail,
  cost: raw.cost,
  description: raw.description,
}));

export const LEVEL_UPGRADES: LevelUpgradeDef[] = [
  { id: 'upg_dmg', name: 'Jiwa Pedang Tajam', description: '+18% seluruh damage serangan', statKey: 'damagePct', value: 0.18, accent: '#f43f5e', iconType: 'blade' },
  { id: 'upg_aspd', name: 'Angin Tebasan', description: '+15% kecepatan serangan', statKey: 'attackSpeedPct', value: 0.15, accent: '#38bdf8', iconType: 'wind' },
  { id: 'upg_crit', name: 'Mata Elang', description: '+8% peluang Critical Hit', statKey: 'critChance', value: 0.08, accent: '#fde047', iconType: 'eye' },
  { id: 'upg_critm', name: 'Petir Penghancur', description: '+35% damage Critical Hit', statKey: 'critMult', value: 0.35, accent: '#fb923c', iconType: 'bolt' },
  { id: 'upg_hp', name: 'Berkah Kuil', description: '+30 Max HP & pulihkan 30 HP', statKey: 'maxHp', value: 30, accent: '#34d399', iconType: 'heart' },
  { id: 'upg_spd', name: 'Langkah Kaze', description: '+10% kecepatan lari', statKey: 'moveSpeedPct', value: 0.1, accent: '#67e8f9', iconType: 'boot' },
  { id: 'upg_mag', name: 'Magnet Magatama', description: '+55 jangkauan serap XP & koin', statKey: 'magnetRange', value: 55, accent: '#c084fc', iconType: 'orb' },
  { id: 'upg_dash', name: 'Bayangan Kilat', description: '-14% cooldown Dash', statKey: 'dashCdPct', value: 0.14, accent: '#a5b4fc', iconType: 'dash' },
  { id: 'upg_spi', name: 'Aliran Chakra', description: '+4 regenerasi Spirit per detik', statKey: 'spiritRegen', value: 4, accent: '#2dd4bf', iconType: 'spirit' },
  { id: 'upg_proj', name: 'Gema Seribu Bilah', description: '+1 jumlah tebasan / proyektil', statKey: 'bonusProjectiles', value: 1, accent: '#f0abfc', iconType: 'multi' },
  { id: 'upg_reg', name: 'Embuh Bulan', description: '+1.5 regenerasi HP per detik', statKey: 'hpRegen', value: 1.5, accent: '#86efac', iconType: 'leaf' },
  { id: 'upg_arm', name: 'Zirah Rohani', description: '+8% reduksi damage diterima', statKey: 'armorPct', value: 0.08, accent: '#cbd5e1', iconType: 'shield' },
];

export const META_UPGRADES: MetaUpgradeDef[] = [
  { id: 'meta_power', name: 'Kekuatan Hunter', description: '+10% damage dasar per level', maxLevel: 15, baseCost: 50, costStep: 45, statLabel: 'DMG', valuePerLevel: 0.1 },
  { id: 'meta_vitality', name: 'Vitalitas Abadi', description: '+22 Max HP dasar per level', maxLevel: 15, baseCost: 45, costStep: 40, statLabel: 'HP', valuePerLevel: 22 },
  { id: 'meta_agility', name: 'Kelincahan Shinobi', description: '+4% gerak & +4% serang per level', maxLevel: 10, baseCost: 60, costStep: 55, statLabel: 'AGI', valuePerLevel: 0.04 },
  { id: 'meta_crit', name: 'Ketajaman Jiwa', description: '+3% crit rate & +12% crit dmg', maxLevel: 10, baseCost: 70, costStep: 60, statLabel: 'CRIT', valuePerLevel: 0.03 },
  { id: 'meta_fortune', name: 'Anugerah Magatama', description: '+15% perolehan koin Magatama', maxLevel: 10, baseCost: 60, costStep: 50, statLabel: 'COIN', valuePerLevel: 0.15 },
  { id: 'meta_spirit', name: 'Aliran Tsukuyomi', description: '+2.5 regen Spirit & -5% CD Ult', maxLevel: 10, baseCost: 65, costStep: 55, statLabel: 'SPI', valuePerLevel: 2.5 },
];

export const BIOME_LABELS: Record<BiomeId, { name: string; floor: string; accent: string; fog: string }> = {
  bamboo: { name: 'Hutan Bambu Rembulan', floor: '#182b24', accent: '#4ade80', fog: 'rgba(16, 40, 32, 0.25)' },
  shrine: { name: 'Kuil Torii Merah', floor: '#251d24', accent: '#fb7185', fog: 'rgba(48, 18, 28, 0.24)' },
  marsh: { name: 'Rawa Kabut Sunyi', floor: '#15252b', accent: '#2dd4bf', fog: 'rgba(10, 36, 44, 0.28)' },
  volcanic: { name: 'Lembah Abu Bara', floor: '#281817', accent: '#fb923c', fog: 'rgba(54, 18, 12, 0.26)' },
  snow: { name: 'Puncak Salju Suci', floor: '#1f2b3a', accent: '#7dd3fc', fog: 'rgba(22, 42, 68, 0.22)' },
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

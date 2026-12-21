import { BOSSES, getStageById } from './catalog';
import type { BiomeId, LandformArchetype, TerrainKind, WorldData, WorldProp } from './types';

// Fast deterministic PRNG (Mulberry32)
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix: number, iy: number, seed: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

function valueNoise(x: number, y: number, seed: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const u = fx * fx * (3 - 2 * fx);
  const v = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

// Multi-octave FBM for organic lakes, winding rivers & alpine mountain ridges
function fbm(x: number, y: number, seed: number, octaves = 3): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(x * freq, y * freq, seed + i * 101) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.02;
  }
  return sum / norm;
}

export const WORLD_TILE_SIZE = 32;
export const WORLD_COLS = 200; // 6400x6400 vast procedural map
export const WORLD_ROWS = 200;
export const WORLD_WIDTH = WORLD_COLS * WORLD_TILE_SIZE;
export const WORLD_HEIGHT = WORLD_ROWS * WORLD_TILE_SIZE;
export const WORLD_CENTER_X = WORLD_WIDTH / 2;
export const WORLD_CENTER_Y = WORLD_HEIGHT / 2;

export const TERRAIN_CELL_SIZE = 64;
export const TERRAIN_COLS = Math.ceil(WORLD_WIDTH / TERRAIN_CELL_SIZE); // 100
export const TERRAIN_ROWS = Math.ceil(WORLD_HEIGHT / TERRAIN_CELL_SIZE); // 100

// Compact numeric encoding for Uint8Array terrainGrid
export const TERRAIN_ID: Record<TerrainKind, number> = {
  ground: 0,
  water: 1,
  shallow: 2,
  road: 3,
  bridge: 4,
  plateau: 5,
  peak: 6,
  sand: 7,
  lava: 8,
};

export const TERRAIN_FROM_ID: TerrainKind[] = [
  'ground',
  'water',
  'shallow',
  'road',
  'bridge',
  'plateau',
  'peak',
  'sand',
  'lava',
];

const LANDFORM_LIST: Array<{ id: LandformArchetype; label: string }> = [
  { id: 'alpine_peaks', label: 'Pegunungan & Lembah' },
  { id: 'grand_lake', label: 'Danau Agung & Jembatan' },
  { id: 'river_valley', label: 'Lembah Sungai Berkelok' },
  { id: 'highland_terraces', label: 'Dataran Tinggi Bertingkat' },
  { id: 'caldera_basin', label: 'Kawah & Tebing Magma' },
  { id: 'island_archipelago', label: 'Kepulauan Kabut' },
];

const ALL_BIOMES: BiomeId[] = ['bamboo', 'shrine', 'marsh', 'volcanic', 'snow', 'autumn', 'eclipse'];

export function generateWorld(seed = 20261220, stageId = 1): WorldData {
  const rng = createRng(seed + stageId * 997);
  const stage = getStageById(stageId);

  // Pick a genuine topographical landform archetype biased by stage theme yet truly randomized per seed!
  const pickLandform = (): { id: LandformArchetype; label: string } => {
    const r = rng();
    if (stage.primaryBiome === 'volcanic') {
      return r < 0.5 ? LANDFORM_LIST[4] : r < 0.8 ? LANDFORM_LIST[0] : LANDFORM_LIST[3];
    }
    if (stage.primaryBiome === 'marsh') {
      return r < 0.45 ? LANDFORM_LIST[1] : r < 0.8 ? LANDFORM_LIST[5] : LANDFORM_LIST[2];
    }
    if (stage.primaryBiome === 'snow' || stage.primaryBiome === 'eclipse') {
      return r < 0.45 ? LANDFORM_LIST[0] : r < 0.78 ? LANDFORM_LIST[3] : LANDFORM_LIST[1];
    }
    return LANDFORM_LIST[Math.floor(rng() * LANDFORM_LIST.length)];
  };
  const landformInfo = pickLandform();
  const landform = landformInfo.id;

  // Build biome ring with stage's primary biome dominating center and rich outer biome variety!
  const outerBiomes: BiomeId[] = [
    ...stage.secondaryBiomes,
    ...ALL_BIOMES.filter((b) => b !== stage.primaryBiome && !stage.secondaryBiomes.includes(b)),
  ];

  const getBiomeAt = (x: number, y: number): BiomeId => {
    const dx = x - WORLD_CENTER_X;
    const dy = y - WORLD_CENTER_Y;
    const dist = Math.hypot(dx, dy);

    // Central spawn sanctuary matches stage theme (default shrine for Stage 1)
    if (dist < 760) return stageId === 1 ? 'shrine' : stage.primaryBiome;

    const n = valueNoise(x / 720, y / 720, seed + 17) - 0.5;
    const n2 = valueNoise(x / 360, y / 360, seed + 53) - 0.5;
    const angle = Math.atan2(dy, dx) + n * 1.1 + n2 * 0.4;
    const norm = (((angle + Math.PI) / (Math.PI * 2)) % 1 + 1) % 1;

    if (n2 > 0.31 && dist < 1850) return stage.primaryBiome;
    const idx = Math.floor(norm * outerBiomes.length) % outerBiomes.length;
    return outerBiomes[idx];
  };

  // Curving temple avenues & ring paths
  const riverAngle = (rng() * 0.8 + 0.35) * (rng() < 0.5 ? 1 : -1);
  const riverCos = Math.cos(riverAngle);
  const riverSin = Math.sin(riverAngle);
  const riverShift = (rng() - 0.5) * 900;

  const isRoadAt = (x: number, y: number): boolean => {
    const dx = x - WORLD_CENTER_X;
    const dy = y - WORLD_CENTER_Y;
    const dist = Math.hypot(dx, dy);
    if (dist < 260) return true;
    const wobbleX = Math.sin(dy / 420) * 92;
    const wobbleY = Math.cos(dx / 420) * 92;
    if (Math.abs(dx - wobbleX) < 56 && dist < WORLD_WIDTH * 0.46) return true;
    if (Math.abs(dy - wobbleY) < 56 && dist < WORLD_HEIGHT * 0.46) return true;
    if (Math.abs(dist - 1250) < 44 || Math.abs(dist - 2200) < 42) return true;
    return false;
  };

  // Build real 100x100 elevation & terrain grid!
  const elevation = new Float32Array(TERRAIN_COLS * TERRAIN_ROWS);
  const terrainGrid = new Uint8Array(TERRAIN_COLS * TERRAIN_ROWS);

  // Pre-seed lake centers for grand_lake / island_archipelago / alpine_peaks
  const lakes: Array<{ x: number; y: number; rx: number; ry: number }> = [];
  if (landform === 'grand_lake') {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + rng() * 0.65;
      const d = 1050 + rng() * 820;
      lakes.push({
        x: WORLD_CENTER_X + Math.cos(a) * d,
        y: WORLD_CENTER_Y + Math.sin(a) * d,
        rx: 420 + rng() * 240,
        ry: 330 + rng() * 210,
      });
    }
  } else if (landform === 'island_archipelago') {
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + rng() * 0.5;
      const d = 880 + rng() * 1450;
      lakes.push({
        x: WORLD_CENTER_X + Math.cos(a) * d,
        y: WORLD_CENTER_Y + Math.sin(a) * d,
        rx: 340 + rng() * 220,
        ry: 280 + rng() * 190,
      });
    }
  } else if (landform === 'alpine_peaks' || landform === 'highland_terraces') {
    // 2 serene alpine mirror lakes nestled in the valleys
    for (let i = 0; i < 2; i++) {
      const a = i * Math.PI + rng() * 1.1;
      const d = 1280 + rng() * 680;
      lakes.push({
        x: WORLD_CENTER_X + Math.cos(a) * d,
        y: WORLD_CENTER_Y + Math.sin(a) * d,
        rx: 300 + rng() * 160,
        ry: 230 + rng() * 140,
      });
    }
  } else if (landform === 'caldera_basin') {
    // Outer volcanic magma lakes / vents
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.55;
      const d = 1350 + rng() * 760;
      lakes.push({
        x: WORLD_CENTER_X + Math.cos(a) * d,
        y: WORLD_CENTER_Y + Math.sin(a) * d,
        rx: 290 + rng() * 150,
        ry: 240 + rng() * 120,
      });
    }
  }

  for (let gy = 0; gy < TERRAIN_ROWS; gy++) {
    for (let gx = 0; gx < TERRAIN_COLS; gx++) {
      const wx = gx * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
      const wy = gy * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
      const idx = gy * TERRAIN_COLS + gx;
      const dx = wx - WORLD_CENTER_X;
      const dy = wy - WORLD_CENTER_Y;
      const dist = Math.hypot(dx, dy);
      const biome = getBiomeAt(wx, wy);

      // Base multi-octave natural elevation (0.0 .. 1.0)
      let elev = fbm(wx / 960, wy / 960, seed + 313, 3);
      const ridge = 1 - Math.abs(fbm(wx / 820, wy / 820, seed + 719, 2) * 2 - 1);

      // Sculpt elevation strongly based on landform archetype!
      if (landform === 'alpine_peaks') {
        elev = elev * 0.55 + ridge * 0.45 + Math.max(0, (dist - 1500) / 2800) * 0.25;
      } else if (landform === 'highland_terraces') {
        const raw = elev * 0.65 + ridge * 0.35;
        elev = Math.floor(raw * 5.2) / 5.0; // crisp stepped mountain plateaus!
      } else if (landform === 'grand_lake') {
        elev = elev * 0.7 + 0.08;
      } else if (landform === 'river_valley') {
        elev = elev * 0.65 + ridge * 0.22;
      } else if (landform === 'caldera_basin') {
        // Raised dramatic rim surrounding lower volcanic valley
        const rim = Math.max(0, (dist - 1400) / 1400) * 0.42;
        elev = elev * 0.55 + ridge * 0.25 + rim;
      } else {
        // island_archipelago
        elev = elev * 0.78 - 0.06;
      }

      // Carve deep scenic lakes
      for (let li = 0; li < lakes.length; li++) {
        const l = lakes[li];
        const ldx = (wx - l.x) / l.rx;
        const ldy = (wy - l.y) / l.ry;
        const wobble = (fbm(wx / 260, wy / 260, seed + 881 + li * 37, 2) - 0.5) * 0.35;
        const ld = Math.hypot(ldx, ldy) + wobble;
        if (ld < 1.15) {
          const carve = Math.max(0, 1.15 - ld);
          elev -= carve * 0.72;
        }
      }

      // Carve winding scenic rivers sweeping across the map!
      if (landform === 'river_valley' || landform === 'grand_lake' || landform === 'island_archipelago') {
        const along = dx * riverCos + dy * riverSin;
        const perp = -dx * riverSin + dy * riverCos - riverShift;
        const meander = Math.sin(along / 520 + seed * 0.01) * 340 + Math.cos(along / 280) * 120;
        const rDist = Math.abs(perp - meander);
        const halfW = landform === 'river_valley' ? 195 : 145;
        if (rDist < halfW + 110 && dist > 360) {
          const depth = Math.max(0, 1 - rDist / (halfW + 110));
          elev -= depth * depth * 0.65;
        }
      }

      // World border framed by scenic natural mountain ranges / deep water
      if (gx <= 2 || gy <= 2 || gx >= TERRAIN_COLS - 3 || gy >= TERRAIN_ROWS - 3) {
        elev = landform === 'grand_lake' || landform === 'island_archipelago' ? 0.05 : 0.96;
      }

      // Keep spawn sanctuary flat, dry, safe, and open!
      if (dist < 420) {
        const t = Math.max(0, Math.min(1, (dist - 260) / 160));
        elev = 0.52 * (1 - t) + elev * t;
      }

      elev = Math.max(0, Math.min(1, elev));
      elevation[idx] = elev;

      const road = isRoadAt(wx, wy);
      let kind: TerrainKind = 'ground';

      if (elev < 0.24) {
        kind = biome === 'volcanic' ? 'lava' : 'water';
      } else if (elev < 0.31) {
        kind = biome === 'volcanic' ? 'ground' : 'shallow';
      } else if (elev < 0.35 && biome !== 'snow' && biome !== 'eclipse') {
        kind = 'sand';
      } else if (elev > 0.81 && dist > 560) {
        kind = 'peak';
      } else if (elev > 0.66) {
        kind = 'plateau';
      }

      // Roads automatically turn into arched wooden bridges across water, shallow, or lava!
      if (road) {
        if (kind === 'water' || kind === 'shallow' || kind === 'lava') {
          kind = 'bridge';
        } else if (kind === 'peak') {
          kind = 'road'; // carved mountain pass!
          elevation[idx] = 0.62;
        } else {
          kind = 'road';
        }
      }

      terrainGrid[idx] = TERRAIN_ID[kind];
    }
  }

  // Carve safe landing clearings around boss altars and ensure shrines sit on dry ground
  const clearTerrainCircle = (cx: number, cy: number, rPx: number, targetKind: TerrainKind = 'ground', targetElev = 0.5) => {
    const minGx = Math.max(3, Math.floor((cx - rPx) / TERRAIN_CELL_SIZE));
    const maxGx = Math.min(TERRAIN_COLS - 4, Math.ceil((cx + rPx) / TERRAIN_CELL_SIZE));
    const minGy = Math.max(3, Math.floor((cy - rPx) / TERRAIN_CELL_SIZE));
    const maxGy = Math.min(TERRAIN_ROWS - 4, Math.ceil((cy + rPx) / TERRAIN_CELL_SIZE));
    for (let gy = minGy; gy <= maxGy; gy++) {
      for (let gx = minGx; gx <= maxGx; gx++) {
        const wx = gx * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
        const wy = gy * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
        const d = Math.hypot(wx - cx, wy - cy);
        if (d <= rPx) {
          const i = gy * TERRAIN_COLS + gx;
          const cur = TERRAIN_FROM_ID[terrainGrid[i]];
          if (cur !== 'road' && cur !== 'bridge') {
            terrainGrid[i] = TERRAIN_ID[d < rPx * 0.7 ? targetKind : cur === 'water' || cur === 'lava' ? 'sand' : cur === 'peak' ? 'plateau' : cur];
            elevation[i] = targetElev;
          }
        }
      }
    }
  };

  const getTerrainAt = (x: number, y: number): TerrainKind => {
    const gx = Math.max(0, Math.min(TERRAIN_COLS - 1, Math.floor(x / TERRAIN_CELL_SIZE)));
    const gy = Math.max(0, Math.min(TERRAIN_ROWS - 1, Math.floor(y / TERRAIN_CELL_SIZE)));
    return TERRAIN_FROM_ID[terrainGrid[gy * TERRAIN_COLS + gx]];
  };

  const getElevationAt = (x: number, y: number): number => {
    const gx = Math.max(0, Math.min(TERRAIN_COLS - 1, Math.floor(x / TERRAIN_CELL_SIZE)));
    const gy = Math.max(0, Math.min(TERRAIN_ROWS - 1, Math.floor(y / TERRAIN_CELL_SIZE)));
    return elevation[gy * TERRAIN_COLS + gx];
  };

  const isSolidTerrainAt = (x: number, y: number): boolean => {
    const k = getTerrainAt(x, y);
    return k === 'water' || k === 'peak' || k === 'lava';
  };

  const props: WorldProp[] = [];
  const shrines: Array<{ id: number; x: number; y: number }> = [];
  const bossAltars: Array<{ bossIndex: number; x: number; y: number; biome: BiomeId }> = [];
  const lanterns: Array<{ x: number; y: number; color: string }> = [];
  let nextId = 1;

  const lanternColorFor = (b: BiomeId) =>
    b === 'marsh'
      ? '#2dd4bf'
      : b === 'snow'
      ? '#7dd3fc'
      : b === 'volcanic'
      ? '#fb923c'
      : b === 'eclipse'
      ? '#c084fc'
      : b === 'autumn'
      ? '#f59e0b'
      : '#fbbf24';

  // Grand Torii gates framing the central avenues
  const gateOffsets: Array<[number, number]> = [
    [0, -290], [0, 290], [-290, 0], [290, 0],
    [0, -1250], [0, 1250], [-1250, 0], [1250, 0],
  ];
  for (const [ox, oy] of gateOffsets) {
    const x = WORLD_CENTER_X + ox;
    const y = WORLD_CENTER_Y + oy;
    props.push({
      id: nextId++,
      kind: 'torii',
      x,
      y,
      radius: 0,
      biome: getBiomeAt(x, y),
      variant: Math.abs(ox) > Math.abs(oy) ? 1 : 0,
    });
  }

  // Courtyard framing lanterns
  const courtyardLanternOffsets: Array<[number, number]> = [
    [-150, -150], [150, -150], [-150, 150], [150, 150],
    [-64, -220], [64, -220], [-64, 220], [64, 220],
    [-220, -64], [-220, 64], [220, -64], [220, 64],
  ];
  for (const [ox, oy] of courtyardLanternOffsets) {
    const x = WORLD_CENTER_X + ox;
    const y = WORLD_CENTER_Y + oy;
    const biome = getBiomeAt(x, y);
    props.push({ id: nextId++, kind: 'lantern', x, y, radius: 10, biome, variant: 0 });
    lanterns.push({ x, y, color: lanternColorFor(biome) });
  }

  // Central Healing Shrine north of spawn
  const mainShrine = { id: nextId++, x: WORLD_CENTER_X, y: WORLD_CENTER_Y - 125 };
  shrines.push(mainShrine);
  props.push({
    id: mainShrine.id,
    kind: 'shrine',
    x: mainShrine.x,
    y: mainShrine.y,
    radius: 18,
    biome: stage.primaryBiome,
    variant: 0,
  });

  // 20 Boss Seal Altars — guaranteed flat dry arena islands!
  for (let i = 0; i < BOSSES.length; i++) {
    const boss = BOSSES[i];
    const ring = Math.floor(i / 5);
    const radius = 820 + ring * 540 + (i % 5) * 65;
    const angle = i * 2.399963 + 0.4;
    const x = Math.round(WORLD_CENTER_X + Math.cos(angle) * radius);
    const y = Math.round(WORLD_CENTER_Y + Math.sin(angle) * radius);
    const biome = getBiomeAt(x, y);
    clearTerrainCircle(x, y, 195, biome === 'snow' ? 'plateau' : 'ground', 0.54);
    bossAltars.push({ bossIndex: boss.index, x, y, biome });
    props.push({
      id: nextId++,
      kind: 'boss_altar',
      x,
      y,
      radius: 0,
      biome,
      variant: i % 4,
      bossIndex: boss.index,
    });
    for (let k = 0; k < 4; k++) {
      const la = (k * Math.PI) / 2 + Math.PI / 4;
      const lx = x + Math.cos(la) * 84;
      const ly = y + Math.sin(la) * 84;
      props.push({ id: nextId++, kind: 'lantern', x: lx, y: ly, radius: 9, biome, variant: 1 });
      lanterns.push({ x: lx, y: ly, color: boss.accentColor });
    }
  }

  // 14 Healing Shrines across the map (always on cleared flat ground!)
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + 0.25;
    const dist = 760 + rng() * 1900;
    const x = WORLD_CENTER_X + Math.cos(angle) * dist;
    const y = WORLD_CENTER_Y + Math.sin(angle) * dist;
    if (x < 240 || x > WORLD_WIDTH - 240 || y < 240 || y > WORLD_HEIGHT - 240) continue;
    clearTerrainCircle(x, y, 128, 'ground', 0.5);
    const s = { id: nextId++, x, y };
    shrines.push(s);
    props.push({ id: s.id, kind: 'shrine', x, y, radius: 18, biome: getBiomeAt(x, y), variant: 1 });
  }

  // Ambient bridge posts framing water crossings + ring lanterns
  for (let gy = 3; gy < TERRAIN_ROWS - 3; gy += 1) {
    for (let gx = 3; gx < TERRAIN_COLS - 3; gx += 1) {
      const t = TERRAIN_FROM_ID[terrainGrid[gy * TERRAIN_COLS + gx]];
      if (t !== 'bridge') continue;
      if ((gx + gy) % 2 !== 0) continue;
      const wx = gx * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
      const wy = gy * TERRAIN_CELL_SIZE + TERRAIN_CELL_SIZE * 0.5;
      const up = TERRAIN_FROM_ID[terrainGrid[(gy - 1) * TERRAIN_COLS + gx]];
      const down = TERRAIN_FROM_ID[terrainGrid[(gy + 1) * TERRAIN_COLS + gx]];
      if (up !== 'bridge' && down !== 'bridge') {
        props.push({ id: nextId++, kind: 'bridge_post', x: wx, y: wy - 24, radius: 0, biome: getBiomeAt(wx, wy), variant: 0 });
        props.push({ id: nextId++, kind: 'bridge_post', x: wx, y: wy + 24, radius: 0, biome: getBiomeAt(wx, wy), variant: 1 });
      }
    }
  }

  for (let i = 0; i < 64; i++) {
    const r = i < 24 ? 1250 + (i % 2 === 0 ? -68 : 68) : 2200 + (i % 2 === 0 ? -68 : 68);
    const a = ((i % 32) / 32) * Math.PI * 2;
    const x = WORLD_CENTER_X + Math.cos(a) * r;
    const y = WORLD_CENTER_Y + Math.sin(a) * r;
    const t = getTerrainAt(x, y);
    if (t === 'water' || t === 'lava' || t === 'peak') continue;
    const biome = getBiomeAt(x, y);
    props.push({ id: nextId++, kind: 'lantern', x, y, radius: 8, biome, variant: i % 2 });
    lanterns.push({ x, y, color: lanternColorFor(biome) });
  }

  // Lily pads & floating lotuses scattered on lakes/shallows
  for (let i = 0; i < 120; i++) {
    const x = 220 + rng() * (WORLD_WIDTH - 440);
    const y = 220 + rng() * (WORLD_HEIGHT - 440);
    const t = getTerrainAt(x, y);
    if (t !== 'water' && t !== 'shallow') continue;
    props.push({
      id: nextId++,
      kind: 'lily_pad',
      x,
      y,
      radius: 0,
      biome: getBiomeAt(x, y),
      variant: Math.floor(rng() * 3),
    });
  }

  // Towering mountain peaks anchored directly on peak cells!
  for (let gy = 2; gy < TERRAIN_ROWS - 2; gy += 2) {
    for (let gx = 2; gx < TERRAIN_COLS - 2; gx += 2) {
      if (TERRAIN_FROM_ID[terrainGrid[gy * TERRAIN_COLS + gx]] !== 'peak') continue;
      if (rng() > 0.62) continue;
      const wx = gx * TERRAIN_CELL_SIZE + 32 + (rng() - 0.5) * 28;
      const wy = gy * TERRAIN_CELL_SIZE + 32 + (rng() - 0.5) * 24;
      props.push({
        id: nextId++,
        kind: rng() < 0.72 ? 'mountain_peak' : 'cliff_rock',
        x: wx,
        y: wy,
        radius: 26,
        biome: getBiomeAt(wx, wy),
        variant: Math.floor(rng() * 3),
      });
    }
  }

  // 55 Breakable Spirit Urns scattered near dry roads & arenas
  let urnPlaced = 0;
  let urnAttempts = 0;
  while (urnPlaced < 55 && urnAttempts < 320) {
    urnAttempts++;
    const dist = 240 + rng() * 2100;
    const a = rng() * Math.PI * 2;
    const x = WORLD_CENTER_X + Math.cos(a) * dist;
    const y = WORLD_CENTER_Y + Math.sin(a) * dist;
    if (x < 200 || x > WORLD_WIDTH - 200 || y < 200 || y > WORLD_HEIGHT - 200) continue;
    if (isSolidTerrainAt(x, y)) continue;
    props.push({
      id: nextId++,
      kind: 'urn',
      x,
      y,
      radius: 0,
      biome: getBiomeAt(x, y),
      variant: urnPlaced % 3,
      broken: false,
    });
    urnPlaced++;
  }

  const canPlace = (x: number, y: number, minGap: number): boolean => {
    if (x < 140 || x > WORLD_WIDTH - 140 || y < 140 || y > WORLD_HEIGHT - 140) return false;
    if (Math.hypot(x - WORLD_CENTER_X, y - WORLD_CENTER_Y) < 260) return false;
    if (isRoadAt(x, y)) return false;
    const t = getTerrainAt(x, y);
    if (t === 'water' || t === 'lava' || t === 'bridge' || t === 'peak') return false;
    for (let i = 0; i < bossAltars.length; i++) {
      if (Math.hypot(x - bossAltars[i].x, y - bossAltars[i].y) < 190) return false;
    }
    for (let i = 0; i < shrines.length; i++) {
      if (Math.hypot(x - shrines[i].x, y - shrines[i].y) < 115) return false;
    }
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.radius > 0) {
        const dx = x - p.x;
        const dy = y - p.y;
        const mg = minGap + p.radius;
        if (dx * dx + dy * dy < mg * mg) return false;
      }
    }
    return true;
  };

  // Rich biome- and elevation-aware environmental props!
  const targetProps = Math.max(props.length + 340, 820);
  let attempts = 0;
  while (props.length < targetProps && attempts < 2800) {
    attempts++;
    const x = 160 + rng() * (WORLD_WIDTH - 320);
    const y = 160 + rng() * (WORLD_HEIGHT - 320);
    const biome = getBiomeAt(x, y);
    const t = getTerrainAt(x, y);
    const roll = rng();

    let kind: WorldProp['kind'] = 'tree';
    let radius = 16;

    if (t === 'plateau') {
      // Highland plateau dressing: crags, pines, ancient ruins, totems!
      kind =
        roll < 0.34
          ? 'cliff_rock'
          : roll < 0.62
          ? biome === 'snow' || biome === 'bamboo' ? 'pine_tree' : 'tree'
          : roll < 0.78
          ? 'arch_ruin'
          : roll < 0.9
          ? 'totem'
          : 'rune_stone';
      radius = kind === 'cliff_rock' ? 20 : kind === 'arch_ruin' ? 18 : kind === 'totem' ? 12 : 15;
    } else if (biome === 'bamboo') {
      kind = roll < 0.56 ? 'bamboo' : roll < 0.7 ? 'pine_tree' : roll < 0.82 ? 'rock' : roll < 0.9 ? 'totem' : 'pond';
      radius = kind === 'pond' ? 0 : kind === 'bamboo' ? 12 : kind === 'rock' ? 14 : 13;
    } else if (biome === 'shrine') {
      kind = roll < 0.44 ? 'tree' : roll < 0.62 ? 'arch_ruin' : roll < 0.78 ? 'pillar' : roll < 0.9 ? 'totem' : 'lantern';
      radius = kind === 'tree' ? 16 : kind === 'arch_ruin' ? 16 : kind === 'lantern' ? 9 : 13;
    } else if (biome === 'marsh') {
      kind = roll < 0.28 ? 'pond' : roll < 0.56 ? 'tree' : roll < 0.74 ? 'cliff_rock' : roll < 0.88 ? 'totem' : 'rock';
      radius = kind === 'pond' ? 0 : kind === 'cliff_rock' ? 18 : 14;
    } else if (biome === 'volcanic') {
      kind = roll < 0.28 ? 'geyser' : roll < 0.52 ? 'cliff_rock' : roll < 0.74 ? 'lava_crack' : roll < 0.9 ? 'rock' : 'pillar';
      radius = kind === 'lava_crack' ? 0 : kind === 'geyser' ? 16 : kind === 'cliff_rock' ? 20 : 14;
    } else if (biome === 'snow') {
      kind = roll < 0.44 ? 'pine_tree' : roll < 0.68 ? 'ice_crystal' : roll < 0.84 ? 'cliff_rock' : 'totem';
      radius = kind === 'ice_crystal' ? 12 : kind === 'cliff_rock' ? 18 : 14;
    } else if (biome === 'autumn') {
      kind = roll < 0.56 ? 'maple_tree' : roll < 0.72 ? 'pine_tree' : roll < 0.86 ? 'rock' : 'arch_ruin';
      radius = kind === 'maple_tree' ? 16 : kind === 'arch_ruin' ? 16 : 14;
    } else {
      // eclipse
      kind = roll < 0.34 ? 'rune_stone' : roll < 0.56 ? 'arch_ruin' : roll < 0.76 ? 'pillar' : roll < 0.9 ? 'cliff_rock' : 'tree';
      radius = kind === 'cliff_rock' ? 18 : 14;
    }

    if (!canPlace(x, y, radius + 30)) continue;

    props.push({ id: nextId++, kind, x, y, radius, biome, variant: Math.floor(rng() * 3) });
    if (kind === 'lantern') {
      lanterns.push({ x, y, color: lanternColorFor(biome) });
    }
  }

  return {
    seed,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    tileSize: WORLD_TILE_SIZE,
    cols: WORLD_COLS,
    rows: WORLD_ROWS,
    terrainCols: TERRAIN_COLS,
    terrainRows: TERRAIN_ROWS,
    terrainCellSize: TERRAIN_CELL_SIZE,
    landform,
    landformLabel: landformInfo.label,
    elevation,
    terrainGrid,
    props,
    shrines,
    bossAltars,
    lanterns,
    getBiomeAt,
    isRoadAt,
    getTerrainAt,
    getElevationAt,
    isSolidTerrainAt,
  };
}

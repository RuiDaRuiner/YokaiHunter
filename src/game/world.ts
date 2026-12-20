import { BOSSES } from './catalog';
import type { BiomeId, WorldData, WorldProp } from './types';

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

// Smooth deterministic hash noise for biome blending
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

export const WORLD_TILE_SIZE = 32;
export const WORLD_COLS = 200; // 6400px x 6400px super vast open world!
export const WORLD_ROWS = 200;
export const WORLD_WIDTH = WORLD_COLS * WORLD_TILE_SIZE;
export const WORLD_HEIGHT = WORLD_ROWS * WORLD_TILE_SIZE;
export const WORLD_CENTER_X = WORLD_WIDTH / 2;
export const WORLD_CENTER_Y = WORLD_HEIGHT / 2;

export function generateWorld(seed = 20261220): WorldData {
  const rng = createRng(seed);

  const getBiomeAt = (x: number, y: number): BiomeId => {
    const dx = x - WORLD_CENTER_X;
    const dy = y - WORLD_CENTER_Y;
    const dist = Math.hypot(dx, dy);

    // Central sanctuary is always the iconic Crimson Torii Shrine
    if (dist < 680) return 'shrine';

    const n = valueNoise(x / 850, y / 850, seed + 17) - 0.5;
    const angle = Math.atan2(dy, dx) + n * 1.15;
    const normalized = ((angle + Math.PI) / (Math.PI * 2)) % 1;

    if (normalized < 0.24) return 'bamboo';
    if (normalized < 0.48) return 'marsh';
    if (normalized < 0.72) return 'volcanic';
    if (normalized < 0.9) return 'snow';
    return 'shrine';
  };

  // Crossed sacred stone roads radiating from central shrine with subtle organic bend
  const isRoadAt = (x: number, y: number): boolean => {
    const dx = x - WORLD_CENTER_X;
    const dy = y - WORLD_CENTER_Y;
    const dist = Math.hypot(dx, dy);
    if (dist < 260) return true; // Central courtyard
    const wobbleX = Math.sin(dy / 420) * 90;
    const wobbleY = Math.cos(dx / 420) * 90;
    if (Math.abs(dx - wobbleX) < 52 && dist < WORLD_WIDTH * 0.46) return true;
    if (Math.abs(dy - wobbleY) < 52 && dist < WORLD_HEIGHT * 0.46) return true;
    // Outer ring path
    if (Math.abs(dist - 1250) < 42 || Math.abs(dist - 2200) < 40) return true;
    return false;
  };

  const props: WorldProp[] = [];
  const shrines: Array<{ id: number; x: number; y: number }> = [];
  const bossAltars: Array<{ bossIndex: number; x: number; y: number; biome: BiomeId }> = [];
  const lanterns: Array<{ x: number; y: number; color: string }> = [];
  let nextId = 1;

  // Helper to check if point is far enough from existing solid props
  const canPlace = (x: number, y: number, minGap: number): boolean => {
    if (x < 120 || x > WORLD_WIDTH - 120 || y < 120 || y > WORLD_HEIGHT - 120) return false;
    // Guarantee generous open spawn courtyard around origin!
    const distCenter = Math.hypot(x - WORLD_CENTER_X, y - WORLD_CENTER_Y);
    if (distCenter < 240) return false;
    if (isRoadAt(x, y)) return false;
    for (let i = 0; i < bossAltars.length; i++) {
      if (Math.hypot(x - bossAltars[i].x, y - bossAltars[i].y) < 190) return false;
    }
    for (let i = 0; i < shrines.length; i++) {
      if (Math.hypot(x - shrines[i].x, y - shrines[i].y) < 110) return false;
    }
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (p.radius > 0 && Math.hypot(x - p.x, y - p.y) < minGap + p.radius) return false;
    }
    return true;
  };

  // Iconic grand Torii gates along the 4 cardinal paths near spawn
  const gateOffsets: Array<[number, number]> = [
    [0, -290],
    [0, 290],
    [-290, 0],
    [290, 0],
    [0, -1250],
    [0, 1250],
    [-1250, 0],
    [1250, 0],
  ];
  for (const [ox, oy] of gateOffsets) {
    const x = WORLD_CENTER_X + ox;
    const y = WORLD_CENTER_Y + oy;
    props.push({
      id: nextId++,
      kind: 'torii',
      x,
      y,
      radius: 0, // walkable grand gate
      biome: getBiomeAt(x, y),
      variant: Math.abs(ox) > Math.abs(oy) ? 1 : 0,
    });
  }

  // Central courtyard stone lanterns framing the spawn cleanly
  const courtyardLanternOffsets: Array<[number, number]> = [
    [-150, -150],
    [150, -150],
    [-150, 150],
    [150, 150],
    [-64, -220],
    [64, -220],
    [-64, 220],
    [64, 220],
    [-220, -64],
    [-220, 64],
    [220, -64],
    [220, 64],
  ];
  for (const [ox, oy] of courtyardLanternOffsets) {
    const x = WORLD_CENTER_X + ox;
    const y = WORLD_CENTER_Y + oy;
    props.push({
      id: nextId++,
      kind: 'lantern',
      x,
      y,
      radius: 10,
      biome: 'shrine',
      variant: 0,
    });
    lanterns.push({ x, y, color: '#fbbf24' });
  }

  // Central healing shrine slightly north of player spawn (clear unobstructed sightline!)
  const mainShrine = { id: nextId++, x: WORLD_CENTER_X, y: WORLD_CENTER_Y - 125 };
  shrines.push(mainShrine);
  props.push({
    id: mainShrine.id,
    kind: 'shrine',
    x: mainShrine.x,
    y: mainShrine.y,
    radius: 18,
    biome: 'shrine',
    variant: 0,
  });

  // 20 Boss Seal Altars placed in expanding spirals across all biomes
  for (let i = 0; i < BOSSES.length; i++) {
    const boss = BOSSES[i];
    const ring = Math.floor(i / 5); // 0..3
    const radius = 820 + ring * 540 + (i % 5) * 65;
    const angle = (i * 2.399963) + 0.4; // golden angle spread
    const x = Math.round(WORLD_CENTER_X + Math.cos(angle) * radius);
    const y = Math.round(WORLD_CENTER_Y + Math.sin(angle) * radius);
    const biome = getBiomeAt(x, y);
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
    // Flanking lanterns around each boss altar
    for (let k = 0; k < 4; k++) {
      const la = (k * Math.PI) / 2 + Math.PI / 4;
      const lx = x + Math.cos(la) * 84;
      const ly = y + Math.sin(la) * 84;
      props.push({
        id: nextId++,
        kind: 'lantern',
        x: lx,
        y: ly,
        radius: 9,
        biome,
        variant: 1,
      });
      lanterns.push({ x: lx, y: ly, color: boss.accentColor });
    }
  }

  // Scatter 14 healing shrines across the vast map
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2 + 0.25;
    const dist = 760 + rng() * 1900;
    const x = WORLD_CENTER_X + Math.cos(angle) * dist;
    const y = WORLD_CENTER_Y + Math.sin(angle) * dist;
    if (x < 240 || x > WORLD_WIDTH - 240 || y < 240 || y > WORLD_HEIGHT - 240) continue;
    const s = { id: nextId++, x, y };
    shrines.push(s);
    props.push({
      id: s.id,
      kind: 'shrine',
      x,
      y,
      radius: 18,
      biome: getBiomeAt(x, y),
      variant: 1,
    });
  }

  // Scatter ambient lanterns along the inner/outer rings
  for (let i = 0; i < 64; i++) {
    const r = i < 24 ? 1250 + (i % 2 === 0 ? -68 : 68) : 2200 + (i % 2 === 0 ? -68 : 68);
    const a = ((i % 32) / 32) * Math.PI * 2;
    const x = WORLD_CENTER_X + Math.cos(a) * r;
    const y = WORLD_CENTER_Y + Math.sin(a) * r;
    const biome = getBiomeAt(x, y);
    props.push({
      id: nextId++,
      kind: 'lantern',
      x,
      y,
      radius: 8,
      biome,
      variant: i % 2,
    });
    lanterns.push({
      x,
      y,
      color: biome === 'marsh' ? '#2dd4bf' : biome === 'snow' ? '#7dd3fc' : biome === 'volcanic' ? '#fb923c' : '#fbbf24',
    });
  }

  // Populate rich biome scenery (bamboo groves, sakura trees, rocks, pillars, ponds)
  const targetProps = 540;
  let attempts = 0;
  while (props.length < targetProps && attempts < 2400) {
    attempts++;
    const x = 160 + rng() * (WORLD_WIDTH - 320);
    const y = 160 + rng() * (WORLD_HEIGHT - 320);
    const biome = getBiomeAt(x, y);
    const roll = rng();

    let kind: WorldProp['kind'] = 'tree';
    let radius = 16;
    if (biome === 'bamboo') {
      kind = roll < 0.68 ? 'bamboo' : roll < 0.86 ? 'rock' : 'lantern';
      radius = kind === 'bamboo' ? 12 : kind === 'rock' ? 14 : 9;
    } else if (biome === 'shrine') {
      kind = roll < 0.62 ? 'tree' : roll < 0.82 ? 'pillar' : 'rock';
      radius = kind === 'tree' ? 16 : 13;
    } else if (biome === 'marsh') {
      kind = roll < 0.34 ? 'pond' : roll < 0.72 ? 'tree' : 'rock';
      radius = kind === 'pond' ? 0 : 15;
    } else if (biome === 'volcanic') {
      kind = roll < 0.56 ? 'rock' : roll < 0.86 ? 'pillar' : 'tree';
      radius = kind === 'rock' ? 16 : 14;
    } else {
      kind = roll < 0.65 ? 'tree' : roll < 0.88 ? 'rock' : 'pillar';
      radius = kind === 'tree' ? 15 : 14;
    }

    if (!canPlace(x, y, radius + 34)) continue;

    props.push({
      id: nextId++,
      kind,
      x,
      y,
      radius,
      biome,
      variant: Math.floor(rng() * 3),
    });

    if (kind === 'lantern') {
      lanterns.push({ x, y, color: '#fbbf24' });
    }
  }

  return {
    seed,
    width: WORLD_WIDTH,
    height: WORLD_HEIGHT,
    tileSize: WORLD_TILE_SIZE,
    cols: WORLD_COLS,
    rows: WORLD_ROWS,
    props,
    shrines,
    bossAltars,
    lanterns,
    getBiomeAt,
    isRoadAt,
  };
}

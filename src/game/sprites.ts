import type { ActiveSkillDef, BossDef, CharacterId, GhostDef, GhostFamily, WeaponDef } from './types';

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, color: string, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

// Add crisp dark outline around opaque pixels for authentic retro-anime pixel art readability!
function applyOutline(canvas: HTMLCanvasElement, outlineColor = '#090b12') {
  const w = canvas.width;
  const h = canvas.height;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.getImageData(0, 0, w, h);
  const dst = img.data;
  const src = new Uint8ClampedArray(dst);
  const r = parseInt(outlineColor.slice(1, 3), 16);
  const g = parseInt(outlineColor.slice(3, 5), 16);
  const b = parseInt(outlineColor.slice(5, 7), 16);
  const stride = w * 4;

  for (let y = 0; y < h; y++) {
    const rowOff = y * stride;
    for (let x = 0; x < w; x++) {
      const i = rowOff + x * 4;
      if (src[i + 3] > 20) continue;
      if (
        (x > 0 && src[i - 1] > 20) ||
        (x + 1 < w && src[i + 7] > 20) ||
        (y > 0 && src[i - stride + 3] > 20) ||
        (y + 1 < h && src[i + stride + 3] > 20)
      ) {
        dst[i] = r;
        dst[i + 1] = g;
        dst[i + 2] = b;
        dst[i + 3] = 255;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}

// Procedural pixel-art Yokai Hunter hero sprite (24x28 canvas)
export function createPlayerSprite(frame: 0 | 1 | 2): HTMLCanvasElement {
  const c = makeCanvas(24, 28);
  const ctx = c.getContext('2d')!;
  const bob = frame === 1 ? -1 : frame === 2 ? 1 : 0;

  // Flowing crimson anime scarf trailing behind
  px(ctx, 3, 12 + bob, '#b91c1c', 6, 3);
  px(ctx, 1, 13 + bob + (frame === 1 ? 1 : 0), '#e11d48', 5, 2);
  px(ctx, 2, 14 + bob, '#fb7185', 3, 1);

  // Dark hakama legs (stride animation)
  const legSpread = frame === 1 ? 2 : frame === 2 ? -2 : 0;
  px(ctx, 8 + legSpread, 20, '#1e293b', 3, 6);
  px(ctx, 13 - legSpread, 20, '#1e293b', 3, 6);
  // Sandals
  px(ctx, 8 + legSpread, 25, '#e2e8f0', 3, 2);
  px(ctx, 13 - legSpread, 25, '#e2e8f0', 3, 2);

  // Haori coat body (obsidian + gold trim + crimson sash)
  px(ctx, 7, 12 + bob, '#0f172a', 10, 9);
  px(ctx, 8, 13 + bob, '#1e293b', 8, 7);
  // White kimono under-robe
  px(ctx, 10, 12 + bob, '#f1f5f9', 4, 5);
  // Crimson obi sash
  px(ctx, 7, 17 + bob, '#e11d48', 10, 2);
  px(ctx, 11, 17 + bob, '#fde047', 2, 2);
  // Gold hem pattern
  px(ctx, 7, 20 + bob, '#fbbf24', 2, 1);
  px(ctx, 15, 20 + bob, '#fbbf24', 2, 1);

  // Head & pale face
  px(ctx, 8, 6 + bob, '#fef3c7', 8, 6);
  // Dark hair fringe
  px(ctx, 7, 5 + bob, '#1e1b4b', 10, 3);
  // Sharp anime eyes
  px(ctx, 10, 9 + bob, '#38bdf8', 2, 2);
  px(ctx, 14, 9 + bob, '#38bdf8', 2, 2);

  // Iconic red-ribboned Hunter Ronin hat (Kasa)
  px(ctx, 2, 5 + bob, '#92400e', 20, 2);
  px(ctx, 4, 3 + bob, '#b45309', 16, 2);
  px(ctx, 7, 2 + bob, '#d97706', 10, 1);
  // Crimson band across hat
  px(ctx, 4, 4 + bob, '#e11d48', 16, 1);
  // Subtle hat highlight
  px(ctx, 8, 2 + bob, '#fde68a', 5, 1);

  // Katana hilt strapped diagonally on back
  px(ctx, 16, 10 + bob, '#fbbf24', 2, 2);
  px(ctx, 17, 7 + bob, '#334155', 2, 4);
  px(ctx, 18, 6 + bob, '#f8fafc', 1, 2);

  applyOutline(c, '#090b12');
  return c;
}

// Frieren-inspired Elf Archmage sprite ("Sylpha") 28x32 canvas
export function createElfMageSprite(frame: 0 | 1 | 2): HTMLCanvasElement {
  const c = makeCanvas(28, 32);
  const ctx = c.getContext('2d')!;
  const bob = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const legSpread = frame === 1 ? 2 : frame === 2 ? -2 : 0;

  // Flowing white/gold long twin-tails behind head
  px(ctx, 3, 10 + bob, '#e2e8f0', 4, 10);
  px(ctx, 21, 10 + bob, '#e2e8f0', 4, 10);
  px(ctx, 2, 16 + bob + (frame === 1 ? 1 : 0), '#cbd5e1', 3, 6);
  px(ctx, 23, 16 + bob + (frame === 2 ? 1 : 0), '#cbd5e1', 3, 6);
  // Blue ribbon ties
  px(ctx, 5, 11 + bob, '#38bdf8', 2, 2);
  px(ctx, 21, 11 + bob, '#38bdf8', 2, 2);

  // Boots & striped tights
  px(ctx, 10 + legSpread, 25, '#334155', 3, 5);
  px(ctx, 15 - legSpread, 25, '#334155', 3, 5);
  px(ctx, 10 + legSpread, 28, '#78350f', 3, 2);
  px(ctx, 15 - legSpread, 28, '#78350f', 3, 2);

  // Ivory & gold mage cape dress
  px(ctx, 7, 14 + bob, '#f8fafc', 14, 11);
  px(ctx, 6, 20 + bob, '#e2e8f0', 16, 6);
  px(ctx, 6, 24 + bob, '#f59e0b', 16, 2); // gold trim
  // Short gold-trimmed shoulder mantle
  px(ctx, 6, 13 + bob, '#f1f5f9', 16, 5);
  px(ctx, 6, 17 + bob, '#fbbf24', 16, 1);
  px(ctx, 12, 14 + bob, '#38bdf8', 4, 3); // sapphire neck ribbon
  px(ctx, 13, 17 + bob, '#0284c7', 2, 5);

  // Head & pointed elf ears
  px(ctx, 8, 6 + bob, '#fef3c7', 12, 8);
  px(ctx, 5, 9 + bob, '#fde68a', 3, 2); // left pointed ear
  px(ctx, 20, 9 + bob, '#fde68a', 3, 2); // right pointed ear
  px(ctx, 7, 3 + bob, '#f1f5f9', 14, 5); // silver-white hair crown
  px(ctx, 7, 6 + bob, '#e2e8f0', 4, 4);
  px(ctx, 17, 6 + bob, '#e2e8f0', 4, 4);
  px(ctx, 10, 4 + bob, '#ffffff', 6, 2);
  // Calm emerald-aqua eyes
  px(ctx, 10, 10 + bob, '#0d9488', 2, 2);
  px(ctx, 16, 10 + bob, '#0d9488', 2, 2);
  px(ctx, 10, 10 + bob, '#99f6e4', 1, 1);
  px(ctx, 16, 10 + bob, '#99f6e4', 1, 1);

  // Iconic crescent mage staff with glowing crimson-gold orb
  px(ctx, 23, 8 + bob, '#78350f', 2, 20);
  px(ctx, 21, 5 + bob, '#fbbf24', 6, 4);
  px(ctx, 22, 6 + bob, '#38bdf8', 4, 2);
  px(ctx, 23, 6 + bob, '#ffffff', 2, 1);

  applyOutline(c, '#090b12');
  return c;
}

// Tokyo Ghoul-inspired Half-Ghoul Hunter sprite ("Rei") 28x32 canvas
export function createGhoulHunterSprite(frame: 0 | 1 | 2): HTMLCanvasElement {
  const c = makeCanvas(28, 32);
  const ctx = c.getContext('2d')!;
  const bob = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const legSpread = frame === 1 ? 2 : frame === 2 ? -2 : 0;

  // Flowing tattered dark trench coat tails
  px(ctx, 5, 19 + bob, '#18181b', 5, 8);
  px(ctx, 18, 19 + bob, '#18181b', 5, 8);
  px(ctx, 4, 23 + bob + (frame === 1 ? 1 : 0), '#27272a', 3, 4);

  // Combat boots & dark trousers
  px(ctx, 9 + legSpread, 24, '#09090b', 4, 6);
  px(ctx, 15 - legSpread, 24, '#09090b', 4, 6);
  px(ctx, 9 + legSpread, 28, '#27272a', 4, 2);
  px(ctx, 15 - legSpread, 28, '#27272a', 4, 2);

  // Black high-collar combat coat with crimson inner lining
  px(ctx, 7, 13 + bob, '#18181b', 14, 12);
  px(ctx, 11, 13 + bob, '#27272a', 6, 10);
  px(ctx, 12, 14 + bob, '#991b1b', 4, 3); // crimson collar accent
  px(ctx, 7, 19 + bob, '#3f3f46', 14, 2); // belt

  // Head & iconic Ghoul zippered black mask!
  px(ctx, 8, 6 + bob, '#fef3c7', 12, 7);
  px(ctx, 8, 10 + bob, '#09090b', 12, 5); // lower face mask
  px(ctx, 11, 12 + bob, '#f8fafc', 6, 1); // grinning zipper teeth
  px(ctx, 12, 11 + bob, '#cbd5e1', 1, 2);
  px(ctx, 14, 11 + bob, '#cbd5e1', 1, 2);
  px(ctx, 16, 11 + bob, '#cbd5e1', 1, 2);

  // Wild spiky silver-white anime hair
  px(ctx, 6, 3 + bob, '#e2e8f0', 16, 5);
  px(ctx, 5, 6 + bob, '#cbd5e1', 5, 4);
  px(ctx, 18, 6 + bob, '#cbd5e1', 5, 4);
  px(ctx, 9, 5 + bob, '#f8fafc', 5, 3);
  px(ctx, 11, 2 + bob, '#ffffff', 4, 2);

  // Asymmetric glowing Kakugan crimson eye & normal eye
  px(ctx, 10, 8 + bob, '#09090b', 3, 2);
  px(ctx, 11, 8 + bob, '#f43f5e', 2, 2); // glowing ghoul red eye!
  px(ctx, 11, 8 + bob, '#ffffff', 1, 1);
  px(ctx, 16, 8 + bob, '#334155', 2, 2);

  // Small crimson shoulder kagune buds (full animated tentacles drawn in world-space!)
  px(ctx, 4, 14 + bob, '#be123c', 3, 3);
  px(ctx, 21, 14 + bob, '#be123c', 3, 3);

  applyOutline(c, '#06070c');
  return c;
}

// Upgraded Ronin Exorcist ("Kuro") 28x32 canvas
export function createRoninSprite(frame: 0 | 1 | 2): HTMLCanvasElement {
  const c = makeCanvas(28, 32);
  const ctx = c.getContext('2d')!;
  const bob = frame === 1 ? -1 : frame === 2 ? 1 : 0;
  const legSpread = frame === 1 ? 2 : frame === 2 ? -2 : 0;

  // Flowing crimson anime scarf trailing behind
  px(ctx, 2, 14 + bob, '#b91c1c', 7, 3);
  px(ctx, 0, 16 + bob + (frame === 1 ? 1 : 0), '#e11d48', 6, 3);
  px(ctx, 1, 18 + bob, '#fb7185', 4, 1);

  // Hakama & sandals
  px(ctx, 8 + legSpread, 22, '#0f172a', 5, 7);
  px(ctx, 15 - legSpread, 22, '#0f172a', 5, 7);
  px(ctx, 9 + legSpread, 28, '#e2e8f0', 4, 2);
  px(ctx, 15 - legSpread, 28, '#e2e8f0', 4, 2);

  // Obsidian haori coat with crimson flame trim & gold obi
  px(ctx, 7, 13 + bob, '#0f172a', 14, 10);
  px(ctx, 8, 14 + bob, '#1e293b', 12, 8);
  px(ctx, 12, 13 + bob, '#f1f5f9', 4, 6);
  px(ctx, 7, 19 + bob, '#e11d48', 14, 2);
  px(ctx, 13, 19 + bob, '#fde047', 2, 2);
  px(ctx, 7, 22 + bob, '#f43f5e', 3, 2);
  px(ctx, 18, 22 + bob, '#f43f5e', 3, 2);

  // Head & glowing crimson eyes beneath kasa shadow
  px(ctx, 9, 8 + bob, '#1e1b2e', 10, 5);
  px(ctx, 10, 10 + bob, '#fef3c7', 8, 3);
  px(ctx, 11, 10 + bob, '#f43f5e', 2, 2);
  px(ctx, 15, 10 + bob, '#f43f5e', 2, 2);

  // Grand crimson-banded straw Kasa hat
  px(ctx, 1, 6 + bob, '#78350f', 26, 2);
  px(ctx, 3, 4 + bob, '#92400e', 22, 2);
  px(ctx, 6, 2 + bob, '#b45309', 16, 2);
  px(ctx, 10, 1 + bob, '#d97706', 8, 1);
  px(ctx, 3, 5 + bob, '#e11d48', 22, 1);
  px(ctx, 8, 2 + bob, '#fde68a', 6, 1);

  // Sheathed katana on back
  px(ctx, 19, 10 + bob, '#fde047', 2, 3);
  px(ctx, 21, 5 + bob, '#334155', 2, 7);
  px(ctx, 22, 3 + bob, '#f8fafc', 1, 3);

  applyOutline(c, '#090b12');
  return c;
}

// Helper: create solid-tinted silhouette overlay sprite using source-in composite
// Eliminates ugly rectangular hit-flash boxes during combat!
function makeSilhouette(src: HTMLCanvasElement, tint: string): HTMLCanvasElement {
  const c = makeCanvas(src.width, src.height);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(src, 0, 0);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = tint;
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.globalCompositeOperation = 'source-over';
  return c;
}

// High-detail pixel-art yokai renderer (36x36 ghosts, 72x72 colossal bosses!)
// Distinct anatomy, layered shadows, rim lighting, floating accessories, weapons & expressive eyes per family!
function drawYokaiBody(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  family: GhostFamily,
  primary: string,
  secondary: string,
  accent: string,
  eye: string,
  flags: { horns: boolean; halo: boolean; wings: boolean; tail: boolean },
  seed: number,
  isBoss: boolean
) {
  const cx = Math.floor(w / 2);
  const cy = Math.floor(h / 2) + (isBoss ? 2 : 1);
  const s = isBoss ? 2 : 1; // double resolution thickness for colossal bosses

  // Back sacred/cursed halo ring behind head (ornate segmented glow for bosses & hallowed ghosts)
  if (flags.halo || isBoss) {
    ctx.strokeStyle = isBoss ? secondary : accent;
    ctx.lineWidth = isBoss ? 3 : 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy - 3 * s, 11 * s, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = accent;
    ctx.lineWidth = isBoss ? 1.5 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy - 3 * s, 10 * s, 0, Math.PI * 2);
    ctx.stroke();

    const spokes = isBoss ? 10 : 6;
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2 - Math.PI * 0.5;
      const rr = (isBoss ? 12.5 : 11.5) * s;
      px(ctx, cx + Math.cos(a) * rr - (isBoss ? 1 : 0.5), cy - 3 * s + Math.sin(a) * rr - (isBoss ? 1 : 0.5), i % 2 === 0 ? '#fef08a' : accent, isBoss ? 3 : 1, isBoss ? 3 : 1);
    }
  }

  // Sweeping feathered/layered wings for winged families
  if (flags.wings || family === 'tengu' || family === 'crane' || family === 'moth') {
    for (const side of [-1, 1]) {
      // Dark outer flight feathers
      px(ctx, cx + side * 6 * s - (side < 0 ? 7 * s : 0), cy - 5 * s, secondary, 7 * s, 4 * s);
      px(ctx, cx + side * 8 * s - (side < 0 ? 7 * s : 0), cy - 8 * s, secondary, 7 * s, 4 * s);
      // Primary wing mantle
      px(ctx, cx + side * 6 * s - (side < 0 ? 6 * s : 0), cy - 6 * s, primary, 6 * s, 3 * s);
      px(ctx, cx + side * 9 * s - (side < 0 ? 5 * s : 0), cy - 9 * s, primary, 5 * s, 3 * s);
      // Luminous feather tips & eyespots
      px(ctx, cx + side * 12 * s - (side < 0 ? 3 * s : 0), cy - 9 * s, accent, 3 * s, 2 * s);
      px(ctx, cx + side * 10 * s - (side < 0 ? 3 * s : 0), cy - 4 * s, accent, 3 * s, 1 * s);
      px(ctx, cx + side * 7 * s - (side < 0 ? 3 * s : 0), cy - 2 * s, primary, 3 * s, 2 * s);
      if (family === 'moth') {
        px(ctx, cx + side * 10 * s - (side < 0 ? 2 * s : 0), cy - 6 * s, '#0f172a', 2 * s, 2 * s);
        px(ctx, cx + side * 10 * s - (side < 0 ? 1 * s : 0), cy - 6 * s, eye, 1 * s, 1 * s);
      }
      if (isBoss) {
        // Extra layered lower pinion tips on colossal bosses
        px(ctx, cx + side * 14 * s - (side < 0 ? 3 * s : 0), cy - 7 * s, '#fef08a', 3 * s, 2 * s);
      }
    }
  }

  // Flowing tail(s) with luminous flame tips (Boss Kitsune fans out 7 grand tails!)
  if (flags.tail || family === 'kitsune' || family === 'serpent') {
    const tailCount = isBoss && family === 'kitsune' ? 7 : family === 'kitsune' ? 3 : flags.tail ? 2 : 1;
    for (let t = 0; t < tailCount; t++) {
      const f = tailCount === 1 ? 0 : t / (tailCount - 1) - 0.5;
      const spreadX = Math.round(f * (isBoss ? 18 : 10)) * s;
      const spreadY = Math.round(Math.abs(f) * 3) * s;
      const baseX = cx + (spreadX === 0 ? 5 * s : spreadX);
      px(ctx, baseX - 1 * s, cy + 2 * s - spreadY, secondary, 3 * s, 6 * s);
      px(ctx, baseX - 1 * s, cy - 1 * s - spreadY, primary, 3 * s, 6 * s);
      px(ctx, baseX, cy - 3 * s - spreadY, accent, 2 * s, 3 * s);
      px(ctx, baseX, cy - 4 * s - spreadY, '#fef9c3', 1 * s, 2 * s);
    }
  }

  // Distinct high-detail family anatomy!
  switch (family) {
    case 'wisp': {
      // Layered rising spirit flame with hollow ghostly grin & orbiting embers
      px(ctx, cx - 6 * s, cy - 1 * s, secondary, 12 * s, 8 * s);
      px(ctx, cx - 5 * s, cy - 4 * s, primary, 10 * s, 9 * s);
      px(ctx, cx - 4 * s, cy - 8 * s, primary, 8 * s, 5 * s);
      px(ctx, cx - 2 * s, cy - 11 * s, accent, 4 * s, 5 * s);
      px(ctx, cx - 1 * s, cy - 13 * s, '#ffffff', 2 * s, 3 * s);
      // Swirling flame rim highlight
      px(ctx, cx - 4 * s, cy - 3 * s, accent, 2 * s, 4 * s);
      px(ctx, cx + 2 * s, cy - 5 * s, '#ffffff', 2 * s, 3 * s);
      // Inner translucent spirit core & tapered tail wisps
      px(ctx, cx - 3 * s, cy + 5 * s, primary, 6 * s, 3 * s);
      px(ctx, cx - 2 * s, cy + 8 * s, secondary, 4 * s, 2 * s);
      px(ctx, cx - 1 * s, cy + 10 * s, accent, 2 * s, 2 * s);
      // Floating mini sparks
      px(ctx, cx - 9 * s, cy - 5 * s, accent, 2 * s, 2 * s);
      px(ctx, cx + 8 * s, cy - 3 * s, '#fef08a', 2 * s, 2 * s);
      break;
    }
    case 'umbrella': {
      // Classic Karakasa with ribbed curved canopy, brass finial, talisman charm, curling tongue & geta sandal
      px(ctx, cx - 9 * s, cy - 5 * s, secondary, 18 * s, 4 * s);
      px(ctx, cx - 8 * s, cy - 8 * s, primary, 16 * s, 6 * s);
      px(ctx, cx - 6 * s, cy - 10 * s, primary, 12 * s, 3 * s);
      px(ctx, cx - 3 * s, cy - 12 * s, '#fbbf24', 6 * s, 2 * s); // gold top cap
      px(ctx, cx - 1 * s, cy - 13 * s, '#fef08a', 2 * s, 2 * s);
      // Alternating umbrella ribs & highlight
      px(ctx, cx - 6 * s, cy - 8 * s, accent, 1 * s, 7 * s);
      px(ctx, cx + 5 * s, cy - 8 * s, accent, 1 * s, 7 * s);
      px(ctx, cx - 3 * s, cy - 9 * s, '#ffffff', 2 * s, 2 * s);
      // Dangling charm ribbon
      px(ctx, cx - 8 * s, cy - 1 * s, '#fef3c7', 2 * s, 5 * s);
      px(ctx, cx - 8 * s, cy + 1 * s, '#ef4444', 2 * s, 1 * s);
      // Lacquered bamboo handle leg + single wooden geta sandal
      px(ctx, cx - 1 * s, cy - 1 * s, '#78350f', 3 * s, 9 * s);
      px(ctx, cx, cy - 1 * s, '#b45309', 1 * s, 8 * s);
      px(ctx, cx - 4 * s, cy + 8 * s, '#92400e', 8 * s, 2 * s);
      px(ctx, cx - 3 * s, cy + 10 * s, '#fbbf24', 2 * s, 2 * s);
      px(ctx, cx + 2 * s, cy + 10 * s, '#fbbf24', 2 * s, 2 * s);
      // Expressive gaping mouth & curling crimson tongue
      px(ctx, cx - 4 * s, cy, '#1e1b2e', 8 * s, 3 * s);
      px(ctx, cx - 2 * s, cy + 1 * s, '#f43f5e', 5 * s, 4 * s);
      px(ctx, cx - 1 * s, cy + 2 * s, '#fda4af', 2 * s, 2 * s);
      break;
    }
    case 'lantern': {
      // Ornate Chochin lantern with top iron ring, ribbed parchment, blazing grin & gold tassels
      px(ctx, cx - 2 * s, cy - 11 * s, '#64748b', 4 * s, 2 * s); // bail handle
      px(ctx, cx - 5 * s, cy - 9 * s, '#1e293b', 10 * s, 2 * s); // top collar
      px(ctx, cx - 7 * s, cy - 7 * s, secondary, 14 * s, 14 * s);
      px(ctx, cx - 6 * s, cy - 7 * s, primary, 12 * s, 13 * s);
      px(ctx, cx - 4 * s, cy - 6 * s, accent, 4 * s, 10 * s); // internal candle sheen
      px(ctx, cx - 5 * s, cy + 6 * s, '#1e293b', 10 * s, 2 * s); // bottom collar
      // Horizontal bamboo ribs
      px(ctx, cx - 7 * s, cy - 4 * s, secondary, 14 * s, 1 * s);
      px(ctx, cx - 7 * s, cy + 1 * s, secondary, 14 * s, 1 * s);
      px(ctx, cx - 7 * s, cy + 4 * s, secondary, 14 * s, 1 * s);
      // Glowing jagged lantern mouth
      px(ctx, cx - 4 * s, cy + 1 * s, '#0f172a', 8 * s, 3 * s);
      px(ctx, cx - 3 * s, cy + 2 * s, '#fef08a', 6 * s, 2 * s);
      px(ctx, cx - 2 * s, cy + 1 * s, '#f43f5e', 1 * s, 1 * s);
      px(ctx, cx + 1 * s, cy + 1 * s, '#f43f5e', 1 * s, 1 * s);
      // Swinging bottom tassel cord
      px(ctx, cx - 1 * s, cy + 8 * s, '#e11d48', 2 * s, 3 * s);
      px(ctx, cx - 2 * s, cy + 10 * s, '#fde047', 4 * s, 2 * s);
      break;
    }
    case 'oni': {
      // Broad muscular demonic silhouette with wild mane, tiger-pelt loincloth, rope belt & spiked Kanabo club!
      // Wild dark mane hair
      px(ctx, cx - 8 * s, cy - 9 * s, secondary, 16 * s, 6 * s);
      // Broad shoulders & torso
      px(ctx, cx - 8 * s, cy - 4 * s, secondary, 16 * s, 9 * s);
      px(ctx, cx - 7 * s, cy - 6 * s, primary, 14 * s, 11 * s);
      // Chest/collar highlight musculature
      px(ctx, cx - 5 * s, cy - 1 * s, accent, 4 * s, 2 * s);
      px(ctx, cx + 1 * s, cy - 1 * s, accent, 4 * s, 2 * s);
      // Braided shimenawa rope belt & tiger-pelt loincloth
      px(ctx, cx - 6 * s, cy + 4 * s, '#f59e0b', 12 * s, 3 * s);
      px(ctx, cx - 4 * s, cy + 5 * s, '#0f172a', 1 * s, 2 * s);
      px(ctx, cx - 1 * s, cy + 5 * s, '#0f172a', 1 * s, 2 * s);
      px(ctx, cx + 2 * s, cy + 5 * s, '#0f172a', 1 * s, 2 * s);
      px(ctx, cx - 7 * s, cy + 4 * s, '#fef3c7', 14 * s, 1 * s);
      // Heavy stomping legs & ankle wraps
      px(ctx, cx - 6 * s, cy + 7 * s, secondary, 4 * s, 4 * s);
      px(ctx, cx + 2 * s, cy + 7 * s, secondary, 4 * s, 4 * s);
      px(ctx, cx - 6 * s, cy + 9 * s, '#f8fafc', 4 * s, 1 * s);
      px(ctx, cx + 2 * s, cy + 9 * s, '#f8fafc', 4 * s, 1 * s);
      // Massive spiked Kanabo iron club
      px(ctx, cx + 7 * s, cy - 9 * s, '#1e293b', 4 * s, 14 * s);
      px(ctx, cx + 8 * s, cy - 8 * s, '#64748b', 1 * s, 11 * s);
      px(ctx, cx + 6 * s, cy - 7 * s, '#fde047', 1 * s, 2 * s);
      px(ctx, cx + 11 * s, cy - 5 * s, '#fde047', 1 * s, 2 * s);
      px(ctx, cx + 6 * s, cy - 2 * s, '#fde047', 1 * s, 2 * s);
      // Tusks & grimace mouth
      px(ctx, cx - 4 * s, cy, '#0f172a', 8 * s, 2 * s);
      px(ctx, cx - 3 * s, cy, '#ffffff', 1 * s, 2 * s);
      px(ctx, cx + 2 * s, cy, '#ffffff', 1 * s, 2 * s);
      break;
    }
    case 'kitsune': {
      // Sculpted fox ears with cream inner fuzz, painted shrine mask, miko robe & floating foxfire orb
      px(ctx, cx - 7 * s, cy - 11 * s, primary, 4 * s, 6 * s);
      px(ctx, cx + 3 * s, cy - 11 * s, primary, 4 * s, 6 * s);
      px(ctx, cx - 6 * s, cy - 9 * s, '#fef3c7', 2 * s, 3 * s);
      px(ctx, cx + 4 * s, cy - 9 * s, '#fef3c7', 2 * s, 3 * s);
      px(ctx, cx - 6 * s, cy - 11 * s, accent, 2 * s, 1 * s);
      px(ctx, cx + 4 * s, cy - 11 * s, accent, 2 * s, 1 * s);
      // Porcelain shrine fox mask
      px(ctx, cx - 6 * s, cy - 6 * s, '#f8fafc', 12 * s, 7 * s);
      px(ctx, cx - 5 * s, cy + 1 * s, '#e2e8f0', 10 * s, 2 * s);
      // Vermilion kitsune cheek markings
      px(ctx, cx - 5 * s, cy - 2 * s, '#e11d48', 2 * s, 1 * s);
      px(ctx, cx + 3 * s, cy - 2 * s, '#e11d48', 2 * s, 1 * s);
      px(ctx, cx - 1 * s, cy - 6 * s, '#e11d48', 2 * s, 2 * s);
      // Layered shrine kimono with gold sash
      px(ctx, cx - 6 * s, cy + 2 * s, secondary, 12 * s, 7 * s);
      px(ctx, cx - 4 * s, cy + 2 * s, '#f8fafc', 8 * s, 6 * s);
      px(ctx, cx - 2 * s, cy + 2 * s, primary, 4 * s, 7 * s);
      px(ctx, cx - 5 * s, cy + 4 * s, '#fbbf24', 10 * s, 2 * s);
      // Floating foxfire spirit bead
      px(ctx, cx - 10 * s, cy - 1 * s, eye, 2 * s, 2 * s);
      px(ctx, cx - 10 * s, cy - 2 * s, '#ffffff', 1 * s, 1 * s);
      break;
    }
    case 'samurai': {
      // Ornate Kabuto helmet, shikoro neck plates, crescent Maedate crest, lamellar sode shoulders & katana!
      px(ctx, cx - 8 * s, cy - 7 * s, secondary, 16 * s, 5 * s);
      px(ctx, cx - 6 * s, cy - 9 * s, secondary, 12 * s, 3 * s);
      px(ctx, cx - 5 * s, cy - 5 * s, primary, 10 * s, 6 * s);
      // Fierce menpo face guard
      px(ctx, cx - 4 * s, cy - 1 * s, '#0f172a', 8 * s, 3 * s);
      px(ctx, cx - 3 * s, cy, accent, 6 * s, 1 * s);
      // Golden crescent Maedate horns
      px(ctx, cx - 6 * s, cy - 12 * s, '#fbbf24', 2 * s, 4 * s);
      px(ctx, cx + 4 * s, cy - 12 * s, '#fbbf24', 2 * s, 4 * s);
      px(ctx, cx - 4 * s, cy - 10 * s, accent, 8 * s, 2 * s);
      px(ctx, cx - 1 * s, cy - 12 * s, '#fef08a', 2 * s, 3 * s);
      // Broad layered shoulder sode armor & chestplate
      px(ctx, cx - 9 * s, cy + 1 * s, secondary, 18 * s, 8 * s);
      px(ctx, cx - 6 * s, cy + 1 * s, primary, 12 * s, 6 * s);
      px(ctx, cx - 8 * s, cy + 2 * s, accent, 3 * s, 1 * s);
      px(ctx, cx + 5 * s, cy + 2 * s, accent, 3 * s, 1 * s);
      px(ctx, cx - 8 * s, cy + 5 * s, accent, 3 * s, 1 * s);
      px(ctx, cx + 5 * s, cy + 5 * s, accent, 3 * s, 1 * s);
      // Gold obi sash & tattered skirt hem
      px(ctx, cx - 5 * s, cy + 6 * s, '#fbbf24', 10 * s, 2 * s);
      // Drawn gleaming spirit katana blade
      px(ctx, cx - 12 * s, cy - 2 * s, '#fbbf24', 4 * s, 2 * s);
      px(ctx, cx - 13 * s, cy - 11 * s, '#f8fafc', 2 * s, 10 * s);
      px(ctx, cx - 12 * s, cy - 10 * s, eye, 1 * s, 8 * s);
      break;
    }
    case 'spider': {
      // Glossy segmented Jorogumo abdomen + hourglass crest + 8 articulated bent legs + fangs!
      px(ctx, cx - 6 * s, cy - 5 * s, secondary, 12 * s, 10 * s);
      px(ctx, cx - 5 * s, cy - 4 * s, primary, 10 * s, 8 * s);
      // Specular gloss highlight & crimson marking
      px(ctx, cx - 3 * s, cy - 3 * s, '#f8fafc', 2 * s, 2 * s);
      px(ctx, cx - 2 * s, cy, accent, 4 * s, 3 * s);
      px(ctx, cx - 1 * s, cy - 1 * s, '#090b12', 2 * s, 1 * s);
      // 8 articulated bent spider legs
      for (let leg = 0; leg < 4; leg++) {
        const ly = cy - 4 * s + leg * 3 * s;
        const flare = (leg === 0 || leg === 3) ? 1 : 0;
        px(ctx, cx - 10 * s, ly - flare * s, secondary, 5 * s, 1 * s);
        px(ctx, cx - 12 * s, ly + (1 - flare) * s, primary, 3 * s, 2 * s);
        px(ctx, cx - 12 * s, ly + (2 - flare) * s, accent, 1 * s, 1 * s);

        px(ctx, cx + 5 * s, ly - flare * s, secondary, 5 * s, 1 * s);
        px(ctx, cx + 9 * s, ly + (1 - flare) * s, primary, 3 * s, 2 * s);
        px(ctx, cx + 11 * s, ly + (2 - flare) * s, accent, 1 * s, 1 * s);
      }
      // Dripping fangs
      px(ctx, cx - 2 * s, cy + 5 * s, '#f8fafc', 1 * s, 2 * s);
      px(ctx, cx + 1 * s, cy + 5 * s, '#f8fafc', 1 * s, 2 * s);
      break;
    }
    case 'skull': {
      // Sculpted cranium, shaded temples, cracked brow, serrated jaw, spectral scarf & floating bone shards
      px(ctx, cx - 7 * s, cy - 8 * s, primary, 14 * s, 9 * s);
      px(ctx, cx - 6 * s, cy - 10 * s, primary, 12 * s, 3 * s);
      px(ctx, cx - 5 * s, cy - 9 * s, '#ffffff', 6 * s, 2 * s); // top highlight
      // Cracked brow suture
      px(ctx, cx + 1 * s, cy - 9 * s, '#334155', 1 * s, 4 * s);
      px(ctx, cx + 2 * s, cy - 6 * s, '#334155', 2 * s, 1 * s);
      // Hollow cheekbone sockets
      px(ctx, cx - 5 * s, cy - 4 * s, '#0f172a', 4 * s, 4 * s);
      px(ctx, cx + 1 * s, cy - 4 * s, '#0f172a', 4 * s, 4 * s);
      // Nasal cavity triangle
      px(ctx, cx - 1 * s, cy, '#0f172a', 2 * s, 2 * s);
      // Serrated jawbone
      px(ctx, cx - 5 * s, cy + 2 * s, secondary, 10 * s, 4 * s);
      for (let tx = -3; tx <= 3; tx += 2) {
        px(ctx, cx + tx * s, cy + 2 * s, '#f8fafc', 1 * s, 3 * s);
      }
      // Flowing spectral collar & floating rib bones
      px(ctx, cx - 6 * s, cy + 6 * s, accent, 12 * s, 3 * s);
      px(ctx, cx - 9 * s, cy + 3 * s, primary, 2 * s, 3 * s);
      px(ctx, cx + 7 * s, cy + 3 * s, primary, 2 * s, 3 * s);
      break;
    }
    case 'serpent': {
      // Coiled sinuous dragon-serpent with belly scales, dorsal crest, whiskers & forked tongue
      px(ctx, cx - 9 * s, cy + 4 * s, secondary, 18 * s, 5 * s);
      px(ctx, cx - 7 * s, cy + 2 * s, primary, 14 * s, 5 * s);
      px(ctx, cx - 5 * s, cy - 2 * s, secondary, 10 * s, 5 * s);
      px(ctx, cx - 3 * s, cy - 6 * s, primary, 8 * s, 6 * s);
      // Sculpted dragon head & mane
      px(ctx, cx - 6 * s, cy - 10 * s, primary, 12 * s, 5 * s);
      px(ctx, cx - 5 * s, cy - 11 * s, accent, 10 * s, 2 * s);
      // Belly scale plates
      px(ctx, cx - 1 * s, cy - 3 * s, accent, 3 * s, 9 * s);
      px(ctx, cx - 1 * s, cy - 1 * s, '#fef3c7', 3 * s, 1 * s);
      px(ctx, cx - 1 * s, cy + 2 * s, '#fef3c7', 3 * s, 1 * s);
      px(ctx, cx - 1 * s, cy + 5 * s, '#fef3c7', 3 * s, 1 * s);
      // Flicking crimson forked tongue & whiskers
      px(ctx, cx - 8 * s, cy - 7 * s, '#f43f5e', 3 * s, 1 * s);
      px(ctx, cx - 9 * s, cy - 8 * s, '#f43f5e', 1 * s, 1 * s);
      px(ctx, cx + 6 * s, cy - 8 * s, accent, 3 * s, 1 * s);
      if (isBoss) {
        // Flanking roaring serpent heads for Orochi boss!
        for (const side of [-1, 1]) {
          px(ctx, cx + side * 11 * s - 2 * s, cy - 7 * s, primary, 5 * s, 5 * s);
          px(ctx, cx + side * 11 * s - 1 * s, cy - 6 * s, eye, 2 * s, 2 * s);
        }
      }
      break;
    }
    case 'kappa': {
      // Domed hexagonal tortoise shell, turquoise shimmering head-bowl water dish, beak & webbed arms
      px(ctx, cx - 8 * s, cy - 2 * s, secondary, 16 * s, 9 * s);
      px(ctx, cx - 6 * s, cy - 6 * s, primary, 12 * s, 13 * s);
      // Water dish rim & shimmering turquoise pool on crown
      px(ctx, cx - 5 * s, cy - 8 * s, '#f59e0b', 10 * s, 2 * s);
      px(ctx, cx - 4 * s, cy - 9 * s, '#38bdf8', 8 * s, 2 * s);
      px(ctx, cx - 2 * s, cy - 9 * s, '#e0f2fe', 4 * s, 1 * s);
      // Shell rim highlight & plate notches
      px(ctx, cx - 7 * s, cy + 1 * s, '#a7f3d0', 14 * s, 1 * s);
      // Sharp hooked yellow beak
      px(ctx, cx - 3 * s, cy - 2 * s, '#fbbf24', 6 * s, 3 * s);
      px(ctx, cx - 2 * s, cy, '#fef08a', 4 * s, 1 * s);
      // Webbed amphibious claws
      px(ctx, cx - 10 * s, cy + 1 * s, primary, 3 * s, 5 * s);
      px(ctx, cx + 7 * s, cy + 1 * s, primary, 3 * s, 5 * s);
      px(ctx, cx - 5 * s, cy + 7 * s, secondary, 3 * s, 3 * s);
      px(ctx, cx + 2 * s, cy + 7 * s, secondary, 3 * s, 3 * s);
      break;
    }
    case 'mask': {
      // Ornate porcelain Noh/Hannya mask with painted brows, grinning mouth, hanging bells & silk streamers
      px(ctx, cx - 6 * s, cy - 8 * s, primary, 12 * s, 13 * s);
      px(ctx, cx - 5 * s, cy - 6 * s, '#f8fafc', 10 * s, 9 * s);
      px(ctx, cx - 4 * s, cy - 5 * s, '#ffffff', 4 * s, 2 * s); // porcelain sheen
      // Painted angry eyebrows
      px(ctx, cx - 5 * s, cy - 5 * s, secondary, 3 * s, 1 * s);
      px(ctx, cx + 2 * s, cy - 5 * s, secondary, 3 * s, 1 * s);
      // Crimson smiling/grimace mouth
      px(ctx, cx - 4 * s, cy + 1 * s, '#7f1d1d', 8 * s, 3 * s);
      px(ctx, cx - 3 * s, cy + 1 * s, '#fef3c7', 6 * s, 1 * s);
      // Gold forehead jewel
      px(ctx, cx - 1 * s, cy - 7 * s, '#fde047', 2 * s, 2 * s);
      // Flowing layered silk ribbons & hanging bells
      px(ctx, cx - 9 * s, cy - 1 * s, secondary, 3 * s, 10 * s);
      px(ctx, cx + 6 * s, cy - 1 * s, secondary, 3 * s, 10 * s);
      px(ctx, cx - 8 * s, cy + 2 * s, accent, 1 * s, 7 * s);
      px(ctx, cx + 7 * s, cy + 2 * s, accent, 1 * s, 7 * s);
      px(ctx, cx - 9 * s, cy + 8 * s, '#fde047', 2 * s, 2 * s);
      px(ctx, cx + 7 * s, cy + 8 * s, '#fde047', 2 * s, 2 * s);
      break;
    }
    case 'tengu': {
      // Feathered Yamabushi crow warrior with pillbox tokin cap, iconic red long nose & feathered cape!
      px(ctx, cx - 6 * s, cy - 8 * s, primary, 12 * s, 8 * s);
      // Yamabushi tokin cap + cord
      px(ctx, cx - 2 * s, cy - 11 * s, '#0f172a', 4 * s, 3 * s);
      px(ctx, cx - 3 * s, cy - 9 * s, accent, 6 * s, 1 * s);
      // Long sculpted tengu nose
      px(ctx, cx - 1 * s, cy - 3 * s, accent, 2 * s, 4 * s);
      px(ctx, cx - 1 * s, cy - 3 * s, '#ffffff', 1 * s, 1 * s);
      // White beard tufts & shoulder feathered collar
      px(ctx, cx - 6 * s, cy + 1 * s, secondary, 12 * s, 8 * s);
      px(ctx, cx - 5 * s, cy + 1 * s, '#f8fafc', 10 * s, 2 * s);
      // Crossed red yamabushi sash & pom-poms
      px(ctx, cx - 3 * s, cy + 3 * s, '#e11d48', 6 * s, 2 * s);
      px(ctx, cx - 4 * s, cy + 5 * s, '#fef08a', 2 * s, 2 * s);
      px(ctx, cx + 2 * s, cy + 5 * s, '#fef08a', 2 * s, 2 * s);
      break;
    }
    case 'tanuki': {
      // Plump mystical raccoon spirit with woven leaf hat, dark eye mask, drum belly & sake gourd
      px(ctx, cx - 7 * s, cy - 3 * s, primary, 14 * s, 10 * s);
      px(ctx, cx - 5 * s, cy - 7 * s, primary, 10 * s, 5 * s);
      // Pointed ears
      px(ctx, cx - 6 * s, cy - 9 * s, secondary, 3 * s, 3 * s);
      px(ctx, cx + 3 * s, cy - 9 * s, secondary, 3 * s, 3 * s);
      // Woven straw/leaf charm on head
      px(ctx, cx - 2 * s, cy - 9 * s, '#4ade80', 4 * s, 2 * s);
      // Dark bandit eye mask
      px(ctx, cx - 5 * s, cy - 5 * s, secondary, 10 * s, 3 * s);
      // Big glowing round drum belly with swirl rune
      px(ctx, cx - 5 * s, cy, accent, 10 * s, 5 * s);
      px(ctx, cx - 2 * s, cy + 1 * s, '#92400e', 4 * s, 2 * s);
      // Sake gourd dangling on side
      px(ctx, cx + 6 * s, cy + 1 * s, '#f59e0b', 3 * s, 4 * s);
      px(ctx, cx + 7 * s, cy, '#fef08a', 1 * s, 1 * s);
      break;
    }
    case 'crane': {
      // Graceful celestial crane with vermilion crown, curved neck, dark primary feathers & golden beak
      px(ctx, cx - 4 * s, cy - 9 * s, primary, 8 * s, 14 * s);
      px(ctx, cx - 3 * s, cy - 11 * s, '#e11d48', 6 * s, 3 * s); // red-crowned crest
      px(ctx, cx - 2 * s, cy - 11 * s, '#fda4af', 3 * s, 1 * s);
      px(ctx, cx + 3 * s, cy - 8 * s, '#fbbf24', 5 * s, 2 * s); // long golden beak
      px(ctx, cx + 6 * s, cy - 8 * s, '#fef08a', 2 * s, 1 * s);
      // Draped celestial sash & dark tail plume
      px(ctx, cx - 6 * s, cy - 1 * s, secondary, 12 * s, 5 * s);
      px(ctx, cx - 4 * s, cy + 3 * s, '#0f172a', 8 * s, 4 * s);
      px(ctx, cx - 3 * s, cy + 7 * s, accent, 2 * s, 3 * s);
      px(ctx, cx + 1 * s, cy + 7 * s, accent, 2 * s, 3 * s);
      break;
    }
    case 'moth': {
      // Velvet thorax, feathered antennae, luminous eyespot wings & glowing pollen trail
      px(ctx, cx - 4 * s, cy - 6 * s, secondary, 8 * s, 12 * s);
      px(ctx, cx - 2 * s, cy - 5 * s, primary, 4 * s, 10 * s);
      // Fluffy neck ruff
      px(ctx, cx - 5 * s, cy - 5 * s, accent, 10 * s, 2 * s);
      // Feathered antennae
      px(ctx, cx - 4 * s, cy - 10 * s, accent, 2 * s, 4 * s);
      px(ctx, cx + 2 * s, cy - 10 * s, accent, 2 * s, 4 * s);
      px(ctx, cx - 5 * s, cy - 10 * s, '#fef08a', 1 * s, 2 * s);
      px(ctx, cx + 4 * s, cy - 10 * s, '#fef08a', 1 * s, 2 * s);
      // Glowing abdomen pollen dots
      px(ctx, cx - 1 * s, cy + 3 * s, '#fef08a', 2 * s, 2 * s);
      px(ctx, cx - 1 * s, cy + 6 * s, eye, 2 * s, 2 * s);
      break;
    }
    case 'yurei':
    default: {
      // Cascading dark hair framing pale face, glowing hitaikakushi triangle headband, kimono sleeves & wispy tail
      px(ctx, cx - 6 * s, cy - 8 * s, '#0f172a', 12 * s, 9 * s);
      px(ctx, cx - 4 * s, cy - 6 * s, '#f8fafc', 8 * s, 5 * s); // pale face
      // Glowing white hitaikakushi triangle crown
      px(ctx, cx - 2 * s, cy - 9 * s, '#ffffff', 4 * s, 2 * s);
      px(ctx, cx - 1 * s, cy - 10 * s, '#ffffff', 2 * s, 1 * s);
      // Flowing kimono shoulders & wide drooping sleeves
      px(ctx, cx - 8 * s, cy - 1 * s, secondary, 16 * s, 6 * s);
      px(ctx, cx - 6 * s, cy - 1 * s, primary, 12 * s, 7 * s);
      px(ctx, cx - 4 * s, cy + 1 * s, '#f8fafc', 8 * s, 4 * s);
      // Crimson sash cord
      px(ctx, cx - 5 * s, cy + 3 * s, '#e11d48', 10 * s, 1 * s);
      // Layered jagged ectoplasm tail fading downward
      px(ctx, cx - 5 * s, cy + 6 * s, primary, 3 * s, 4 * s);
      px(ctx, cx - 1 * s, cy + 6 * s, accent, 3 * s, 5 * s);
      px(ctx, cx + 3 * s, cy + 6 * s, primary, 2 * s, 3 * s);
      px(ctx, cx, cy + 10 * s, '#ffffff', 1 * s, 2 * s);
      // Tiny orbiting hitodama ghost spark
      px(ctx, cx - 10 * s, cy - 4 * s, accent, 2 * s, 2 * s);
      break;
    }
  }

  // Sculpted curved horns with gold tips for horned variants & bosses
  if (flags.horns || (isBoss && seed % 2 === 0)) {
    px(ctx, cx - 6 * s, cy - 10 * s, '#fef3c7', 2 * s, 4 * s);
    px(ctx, cx + 4 * s, cy - 10 * s, '#fef3c7', 2 * s, 4 * s);
    px(ctx, cx - 7 * s, cy - 12 * s, accent, 2 * s, 3 * s);
    px(ctx, cx + 5 * s, cy - 12 * s, accent, 2 * s, 3 * s);
    if (isBoss) {
      px(ctx, cx - 9 * s, cy - 14 * s, '#fef08a', 2 * s, 3 * s);
      px(ctx, cx + 7 * s, cy - 14 * s, '#fef08a', 2 * s, 3 * s);
    }
  }

  // Expressive glowing eyes with dark socket contrast & crisp white specular highlight
  if (family === 'umbrella') {
    px(ctx, cx - 3 * s, cy - 5 * s, '#090b12', 6 * s, 5 * s);
    px(ctx, cx - 2 * s, cy - 4 * s, '#ffffff', 4 * s, 3 * s);
    px(ctx, cx - 1 * s, cy - 4 * s, eye, 2 * s, 2 * s);
    px(ctx, cx - 1 * s, cy - 4 * s, '#ffffff', 1 * s, 1 * s);
  } else {
    const eyeY = family === 'serpent' ? cy - 8 * s : family === 'lantern' ? cy - 2 * s : cy - 4 * s;
    px(ctx, cx - 4 * s, eyeY, '#090b12', 3 * s, 2 * s);
    px(ctx, cx + 1 * s, eyeY, '#090b12', 3 * s, 2 * s);
    px(ctx, cx - 3 * s, eyeY, eye, 2 * s, 2 * s);
    px(ctx, cx + 1 * s, eyeY, eye, 2 * s, 2 * s);
    px(ctx, cx - 3 * s, eyeY, '#ffffff', 1 * s, 1 * s);
    px(ctx, cx + 1 * s, eyeY, '#ffffff', 1 * s, 1 * s);
  }
}

export class SpriteAtlas {
  public playerFrames: HTMLCanvasElement[] = [];
  public characterFrames: Record<CharacterId, HTMLCanvasElement[]> = {
    akari: [],
    kuro: [],
    sylpha: [],
    kagune: [],
  };
  public playerSheet: HTMLImageElement | null = null;
  public playerSheetLoaded = false;
  public ghosts: Map<string, HTMLCanvasElement> = new Map();
  public ghostFlash: Map<string, HTMLCanvasElement> = new Map();
  public ghostFreeze: Map<string, HTMLCanvasElement> = new Map();
  public bosses: Map<string, HTMLCanvasElement> = new Map();
  public bossFlash: Map<string, HTMLCanvasElement> = new Map();
  public props: Map<string, HTMLCanvasElement> = new Map();
  public weaponSprites: Map<string, HTMLCanvasElement> = new Map();

  constructor() {
    this.playerFrames = [createPlayerSprite(0), createPlayerSprite(1), createPlayerSprite(2)];
    this.characterFrames = {
      akari: this.playerFrames,
      kuro: [createRoninSprite(0), createRoninSprite(1), createRoninSprite(2)],
      sylpha: [createElfMageSprite(0), createElfMageSprite(1), createElfMageSprite(2)],
      kagune: [createGhoulHunterSprite(0), createGhoulHunterSprite(1), createGhoulHunterSprite(2)],
    };
    this.loadPlayerSheet();
    this.bakeProps();
  }

  private loadPlayerSheet() {
    if (typeof Image === 'undefined') return;
    const img = new Image();
    img.onload = () => {
      this.playerSheet = img;
      this.playerSheetLoaded = true;
    };
    img.src = '/assets/schoolgirl_sheet.png';
  }

  public getWeaponSprite(weapon: WeaponDef): HTMLCanvasElement {
    const cached = this.weaponSprites.get(weapon.id);
    if (cached) return cached;
    const c = createDetailedWeaponCanvas(weapon);
    this.weaponSprites.set(weapon.id, c);
    return c;
  }

  public getGhostSprite(ghost: GhostDef): HTMLCanvasElement {
    const cached = this.ghosts.get(ghost.id);
    if (cached) return cached;
    const c = makeCanvas(36, 36);
    const ctx = c.getContext('2d')!;
    drawYokaiBody(
      ctx,
      36,
      36,
      ghost.family,
      ghost.primaryColor,
      ghost.secondaryColor,
      ghost.accentColor,
      ghost.eyeColor,
      {
        horns: ghost.hasHorns,
        halo: ghost.hasHalo,
        wings: ghost.hasWings,
        tail: ghost.hasTail,
      },
      ghost.index,
      false
    );
    applyOutline(c, '#090b12');
    this.ghosts.set(ghost.id, c);
    return c;
  }

  public getGhostFlashSprite(ghost: GhostDef): HTMLCanvasElement {
    const cached = this.ghostFlash.get(ghost.id);
    if (cached) return cached;
    const sil = makeSilhouette(this.getGhostSprite(ghost), '#ffffff');
    this.ghostFlash.set(ghost.id, sil);
    return sil;
  }

  public getGhostFreezeSprite(ghost: GhostDef): HTMLCanvasElement {
    const cached = this.ghostFreeze.get(ghost.id);
    if (cached) return cached;
    const sil = makeSilhouette(this.getGhostSprite(ghost), '#67e8f9');
    this.ghostFreeze.set(ghost.id, sil);
    return sil;
  }

  public getBossSprite(boss: BossDef): HTMLCanvasElement {
    const cached = this.bosses.get(boss.id);
    if (cached) return cached;
    const c = makeCanvas(72, 72);
    const ctx = c.getContext('2d')!;
    drawYokaiBody(
      ctx,
      72,
      72,
      boss.family,
      boss.primaryColor,
      boss.secondaryColor,
      boss.accentColor,
      boss.eyeColor,
      { horns: true, halo: true, wings: boss.index % 3 === 0, tail: boss.index % 2 === 0 },
      boss.index,
      true
    );
    applyOutline(c, '#07080f');
    this.bosses.set(boss.id, c);
    return c;
  }

  public getBossFlashSprite(boss: BossDef): HTMLCanvasElement {
    const cached = this.bossFlash.get(boss.id);
    if (cached) return cached;
    const sil = makeSilhouette(this.getBossSprite(boss), '#ffffff');
    this.bossFlash.set(boss.id, sil);
    return sil;
  }

  public prebakeCancelled = false;

  public warmBosses(bosses: BossDef[], startIdx: number, endIdx: number) {
    const lo = Math.max(1, startIdx);
    const hi = Math.min(bosses.length, endIdx);
    for (let i = lo; i <= hi; i++) {
      const b = bosses[i - 1];
      if (b && !this.bosses.has(b.id)) {
        this.getBossSprite(b);
      }
    }
  }

  public prebakeAllEnemies(ghosts: GhostDef[], bosses: BossDef[]) {
    this.prebakeCancelled = false;
    let bi = 0;
    let gi = 0;
    const schedule = (fn: () => void) => {
      if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(fn, { timeout: 60 });
      } else {
        setTimeout(fn, 16);
      }
    };
    const pump = () => {
      if (this.prebakeCancelled) return;
      const start = performance.now();
      while (bi < bosses.length && performance.now() - start < 4) {
        this.getBossSprite(bosses[bi++]);
      }
      while (bi >= bosses.length && gi < ghosts.length && performance.now() - start < 4) {
        this.getGhostSprite(ghosts[gi++]);
      }
      if (bi < bosses.length || gi < ghosts.length) {
        schedule(pump);
      }
    };
    schedule(pump);
  }

  public cancelPrebake() {
    this.prebakeCancelled = true;
  }

  public getDataUrlForGhost(ghost: GhostDef): string {
    return this.getGhostSprite(ghost).toDataURL();
  }

  public getDataUrlForBoss(boss: BossDef): string {
    return this.getBossSprite(boss).toDataURL();
  }

  private bakeProps() {
    // Grand Crimson Torii Gate (64x56) with shimenawa rope, shide zigzags & gilded caps
    const torii = makeCanvas(64, 56);
    const t = torii.getContext('2d')!;
    // Pillars with cylindrical highlight & shadow side
    px(t, 12, 12, '#7f1d1d', 6, 44);
    px(t, 46, 12, '#7f1d1d', 6, 44);
    px(t, 13, 12, '#dc2626', 3, 42);
    px(t, 47, 12, '#dc2626', 3, 42);
    px(t, 14, 14, '#f87171', 1, 36);
    px(t, 48, 14, '#f87171', 1, 36);
    // Stone base plinths with top rim highlight
    px(t, 10, 49, '#0f172a', 10, 7);
    px(t, 44, 49, '#0f172a', 10, 7);
    px(t, 11, 50, '#334155', 8, 2);
    px(t, 45, 50, '#334155', 8, 2);
    // Gilded bronze pillar collars
    px(t, 12, 47, '#d97706', 6, 2);
    px(t, 46, 47, '#d97706', 6, 2);
    px(t, 13, 47, '#fde047', 3, 1);
    px(t, 47, 47, '#fde047', 3, 1);
    // Curved upper lintel (kasagi) with gold end-caps
    px(t, 4, 8, '#dc2626', 56, 5);
    px(t, 5, 9, '#ef4444', 54, 1);
    px(t, 2, 5, '#0f172a', 60, 4);
    px(t, 4, 5, '#334155', 56, 1);
    px(t, 0, 3, '#1e293b', 4, 3);
    px(t, 60, 3, '#1e293b', 4, 3);
    px(t, 0, 4, '#fbbf24', 2, 2);
    px(t, 62, 4, '#fbbf24', 2, 2);
    // Lower tie beam (nuki) + wedges
    px(t, 8, 18, '#991b1b', 48, 4);
    px(t, 9, 18, '#dc2626', 46, 2);
    px(t, 7, 19, '#1e293b', 3, 3);
    px(t, 54, 19, '#1e293b', 3, 3);
    // Braided sacred shimenawa rope + white shide paper zigzags
    for (let x = 18; x < 46; x += 3) {
      const sag = Math.round(Math.sin(((x - 18) / 28) * Math.PI) * 3);
      px(t, x, 22 + sag, '#d97706', 3, 2);
      px(t, x + 1, 22 + sag, '#fde68a', 1, 1);
    }
    for (const sx of [21, 31, 41]) {
      const sag = Math.round(Math.sin(((sx - 18) / 28) * Math.PI) * 3);
      px(t, sx, 24 + sag, '#f8fafc', 2, 3);
      px(t, sx + 1, 26 + sag, '#e2e8f0', 2, 3);
      px(t, sx, 28 + sag, '#f8fafc', 2, 2);
    }
    // Center tablet plaque (gakuzuka) with gold kanji gleam
    px(t, 28, 10, '#0f172a', 8, 10);
    px(t, 29, 11, '#1e1b2e', 6, 8);
    px(t, 30, 12, '#fde047', 4, 6);
    px(t, 31, 13, '#fef9c3', 2, 4);
    applyOutline(torii, '#08090f');
    this.props.set('torii', torii);

    // Ornate Stone Lantern (16x24) with pagoda eaves & warm layered flame
    const lantern = makeCanvas(16, 24);
    const l = lantern.getContext('2d')!;
    px(l, 3, 20, '#334155', 10, 4);
    px(l, 4, 20, '#64748b', 8, 1);
    px(l, 6, 12, '#475569', 4, 8);
    px(l, 6, 12, '#94a3b8', 1, 8);
    px(l, 4, 11, '#64748b', 8, 2);
    px(l, 4, 6, '#334155', 8, 5);
    // Moss accents
    px(l, 4, 21, '#15803d', 2, 2);
    px(l, 10, 22, '#16a34a', 2, 1);
    // Layered glowing fire-box core
    px(l, 5, 7, '#f59e0b', 6, 4);
    px(l, 5, 7, '#fef08a', 6, 3);
    px(l, 6, 8, '#ffffff', 4, 2);
    // Curved pagoda roof + finial jewel (hoju)
    px(l, 1, 4, '#334155', 14, 2);
    px(l, 3, 3, '#64748b', 10, 2);
    px(l, 5, 2, '#94a3b8', 6, 1);
    px(l, 7, 0, '#fbbf24', 2, 2);
    applyOutline(lantern, '#08090f');
    this.props.set('lantern', lantern);

    // Healing Shrine Altar (36x36) with jade-gold spirit core & hanging bells
    const shrine = makeCanvas(36, 36);
    const s = shrine.getContext('2d')!;
    px(s, 3, 26, '#1e293b', 30, 8);
    px(s, 4, 24, '#475569', 28, 3);
    px(s, 5, 24, '#94a3b8', 26, 1);
    px(s, 7, 11, '#7f1d1d', 22, 13);
    px(s, 8, 11, '#b91c1c', 18, 12);
    // Twin side pillars with gold trim
    px(s, 7, 11, '#dc2626', 3, 13);
    px(s, 26, 11, '#dc2626', 3, 13);
    // Luminous jade-gold sanctuary window
    px(s, 12, 13, '#0e7490', 12, 9);
    px(s, 13, 14, '#34d399', 10, 7);
    px(s, 15, 15, '#fef08a', 6, 5);
    px(s, 16, 16, '#ffffff', 4, 3);
    // Golden hanging suzu bells & rope
    px(s, 11, 12, '#fde047', 14, 1);
    px(s, 16, 12, '#fbbf24', 4, 3);
    // Sweeping dark slate roof + golden ridge finial
    px(s, 1, 7, '#0f172a', 34, 4);
    px(s, 3, 5, '#1e293b', 30, 3);
    px(s, 6, 3, '#334155', 24, 3);
    px(s, 12, 1, '#f59e0b', 12, 2);
    px(s, 14, 0, '#fde047', 8, 2);
    applyOutline(shrine, '#08090f');
    this.props.set('shrine', shrine);

    // Lush Bamboo cluster (24x44) with glossy highlights & layered canopy
    const bamboo = makeCanvas(24, 44);
    const b = bamboo.getContext('2d')!;
    px(b, 4, 7, '#14532d', 4, 37);
    px(b, 5, 7, '#22c55e', 2, 36);
    px(b, 6, 7, '#86efac', 1, 34);
    px(b, 13, 2, '#14532d', 4, 42);
    px(b, 14, 2, '#16a34a', 2, 41);
    px(b, 15, 2, '#4ade80', 1, 39);
    px(b, 9, 13, '#15803d', 3, 31);
    px(b, 10, 13, '#4ade80', 1, 29);
    for (let y = 10; y < 41; y += 6) {
      px(b, 4, y, '#052e16', 4, 1);
      px(b, 4, y + 1, '#bbf7d0', 3, 1);
      px(b, 13, y - 2, '#052e16', 4, 1);
      px(b, 13, y - 1, '#86efac', 3, 1);
    }
    // Layered bamboo leaf plumes
    px(b, 0, 7, '#16a34a', 7, 3);
    px(b, 1, 6, '#4ade80', 5, 2);
    px(b, 15, 4, '#15803d', 8, 3);
    px(b, 16, 3, '#86efac', 6, 2);
    px(b, 1, 17, '#16a34a', 6, 2);
    px(b, 15, 14, '#22c55e', 7, 2);
    px(b, 16, 23, '#16a34a', 6, 2);
    applyOutline(bamboo, '#07120e');
    this.props.set('bamboo', bamboo);

    // Rich multi-cluster biome trees
    const treeDefs: Array<[string, string, string, string, string]> = [
      ['tree_shrine', '#9f1239', '#e11d48', '#fb7185', '#fecdd3'],
      ['tree_bamboo', '#14532d', '#15803d', '#22c55e', '#86efac'],
      ['tree_marsh', '#134e4a', '#0f766e', '#14b8a6', '#5eead4'],
      ['tree_volcanic', '#450a0a', '#7c2d12', '#c2410c', '#fb923c'],
      ['tree_snow', '#0c4a6e', '#0369a1', '#38bdf8', '#e0f2fe'],
      ['tree_autumn', '#7f1d1d', '#b91c1c', '#f97316', '#fde047'],
      ['tree_eclipse', '#2e1065', '#4c1d95', '#9333ea', '#e879f9'],
    ];
    for (const [key, deep, dark, mid, light] of treeDefs) {
      const tr = makeCanvas(48, 52);
      const ctx = tr.getContext('2d')!;
      px(ctx, 18, 44, '#3b1806', 12, 4);
      px(ctx, 20, 26, '#451a03', 8, 19);
      px(ctx, 21, 26, '#78350f', 3, 17);
      px(ctx, 15, 22, '#451a03', 6, 4);
      px(ctx, 27, 23, '#451a03', 6, 3);
      px(ctx, 4, 14, deep, 40, 14);
      px(ctx, 8, 8, deep, 32, 22);
      px(ctx, 14, 4, deep, 20, 6);
      px(ctx, 6, 14, dark, 16, 12);
      px(ctx, 26, 13, dark, 16, 12);
      px(ctx, 12, 6, dark, 24, 14);
      px(ctx, 10, 11, mid, 14, 9);
      px(ctx, 23, 9, mid, 15, 10);
      px(ctx, 16, 5, mid, 16, 7);
      px(ctx, 14, 6, light, 9, 4);
      px(ctx, 26, 10, light, 8, 3);
      px(ctx, 8, 14, light, 5, 3);
      px(ctx, 19, 17, light, 4, 2);
      applyOutline(tr, '#08090f');
      this.props.set(key, tr);

      // Tiered alpine Cedar/Pine silhouette per biome!
      const bKey = key.replace('tree_', '');
      const pn = makeCanvas(40, 56);
      const pctx = pn.getContext('2d')!;
      px(pctx, 17, 42, '#451a03', 6, 12);
      px(pctx, 18, 42, '#78350f', 2, 11);
      // 4 tiered jagged pine boughs
      const tiers: Array<[number, number, number]> = [
        [4, 34, 32],
        [7, 24, 26],
        [10, 14, 20],
        [14, 5, 12],
      ];
      for (const [tx, ty, tw] of tiers) {
        px(pctx, tx, ty + 4, deep, tw, 8);
        px(pctx, tx + 2, ty + 1, dark, tw - 4, 8);
        px(pctx, tx + 4, ty - 1, mid, tw - 8, 6);
        px(pctx, tx + 6, ty - 1, bKey === 'snow' ? '#f0f9ff' : light, Math.max(4, tw - 14), 3);
      }
      applyOutline(pn, '#08090f');
      this.props.set(`pine_${bKey}`, pn);
    }
    this.props.set('maple_tree', this.props.get('tree_autumn')!);

    // Towering Mountain Peaks per biome (64x60 crisp pixel crag!)
    const peakDefs: Array<[string, string, string, string, string]> = [
      ['mountain_peak_bamboo', '#142622', '#26423a', '#4a6b5e', '#86efac'],
      ['mountain_peak_shrine', '#2a222b', '#473949', '#6e5c70', '#fecdd3'],
      ['mountain_peak_marsh', '#13262e', '#1e3e4a', '#35606f', '#99f6e4'],
      ['mountain_peak_volcanic', '#1c1112', '#3a1f1e', '#632c22', '#fb923c'],
      ['mountain_peak_snow', '#1e2f46', '#334e70', '#6485ad', '#f0f9ff'],
      ['mountain_peak_autumn', '#2d1c19', '#4f3028', '#784839', '#fde68a'],
      ['mountain_peak_eclipse', '#1a122e', '#2f1f52', '#523482', '#e879f9'],
    ];
    for (const [key, dark, mid, ridge, cap] of peakDefs) {
      const mp = makeCanvas(64, 60);
      const m = mp.getContext('2d')!;
      // Broad craggy mountain base
      px(m, 4, 44, dark, 56, 14);
      px(m, 8, 34, dark, 48, 12);
      px(m, 14, 22, dark, 36, 14);
      px(m, 22, 10, dark, 20, 14);
      px(m, 28, 3, dark, 8, 8);
      // Left sunlit rock facet
      px(m, 8, 38, mid, 24, 18);
      px(m, 14, 24, mid, 18, 16);
      px(m, 22, 12, mid, 10, 14);
      // Sharp ridge highlight
      px(m, 20, 22, ridge, 12, 22);
      px(m, 25, 10, ridge, 7, 16);
      // Secondary jagged peak on right
      px(m, 40, 28, mid, 10, 14);
      px(m, 42, 22, ridge, 6, 8);
      // Snow / moss / lava summit cap!
      px(m, 24, 8, cap, 14, 6);
      px(m, 28, 3, cap, 7, 6);
      px(m, 22, 12, cap, 5, 5);
      px(m, 33, 12, cap, 4, 4);
      if (key.includes('volcanic')) {
        // Glowing lava fissure trickling down volcanic peak
        px(m, 31, 9, '#fef08a', 2, 10);
        px(m, 33, 18, '#fb923c', 2, 14);
        px(m, 31, 30, '#ef4444', 3, 12);
      }
      applyOutline(mp, '#07090f');
      this.props.set(key, mp);
    }
    this.props.set('mountain_peak', this.props.get('mountain_peak_snow')!);

    // Stratified Cliff Rock boulder (44x36)
    const cliff = makeCanvas(44, 36);
    const cl = cliff.getContext('2d')!;
    px(cl, 4, 16, '#1e293b', 36, 18);
    px(cl, 8, 8, '#334155', 28, 16);
    px(cl, 12, 4, '#475569', 18, 10);
    px(cl, 14, 5, '#94a3b8', 11, 5);
    px(cl, 8, 16, '#475569', 14, 6);
    px(cl, 26, 20, '#0f172a', 10, 10);
    applyOutline(cliff, '#07090f');
    this.props.set('cliff_rock', cliff);

    // Ancient Mossy Stone Arch Ruin (56x48)
    const arch = makeCanvas(56, 48);
    const ar = arch.getContext('2d')!;
    px(ar, 8, 14, '#334155', 9, 32);
    px(ar, 39, 14, '#334155', 9, 32);
    px(ar, 10, 16, '#64748b', 4, 28);
    px(ar, 41, 16, '#64748b', 4, 28);
    px(ar, 4, 8, '#475569', 48, 8);
    px(ar, 8, 4, '#64748b', 40, 5);
    // Mossy tufts & sacred rope
    px(ar, 6, 6, '#22c55e', 10, 4);
    px(ar, 38, 7, '#4ade80', 8, 3);
    px(ar, 17, 17, '#f8fafc', 22, 2);
    px(ar, 22, 19, '#e11d48', 3, 5);
    px(ar, 31, 19, '#e11d48', 3, 5);
    applyOutline(arch, '#08090f');
    this.props.set('arch_ruin', arch);

    // Sacred Jizo / Fox Totem Statue (24x34)
    const totem = makeCanvas(24, 34);
    const to = totem.getContext('2d')!;
    px(to, 4, 28, '#334155', 16, 5);
    px(to, 6, 14, '#64748b', 12, 14);
    px(to, 8, 6, '#94a3b8', 8, 9);
    px(to, 7, 13, '#e11d48', 10, 3); // red sacred bib/scarf
    px(to, 9, 16, '#fb7185', 6, 4);
    px(to, 10, 9, '#0f172a', 1, 2);
    px(to, 13, 9, '#0f172a', 1, 2);
    px(to, 9, 4, '#cbd5e1', 6, 2);
    applyOutline(totem, '#08090f');
    this.props.set('totem', totem);

    // Volcanic Geyser Vent (34x28)
    const geyser = makeCanvas(34, 28);
    const gy = geyser.getContext('2d')!;
    px(gy, 4, 14, '#1c1917', 26, 12);
    px(gy, 8, 8, '#292524', 18, 12);
    px(gy, 11, 7, '#ea580c', 12, 5);
    px(gy, 13, 8, '#fde047', 8, 3);
    px(gy, 15, 3, '#fb923c', 4, 5);
    px(gy, 16, 1, '#fef08a', 2, 3);
    applyOutline(geyser, '#07090f');
    this.props.set('geyser', geyser);

    // Vermilion Bridge Post (14x26)
    const bpost = makeCanvas(14, 26);
    const bp = bpost.getContext('2d')!;
    px(bp, 4, 6, '#991b1b', 6, 18);
    px(bp, 5, 6, '#dc2626', 3, 17);
    px(bp, 3, 3, '#fbbf24', 8, 4);
    px(bp, 5, 1, '#fef08a', 4, 2);
    px(bp, 3, 22, '#451a03', 8, 3);
    applyOutline(bpost, '#08090f');
    this.props.set('bridge_post', bpost);

    // Floating Lily Pad / Lotus (24x18)
    const lily = makeCanvas(24, 18);
    const ly = lily.getContext('2d')!;
    px(ly, 4, 6, '#0f766e', 16, 8);
    px(ly, 6, 4, '#14b8a6', 12, 10);
    px(ly, 12, 8, '#0e4a5f', 6, 2); // notch
    px(ly, 7, 3, '#fda4af', 6, 4); // lotus blossom
    px(ly, 9, 2, '#fff1f2', 2, 3);
    this.props.set('lily_pad', lily);

    // Ice Crystal Spire (26x38)
    const ice = makeCanvas(26, 38);
    const ic = ice.getContext('2d')!;
    px(ic, 9, 8, '#0284c7', 8, 28);
    px(ic, 11, 2, '#7dd3fc', 4, 34);
    px(ic, 12, 4, '#ffffff', 2, 20);
    px(ic, 4, 18, '#0369a1', 6, 18);
    px(ic, 5, 16, '#bae6fd', 2, 16);
    px(ic, 16, 16, '#0369a1', 6, 20);
    px(ic, 18, 14, '#e0f2fe', 2, 18);
    applyOutline(ice, '#082f49');
    this.props.set('ice_crystal', ice);

    // Floating Eclipse Rune Monolith (24x42)
    const rune = makeCanvas(24, 42);
    const rn = rune.getContext('2d')!;
    px(rn, 7, 6, '#1e1b4b', 10, 28);
    px(rn, 9, 2, '#312e81', 6, 32);
    px(rn, 8, 8, '#4c1d95', 8, 22);
    px(rn, 11, 10, '#e879f9', 2, 16);
    px(rn, 9, 14, '#c084fc', 6, 2);
    px(rn, 9, 20, '#fde047', 6, 2);
    px(rn, 5, 36, '#334155', 14, 4);
    applyOutline(rune, '#090b12');
    this.props.set('rune_stone', rune);

    // Breakable glowing Spirit Urn (20x22)
    const urn = makeCanvas(20, 22);
    const un = urn.getContext('2d')!;
    px(un, 5, 8, '#9a3412', 10, 12);
    px(un, 4, 10, '#c2410c', 12, 8);
    px(un, 6, 5, '#78350f', 8, 4);
    px(un, 7, 11, '#fde047', 6, 4);
    px(un, 8, 12, '#ffffff', 4, 2);
    px(un, 5, 19, '#451a03', 10, 2);
    applyOutline(urn, '#090b12');
    this.props.set('urn', urn);

    // Rock (28x22)
    const rock = makeCanvas(28, 22);
    const r = rock.getContext('2d')!;
    px(r, 4, 8, '#334155', 20, 12);
    px(r, 8, 4, '#475569', 12, 8);
    px(r, 9, 5, '#64748b', 7, 4);
    applyOutline(rock, '#08090f');
    this.props.set('rock', rock);

    // Ancient stone pillar (20x36)
    const pillar = makeCanvas(20, 36);
    const p = pillar.getContext('2d')!;
    px(p, 3, 30, '#334155', 14, 6);
    px(p, 5, 8, '#475569', 10, 22);
    px(p, 6, 8, '#94a3b8', 3, 20);
    px(p, 3, 4, '#334155', 14, 5);
    px(p, 8, 14, '#e11d48', 4, 8);
    applyOutline(pillar, '#08090f');
    this.props.set('pillar', pillar);
  }
}

// High-detail pixel-art weapon canvas (56x32, grip pivot at x=12, y=16, pointing +X)
// Unique geometry, hilt wraps, tsuba guards, tassels, hamon wave, runes & elemental details per weapon!
export function createDetailedWeaponCanvas(weapon: WeaponDef): HTMLCanvasElement {
  const c = makeCanvas(56, 32);
  const ctx = c.getContext('2d')!;
  const tier = ((weapon.index - 1) % 5) + 1; // 1..5 within each family

  switch (weapon.family) {
    case 'katana': {
      // Pommel (Kashira) + hanging crimson/colored sageo tassel
      px(ctx, 2, 14, '#fbbf24', 2, 4);
      px(ctx, 1, 18, weapon.trailColor, 2, 4);
      px(ctx, 0, 22, weapon.color, 2, 3);
      // Wrapped diamond Tsuka hilt
      px(ctx, 4, 14, '#1e1b2e', 10, 4);
      for (let x = 5; x < 13; x += 2) {
        px(ctx, x, 14, weapon.trailColor, 1, 1);
        px(ctx, x + 1, 17, weapon.trailColor, 1, 1);
        px(ctx, x, 15, '#e2e8f0', 1, 2);
      }
      // Ornate Tsuba guard (evolves per tier!)
      px(ctx, 14, 11, '#b45309', 3, 10);
      px(ctx, 14, 12, '#fde047', 2, 8);
      if (tier >= 3) {
        px(ctx, 13, 9, '#fbbf24', 4, 2);
        px(ctx, 13, 21, '#fbbf24', 4, 2);
      }
      if (tier >= 5) {
        // Eclipse crescent spikes on Muramasa
        px(ctx, 16, 8, '#f43f5e', 3, 3);
        px(ctx, 16, 21, '#f43f5e', 3, 3);
      }
      // Brass Habaki collar
      px(ctx, 17, 14, '#f59e0b', 3, 4);
      // Long curved anime blade with subtle upward curve (sori) & gleaming white hamon edge!
      const bladeLen = 26 + tier * 2;
      for (let i = 0; i < bladeLen; i++) {
        const bx = 20 + i;
        const curve = Math.floor((i * i) / (bladeLen * 7.5));
        const by = 14 - curve;
        const taper = i > bladeLen - 5 ? 1 : 0;
        // Steel spine (mune)
        px(ctx, bx, by, '#334155', 1, 1);
        // Weapon tinted mid-blade body
        px(ctx, bx, by + 1, weapon.color, 1, Math.max(1, 2 - taper));
        // Shimmering hamon wave along edge
        const wave = (i % 4 === 0 || i % 4 === 1) ? '#ffffff' : weapon.trailColor;
        if (i < bladeLen - 2) {
          px(ctx, bx, by + Math.max(1, 3 - taper), wave, 1, 1);
        }
        // Subtle glow edge rune specks on tier 3+
        if (tier >= 3 && i % 6 === 2 && i < bladeLen - 4) {
          px(ctx, bx, by + 2, weapon.trailColor, 1, 1);
        }
      }
      // Razor tip gleam + upper fuller specular glint
      px(ctx, 20 + bladeLen - 1, 14 - Math.floor(((bladeLen - 1) ** 2) / (bladeLen * 7.5)), '#ffffff', 2, 1);
      if (tier >= 2) {
        const midX = 20 + Math.floor(bladeLen * 0.45);
        const midY = 14 - Math.floor(((bladeLen * 0.45) ** 2) / (bladeLen * 7.5));
        px(ctx, midX, midY + 1, '#ffffff', 5, 1);
      }
      // Iconic sakura petals / flame sparks / lightning glint floating off high-tier katanas
      if (weapon.index === 2) {
        px(ctx, 30, 8, '#fda4af', 2, 2);
        px(ctx, 41, 19, '#f43f5e', 2, 2);
      } else if (weapon.index === 3) {
        px(ctx, 28, 9, '#fef08a', 3, 1);
        px(ctx, 30, 10, '#38bdf8', 2, 1);
        px(ctx, 38, 18, '#fef08a', 3, 1);
      } else if (weapon.index >= 4) {
        px(ctx, 26, 9, weapon.trailColor, 2, 2);
        px(ctx, 36, 7, weapon.color, 3, 1);
        px(ctx, 44, 19, weapon.trailColor, 2, 2);
      }
      break;
    }
    case 'ofuda': {
      // Glowing spirit seal hand-fan of 1..3 layered paper talismans
      const count = tier >= 4 ? 3 : tier >= 2 ? 2 : 1;
      for (let k = count - 1; k >= 0; k--) {
        const ox = 16 + k * 6;
        const oy = 6 + (k === 1 ? -2 : k === 2 ? 2 : 0);
        // Gold top wooden holder rod
        px(ctx, ox, oy, '#b45309', 16, 2);
        // Talisman parchment body
        px(ctx, ox + 1, oy + 2, weapon.color, 14, 18);
        // Vermilion sacred border
        px(ctx, ox + 1, oy + 2, weapon.trailColor, 14, 1);
        px(ctx, ox + 1, oy + 19, weapon.trailColor, 14, 1);
        px(ctx, ox + 1, oy + 2, weapon.trailColor, 1, 18);
        px(ctx, ox + 14, oy + 2, weapon.trailColor, 1, 18);
        // Hand-painted kanji brush glyph inside
        px(ctx, ox + 7, oy + 5, '#7f1d1d', 2, 12);
        px(ctx, ox + 4, oy + 7, '#991b1b', 8, 2);
        px(ctx, ox + 5, oy + 11, '#991b1b', 6, 2);
        px(ctx, ox + 4, oy + 15, weapon.trailColor, 8, 1);
        // Fluttering tail ribbon
        px(ctx, ox + 3, oy + 20, weapon.trailColor, 2, 4);
        px(ctx, ox + 11, oy + 20, '#fde047', 2, 3);
      }
      // Glowing sigil spark hovering in front
      px(ctx, 40, 14, '#ffffff', 3, 3);
      px(ctx, 39, 15, weapon.trailColor, 5, 1);
      px(ctx, 41, 13, weapon.trailColor, 1, 5);
      break;
    }
    case 'shuriken': {
      if (weapon.index === 11 || weapon.index === 14) {
        // Ornate shinobi Kunai with wrapped handle, ring pommel & crimson ribbon!
        px(ctx, 4, 13, '#fbbf24', 5, 6);
        px(ctx, 5, 14, '#0f172a', 3, 4);
        px(ctx, 2, 19, weapon.trailColor, 3, 5);
        px(ctx, 9, 14, '#1e293b', 9, 4);
        for (let x = 10; x < 17; x += 2) px(ctx, x, 14, weapon.trailColor, 1, 4);
        px(ctx, 18, 13, '#fbbf24', 2, 6);
        // Diamond double-edged kunai blade
        px(ctx, 20, 11, weapon.color, 6, 10);
        px(ctx, 26, 12, weapon.color, 6, 8);
        px(ctx, 32, 13, weapon.color, 6, 6);
        px(ctx, 38, 14, weapon.color, 6, 4);
        px(ctx, 44, 15, '#ffffff', 4, 2);
        // Razor ridge highlight
        px(ctx, 21, 15, '#ffffff', 22, 1);
        px(ctx, 21, 16, weapon.trailColor, 18, 2);
      } else {
        // Multi-blade Fuuma Shuriken / Chakram held at center grip
        const cx = 26;
        const cy = 16;
        const outerR = tier >= 5 ? 12 : 10;
        // Cardinal beveled blades
        px(ctx, cx - outerR, cy - 2, weapon.color, outerR * 2, 4);
        px(ctx, cx - 2, cy - outerR, weapon.color, 4, outerR * 2);
        px(ctx, cx - outerR + 1, cy - 1, '#ffffff', outerR * 2 - 2, 1);
        px(ctx, cx - 1, cy - outerR + 1, '#ffffff', 1, outerR * 2 - 2);
        // Diagonal secondary star teeth for higher tiers
        if (tier >= 3) {
          px(ctx, cx - 8, cy - 8, weapon.trailColor, 16, 2);
          px(ctx, cx - 8, cy + 6, weapon.trailColor, 16, 2);
          px(ctx, cx - 8, cy - 8, weapon.trailColor, 2, 16);
          px(ctx, cx + 6, cy - 8, weapon.trailColor, 2, 16);
        }
        // Central gold rimmed socket
        px(ctx, cx - 4, cy - 4, '#fbbf24', 8, 8);
        px(ctx, cx - 2, cy - 2, '#0f172a', 4, 4);
        px(ctx, cx - 1, cy - 1, weapon.trailColor, 2, 2);
      }
      break;
    }
    case 'yari': {
      // Long lacquered shaft with brass ferrules
      px(ctx, 1, 15, '#fbbf24', 3, 3); // butt cap
      px(ctx, 4, 15, '#451a03', 28, 3);
      px(ctx, 5, 15, '#78350f', 26, 1);
      // Decorative gold wrapping bands
      px(ctx, 11, 14, '#fbbf24', 2, 5);
      px(ctx, 21, 14, '#fbbf24', 2, 5);
      // Crossguard & billowing crimson horsehair tassel
      px(ctx, 30, 12, '#fde047', 3, 9);
      px(ctx, 28, 19, weapon.trailColor, 4, 6);
      px(ctx, 27, 23, weapon.color, 3, 4);
      // Ornate Naginata curved blade OR Spearhead Lance depending on tier
      if (tier === 2 || tier === 3) {
        // Sweeping Naginata halberd head
        px(ctx, 33, 12, weapon.color, 15, 5);
        px(ctx, 38, 10, weapon.color, 12, 4);
        px(ctx, 46, 9, '#ffffff', 6, 3);
        px(ctx, 34, 15, weapon.trailColor, 14, 2);
      } else {
        // Twin-pronged / grand spearhead lance
        px(ctx, 33, 11, weapon.trailColor, 5, 11);
        px(ctx, 33, 13, weapon.color, 14, 7);
        px(ctx, 42, 14, weapon.color, 8, 5);
        px(ctx, 48, 15, '#ffffff', 6, 3);
        px(ctx, 34, 16, '#ffffff', 16, 1);
        if (tier >= 4) {
          px(ctx, 34, 8, '#fde047', 6, 3);
          px(ctx, 34, 22, '#fde047', 6, 3);
        }
      }
      break;
    }
    case 'bow': {
      if (weapon.index === 23 || weapon.index === 25) {
        // Heavy ornate Spirit Cannon / Sora Railgun!
        px(ctx, 6, 14, '#451a03', 10, 6);
        px(ctx, 14, 11, '#1e293b', 28, 10);
        px(ctx, 16, 12, '#334155', 24, 3);
        px(ctx, 18, 14, weapon.trailColor, 20, 4);
        px(ctx, 22, 15, '#ffffff', 14, 2);
        // Gold barrel rings & glowing muzzle
        px(ctx, 20, 10, '#fbbf24', 3, 12);
        px(ctx, 32, 10, '#fbbf24', 3, 12);
        px(ctx, 41, 10, weapon.color, 4, 12);
        px(ctx, 45, 13, '#ffffff', 5, 6);
        if (weapon.index === 25) {
          // Floating rail wings
          px(ctx, 24, 6, '#38bdf8', 18, 2);
          px(ctx, 24, 24, '#38bdf8', 18, 2);
        }
      } else {
        // Graceful asymmetrical Japanese Yumi bow + glowing arrow nocked!
        px(ctx, 18, 3, '#fbbf24', 3, 3);
        px(ctx, 20, 6, '#78350f', 3, 5);
        px(ctx, 22, 11, weapon.color, 3, 10);
        px(ctx, 20, 21, '#78350f', 3, 5);
        px(ctx, 18, 26, '#fbbf24', 3, 3);
        // Taut glowing spirit bowstring
        px(ctx, 17, 5, '#e2e8f0', 1, 22);
        // Gold grip wrapping
        px(ctx, 21, 14, weapon.trailColor, 4, 4);
        // Nocked glowing spirit arrow pointing forward
        px(ctx, 15, 15, '#ffffff', 26, 2);
        px(ctx, 13, 13, weapon.trailColor, 5, 6); // fletching
        px(ctx, 39, 13, weapon.color, 6, 6); // crystal arrowhead
        px(ctx, 44, 14, '#ffffff', 4, 4);
      }
      break;
    }
    case 'bell': {
      if (weapon.index === 27) {
        // Painted Japanese Folding War Fan (Kaze-Tessen)
        px(ctx, 10, 14, '#78350f', 8, 4);
        px(ctx, 18, 9, weapon.color, 18, 14);
        px(ctx, 22, 6, weapon.trailColor, 14, 20);
        px(ctx, 28, 8, '#ffffff', 2, 16);
        px(ctx, 20, 15, '#fbbf24', 16, 2);
        px(ctx, 34, 12, '#fde047', 4, 8);
      } else if (weapon.index === 28) {
        // Massive Soul-Reaper Scythe (Kuro-Scythe)
        px(ctx, 4, 15, '#1e1b2e', 34, 3);
        px(ctx, 16, 14, '#fbbf24', 2, 5);
        px(ctx, 34, 6, weapon.trailColor, 6, 18);
        px(ctx, 26, 4, weapon.color, 18, 5);
        px(ctx, 18, 7, weapon.color, 12, 4);
        px(ctx, 16, 10, '#ffffff', 8, 2);
        px(ctx, 38, 18, weapon.trailColor, 5, 8);
      } else if (weapon.index === 30) {
        // Mythic Tsukuyomi Moon Ring Halo Blade
        ctx.strokeStyle = weapon.trailColor;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(28, 16, 11, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(28, 16, 11, -Math.PI * 0.6, Math.PI * 0.6);
        ctx.stroke();
        px(ctx, 10, 14, '#fbbf24', 8, 4);
        px(ctx, 26, 14, weapon.color, 4, 4);
      } else {
        // Ornate Sacred Shinto Suzu Bell / Raijin Taiko Drum
        px(ctx, 6, 14, '#78350f', 12, 4);
        px(ctx, 8, 18, '#e11d48', 6, 5); // braided shimenawa rope
        px(ctx, 18, 9, weapon.trailColor, 16, 14);
        px(ctx, 20, 10, weapon.color, 12, 12);
        px(ctx, 22, 12, '#ffffff', 4, 5); // glossy bell highlight
        px(ctx, 26, 11, '#0f172a', 2, 10); // sound slit
        px(ctx, 34, 13, '#fbbf24', 3, 6); // crown ring
      }
      break;
    }
  }

  applyOutline(c, '#090b12');
  return c;
}

export function drawWeaponIconDataUrl(weapon: WeaponDef): string {
  const src = createDetailedWeaponCanvas(weapon);
  const c = makeCanvas(48, 48);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  ctx.translate(24, 24);
  ctx.rotate(-Math.PI / 4);
  ctx.drawImage(src, -26, -15, 52, 30);
  ctx.restore();
  return c.toDataURL();
}

export function drawCharacterPortraitDataUrl(characterId: CharacterId): string {
  const c = makeCanvas(64, 64);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const sprite =
    characterId === 'sylpha'
      ? createElfMageSprite(0)
      : characterId === 'kagune'
      ? createGhoulHunterSprite(0)
      : characterId === 'kuro'
      ? createRoninSprite(0)
      : createPlayerSprite(0);
  ctx.drawImage(sprite, 4, 2, 56, 60);
  return c.toDataURL();
}

export function drawSkillIconDataUrl(skill: ActiveSkillDef): string {
  const c = makeCanvas(40, 40);
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#090b12';
  ctx.fillRect(0, 0, 40, 40);
  ctx.translate(20, 20);
  ctx.strokeStyle = skill.color;
  ctx.fillStyle = skill.color;
  ctx.lineWidth = 3;

  switch (skill.pattern) {
    case 'kagune_lash': {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 12);
        ctx.quadraticCurveTo(i * 18, 0, i * 10, -14);
        ctx.strokeStyle = i === 0 ? '#fda4af' : '#e11d48';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      break;
    }
    case 'zoltraak_beam': {
      ctx.beginPath();
      ctx.arc(-8, 0, 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -3, 22, 6);
      ctx.strokeStyle = skill.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(-4, -5, 22, 10);
      break;
    }
    case 'judradjim_storm': {
      ctx.strokeStyle = skill.color;
      ctx.beginPath();
      ctx.moveTo(2, -16);
      ctx.lineTo(-7, 1);
      ctx.lineTo(1, 1);
      ctx.lineTo(-4, 16);
      ctx.lineTo(9, -3);
      ctx.lineTo(1, -3);
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'blade_storm': {
      for (let i = -1; i <= 1; i++) {
        ctx.save();
        ctx.translate(i * 8, i === 0 ? -2 : 3);
        ctx.rotate(-0.4);
        ctx.fillStyle = i === 0 ? '#fde047' : '#f8fafc';
        ctx.fillRect(-2, -13, 4, 22);
        ctx.fillStyle = skill.color;
        ctx.fillRect(-5, 5, 10, 3);
        ctx.restore();
      }
      break;
    }
    case 'great_cleave': {
      ctx.strokeStyle = skill.color;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(-4, 2, 14, -1.2, 1.2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(-2, 2, 14, -1.1, 1.1);
      ctx.stroke();
      break;
    }
    case 'orbital_saws': {
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = skill.accentColor;
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        ctx.fillRect(Math.cos(a) * 12 - 3, Math.sin(a) * 12 - 3, 6, 6);
      }
      break;
    }
    case 'domain_nova': {
      ctx.fillStyle = skill.secondaryColor;
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = skill.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.strokeStyle = skill.accentColor;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
    case 'meteor_rain': {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 9 - 4, -14);
        ctx.lineTo(i * 9 + 4, 12);
        ctx.strokeStyle = i === 0 ? '#ffffff' : skill.color;
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      break;
    }
    case 'thrust_lance': {
      ctx.fillStyle = skill.color;
      ctx.beginPath();
      ctx.moveTo(-14, 10);
      ctx.lineTo(14, -14);
      ctx.lineTo(2, 12);
      ctx.closePath();
      ctx.fill();
      break;
    }
    default: {
      ctx.fillStyle = skill.color;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  return c.toDataURL();
}

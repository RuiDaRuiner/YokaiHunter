import type { BossDef, GhostDef, GhostFamily, WeaponDef } from './types';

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
  const src = new Uint8ClampedArray(img.data);
  const r = parseInt(outlineColor.slice(1, 3), 16);
  const g = parseInt(outlineColor.slice(3, 5), 16);
  const b = parseInt(outlineColor.slice(5, 7), 16);

  const isOpaque = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    return src[(y * w + x) * 4 + 3] > 20;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (src[i + 3] > 20) continue;
      if (isOpaque(x - 1, y) || isOpaque(x + 1, y) || isOpaque(x, y - 1) || isOpaque(x, y + 1)) {
        img.data[i] = r;
        img.data[i + 1] = g;
        img.data[i + 2] = b;
        img.data[i + 3] = 255;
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

// Generic multi-family pixel-art yokai renderer (used for all 80 ghosts AND scaled up for 20 colossal bosses!)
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
  const cy = Math.floor(h / 2);
  const s = isBoss ? 2 : 1; // double detail thickness for colossal bosses

  // Optional divine/cursed halo ring behind head
  if (flags.halo || isBoss) {
    ctx.strokeStyle = accent;
    ctx.lineWidth = isBoss ? 2 : 1;
    ctx.beginPath();
    ctx.arc(cx, cy - 2 * s, 9 * s, 0, Math.PI * 2);
    ctx.stroke();
    if (isBoss) {
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        px(ctx, cx + Math.cos(a) * 19 - 1, cy - 4 + Math.sin(a) * 19 - 1, '#fef08a', 2, 2);
      }
    }
  }

  // Optional wings
  if (flags.wings || family === 'tengu' || family === 'crane' || family === 'moth') {
    px(ctx, cx - 10 * s, cy - 4 * s, secondary, 5 * s, 3 * s);
    px(ctx, cx - 11 * s, cy - 6 * s, primary, 4 * s, 2 * s);
    px(ctx, cx - 9 * s, cy - 1 * s, accent, 4 * s, 2 * s);

    px(ctx, cx + 5 * s, cy - 4 * s, secondary, 5 * s, 3 * s);
    px(ctx, cx + 7 * s, cy - 6 * s, primary, 4 * s, 2 * s);
    px(ctx, cx + 5 * s, cy - 1 * s, accent, 4 * s, 2 * s);
  }

  // Optional flowing tail(s)
  if (flags.tail || family === 'kitsune' || family === 'serpent') {
    const tailCount = isBoss && family === 'kitsune' ? 5 : flags.tail ? 2 : 1;
    for (let t = 0; t < tailCount; t++) {
      const spread = (t - (tailCount - 1) / 2) * 3 * s;
      px(ctx, cx + spread + 3 * s, cy + 2 * s, primary, 3 * s, 5 * s);
      px(ctx, cx + spread + 4 * s, cy + 1 * s, accent, 2 * s, 2 * s);
    }
  }

  // Distinct family silhouette!
  switch (family) {
    case 'wisp': {
      px(ctx, cx - 4 * s, cy - 2 * s, primary, 8 * s, 7 * s);
      px(ctx, cx - 3 * s, cy - 5 * s, primary, 6 * s, 4 * s);
      px(ctx, cx - 1 * s, cy - 8 * s, accent, 3 * s, 4 * s);
      px(ctx, cx - 3 * s, cy + 5 * s, secondary, 6 * s, 2 * s);
      px(ctx, cx - 2 * s, cy - 1 * s, accent, 4 * s, 3 * s);
      break;
    }
    case 'umbrella': {
      // Classic Karakasa umbrella monster
      px(ctx, cx - 7 * s, cy - 6 * s, primary, 14 * s, 5 * s);
      px(ctx, cx - 5 * s, cy - 8 * s, secondary, 10 * s, 2 * s);
      px(ctx, cx - 2 * s, cy - 9 * s, accent, 4 * s, 2 * s);
      // Striped ribs
      px(ctx, cx - 4 * s, cy - 6 * s, accent, 1 * s, 5 * s);
      px(ctx, cx + 3 * s, cy - 6 * s, accent, 1 * s, 5 * s);
      // Wooden handle leg & sandal
      px(ctx, cx - 1 * s, cy - 1 * s, '#92400e', 2 * s, 8 * s);
      px(ctx, cx - 2 * s, cy + 7 * s, '#fbbf24', 5 * s, 2 * s);
      // Tongue sticking out
      px(ctx, cx - 2 * s, cy + 1 * s, '#f43f5e', 4 * s, 2 * s);
      break;
    }
    case 'lantern': {
      px(ctx, cx - 5 * s, cy - 5 * s, primary, 10 * s, 10 * s);
      px(ctx, cx - 4 * s, cy - 7 * s, secondary, 8 * s, 2 * s);
      px(ctx, cx - 4 * s, cy + 5 * s, secondary, 8 * s, 2 * s);
      // Horizontal paper lantern ribs
      px(ctx, cx - 5 * s, cy - 2 * s, secondary, 10 * s, 1 * s);
      px(ctx, cx - 5 * s, cy + 2 * s, secondary, 10 * s, 1 * s);
      // Glowing mouth slit
      px(ctx, cx - 3 * s, cy + 1 * s, accent, 6 * s, 2 * s);
      break;
    }
    case 'oni': {
      // Broad muscular demonic silhouette
      px(ctx, cx - 6 * s, cy - 5 * s, primary, 12 * s, 11 * s);
      px(ctx, cx - 7 * s, cy - 2 * s, secondary, 14 * s, 6 * s);
      px(ctx, cx - 5 * s, cy + 4 * s, '#fbbf24', 10 * s, 2 * s); // tiger-pelt waist
      // Heavy legs
      px(ctx, cx - 5 * s, cy + 6 * s, secondary, 3 * s, 3 * s);
      px(ctx, cx + 2 * s, cy + 6 * s, secondary, 3 * s, 3 * s);
      // Kanabo iron club side silhouette
      px(ctx, cx + 6 * s, cy - 6 * s, '#334155', 2 * s, 11 * s);
      px(ctx, cx + 5 * s, cy - 4 * s, accent, 1 * s, 1 * s);
      break;
    }
    case 'kitsune': {
      // Sleek fox ears & mask head
      px(ctx, cx - 5 * s, cy - 8 * s, primary, 3 * s, 4 * s);
      px(ctx, cx + 2 * s, cy - 8 * s, primary, 3 * s, 4 * s);
      px(ctx, cx - 4 * s, cy - 7 * s, accent, 1 * s, 2 * s);
      px(ctx, cx + 3 * s, cy - 7 * s, accent, 1 * s, 2 * s);
      px(ctx, cx - 5 * s, cy - 4 * s, '#f8fafc', 10 * s, 6 * s); // fox mask face
      // Shrine robe
      px(ctx, cx - 4 * s, cy + 2 * s, secondary, 8 * s, 6 * s);
      px(ctx, cx - 2 * s, cy + 2 * s, primary, 4 * s, 5 * s);
      px(ctx, cx - 3 * s, cy + 1 * s, accent, 6 * s, 1 * s);
      break;
    }
    case 'samurai': {
      // Kabuto horned helmet & layered armor
      px(ctx, cx - 6 * s, cy - 7 * s, secondary, 12 * s, 4 * s);
      px(ctx, cx - 4 * s, cy - 4 * s, primary, 8 * s, 5 * s);
      px(ctx, cx - 6 * s, cy + 1 * s, secondary, 12 * s, 7 * s);
      px(ctx, cx - 4 * s, cy + 2 * s, primary, 8 * s, 4 * s);
      // Golden crescent crest (Maedate)
      px(ctx, cx - 4 * s, cy - 9 * s, accent, 2 * s, 3 * s);
      px(ctx, cx + 2 * s, cy - 9 * s, accent, 2 * s, 3 * s);
      px(ctx, cx - 1 * s, cy - 8 * s, accent, 2 * s, 2 * s);
      // Drawn spirit katana
      px(ctx, cx - 9 * s, cy - 3 * s, accent, 3 * s, 1 * s);
      px(ctx, cx - 10 * s, cy - 2 * s, '#f8fafc', 1 * s, 6 * s);
      break;
    }
    case 'spider': {
      // Abdomen + 6 articulated legs
      px(ctx, cx - 5 * s, cy - 4 * s, secondary, 10 * s, 8 * s);
      px(ctx, cx - 3 * s, cy - 3 * s, primary, 6 * s, 6 * s);
      px(ctx, cx - 2 * s, cy - 1 * s, accent, 4 * s, 2 * s);
      for (let leg = 0; leg < 3; leg++) {
        const ly = cy - 3 * s + leg * 3 * s;
        px(ctx, cx - 9 * s, ly, secondary, 4 * s, 1 * s);
        px(ctx, cx - 10 * s, ly + 1 * s, primary, 2 * s, 2 * s);
        px(ctx, cx + 5 * s, ly, secondary, 4 * s, 1 * s);
        px(ctx, cx + 8 * s, ly + 1 * s, primary, 2 * s, 2 * s);
      }
      break;
    }
    case 'skull': {
      px(ctx, cx - 5 * s, cy - 6 * s, primary, 10 * s, 8 * s);
      px(ctx, cx - 4 * s, cy + 2 * s, secondary, 8 * s, 3 * s);
      // Ribbed jaw teeth
      px(ctx, cx - 3 * s, cy + 2 * s, primary, 1 * s, 2 * s);
      px(ctx, cx - 1 * s, cy + 2 * s, primary, 1 * s, 2 * s);
      px(ctx, cx + 1 * s, cy + 2 * s, primary, 1 * s, 2 * s);
      px(ctx, cx + 3 * s, cy + 2 * s, primary, 1 * s, 2 * s);
      // Spectral mantle below
      px(ctx, cx - 4 * s, cy + 5 * s, accent, 8 * s, 2 * s);
      break;
    }
    case 'serpent': {
      // Coiled sinuous body
      px(ctx, cx - 6 * s, cy + 3 * s, secondary, 12 * s, 4 * s);
      px(ctx, cx - 4 * s, cy, primary, 8 * s, 4 * s);
      px(ctx, cx - 2 * s, cy - 4 * s, primary, 6 * s, 5 * s);
      px(ctx, cx - 4 * s, cy - 7 * s, accent, 8 * s, 4 * s);
      px(ctx, cx - 1 * s, cy - 2 * s, accent, 2 * s, 6 * s);
      break;
    }
    case 'kappa': {
      // Shell + head bowl water plate
      px(ctx, cx - 5 * s, cy - 4 * s, primary, 10 * s, 10 * s);
      px(ctx, cx - 4 * s, cy - 6 * s, '#67e8f9', 8 * s, 2 * s); // water dish on head
      px(ctx, cx - 3 * s, cy - 1 * s, accent, 6 * s, 2 * s); // beak
      px(ctx, cx - 6 * s, cy + 1 * s, secondary, 12 * s, 4 * s); // shell rim
      break;
    }
    case 'mask': {
      // Floating ornate Noh/Hannya mask with trailing ribbons
      px(ctx, cx - 5 * s, cy - 6 * s, primary, 10 * s, 11 * s);
      px(ctx, cx - 4 * s, cy - 4 * s, '#f8fafc', 8 * s, 7 * s);
      px(ctx, cx - 2 * s, cy + 1 * s, accent, 4 * s, 2 * s);
      // Floating side ribbons
      px(ctx, cx - 7 * s, cy + 2 * s, secondary, 2 * s, 6 * s);
      px(ctx, cx + 5 * s, cy + 2 * s, secondary, 2 * s, 6 * s);
      break;
    }
    case 'tengu': {
      // Red masked bird warrior with long nose
      px(ctx, cx - 5 * s, cy - 6 * s, primary, 10 * s, 7 * s);
      px(ctx, cx - 4 * s, cy + 1 * s, secondary, 8 * s, 6 * s);
      px(ctx, cx - 1 * s, cy - 2 * s, accent, 2 * s, 3 * s);
      px(ctx, cx - 2 * s, cy - 8 * s, '#0f172a', 4 * s, 2 * s); // tokin cap
      break;
    }
    case 'tanuki': {
      // Round mystical raccoon spirit
      px(ctx, cx - 6 * s, cy - 3 * s, primary, 12 * s, 9 * s);
      px(ctx, cx - 4 * s, cy - 6 * s, secondary, 8 * s, 4 * s);
      px(ctx, cx - 4 * s, cy, accent, 8 * s, 4 * s); // belly
      px(ctx, cx - 5 * s, cy - 8 * s, primary, 2 * s, 2 * s); // ears
      px(ctx, cx + 3 * s, cy - 8 * s, primary, 2 * s, 2 * s);
      break;
    }
    case 'crane': {
      // Elegant celestial crane spirit
      px(ctx, cx - 3 * s, cy - 7 * s, primary, 6 * s, 12 * s);
      px(ctx, cx - 2 * s, cy - 9 * s, accent, 4 * s, 2 * s); // red crown
      px(ctx, cx + 2 * s, cy - 7 * s, '#fbbf24', 4 * s, 1 * s); // beak
      px(ctx, cx - 5 * s, cy - 1 * s, secondary, 10 * s, 4 * s);
      break;
    }
    case 'moth': {
      // Luminous winged moth spirit
      px(ctx, cx - 3 * s, cy - 5 * s, secondary, 6 * s, 10 * s);
      px(ctx, cx - 2 * s, cy - 7 * s, accent, 1 * s, 2 * s); // antennae
      px(ctx, cx + 1 * s, cy - 7 * s, accent, 1 * s, 2 * s);
      px(ctx, cx - 1 * s, cy - 2 * s, primary, 2 * s, 5 * s);
      break;
    }
    case 'yurei':
    default: {
      // Ethereal floating Japanese phantom with wispy tail
      px(ctx, cx - 4 * s, cy - 6 * s, primary, 8 * s, 6 * s);
      px(ctx, cx - 5 * s, cy - 2 * s, secondary, 10 * s, 7 * s);
      px(ctx, cx - 3 * s, cy - 1 * s, primary, 6 * s, 6 * s);
      // Hitaikakushi white triangle headband
      px(ctx, cx - 2 * s, cy - 7 * s, '#ffffff', 4 * s, 2 * s);
      // Jagged wispy hem
      px(ctx, cx - 4 * s, cy + 5 * s, primary, 2 * s, 3 * s);
      px(ctx, cx - 1 * s, cy + 5 * s, accent, 2 * s, 4 * s);
      px(ctx, cx + 2 * s, cy + 5 * s, primary, 2 * s, 2 * s);
      break;
    }
  }

  // Optional horns for extra silhouette variety across the 80 ghosts
  if (flags.horns || (isBoss && seed % 2 === 0)) {
    px(ctx, cx - 5 * s, cy - 8 * s, accent, 2 * s, 3 * s);
    px(ctx, cx + 3 * s, cy - 8 * s, accent, 2 * s, 3 * s);
    if (isBoss) {
      px(ctx, cx - 7 * s, cy - 12 * s, '#fef08a', 2 * s, 4 * s);
      px(ctx, cx + 5 * s, cy - 12 * s, '#fef08a', 2 * s, 4 * s);
    }
  }

  // Expressive glowing eyes (single eye for umbrella/cyclops variants!)
  if (family === 'umbrella') {
    px(ctx, cx - 2 * s, cy - 4 * s, '#ffffff', 4 * s, 3 * s);
    px(ctx, cx - 1 * s, cy - 3 * s, '#0f172a', 2 * s, 2 * s);
    px(ctx, cx - 1 * s, cy - 3 * s, eye, 1 * s, 1 * s);
  } else {
    const eyeY = family === 'serpent' ? cy - 6 * s : cy - 3 * s;
    px(ctx, cx - 3 * s, eyeY, eye, 2 * s, 2 * s);
    px(ctx, cx + 1 * s, eyeY, eye, 2 * s, 2 * s);
  }
}

export class SpriteAtlas {
  public playerFrames: HTMLCanvasElement[] = [];
  public ghosts: Map<string, HTMLCanvasElement> = new Map();
  public bosses: Map<string, HTMLCanvasElement> = new Map();
  public props: Map<string, HTMLCanvasElement> = new Map();

  constructor() {
    this.playerFrames = [createPlayerSprite(0), createPlayerSprite(1), createPlayerSprite(2)];
    this.bakeProps();
  }

  public getGhostSprite(ghost: GhostDef): HTMLCanvasElement {
    const cached = this.ghosts.get(ghost.id);
    if (cached) return cached;
    const c = makeCanvas(28, 28);
    const ctx = c.getContext('2d')!;
    drawYokaiBody(
      ctx,
      28,
      28,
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

  public getBossSprite(boss: BossDef): HTMLCanvasElement {
    const cached = this.bosses.get(boss.id);
    if (cached) return cached;
    const c = makeCanvas(56, 56);
    const ctx = c.getContext('2d')!;
    drawYokaiBody(
      ctx,
      56,
      56,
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

  public getDataUrlForGhost(ghost: GhostDef): string {
    return this.getGhostSprite(ghost).toDataURL();
  }

  public getDataUrlForBoss(boss: BossDef): string {
    return this.getBossSprite(boss).toDataURL();
  }

  private bakeProps() {
    // Grand Crimson Torii Gate (64x56)
    const torii = makeCanvas(64, 56);
    const t = torii.getContext('2d')!;
    px(t, 12, 12, '#991b1b', 6, 44);
    px(t, 46, 12, '#991b1b', 6, 44);
    px(t, 13, 12, '#dc2626', 3, 42);
    px(t, 47, 12, '#dc2626', 3, 42);
    // Bases
    px(t, 10, 50, '#1e293b', 10, 6);
    px(t, 44, 50, '#1e293b', 10, 6);
    // Beams
    px(t, 4, 8, '#dc2626', 56, 5);
    px(t, 2, 5, '#0f172a', 60, 4);
    px(t, 0, 4, '#1e293b', 4, 3);
    px(t, 60, 4, '#1e293b', 4, 3);
    px(t, 8, 18, '#b91c1c', 48, 4);
    px(t, 28, 11, '#0f172a', 8, 9);
    px(t, 30, 13, '#fde047', 4, 5);
    applyOutline(torii, '#08090f');
    this.props.set('torii', torii);

    // Stone Lantern (16x24)
    const lantern = makeCanvas(16, 24);
    const l = lantern.getContext('2d')!;
    px(l, 4, 20, '#475569', 8, 4);
    px(l, 6, 11, '#64748b', 4, 9);
    px(l, 4, 6, '#334155', 8, 6);
    px(l, 5, 7, '#fef08a', 6, 4);
    px(l, 6, 8, '#ffffff', 4, 2);
    px(l, 2, 4, '#475569', 12, 3);
    px(l, 5, 2, '#64748b', 6, 2);
    applyOutline(lantern, '#08090f');
    this.props.set('lantern', lantern);

    // Healing Shrine Altar (36x36)
    const shrine = makeCanvas(36, 36);
    const s = shrine.getContext('2d')!;
    px(s, 4, 24, '#334155', 28, 10);
    px(s, 6, 22, '#64748b', 24, 3);
    px(s, 8, 10, '#991b1b', 20, 13);
    px(s, 12, 13, '#fef08a', 12, 8);
    px(s, 15, 15, '#ffffff', 6, 4);
    px(s, 3, 6, '#1e293b', 30, 5);
    px(s, 6, 3, '#334155', 24, 4);
    px(s, 14, 1, '#fde047', 8, 3);
    applyOutline(shrine, '#08090f');
    this.props.set('shrine', shrine);

    // Bamboo cluster (24x44)
    const bamboo = makeCanvas(24, 44);
    const b = bamboo.getContext('2d')!;
    px(b, 5, 6, '#15803d', 4, 38);
    px(b, 6, 6, '#4ade80', 1, 36);
    px(b, 13, 2, '#166534', 4, 42);
    px(b, 14, 2, '#22c55e', 1, 40);
    px(b, 9, 14, '#15803d', 3, 30);
    for (let y = 10; y < 40; y += 7) {
      px(b, 5, y, '#052e16', 4, 1);
      px(b, 13, y - 2, '#052e16', 4, 1);
    }
    // Leaves
    px(b, 1, 8, '#22c55e', 6, 3);
    px(b, 15, 6, '#4ade80', 7, 3);
    px(b, 2, 18, '#16a34a', 5, 2);
    px(b, 16, 16, '#22c55e', 6, 2);
    applyOutline(bamboo, '#07120e');
    this.props.set('bamboo', bamboo);

    // Bake rich multi-cluster biome trees (Sakura / Bamboo Canopy / Marsh Willow / Volcanic / Snow Pine)
    const treeDefs: Array<[string, string, string, string, string]> = [
      ['tree_shrine', '#9f1239', '#e11d48', '#fb7185', '#fecdd3'],
      ['tree_bamboo', '#14532d', '#15803d', '#22c55e', '#86efac'],
      ['tree_marsh', '#134e4a', '#0f766e', '#14b8a6', '#5eead4'],
      ['tree_volcanic', '#450a0a', '#7c2d12', '#c2410c', '#fb923c'],
      ['tree_snow', '#0c4a6e', '#0369a1', '#38bdf8', '#e0f2fe'],
    ];
    for (const [key, deep, dark, mid, light] of treeDefs) {
      const tr = makeCanvas(48, 52);
      const ctx = tr.getContext('2d')!;
      // Gnarled trunk & roots
      px(ctx, 18, 44, '#3b1806', 12, 4);
      px(ctx, 20, 26, '#451a03', 8, 19);
      px(ctx, 21, 26, '#78350f', 3, 17);
      px(ctx, 15, 22, '#451a03', 6, 4);
      px(ctx, 27, 23, '#451a03', 6, 3);
      // Multi-cluster rounded pixel canopy
      px(ctx, 4, 14, deep, 40, 14);
      px(ctx, 8, 8, deep, 32, 22);
      px(ctx, 14, 4, deep, 20, 6);
      // Mid foliage lobes
      px(ctx, 6, 14, dark, 16, 12);
      px(ctx, 26, 13, dark, 16, 12);
      px(ctx, 12, 6, dark, 24, 14);
      // Sun/moonlit upper clusters
      px(ctx, 10, 11, mid, 14, 9);
      px(ctx, 23, 9, mid, 15, 10);
      px(ctx, 16, 5, mid, 16, 7);
      // Crisp rim blossom/snow highlights
      px(ctx, 14, 6, light, 9, 4);
      px(ctx, 26, 10, light, 8, 3);
      px(ctx, 8, 14, light, 5, 3);
      px(ctx, 19, 17, light, 4, 2);
      applyOutline(tr, '#08090f');
      this.props.set(key, tr);
    }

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
    px(p, 8, 14, '#e11d48', 4, 8); // crimson talisman paper on pillar
    applyOutline(pillar, '#08090f');
    this.props.set('pillar', pillar);
  }
}

export function drawWeaponIconDataUrl(weapon: WeaponDef): string {
  const c = makeCanvas(32, 32);
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, 32, 32);

  ctx.save();
  ctx.translate(16, 16);
  ctx.rotate(-Math.PI / 4);

  switch (weapon.family) {
    case 'katana':
      px(ctx, -2, -13, weapon.color, 3, 20);
      px(ctx, -1, -13, '#ffffff', 1, 18);
      px(ctx, -4, 6, '#fbbf24', 7, 2);
      px(ctx, -2, 8, weapon.trailColor, 3, 6);
      break;
    case 'ofuda':
      ctx.rotate(Math.PI / 4);
      px(ctx, -6, -9, weapon.color, 12, 18);
      px(ctx, -4, -6, weapon.trailColor, 8, 2);
      px(ctx, -1, -4, '#991b1b', 2, 9);
      px(ctx, -3, 0, '#991b1b', 6, 2);
      break;
    case 'shuriken':
      px(ctx, -10, -2, weapon.color, 20, 4);
      px(ctx, -2, -10, weapon.color, 4, 20);
      px(ctx, -4, -4, weapon.trailColor, 8, 8);
      px(ctx, -2, -2, '#0f172a', 4, 4);
      break;
    case 'yari':
      px(ctx, -1, -4, '#78350f', 2, 18);
      px(ctx, -3, -13, weapon.color, 6, 10);
      px(ctx, -1, -15, '#ffffff', 2, 8);
      px(ctx, -4, -4, weapon.trailColor, 8, 2);
      break;
    case 'bow':
      ctx.rotate(Math.PI / 8);
      px(ctx, -4, -12, '#78350f', 2, 24);
      px(ctx, -1, -10, weapon.color, 2, 20);
      px(ctx, 2, -6, weapon.trailColor, 2, 12);
      px(ctx, -8, -1, '#fef08a', 18, 2);
      break;
    case 'bell':
      ctx.rotate(Math.PI / 4);
      px(ctx, -6, -6, weapon.color, 12, 11);
      px(ctx, -8, 4, weapon.trailColor, 16, 3);
      px(ctx, -3, -9, '#fbbf24', 6, 3);
      px(ctx, -2, 6, '#fde047', 4, 4);
      break;
  }
  ctx.restore();
  applyOutline(c, '#090b12');
  return c.toDataURL();
}

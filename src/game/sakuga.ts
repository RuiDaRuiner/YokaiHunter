import type { WeaponDef } from './types';

export type OrbitFormation =
  | 'twin_guard'
  | 'petal_spiral'
  | 'wing_fan'
  | 'twin_wing_high'
  | 'eclipse_crown'
  | 'carousel'
  | 'vertical_ring'
  | 'domain_pillars'
  | 'solar_halo'
  | 'side_darts'
  | 'planetary'
  | 'saw_ring'
  | 'rain_crown'
  | 'infinity_loop'
  | 'spear_rail'
  | 'crescent_guard'
  | 'twin_cross'
  | 'dragon_spine'
  | 'heaven_gates'
  | 'archer_prism'
  | 'battery_wings'
  | 'constellation'
  | 'orbital_rings'
  | 'bell_crown'
  | 'fan_wings'
  | 'reaper_orbit'
  | 'taiko_halo'
  | 'frost_hex'
  | 'lunar_arc'
  | 'sovereign_cross';

export type SakugaFxStyle =
  | 'wind_iai'
  | 'sakura_waltz'
  | 'raikiri_zigzag'
  | 'dragon_flame'
  | 'blood_moon_rift'
  | 'gale_seal'
  | 'frost_crystal'
  | 'fire_gate'
  | 'thunder_rods'
  | 'solar_decree'
  | 'steel_sonic'
  | 'shadow_split'
  | 'windmill_vortex'
  | 'crimson_rain'
  | 'infinity_mirror'
  | 'bamboo_cone'
  | 'tidal_wave'
  | 'void_singularity'
  | 'storm_dragon'
  | 'heaven_laser'
  | 'starlight_snap'
  | 'lunar_prism'
  | 'magma_blast'
  | 'aurora_constellation'
  | 'railgun_beam'
  | 'acoustic_ripple'
  | 'tempest_tornado'
  | 'reaper_guillotine'
  | 'raijin_tomoe'
  | 'eclipse_sovereign';

export interface WeaponSakugaProfile {
  formation: OrbitFormation;
  fxStyle: SakugaFxStyle;
  secondaryColor: string;
  ribbonColor: string;
  bladeCountBonus: number;
  hasImpactFrame: boolean;
  orbitSpeed: number;
}

const PROFILES: Record<string, WeaponSakugaProfile> = {
  wpn_01: { formation: 'twin_guard', fxStyle: 'wind_iai', secondaryColor: '#e0f2fe', ribbonColor: '#7dd3fc', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.0 },
  wpn_02: { formation: 'petal_spiral', fxStyle: 'sakura_waltz', secondaryColor: '#fecdd3', ribbonColor: '#fb7185', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.25 },
  wpn_03: { formation: 'wing_fan', fxStyle: 'raikiri_zigzag', secondaryColor: '#fef08a', ribbonColor: '#38bdf8', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.55 },
  wpn_04: { formation: 'twin_wing_high', fxStyle: 'dragon_flame', secondaryColor: '#fde047', ribbonColor: '#f97316', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.45 },
  wpn_05: { formation: 'eclipse_crown', fxStyle: 'blood_moon_rift', secondaryColor: '#fde047', ribbonColor: '#e11d48', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.75 },

  wpn_06: { formation: 'carousel', fxStyle: 'gale_seal', secondaryColor: '#bae6fd', ribbonColor: '#38bdf8', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.2 },
  wpn_07: { formation: 'frost_hex', fxStyle: 'frost_crystal', secondaryColor: '#e0f2fe', ribbonColor: '#0ea5e9', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.35 },
  wpn_08: { formation: 'vertical_ring', fxStyle: 'fire_gate', secondaryColor: '#fde047', ribbonColor: '#f97316', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.5 },
  wpn_09: { formation: 'domain_pillars', fxStyle: 'thunder_rods', secondaryColor: '#fef08a', ribbonColor: '#a855f7', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.6 },
  wpn_10: { formation: 'solar_halo', fxStyle: 'solar_decree', secondaryColor: '#ffffff', ribbonColor: '#f59e0b', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.8 },

  wpn_11: { formation: 'side_darts', fxStyle: 'steel_sonic', secondaryColor: '#f1f5f9', ribbonColor: '#94a3b8', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.5 },
  wpn_12: { formation: 'planetary', fxStyle: 'shadow_split', secondaryColor: '#c7d2fe', ribbonColor: '#6366f1', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.8 },
  wpn_13: { formation: 'saw_ring', fxStyle: 'windmill_vortex', secondaryColor: '#cffafe', ribbonColor: '#06b6d4', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 2.3 },
  wpn_14: { formation: 'rain_crown', fxStyle: 'crimson_rain', secondaryColor: '#fecdd3', ribbonColor: '#e11d48', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.9 },
  wpn_15: { formation: 'infinity_loop', fxStyle: 'infinity_mirror', secondaryColor: '#f5d0fe', ribbonColor: '#e879f9', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 2.4 },

  wpn_16: { formation: 'spear_rail', fxStyle: 'bamboo_cone', secondaryColor: '#d1fae5', ribbonColor: '#34d399', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 0.9 },
  wpn_17: { formation: 'crescent_guard', fxStyle: 'tidal_wave', secondaryColor: '#e0f2fe', ribbonColor: '#0284c7', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.1 },
  wpn_18: { formation: 'twin_cross', fxStyle: 'void_singularity', secondaryColor: '#ddd6fe', ribbonColor: '#7c3aed', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.25 },
  wpn_19: { formation: 'dragon_spine', fxStyle: 'storm_dragon', secondaryColor: '#fef08a', ribbonColor: '#06b6d4', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.55 },
  wpn_20: { formation: 'heaven_gates', fxStyle: 'heaven_laser', secondaryColor: '#fef08a', ribbonColor: '#f43f5e', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.65 },

  wpn_21: { formation: 'archer_prism', fxStyle: 'starlight_snap', secondaryColor: '#fef3c7', ribbonColor: '#f59e0b', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.1 },
  wpn_22: { formation: 'lunar_arc', fxStyle: 'lunar_prism', secondaryColor: '#e0e7ff', ribbonColor: '#818cf8', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.3 },
  wpn_23: { formation: 'battery_wings', fxStyle: 'magma_blast', secondaryColor: '#fde047', ribbonColor: '#dc2626', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.15 },
  wpn_24: { formation: 'constellation', fxStyle: 'aurora_constellation', secondaryColor: '#cffafe', ribbonColor: '#0284c7', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.45 },
  wpn_25: { formation: 'orbital_rings', fxStyle: 'railgun_beam', secondaryColor: '#fef9c3', ribbonColor: '#38bdf8', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.9 },

  wpn_26: { formation: 'bell_crown', fxStyle: 'acoustic_ripple', secondaryColor: '#fef9c3', ribbonColor: '#f59e0b', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.15 },
  wpn_27: { formation: 'fan_wings', fxStyle: 'tempest_tornado', secondaryColor: '#a7f3d0', ribbonColor: '#10b981', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.6 },
  wpn_28: { formation: 'reaper_orbit', fxStyle: 'reaper_guillotine', secondaryColor: '#f5d0fe', ribbonColor: '#9333ea', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.75 },
  wpn_29: { formation: 'taiko_halo', fxStyle: 'raijin_tomoe', secondaryColor: '#fef08a', ribbonColor: '#3b82f6', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.5 },
  wpn_30: { formation: 'sovereign_cross', fxStyle: 'eclipse_sovereign', secondaryColor: '#fef08a', ribbonColor: '#fda4af', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.9 },
};

const DEFAULT_PROFILE: WeaponSakugaProfile = PROFILES.wpn_01;

export function getSakugaProfile(weapon: WeaponDef): WeaponSakugaProfile {
  return PROFILES[weapon.id] ?? DEFAULT_PROFILE;
}

export interface OrbitTarget {
  tx: number;
  ty: number;
  ta: number;
  scaleMult: number;
}

// Reusable zero-GC scratch arrays for organic ribbons & tentacles
const SCRATCH_X = new Float32Array(24);
const SCRATCH_Y = new Float32Array(24);
const SCRATCH_NX = new Float32Array(24);
const SCRATCH_NY = new Float32Array(24);

export function computeOrbitSlot(
  formation: OrbitFormation,
  i: number,
  total: number,
  px: number,
  py: number,
  aimA: number,
  time: number,
  rank: number
): OrbitTarget {
  const isLead = i === 0;
  const side = Math.cos(aimA) < 0 ? -1 : 1;
  const cloneIdx = Math.max(0, i - 1);
  const cloneCount = Math.max(1, total - 1);
  const f = cloneCount === 1 ? 0.5 : cloneIdx / (cloneCount - 1);
  const w = time * (1.8 + rank * 0.22) + i * 1.1;

  if (isLead && formation !== 'carousel' && formation !== 'planetary' && formation !== 'saw_ring' && formation !== 'infinity_loop') {
    return {
      tx: px + side * 27 + Math.cos(aimA) * 14 + Math.cos(w * 0.6) * 3,
      ty: py - 30 + Math.sin(aimA) * 8 + Math.sin(w) * 5,
      ta: aimA + Math.sin(w * 0.5) * 0.08,
      scaleMult: 1.08,
    };
  }

  switch (formation) {
    case 'twin_guard':
      return {
        tx: px - side * 26 + Math.cos(w) * 4,
        ty: py - 32 + Math.sin(w * 1.1) * 7,
        ta: aimA - side * 0.35 + Math.sin(w) * 0.12,
        scaleMult: 0.85,
      };
    case 'petal_spiral': {
      const a = time * 1.6 + (i / total) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 44, ty: py - 24 + Math.sin(a) * 20 + Math.sin(w) * 5, ta: a + Math.PI * 0.45, scaleMult: 0.82 };
    }
    case 'wing_fan':
    case 'twin_wing_high': {
      const spread = formation === 'twin_wing_high' ? Math.PI * 1.15 : Math.PI * 0.92;
      const fa = -Math.PI * 0.5 - spread * 0.5 + f * spread;
      const r = (formation === 'twin_wing_high' ? 56 : 48) + Math.sin(w) * 4;
      return { tx: px - side * 10 + Math.cos(fa) * r * 1.15, ty: py - 30 + Math.sin(fa) * r * 0.78, ta: side >= 0 ? fa + 0.6 : fa - 0.6, scaleMult: 0.84 };
    }
    case 'eclipse_crown': {
      const a = time * 0.95 + (cloneIdx / cloneCount) * Math.PI * 2;
      const rx = 58 + rank * 3;
      const ry = 32;
      return { tx: px + Math.cos(a) * rx, ty: py - 34 + Math.sin(a) * ry + Math.cos(w) * 3, ta: Math.atan2(Math.sin(a) * ry, Math.cos(a) * rx) + Math.PI * 0.5, scaleMult: 0.88 };
    }
    case 'carousel': {
      const a = time * (1.8 + rank * 0.25) + (i / total) * Math.PI * 2;
      return { tx: px + Math.cos(a) * (36 + rank * 3), ty: py - 26 + Math.sin(a) * 14 + Math.sin(time * 3 + i) * 5, ta: a + Math.PI * 0.5, scaleMult: 0.86 };
    }
    case 'vertical_ring': {
      const a = time * 1.1 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px - side * 12 + Math.cos(a) * 38, ty: py - 32 + Math.sin(a) * 36, ta: aimA, scaleMult: 0.82 };
    }
    case 'domain_pillars': {
      const a = time * 0.9 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 52, ty: py - 22 + Math.sin(a) * 26, ta: -Math.PI * 0.5, scaleMult: 0.9 };
    }
    case 'solar_halo': {
      const a = -time * 0.85 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 62, ty: py - 32 + Math.sin(a) * 52, ta: a + Math.PI * 0.5, scaleMult: 0.92 };
    }
    case 'side_darts': {
      const offset = (i - (total - 1) * 0.5) * 16;
      return { tx: px - side * 24 + Math.cos(w) * 4, ty: py - 26 + offset, ta: aimA, scaleMult: 0.85 };
    }
    case 'planetary': {
      const a = time * 2.6 + (i / total) * Math.PI * 2;
      const tilt = i % 2 === 0 ? 1 : -1;
      return { tx: px + Math.cos(a) * 46, ty: py - 24 + Math.sin(a) * 16 * tilt, ta: time * 7 * tilt + i, scaleMult: 0.84 };
    }
    case 'saw_ring': {
      const a = time * 3.8 + (i / total) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 52, ty: py - 20 + Math.sin(a) * 24, ta: time * 14 + i, scaleMult: 0.92 };
    }
    case 'rain_crown': {
      const frac = cloneCount === 1 ? 0.5 : cloneIdx / (cloneCount - 1);
      const xOff = (frac - 0.5) * 86;
      return { tx: px + xOff, ty: py - 58 - Math.sin(frac * Math.PI) * 18 + Math.sin(w * 1.4) * 5, ta: Math.PI * 0.5 - (frac - 0.5) * 0.33, scaleMult: 0.84 };
    }
    case 'infinity_loop': {
      const t = time * 2.4 + (i / total) * Math.PI * 2;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      return { tx: px + 58 * (Math.cos(t) / denom), ty: py - 26 + 28 * ((Math.sin(t) * Math.cos(t)) / denom), ta: time * 12 + i, scaleMult: 0.88 };
    }
    case 'spear_rail':
      return { tx: px - side * 20, ty: py - 36 + Math.sin(w) * 6, ta: aimA, scaleMult: 0.9 };
    case 'crescent_guard': {
      const a = -Math.PI * 0.5 + (f - 0.5) * 1.8;
      return { tx: px + Math.cos(a) * 44, ty: py - 24 + Math.sin(a) * 26, ta: a + Math.PI * 0.5, scaleMult: 0.88 };
    }
    case 'twin_cross': {
      const a = -Math.PI * 0.5 + (f - 0.5) * 2.1;
      return { tx: px + Math.cos(a) * 48, ty: py - 30 + Math.sin(a) * 32, ta: a + Math.PI * 0.25, scaleMult: 0.9 };
    }
    case 'dragon_spine': {
      const s = cloneIdx + 1;
      return { tx: px - side * (16 + s * 9), ty: py - 28 - s * 4 + Math.sin(time * 4 - s * 0.9) * 12, ta: aimA + Math.cos(time * 4 - s * 0.9) * 0.25, scaleMult: 0.9 - s * 0.04 };
    }
    case 'heaven_gates': {
      const rowY = cloneIdx < 4 ? -64 : -42;
      const idxInRow = cloneIdx % 4;
      return { tx: px - side * 14 + (idxInRow - 1.5) * 26, ty: py + rowY + Math.sin(w * 1.2) * 4, ta: aimA, scaleMult: 0.88 };
    }
    case 'archer_prism':
    case 'constellation': {
      const a = aimA + Math.PI + (f - 0.5) * 1.5;
      return { tx: px + Math.cos(a) * 42, ty: py - 28 + Math.sin(a) * 28, ta: aimA, scaleMult: 0.82 };
    }
    case 'battery_wings':
      return { tx: px - side * 28 + Math.cos(w) * 3, ty: py - 28 + (f - 0.5) * 46, ta: aimA, scaleMult: 0.84 };
    case 'orbital_rings': {
      const a = time * 1.5 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 58, ty: py - 28 + Math.sin(a) * 34, ta: aimA, scaleMult: 0.86 };
    }
    case 'bell_crown': {
      const a = time * 1.4 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 42, ty: py - 38 + Math.sin(a) * 14, ta: 0, scaleMult: 0.84 };
    }
    case 'fan_wings': {
      const sideSign = cloneIdx % 2 === 0 ? -1 : 1;
      const tier = Math.floor(cloneIdx / 2) + 1;
      return { tx: px + sideSign * (24 + tier * 16), ty: py - 28 - tier * 8 + Math.sin(w) * 6, ta: sideSign * 0.4 + Math.sin(w) * 0.2, scaleMult: 0.88 };
    }
    case 'reaper_orbit': {
      const a = time * 1.9 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 52, ty: py - 24 + Math.sin(a) * 28, ta: a + Math.PI * 0.5, scaleMult: 0.94 };
    }
    case 'taiko_halo': {
      const a = time * 1.2 + (cloneIdx / cloneCount) * Math.PI * 2;
      return { tx: px + Math.cos(a) * 50, ty: py - 36 + Math.sin(a) * 46, ta: a, scaleMult: 0.86 };
    }
    case 'frost_hex': {
      // Crisp hexagonal snowflake star orbit alternating high & low Z-tilt
      const a = -time * 1.5 + (i / total) * Math.PI * 2;
      const r = 46 + (i % 2) * 14;
      return { tx: px + Math.cos(a) * r, ty: py - 28 + Math.sin(a) * 20, ta: a + Math.PI * 0.25, scaleMult: 0.86 };
    }
    case 'lunar_arc': {
      // High silver crescent moon canopy behind hero's crown
      const a = -Math.PI * 0.85 + f * Math.PI * 0.7;
      return { tx: px + Math.cos(a) * 54, ty: py - 26 + Math.sin(a) * 44, ta: aimA, scaleMult: 0.88 };
    }
    case 'sovereign_cross': {
      // Crossed double-tilted royal eclipse ring
      const a = time * 1.35 + (cloneIdx / cloneCount) * Math.PI * 2;
      const diag = cloneIdx % 2 === 0 ? 0.55 : -0.55;
      const lx = Math.cos(a) * 62;
      const ly = Math.sin(a) * 28;
      return {
        tx: px + lx * Math.cos(diag) - ly * Math.sin(diag),
        ty: py - 32 + lx * Math.sin(diag) + ly * Math.cos(diag),
        ta: a + diag,
        scaleMult: 0.92,
      };
    }
  }
}

// ==================== HIGH-DETAIL ANIME VFX PRIMITIVES (ZERO SHADOWBLUR, ZERO FLAT LINES!) ====================

/**
 * Draws a razor-sharp tapered crescent blade polygon (thick belly tapering to needle tips)
 * like Ufotable / Demon Slayer / Bleach Bankai slash smears — NEVER a flat uniform stroke arc!
 */
export function drawTaperedCrescent(
  ctx: CanvasRenderingContext2D,
  radius: number,
  startAngle: number,
  endAngle: number,
  thickness: number,
  outerBias: number, // shift inner arc slightly forward for curved sword wave silhouette
  fillStyle: string,
  segs = 18
) {
  const span = endAngle - startAngle;
  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  // Outer sweeping edge
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const a = startAngle + span * f;
    const swell = Math.sin(f * Math.PI);
    const r = radius + thickness * 0.42 * swell;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  // Inner concave return edge
  for (let i = segs; i >= 0; i--) {
    const f = i / segs;
    const a = startAngle + span * f;
    const swell = Math.pow(Math.sin(f * Math.PI), 0.72);
    const r = Math.max(2, radius - thickness * (0.68 + outerBias) * swell);
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
}

/**
 * Draws a buttery-smooth tapered polygon ribbon from a circular ring buffer
 * (zero GC allocations — uses module scratch buffers). Ideal for floating weapon trails & projectile wakes.
 */
export function drawTaperedRibbon(
  ctx: CanvasRenderingContext2D,
  trailX: Float32Array,
  trailY: Float32Array,
  head: number,
  count: number,
  capacity: number,
  maxWidth: number,
  outerColor: string,
  coreColor: string,
  alpha: number
) {
  if (count < 2) return;
  const n = Math.min(count, SCRATCH_X.length);
  const oldest = (head - n + capacity) % capacity;
  for (let i = 0; i < n; i++) {
    const idx = (oldest + i) % capacity;
    SCRATCH_X[i] = trailX[idx];
    SCRATCH_Y[i] = trailY[idx];
  }
  for (let i = 0; i < n; i++) {
    const prev = Math.max(0, i - 1);
    const next = Math.min(n - 1, i + 1);
    const tx = SCRATCH_X[next] - SCRATCH_X[prev];
    const ty = SCRATCH_Y[next] - SCRATCH_Y[prev];
    const len = Math.hypot(tx, ty) || 1;
    SCRATCH_NX[i] = -ty / len;
    SCRATCH_NY[i] = tx / len;
  }

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Outer luminous energy silk body
  ctx.globalAlpha = alpha * 0.65;
  ctx.fillStyle = outerColor;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const frac = i / (n - 1);
    const w = maxWidth * Math.pow(frac, 0.85);
    if (i === 0) ctx.moveTo(SCRATCH_X[i] + SCRATCH_NX[i] * w, SCRATCH_Y[i] + SCRATCH_NY[i] * w);
    else ctx.lineTo(SCRATCH_X[i] + SCRATCH_NX[i] * w, SCRATCH_Y[i] + SCRATCH_NY[i] * w);
  }
  for (let i = n - 1; i >= 0; i--) {
    const frac = i / (n - 1);
    const w = maxWidth * Math.pow(frac, 0.85);
    ctx.lineTo(SCRATCH_X[i] - SCRATCH_NX[i] * w, SCRATCH_Y[i] - SCRATCH_NY[i] * w);
  }
  ctx.closePath();
  ctx.fill();

  // Razor-bright inner core thread
  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = coreColor;
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const frac = i / (n - 1);
    const w = maxWidth * 0.36 * Math.pow(frac, 1.15);
    if (i === 0) ctx.moveTo(SCRATCH_X[i] + SCRATCH_NX[i] * w, SCRATCH_Y[i] + SCRATCH_NY[i] * w);
    else ctx.lineTo(SCRATCH_X[i] + SCRATCH_NX[i] * w, SCRATCH_Y[i] + SCRATCH_NY[i] * w);
  }
  for (let i = n - 1; i >= 0; i--) {
    const frac = i / (n - 1);
    const w = maxWidth * 0.36 * Math.pow(frac, 1.15);
    ctx.lineTo(SCRATCH_X[i] - SCRATCH_NX[i] * w, SCRATCH_Y[i] - SCRATCH_NY[i] * w);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * Draws a colossal Donghua Xianxia blood-moon eclipse & Bagua sword-array backdrop
 * behind the hero during Ultimate ("Tsukuyomi Cleave").
 */
export function drawTsukuyomiEclipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  t: number
) {
  const easeOut = 1 - Math.pow(1 - t, 3);
  const fade = Math.min(1, t * 2.4) * Math.min(1, (1 - t) * 5.0 + 0.2);
  const r = radius * (0.72 + (1 - easeOut) * 0.38);

  ctx.save();
  ctx.translate(cx, cy);

  // Deep crimson eclipse wash
  ctx.globalAlpha = fade * 0.36;
  ctx.fillStyle = '#4c0519';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.42, 0, Math.PI * 2);
  ctx.fill();

  // Blazing corona rim (additive)
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade * 0.72;
  ctx.strokeStyle = '#f43f5e';
  ctx.lineWidth = Math.max(4, r * 0.09 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = Math.max(2, r * 0.032 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.66, 0, Math.PI * 2);
  ctx.stroke();

  // Rotating Bagua trigram bars around outer ring
  ctx.save();
  ctx.rotate((1 - t) * 1.6);
  ctx.strokeStyle = '#fde68a';
  ctx.globalAlpha = fade * 0.82;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.lineWidth = Math.max(2, r * 0.016);
    for (let bar = 0; bar < 3; bar++) {
      const y = -r * (0.82 + bar * 0.048);
      const broken = ((i >> bar) & 1) === 1;
      ctx.beginPath();
      if (broken) {
        ctx.moveTo(-r * 0.09, y);
        ctx.lineTo(-r * 0.018, y);
        ctx.moveTo(r * 0.018, y);
        ctx.lineTo(r * 0.09, y);
      } else {
        ctx.moveTo(-r * 0.09, y);
        ctx.lineTo(r * 0.09, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();

  // Obsidian eclipsed moon disc cutting out the center
  ctx.globalCompositeOperation = 'source-over';
  ctx.globalAlpha = fade * 0.82;
  ctx.fillStyle = '#09060f';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.59, 0, Math.PI * 2);
  ctx.fill();

  // Sweeping counter-rotating golden-crimson sword array arcs
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade * 0.88;
  for (let k = 0; k < 3; k++) {
    const spin = (1 - t) * (k % 2 === 0 ? 4.2 : -3.4) + (k * Math.PI * 2) / 3;
    drawTaperedCrescent(ctx, r * (0.72 + k * 0.14), spin, spin + Math.PI * 0.9, 12 * t + 3, 0.12, k === 1 ? '#fde047' : '#f43f5e', 16);
    drawTaperedCrescent(ctx, r * (0.76 + k * 0.14), spin + 0.14, spin + Math.PI * 0.78, 4.5 * t + 1, -0.06, '#ffffff', 12);
  }

  // Radiant golden cross flare at eclipse peak
  drawStarFlare(ctx, 0, 0, r * 0.65 * Math.pow(t, 0.6), '#fde047', (1 - t) * 1.1);
  drawStarFlare(ctx, 0, 0, r * 0.38 * Math.pow(t, 0.5), '#ffffff', 0);

  ctx.restore();
}

/** Draws a crisp 4-point anime diamond star glint flare */
export function drawStarFlare(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  angle = 0
) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const inner = size * 0.18;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? (i % 4 === 0 ? size : size * 0.72) : inner;
    const lx = Math.cos(a) * r;
    const ly = Math.sin(a) * r;
    const rx = x + lx * c - ly * s;
    const ry = y + lx * s + ly * c;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.closePath();
  ctx.fill();
}

/** Draws a detailed 5-petal sakura blossom */
function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  color: string,
  tipColor: string
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const px = (lx: number, ly: number) => x + lx * cos - ly * sin;
  const py = (lx: number, ly: number) => y + lx * sin + ly * cos;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(px(-size, 0), py(-size, 0));
  ctx.quadraticCurveTo(px(-size * 0.1, -size * 0.65), py(-size * 0.1, -size * 0.65), px(size, -size * 0.34), py(size, -size * 0.34));
  ctx.lineTo(px(size * 0.68, 0), py(size * 0.68, 0));
  ctx.lineTo(px(size, size * 0.34), py(size, size * 0.34));
  ctx.quadraticCurveTo(px(-size * 0.1, size * 0.65), py(-size * 0.1, size * 0.65), px(-size, 0), py(-size, 0));
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = tipColor;
  ctx.beginPath();
  ctx.arc(px(-size * 0.2, 0), py(-size * 0.2, 0), Math.max(1, size * 0.28), 0, Math.PI * 2);
  ctx.fill();
}

/** Draws a multi-layered ornate arcane magic circle (double rune bands, hexagram/octagram star, cardinal diamonds) */
export function drawOrnateMagicCircle(
  ctx: CanvasRenderingContext2D,
  radius: number,
  rot: number,
  primary: string,
  accent: string,
  alpha: number,
  starPoints = 6
) {
  ctx.globalAlpha = alpha * 0.16;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = alpha;
  // Outer thick & thin concentric seal rings
  ctx.strokeStyle = primary;
  ctx.lineWidth = Math.max(2, radius * 0.065);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.2, radius * 0.03);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.87, 0, Math.PI * 2);
  ctx.stroke();

  // Segmented rune arc ticks around band
  const ticks = starPoints * 2;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, radius * 0.032);
  for (let i = 0; i < ticks; i++) {
    const a = rot + (i / ticks) * Math.PI * 2;
    const r0 = radius * 0.88;
    const r1 = radius * 0.99;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }

  // Dual overlapping inscribed star polygons
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.4, radius * 0.038);
  for (let pass = 0; pass < 2; pass++) {
    const r = radius * 0.82;
    ctx.beginPath();
    const half = Math.max(3, Math.floor(starPoints / 2));
    for (let k = 0; k <= half; k++) {
      const a = -rot * 1.4 + (pass * Math.PI) / half + (k / half) * Math.PI * 2;
      const sx = Math.cos(a) * r;
      const sy = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Cardinal glowing diamond anchors on outer ring
  for (let i = 0; i < 4; i++) {
    const a = rot * 0.8 + (i * Math.PI) / 2;
    drawStarFlare(ctx, Math.cos(a) * radius, Math.sin(a) * radius, Math.max(4, radius * 0.16), '#ffffff', a);
  }

  // Inner seal ring & bright core dot
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, radius * 0.026);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.44, 0, Math.PI * 2);
  ctx.stroke();
}

/** Draws a branching anime lightning bolt with outer colored bloom + bright white spine */
function drawLightningBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  jitter: number,
  segs: number,
  seed: number,
  outerColor: string,
  width: number
) {
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const off = i === 0 || i === segs ? 0 : Math.sin(i * 4.7 + seed * 11.3) * jitter * (1 - Math.abs(f - 0.5) * 0.6);
    SCRATCH_X[i] = x0 + dx * f + nx * off;
    SCRATCH_Y[i] = y0 + dy * f + ny * off;
  }

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = width * 2.4;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    if (i === 0) ctx.moveTo(SCRATCH_X[i], SCRATCH_Y[i]);
    else ctx.lineTo(SCRATCH_X[i], SCRATCH_Y[i]);
  }
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, width * 0.9);
  ctx.stroke();

  // Two crisp side fork branches off mid-segments
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = Math.max(1, width * 1.1);
  const b1 = Math.max(1, Math.floor(segs * 0.35));
  const b2 = Math.max(1, Math.floor(segs * 0.65));
  for (const idx of [b1, b2]) {
    const side = (idx + Math.round(seed)) % 2 === 0 ? 1 : -1;
    const bx = SCRATCH_X[idx];
    const by = SCRATCH_Y[idx];
    const ex = bx + dx * 0.14 + nx * jitter * 1.6 * side;
    const ey = by + dy * 0.14 + ny * jitter * 1.6 * side;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo((bx + ex) * 0.5 + nx * jitter * 0.45 * side, (by + ey) * 0.5 + ny * jitter * 0.45 * side);
    ctx.lineTo(ex, ey);
    ctx.stroke();
  }
}

/**
 * Draws a tapered, flowing polygon ribbon ("hagoromo") behind Akari!
 */
export function drawCelestialRibbons(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  vx: number,
  vy: number,
  time: number,
  primaryColor: string,
  secondaryColor: string,
  rank: number,
  attacking: boolean
) {
  const segs = 10;
  const len = 46 + rank * 7 + (attacking ? 14 : 0);
  const driftX = -vx * 0.095;
  const driftY = -vy * 0.065;
  const baseW = (6.2 + rank * 0.9) * (attacking ? 1.25 : 1);

  ctx.save();
  for (const side of [-1, 1]) {
    const startX = px + side * 11;
    const startY = py - 24;
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const sway = Math.sin(time * (3.6 + rank * 0.35) - t * 4.2 + side) * (8 + t * 14);
      const lift = -Math.sin(t * Math.PI * 0.85) * 16 + t * 8;
      SCRATCH_X[s] = startX + side * (t * len * 0.84) + driftX * t + sway * 0.58;
      SCRATCH_Y[s] = startY + lift + driftY * t + Math.cos(time * 3.1 - t * 3.8 + side) * (4 + t * 8);
    }

    // Outer soft aura silk wash
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = primaryColor;
    ctx.globalAlpha = 0.18 + rank * 0.03 + (attacking ? 0.14 : 0);
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const w = baseW * 1.48 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95 + 0.12) * (1 - t * 0.62);
      if (s === 0) ctx.moveTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
      else ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
    }
    for (let s = segs; s >= 0; s--) {
      const t = s / segs;
      const w = baseW * 1.48 * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95 + 0.12) * (1 - t * 0.62);
      ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s] + w);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Tapered silk ribbon polygon
    ctx.fillStyle = primaryColor;
    ctx.globalAlpha = 0.44 + rank * 0.05 + (attacking ? 0.16 : 0);
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const w = baseW * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95 + 0.12) * (1 - t * 0.65);
      if (s === 0) ctx.moveTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
      else ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
    }
    for (let s = segs; s >= 0; s--) {
      const t = s / segs;
      const w = baseW * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95 + 0.12) * (1 - t * 0.65);
      ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s] + w);
    }
    ctx.closePath();
    ctx.fill();

    // Antique-gold Xianxia hem border on top edge for higher rarity ribbons
    if (rank >= 2) {
      ctx.strokeStyle = rank >= 4 ? '#fde047' : '#f3d18d';
      ctx.globalAlpha = 0.52 + rank * 0.05;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const w = baseW * Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.95 + 0.12) * (1 - t * 0.65);
        if (s === 0) ctx.moveTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
        else ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s] - w);
      }
      ctx.stroke();
    }

    // Inner bright silk core thread (additive shimmer)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = secondaryColor;
    ctx.globalAlpha = 0.78 + rank * 0.04;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      if (s === 0) ctx.moveTo(SCRATCH_X[s], SCRATCH_Y[s]);
      else ctx.lineTo(SCRATCH_X[s], SCRATCH_Y[s]);
    }
    ctx.stroke();

    // Glowing tip spark diamond
    drawStarFlare(ctx, SCRATCH_X[segs], SCRATCH_Y[segs], attacking ? 7 : 4.5, '#fef9c3', time * 3.4);
    ctx.restore();
  }
  ctx.restore();
}

export function drawRisingAuraWisps(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  time: number,
  color: string,
  accent: string,
  rank: number
) {
  const strands = Math.min(5, 2 + Math.floor((rank + 1) / 2));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < strands; i++) {
    const phase = (time * 0.85 + i / strands) % 1;
    const h = phase * (48 + rank * 10);
    const a = time * 4.2 + (i / strands) * Math.PI * 2 + phase * 3.9;
    const r = (24 + rank * 4.2) * (1 - phase * 0.42);
    const x = px + Math.cos(a) * r;
    const y = py + 2 - h;
    // Trailing helical comet tail
    const pa = a - 0.55;
    const pr = r * 1.08;
    const tx = px + Math.cos(pa) * pr;
    const ty = y + 10;
    const alpha = Math.sin(phase * Math.PI) * (0.42 + rank * 0.08);
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = i % 2 === 0 ? color : accent;
    ctx.lineWidth = Math.max(1.2, (1 - phase) * (2.6 + rank * 0.45));
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.globalAlpha = alpha;
    drawStarFlare(ctx, x, y, 2.8 + (1 - phase) * (2.6 + rank * 0.55), i % 2 === 0 ? color : '#fef9c3', phase * 4.2);
  }
  ctx.restore();
}

/**
 * Helper to draw an organic tapered tentacle polygon using scratch buffers (zero GC!).
 */
function drawTaperedTentaclePoly(
  ctx: CanvasRenderingContext2D,
  segs: number,
  baseWidth: number,
  tipWidth: number,
  fillStyle: string
) {
  for (let i = 0; i <= segs; i++) {
    const prev = Math.max(0, i - 1);
    const next = Math.min(segs, i + 1);
    const tx = SCRATCH_X[next] - SCRATCH_X[prev];
    const ty = SCRATCH_Y[next] - SCRATCH_Y[prev];
    const len = Math.hypot(tx, ty) || 1;
    SCRATCH_NX[i] = -ty / len;
    SCRATCH_NY[i] = tx / len;
  }

  ctx.fillStyle = fillStyle;
  ctx.beginPath();
  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    const bulge = 1 + Math.sin(f * Math.PI * 3) * 0.14;
    const w = (baseWidth * (1 - f) + tipWidth * f) * bulge;
    const x = SCRATCH_X[i] + SCRATCH_NX[i] * w;
    const y = SCRATCH_Y[i] + SCRATCH_NY[i] * w;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const f = i / segs;
    const bulge = 1 + Math.sin(f * Math.PI * 3) * 0.14;
    const w = (baseWidth * (1 - f) + tipWidth * f) * bulge;
    ctx.lineTo(SCRATCH_X[i] - SCRATCH_NX[i] * w, SCRATCH_Y[i] - SCRATCH_NY[i] * w);
  }
  ctx.closePath();
  ctx.fill();
}

// ==================== BESPOKE HIGH-DETAIL SAKUGA FX FOR ALL 30 WEAPONS ====================
export function drawSakugaEffect(
  ctx: CanvasRenderingContext2D,
  fxStyle: SakugaFxStyle,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number, // 1.0 -> 0.0 remaining life ratio
  primary: string,
  secondary: string,
  intensity: number
) {
  const inv = 1 - t;
  const alpha = Math.pow(t, 0.58);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  switch (fxStyle) {
    case 'wind_iai': {
      const r = radius * (0.9 + inv * 0.22);
      const thick = (24 + intensity * 2.5) * t;
      // Sumi-e ink shadow back
      drawTaperedCrescent(ctx, r - 4, -1.25, 1.25, thick * 1.18, 0.15, '#090b14', 18);
      // Vivid wind aura wave
      drawTaperedCrescent(ctx, r, -1.22, 1.22, thick, 0.08, primary, 18);
      // White razor leading edge
      drawTaperedCrescent(ctx, r + 5, -1.08, 1.08, thick * 0.36, -0.2, '#ffffff', 16);
      // Secondary trailing sonic ribbon
      ctx.globalAlpha = alpha * 0.55;
      drawTaperedCrescent(ctx, r - 18 - inv * 12, -1.35, 0.9, thick * 0.28, 0, secondary, 14);
      // Iai diamond speed flash slicing through center
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.moveTo(-radius * 0.18, 0);
      ctx.lineTo(radius * 0.55, -5.5 * t);
      ctx.lineTo(radius * 1.48, 0);
      ctx.lineTo(radius * 0.55, 5.5 * t);
      ctx.closePath();
      ctx.fill();
      drawStarFlare(ctx, r + 4, 0, 12 * t + 3, '#ffffff', inv * 2);
      break;
    }

    case 'sakura_waltz': {
      const r = radius * (0.86 + inv * 0.24);
      const thick = (26 + intensity * 3) * t;
      drawTaperedCrescent(ctx, r - 3, -1.35 + inv * 0.45, 1.35 + inv * 0.45, thick * 1.15, 0.1, '#4c0519', 18);
      drawTaperedCrescent(ctx, r, -1.32 + inv * 0.45, 1.32 + inv * 0.45, thick, 0.05, primary, 18);
      drawTaperedCrescent(ctx, r + 4, -1.1 + inv * 0.45, 1.1 + inv * 0.45, thick * 0.42, -0.15, '#fff1f2', 16);
      drawTaperedCrescent(ctx, r - 16, -1.55 + inv * 0.65, 0.95 + inv * 0.65, thick * 0.34, 0, secondary, 14);
      // Swirling notched sakura petals around the blade arc!
      for (let p = 0; p < 8; p++) {
        const pa = -1.25 + (p / 7) * 2.5 + inv * 0.7;
        const pr = r + Math.sin(p * 2.7 + inv * 6) * 22;
        drawSakuraPetal(
          ctx,
          Math.cos(pa) * pr,
          Math.sin(pa) * pr,
          5.5 * t + 2.5,
          pa + inv * 5.2,
          p % 2 === 0 ? '#fda4af' : '#fff1f2',
          '#e11d48'
        );
      }
      drawStarFlare(ctx, Math.cos(0.4) * r, Math.sin(0.4) * r, 11 * t + 2, '#fde047', inv * 3);
      break;
    }

    case 'raikiri_zigzag': {
      const r = radius * (0.9 + inv * 0.18);
      const thick = (24 + intensity * 2.5) * t;
      drawTaperedCrescent(ctx, r - 3, -1.25, 1.25, thick * 1.15, 0.12, '#0c4a6e', 16);
      drawTaperedCrescent(ctx, r, -1.22, 1.22, thick * 0.92, 0.08, primary, 16);
      drawTaperedCrescent(ctx, r + 4, -1.05, 1.05, thick * 0.34, -0.15, '#ffffff', 14);
      // Branching lightning arcs leaping across the arc!
      drawLightningBolt(
        ctx,
        Math.cos(-1.15) * r, Math.sin(-1.15) * r,
        Math.cos(1.15) * r, Math.sin(1.15) * r,
        16 * t + 4, 8, inv * 12, secondary, 3.2 * t + 1
      );
      drawLightningBolt(
        ctx,
        Math.cos(-0.8) * (r + 14), Math.sin(-0.8) * (r + 14),
        Math.cos(0.95) * (r + 18), Math.sin(0.95) * (r + 18),
        12 * t + 3, 6, inv * 19 + 4, '#38bdf8', 2.2 * t + 0.6
      );
      drawStarFlare(ctx, r + 8, 0, 14 * t + 4, '#fef08a', inv * 5);
      break;
    }

    case 'dragon_flame': {
      const r = radius * (0.92 + inv * 0.24);
      const thick = (34 + intensity * 4) * t;
      // Dark ember scorch rim
      drawTaperedCrescent(ctx, r - 6, -1.45, 1.45, thick * 1.28, 0.18, '#450a0a', 20);
      // Outer crimson fire body
      drawTaperedCrescent(ctx, r - 2, -1.4, 1.4, thick * 1.05, 0.12, '#dc2626', 20);
      // Molten orange flame band
      drawTaperedCrescent(ctx, r + 2, -1.28, 1.28, thick * 0.72, 0.04, '#f97316', 18);
      // Incandescent yellow-white solar core
      drawTaperedCrescent(ctx, r + 6, -1.12, 1.12, thick * 0.36, -0.1, '#fef08a', 16);
      // Lick-up flame tongues radiating off the crest!
      for (let i = 0; i < 9; i++) {
        const a = -1.28 + (i / 8) * 2.56;
        const fx = Math.cos(a) * (r + 8);
        const fy = Math.sin(a) * (r + 8);
        const fl = (16 + (i % 3) * 10 + inv * 24) * t;
        ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fef08a';
        ctx.beginPath();
        ctx.moveTo(fx - Math.sin(a) * 6 * t, fy + Math.cos(a) * 6 * t);
        ctx.lineTo(fx + Math.cos(a + 0.18) * fl, fy + Math.sin(a + 0.18) * fl);
        ctx.lineTo(fx + Math.sin(a) * 6 * t, fy - Math.cos(a) * 6 * t);
        ctx.closePath();
        ctx.fill();
      }
      // Blazing diamond embers
      for (let i = 0; i < 6; i++) {
        const a = -1.1 + (i / 5) * 2.2;
        const dr = r + 18 + inv * 44;
        drawStarFlare(ctx, Math.cos(a) * dr, Math.sin(a) * dr, 6.5 * t + 2, i % 2 === 0 ? '#fef9c3' : '#fb923c', inv * 4);
      }
      break;
    }

    case 'blood_moon_rift': {
      const r = radius * (0.9 + inv * 0.28);
      const thick = (40 + intensity * 5) * t;
      // Obsidian blood-ink smear
      drawTaperedCrescent(ctx, r - 6, -1.55, 1.55, thick * 1.24, 0.2, '#2a0210', 22);
      // Crimson eclipse wave
      drawTaperedCrescent(ctx, r, -1.48, 1.48, thick * 0.96, 0.1, '#e11d48', 22);
      // Bright rose aura
      drawTaperedCrescent(ctx, r + 4, -1.36, 1.36, thick * 0.56, 0, '#fb7185', 20);
      // Golden divine crescent edge
      drawTaperedCrescent(ctx, r + 8, -1.24, 1.24, thick * 0.28, -0.15, '#fde047', 18);
      // White dimensional space-cut razor lance
      ctx.fillStyle = '#09090f';
      ctx.beginPath();
      ctx.moveTo(-radius * 0.38, 0);
      ctx.lineTo(radius * 0.62, -19 * t);
      ctx.lineTo(radius * 1.66, 0);
      ctx.lineTo(radius * 0.62, 19 * t);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-radius * 0.28, 0);
      ctx.lineTo(radius * 0.6, -11 * t);
      ctx.lineTo(radius * 1.54, 0);
      ctx.lineTo(radius * 0.6, 11 * t);
      ctx.closePath();
      ctx.fill();
      // Floating eclipse crystal shards
      for (let i = 0; i < 6; i++) {
        const a = -1.25 + (i / 5) * 2.5;
        const d = r + 18 + inv * 48;
        drawStarFlare(ctx, Math.cos(a) * d, Math.sin(a) * d, 9 * t + 2.5, i % 2 === 0 ? '#fde047' : '#fda4af', a + inv * 3);
      }
      break;
    }

    case 'frost_crystal': {
      const r = radius * (0.48 + inv * 0.78);
      ctx.rotate(inv * 1.4);
      // Soft radial ice wash
      ctx.globalAlpha = alpha * 0.2;
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      // 6 tapered crystalline spear petals
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const nx = -sa;
        const ny = ca;
        ctx.fillStyle = i % 2 === 0 ? primary : '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(nx * 5 * t, ny * 5 * t);
        ctx.lineTo(ca * r * 0.58 + nx * 13 * t, sa * r * 0.58 + ny * 13 * t);
        ctx.lineTo(ca * r * 1.12, sa * r * 1.12);
        ctx.lineTo(ca * r * 0.58 - nx * 13 * t, sa * r * 0.58 - ny * 13 * t);
        ctx.lineTo(-nx * 5 * t, -ny * 5 * t);
        ctx.closePath();
        ctx.fill();
        // Crisp white crystal ridge
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ca * r * 0.56 + nx * 3.5 * t, sa * r * 0.56 + ny * 3.5 * t);
        ctx.lineTo(ca * r * 1.06, sa * r * 1.06);
        ctx.lineTo(ca * r * 0.56 - nx * 1.5 * t, sa * r * 0.56 - ny * 1.5 * t);
        ctx.closePath();
        ctx.fill();
      }
      drawStarFlare(ctx, 0, 0, r * 0.42, '#ffffff', inv * 2.2);
      break;
    }

    case 'solar_decree': {
      const r = radius * (0.48 + inv * 0.72);
      drawOrnateMagicCircle(ctx, r * 0.88, inv * 1.8, primary, '#fde047', alpha, 8);
      // 12 flaming tapered solar spear rays
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + inv * 1.1;
        const len = i % 2 === 0 ? r * 1.55 : r * 1.18;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.11) * r * 0.62, Math.sin(a - 0.11) * r * 0.62);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.11) * r * 0.62, Math.sin(a + 0.11) * r * 0.62);
        ctx.closePath();
        ctx.fill();
      }
      drawStarFlare(ctx, 0, 0, r * 0.5, '#ffffff', -inv * 2);
      break;
    }

    case 'tidal_wave': {
      const r = radius * (0.85 + inv * 0.25);
      const thick = (32 + intensity * 3) * t;
      drawTaperedCrescent(ctx, r - 4, -1.28, 1.28, thick * 1.18, 0.12, '#0c4a6e', 18);
      drawTaperedCrescent(ctx, r, -1.25, 1.25, thick, 0.08, '#0284c7', 18);
      drawTaperedCrescent(ctx, r + 4, -1.14, 1.14, thick * 0.58, 0, '#7dd3fc', 16);
      drawTaperedCrescent(ctx, r + 7, -1.0, 1.0, thick * 0.26, -0.15, '#f0f9ff', 14);
      // Hokusai cresting foam curl claws along edge
      for (let c = 0; c < 6; c++) {
        const a = -1.1 + (c / 5) * 2.2;
        const fx = Math.cos(a) * (r + 14 + inv * 12);
        const fy = Math.sin(a) * (r + 14 + inv * 12);
        ctx.fillStyle = '#f0f9ff';
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.quadraticCurveTo(fx + Math.cos(a - 0.5) * 14 * t, fy + Math.sin(a - 0.5) * 14 * t, fx + Math.cos(a + 0.25) * 18 * t, fy + Math.sin(a + 0.25) * 18 * t);
        ctx.lineTo(fx + Math.cos(a + 0.8) * 6 * t, fy + Math.sin(a + 0.8) * 6 * t);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'void_singularity': {
      const r = radius * (1.0 - inv * 0.22);
      ctx.rotate(-inv * 4.5);
      // Deep violet gravitational halo
      ctx.globalAlpha = alpha * 0.3;
      ctx.fillStyle = '#581c87';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      // Swirling tapered gravity crescent arms
      for (let s = 0; s < 3; s++) {
        const baseA = (s / 3) * Math.PI * 2;
        drawTaperedCrescent(ctx, r * 0.78, baseA, baseA + 1.55, 18 * t, 0.1, s === 0 ? '#e879f9' : '#7c3aed', 12);
      }
      // Event horizon black core
      ctx.fillStyle = '#090218';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.5, 3.2 * t);
      ctx.stroke();
      drawStarFlare(ctx, r * 0.42, 0, 10 * t, '#f5d0fe', inv * 4);
      break;
    }

    case 'storm_dragon': {
      const len = radius * (0.92 + inv * 0.34);
      const segs = 16;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        SCRATCH_X[i] = f * len;
        SCRATCH_Y[i] = Math.sin(f * Math.PI * 3.8 - inv * 13) * (26 * (1 - f * 0.25));
      }
      drawTaperedTentaclePoly(ctx, segs, 14 * t, 4 * t, '#0e7490');
      drawTaperedTentaclePoly(ctx, segs, 8.5 * t, 2.5 * t, '#22d3ee');
      drawTaperedTentaclePoly(ctx, segs, 3.6 * t, 1.2 * t, '#fef08a');
      // Glowing dragon head spear flare
      drawStarFlare(ctx, len + 8, SCRATCH_Y[segs], 18 * t + 4, '#ffffff', inv * 3);
      drawLightningBolt(ctx, 10, 0, len, SCRATCH_Y[segs], 18 * t, 7, inv * 10, '#fef08a', 2.4 * t);
      break;
    }

    case 'heaven_laser':
    case 'railgun_beam': {
      drawZoltraakBeam(
        ctx,
        0,
        0,
        0,
        radius * (fxStyle === 'railgun_beam' ? 1.1 : 1.38),
        (fxStyle === 'railgun_beam' ? 20 : 26) * t + 4,
        t,
        primary,
        secondary,
        '#fde047'
      );
      break;
    }

    case 'raijin_tomoe': {
      const r = radius * (0.45 + inv * 0.65);
      drawOrnateMagicCircle(ctx, r * 0.72, inv * 2.4, '#3b82f6', '#fde047', alpha, 6);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + inv * 0.6;
        drawLightningBolt(
          ctx,
          Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3,
          Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35,
          12 * t, 5, inv * 15 + i * 3, '#fde047', 2.8 * t
        );
      }
      break;
    }

    case 'reaper_guillotine': {
      const r = radius * (0.8 + inv * 0.25);
      const thick = (32 + intensity * 3) * t;
      ctx.rotate(inv * 5.2);
      drawTaperedCrescent(ctx, r - 4, -0.2, Math.PI * 1.48, thick * 1.18, 0.14, '#2e1065', 22);
      drawTaperedCrescent(ctx, r, 0, Math.PI * 1.44, thick * 0.88, 0.08, '#9333ea', 22);
      drawTaperedCrescent(ctx, r + 5, 0.12, Math.PI * 1.36, thick * 0.36, -0.1, '#f5d0fe', 18);
      drawStarFlare(ctx, Math.cos(Math.PI * 1.44) * r, Math.sin(Math.PI * 1.44) * r, 14 * t + 3, '#ffffff', inv * 4);
      break;
    }

    case 'eclipse_sovereign': {
      const r = radius * (0.45 + inv * 0.7);
      drawOrnateMagicCircle(ctx, r, inv * 1.8, '#e11d48', '#fde047', alpha, 8);
      // Crossed golden eclipse orbital rings
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = Math.max(1.8, 5 * t);
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.22, r * 0.44, 0.55 + inv, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.22, r * 0.44, -0.55 + inv, 0, Math.PI * 2);
      ctx.stroke();
      drawStarFlare(ctx, 0, 0, r * 0.42, '#ffffff', inv * 3);
      break;
    }

    case 'infinity_mirror': {
      const r = radius * 0.78;
      ctx.rotate(inv * 2.8);
      drawOrnateMagicCircle(ctx, r * 0.65, -inv * 2.2, primary, secondary, alpha * 0.75, 6);
      drawTaperedCrescent(ctx, r * 0.82, -1.35, 1.35, 16 * t, 0.1, primary, 14);
      drawTaperedCrescent(ctx, r * 0.82, Math.PI - 1.35, Math.PI + 1.35, 16 * t, 0.1, '#ffffff', 14);
      break;
    }

    case 'bamboo_cone': {
      // Tapered razor spear + triple bamboo wind shock cones
      const len = radius * (0.95 + inv * 0.28);
      ctx.fillStyle = primary;
      ctx.beginPath();
      ctx.moveTo(-14, -14 * t);
      ctx.lineTo(len, 0);
      ctx.lineTo(-14, 14 * t);
      ctx.lineTo(4, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-4, -5 * t);
      ctx.lineTo(len * 0.96, 0);
      ctx.lineTo(-4, 5 * t);
      ctx.closePath();
      ctx.fill();
      for (let k = 0; k < 3; k++) {
        const rx = 20 + k * 28 + inv * 32;
        const ry = (16 + k * 9) * (0.75 + inv * 0.45);
        ctx.strokeStyle = k === 0 ? '#ffffff' : primary;
        ctx.lineWidth = Math.max(1.2, (4.8 - k) * t);
        ctx.beginPath();
        ctx.ellipse(rx, 0, Math.max(2, 7 * t), ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'steel_sonic': {
      // Twin Mach shock-chevrons breaking forward with steel glint sparks
      const len = radius * (0.8 + inv * 0.55);
      for (let k = 0; k < 3; k++) {
        const ox = len * (0.45 + k * 0.24);
        const span = (18 + k * 12) * t + 6;
        ctx.strokeStyle = k === 0 ? '#ffffff' : k === 1 ? primary : secondary;
        ctx.lineWidth = Math.max(1.6, (5.5 - k * 1.4) * t);
        ctx.beginPath();
        ctx.moveTo(ox - span * 0.72, -span);
        ctx.lineTo(ox + 10, 0);
        ctx.lineTo(ox - span * 0.72, span);
        ctx.stroke();
      }
      drawStarFlare(ctx, len * 0.85, 0, 12 * t + 2, '#ffffff', 0.25);
      break;
    }

    case 'gale_seal': {
      // Swirling paper talismans dancing inside a brisk emerald-cyan cyclone
      const r = radius * (0.55 + inv * 0.62);
      for (let k = 0; k < 3; k++) {
        const a = inv * 5.2 + (k * Math.PI * 2) / 3;
        drawTaperedCrescent(ctx, r * (0.6 + k * 0.14), a, a + 1.5, 8 * t + 1.5, 0.08, k % 2 === 0 ? primary : secondary, 10);
      }
      for (let p = 0; p < 5; p++) {
        const pa = -inv * 4.4 + (p / 5) * Math.PI * 2;
        ctx.save();
        ctx.translate(Math.cos(pa) * r * 0.88, Math.sin(pa) * r * 0.88);
        ctx.rotate(pa + inv * 6);
        ctx.fillStyle = '#090b12';
        ctx.fillRect(-6, -4, 12, 8);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-5, -3, 10, 6);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-2, -1, 4, 2);
        ctx.restore();
      }
      break;
    }

    case 'fire_gate': {
      // Triple concentric flame seal gate rings blazing forward
      const r = radius * (0.55 + inv * 0.55);
      for (let k = 0; k < 3; k++) {
        const ox = k * 14 + inv * 18;
        ctx.save();
        ctx.translate(ox, 0);
        ctx.scale(0.38, 1.0);
        ctx.strokeStyle = k === 0 ? '#fde047' : k === 1 ? primary : '#dc2626';
        ctx.lineWidth = Math.max(1.8, (5.5 - k) * t);
        ctx.beginPath();
        ctx.arc(0, 0, r * (0.72 + k * 0.22), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      for (let s = 0; s < 6; s++) {
        const sy = (s - 2.5) * 14;
        const fx = 10 + inv * 48 + (s % 2) * 14;
        drawStarFlare(ctx, fx, sy, 6 * t + 1.5, s % 2 === 0 ? '#fef08a' : '#fb923c', inv * 4);
      }
      break;
    }

    case 'thunder_rods': {
      // Four lightning spire needles slamming around an electrified perimeter
      const r = radius * (0.5 + inv * 0.55);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2 + 0.4 + inv * 0.4;
        const tx = Math.cos(a) * r;
        const ty = Math.sin(a) * r;
        drawLightningBolt(ctx, tx, ty - 70 * t - 18, tx, ty + 8, 9 * t, 5, inv * 16 + i * 4, i % 2 === 0 ? primary : '#fde047', 2.4 * t);
        drawStarFlare(ctx, tx, ty + 4, 8 * t + 2, '#ffffff', inv * 3);
      }
      ctx.strokeStyle = secondary;
      ctx.lineWidth = Math.max(1.4, 3.2 * t);
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'shadow_split': {
      // Jagged fractal shadow-fang cross slices splintering outward
      const len = radius * (0.7 + inv * 0.5);
      const angles = [-0.65, 0.55, -0.1, 1.15];
      for (let i = 0; i < angles.length; i++) {
        ctx.save();
        ctx.rotate(angles[i] + inv * (i % 2 === 0 ? 0.25 : -0.25));
        ctx.fillStyle = i % 2 === 0 ? '#09071a' : primary;
        ctx.beginPath();
        ctx.moveTo(-len * 0.3, 0);
        ctx.lineTo(len * 0.4, -9 * t);
        ctx.lineTo(len * 1.05, 0);
        ctx.lineTo(len * 0.4, 9 * t);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.moveTo(-len * 0.2, 0);
        ctx.lineTo(len * 0.42, -3.5 * t);
        ctx.lineTo(len, 0);
        ctx.lineTo(len * 0.42, 3.5 * t);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'windmill_vortex': {
      // Giant spinning 4-blade cyclone shuriken pulling wind ribbons inward
      const r = radius * (0.58 + inv * 0.58);
      ctx.rotate(inv * 8.2);
      for (let k = 0; k < 4; k++) {
        const ka = (k * Math.PI) / 2;
        drawTaperedCrescent(ctx, r * 0.78, ka - 0.58, ka + 0.58, 16 * t + 3, 0.16, k % 2 === 0 ? primary : '#0891b2', 10);
        drawTaperedCrescent(ctx, r * 0.86, ka - 0.42, ka + 0.42, 6 * t + 1, -0.1, '#ffffff', 8);
      }
      drawStarFlare(ctx, 0, 0, 14 * t + 3, '#cffafe', 0);
      break;
    }

    case 'crimson_rain': {
      // Diagonal high-speed crimson needle barrage streaking down
      const r = radius * 0.9;
      for (let i = 0; i < 7; i++) {
        const offX = (i - 3) * (r * 0.24);
        const drop = -r * 0.65 + inv * (r * 1.45) + (i % 3) * 14;
        ctx.fillStyle = '#4c0519';
        ctx.fillRect(offX - 2, drop - 22, 6, 44 * t + 8);
        ctx.fillStyle = i % 2 === 0 ? primary : '#fde047';
        ctx.beginPath();
        ctx.moveTo(offX, drop + 22);
        ctx.lineTo(offX - 4.5 * t, drop - 18 * t);
        ctx.lineTo(offX + 4.5 * t, drop - 18 * t);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'starlight_snap': {
      // Crisp bowstring arc snap + piercing radiant arrow star
      const r = radius * (0.65 + inv * 0.45);
      drawTaperedCrescent(ctx, r * 0.72, -1.0, 1.0, 10 * t + 2, 0.1, secondary, 12);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(1.2, 2.8 * t);
      ctx.beginPath();
      ctx.moveTo(Math.cos(-0.98) * r * 0.72, Math.sin(-0.98) * r * 0.72);
      ctx.lineTo(-inv * 18, 0);
      ctx.lineTo(Math.cos(0.98) * r * 0.72, Math.sin(0.98) * r * 0.72);
      ctx.stroke();
      drawStarFlare(ctx, r * 0.95, 0, 16 * t + 3, '#fde047', inv * 2.5);
      drawStarFlare(ctx, r * 0.95, 0, 10 * t + 2, '#ffffff', 0);
      break;
    }

    case 'lunar_prism': {
      // Silver crescent moon refracting 5 prism indigo astral beams
      const r = radius * (0.6 + inv * 0.52);
      drawTaperedCrescent(ctx, r * 0.62, -1.6, 1.6, 14 * t + 3, 0.15, '#e0e7ff', 14);
      for (let i = 0; i < 5; i++) {
        const a = -0.65 + i * 0.325;
        ctx.fillStyle = i % 2 === 0 ? primary : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(0, -2.5 * t);
        ctx.lineTo(Math.cos(a) * r * 1.48, Math.sin(a) * r * 1.48);
        ctx.lineTo(0, 2.5 * t);
        ctx.closePath();
        ctx.fill();
      }
      drawStarFlare(ctx, 0, 0, 12 * t + 2, '#ffffff', inv * 3);
      break;
    }

    case 'magma_blast': {
      // Volcanic caldera eruption with jagged lava slag wedges
      const r = radius * (0.45 + inv * 0.72);
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.fill();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + inv * 0.6;
        const len = r * (i % 2 === 0 ? 1.28 : 0.95);
        ctx.fillStyle = i % 2 === 0 ? '#f97316' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.16) * r * 0.25, Math.sin(a - 0.16) * r * 0.25);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.16) * r * 0.25, Math.sin(a + 0.16) * r * 0.25);
        ctx.closePath();
        ctx.fill();
      }
      drawStarFlare(ctx, 0, 0, r * 0.42, '#fef08a', inv * 1.5);
      break;
    }

    case 'aurora_constellation': {
      // Connected celestial constellation star-web flashing across the blast
      const r = radius * (0.58 + inv * 0.56);
      ctx.rotate(inv * 0.8);
      ctx.strokeStyle = secondary;
      ctx.lineWidth = Math.max(1.2, 2.6 * t);
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sr = r * (i % 2 === 0 ? 1.0 : 0.68);
        const sx = Math.cos(a) * sr;
        const sy = Math.sin(a) * sr;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const sr = r * (i % 2 === 0 ? 1.0 : 0.68);
        drawStarFlare(ctx, Math.cos(a) * sr, Math.sin(a) * sr, 10 * t + 2.5, i % 2 === 0 ? '#ffffff' : primary, a);
      }
      break;
    }

    case 'acoustic_ripple': {
      // Triple resonant golden temple bell soundwave rings + seal ticks
      for (let k = 0; k < 3; k++) {
        const p = Math.min(1, inv * 1.25 + k * 0.24);
        const rr = radius * (0.28 + p * 0.92);
        ctx.globalAlpha = alpha * (1 - k * 0.26);
        ctx.strokeStyle = k === 0 ? '#ffffff' : k === 1 ? primary : '#f59e0b';
        ctx.lineWidth = Math.max(1.5, (5.5 - k * 1.4) * (1 - p * 0.5));
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha;
      drawStarFlare(ctx, 0, 0, radius * 0.26 * t + 3, '#fef9c3', inv * 2);
      break;
    }

    case 'tempest_tornado': {
      // Double-helix emerald wind funnel slicing outward
      const r = radius * (0.48 + inv * 0.66);
      ctx.rotate(inv * 6.4);
      for (let s = 0; s < 4; s++) {
        const baseA = (s / 4) * Math.PI * 2;
        drawTaperedCrescent(ctx, r * (0.62 + (s % 2) * 0.22), baseA, baseA + 1.35, 11 * t + 2, 0.14, s % 2 === 0 ? primary : '#a7f3d0', 12);
      }
      drawStarFlare(ctx, 0, 0, 12 * t + 2, '#ecfdf5', -inv * 3);
      break;
    }

    default: {
      const r = radius * (0.44 + inv * 0.7);
      drawOrnateMagicCircle(ctx, r, inv * 2.1, primary, secondary, alpha, 6);
      drawStarFlare(ctx, 0, 0, r * 0.48, '#ffffff', inv * 3);
      break;
    }
  }

  ctx.restore();
}

// High-contrast Donghua ink-and-gold IMPACT FRAME overlay
export function renderImpactFrame(
  ctx: CanvasRenderingContext2D,
  viewW: number,
  viewH: number,
  screenX: number,
  screenY: number,
  accent: string,
  progress: number
) {
  ctx.save();
  const isDark = progress > 0.5;
  ctx.fillStyle = isDark ? '#06070c' : '#fffdf5';
  ctx.globalAlpha = 0.48;
  ctx.fillRect(0, 0, viewW, viewH);

  // Sumi-e tapered radial speed-wedges
  ctx.fillStyle = isDark ? accent : '#090b12';
  ctx.globalAlpha = 0.76;
  const maxR = Math.hypot(viewW, viewH);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + progress * 1.15;
    const spread = 0.022 + (i % 3) * 0.013;
    const innerR = 46 + (i % 4) * 26;
    ctx.beginPath();
    ctx.moveTo(screenX + Math.cos(a) * innerR, screenY + Math.sin(a) * innerR);
    ctx.lineTo(screenX + Math.cos(a - spread) * maxR, screenY + Math.sin(a - spread) * maxR);
    ctx.lineTo(screenX + Math.cos(a + spread) * maxR, screenY + Math.sin(a + spread) * maxR);
    ctx.closePath();
    ctx.fill();
  }

  // Luminous golden shockwave ring & crisp core flare at strike center
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.85 * Math.sin(progress * Math.PI);
  ctx.strokeStyle = isDark ? '#fde047' : accent;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(screenX, screenY, 44 + (1 - progress) * 140, 0, Math.PI * 2);
  ctx.stroke();
  drawStarFlare(ctx, screenX, screenY, 38 + (1 - progress) * 44, '#ffffff', progress * 1.5);
  ctx.restore();
}

// ==================== TOKYO GHOUL INSPIRED ARTICULATED RINKAKU KAGUNE ====================

export function drawKaguneBackTentacles(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  aimA: number,
  time: number,
  count: number,
  evolved: boolean,
  attacking: boolean,
  primary = '#be123c',
  accent = '#fb7185'
) {
  const total = Math.max(2, Math.min(6, count));
  const segs = 10;
  const baseLen = evolved ? 72 : 52;
  const sideFlip = Math.cos(aimA) < 0 ? 1 : -1;

  ctx.save();
  for (let i = 0; i < total; i++) {
    const frac = total === 1 ? 0.5 : i / (total - 1);
    const spreadAngle = -Math.PI * 0.5 + (frac - 0.5) * 2.1 + sideFlip * 0.14;
    const len = baseLen + (i % 2 === 0 ? 12 : -4) + (attacking ? 18 : 0);
    const phase = time * (attacking ? 7.2 : 3.2) + i * 1.15;

    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const sway = Math.sin(phase - t * 3.8) * (7 + t * (attacking ? 18 : 11));
      const curl = Math.cos(phase * 0.7 - t * 2.5) * (4 + t * 8);
      const a = spreadAngle + sway * 0.015;
      SCRATCH_X[s] = px + sideFlip * 4 + Math.cos(a) * len * t + curl * 0.45;
      SCRATCH_Y[s] = py - 18 + Math.sin(a) * len * t + Math.sin(t * Math.PI) * -6;
    }

    // Tapered obsidian carapace polygon (thick base tapering to blade!)
    drawTaperedTentaclePoly(ctx, segs, evolved ? 8.2 : 6.4, 2.0, '#16040a');
    // Rich crimson Rinkaku muscle tissue
    drawTaperedTentaclePoly(ctx, segs, evolved ? 5.6 : 4.2, 1.3, primary);
    // Glowing bio-vein highlight spine
    drawTaperedTentaclePoly(ctx, segs, evolved ? 2.1 : 1.5, 0.6, evolved ? '#fde047' : accent);

    // Razor barbed spearhead tip
    const lx = SCRATCH_X[segs];
    const ly = SCRATCH_Y[segs];
    const tipA = Math.atan2(ly - SCRATCH_Y[segs - 1], lx - SCRATCH_X[segs - 1]);
    const cos = Math.cos(tipA);
    const sin = Math.sin(tipA);
    ctx.fillStyle = evolved ? '#fef08a' : '#fecdd3';
    ctx.beginPath();
    ctx.moveTo(lx + cos * 14, ly + sin * 14);
    ctx.lineTo(lx - cos * 4 - sin * 5.2, ly - sin * 4 + cos * 5.2);
    ctx.lineTo(lx - cos * 1.5, ly - sin * 1.5);
    ctx.lineTo(lx - cos * 4 + sin * 5.2, ly - sin * 4 - cos * 5.2);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawMageHalo(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  time: number,
  color: string,
  accent: string,
  attacking: boolean
) {
  ctx.save();
  ctx.translate(px, py - 24);
  drawOrnateMagicCircle(ctx, attacking ? 32 : 26, time * (attacking ? 2.2 : 0.7), color, accent, attacking ? 0.85 : 0.5, 6);
  ctx.restore();
}

/** Dramatic Tokyo Ghoul Rinkaku Kagune tentacle lash with scaled tapered body, crimson splash & barbs */
export function drawKaguneLash(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  angle: number,
  length: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string,
  variant = 0
) {
  const inv = 1 - t;
  const extend = Math.min(1, inv * 4.2);
  const curLen = length * extend;
  const segs = 12;
  const curveDir = (variant % 2 === 0 ? 1 : -1) * (Math.sin(angle * 7.3 + variant * 1.9) >= 0 ? 1 : -1);
  const freq = 1.65 + (variant % 3) * 0.42;
  const amp = (20 + (variant % 2) * 10);

  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.pow(t, 0.48);

  for (let i = 0; i <= segs; i++) {
    const f = i / segs;
    SCRATCH_X[i] = f * curLen;
    SCRATCH_Y[i] = Math.sin(f * Math.PI * freq - inv * 7.8 + variant * 0.8) * (amp * f * (1 - f * 0.22)) * curveDir;
  }

  // Deep obsidian bio-sheath
  drawTaperedTentaclePoly(ctx, segs, 14.5 * t + 3.5, 3.2 * t + 1, '#140309');
  // Crimson muscular body
  drawTaperedTentaclePoly(ctx, segs, 9.6 * t + 2, 2.2 * t + 0.5, primary);
  // Glossy specular ridge
  drawTaperedTentaclePoly(ctx, segs, 3.8 * t + 0.8, 0.9 * t, secondary);

  // Bio-scale spikes bristling along outer spine
  ctx.fillStyle = accent;
  for (let i = 2; i < segs; i += 2) {
    const bx = SCRATCH_X[i];
    const by = SCRATCH_Y[i];
    const s = (i % 4 === 0 ? 1 : -1) * curveDir;
    const sp = (11 + (1 - i / segs) * 8) * t;
    ctx.beginPath();
    ctx.moveTo(bx - 4, by + s * 3 * t);
    ctx.lineTo(bx + 12 * t, by + s * sp);
    ctx.lineTo(bx + 6, by + s * 2 * t);
    ctx.closePath();
    ctx.fill();
  }

  // Crimson splatter droplets flinging off whip trajectory
  ctx.fillStyle = primary;
  for (let d = 0; d < 5; d++) {
    const idx = Math.min(segs, 3 + d * 2);
    const seed = variant * 5.1 + d * 2.7;
    const dir = (d % 2 === 0 ? 1 : -1) * curveDir;
    const dist = (10 + inv * 34 + (d % 3) * 8);
    const dx = SCRATCH_X[idx] + Math.cos(seed) * dist * 0.45;
    const dy = SCRATCH_Y[idx] + dir * dist * 0.72;
    const r = Math.max(1.2, (3.6 - d * 0.4) * t);
    ctx.beginPath();
    ctx.ellipse(dx, dy, r * 1.9, r * 0.75, Math.atan2(dir, 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  // Crackling red-gold Kagune bio-electricity
  drawLightningBolt(ctx, 8, 0, curLen, SCRATCH_Y[segs], 14 * t + 3, 6, inv * 14 + variant * 3, accent, 2.1 * t);

  // Barbed arrowhead claw tip burst
  const tipX = SCRATCH_X[segs];
  const tipY = SCRATCH_Y[segs];
  ctx.fillStyle = '#fff1f2';
  ctx.beginPath();
  ctx.moveTo(tipX + 30 * t, tipY);
  ctx.lineTo(tipX - 8, tipY - 12 * t);
  ctx.lineTo(tipX - 2, tipY);
  ctx.lineTo(tipX - 8, tipY + 12 * t);
  ctx.closePath();
  ctx.fill();
  drawStarFlare(ctx, tipX + 6, tipY, 16 * t + 3, '#fda4af', inv * 5 + variant);

  ctx.restore();
}

// ==================== FRIEREN INSPIRED ZOLTRAAK BEAM (NO FLAT RECTANGLES!) ====================
export function drawZoltraakBeam(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  angle: number,
  length: number,
  width: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const pulse = Math.sin(Math.min(1, t * 1.45) * Math.PI * 0.5);
  const w = Math.max(4, width * pulse);
  const startX = 24;
  const tipX = startX + length;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(angle);

  // 1. Soft tapered outer mana aura sheath (diamond-tapered polygon, NOT a rectangle!)
  ctx.globalAlpha = 0.28 * t;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(startX, -w * 1.8);
  ctx.lineTo(tipX * 0.94, -w * 1.3);
  ctx.lineTo(tipX + 26, 0);
  ctx.lineTo(tipX * 0.94, w * 1.3);
  ctx.lineTo(startX, w * 1.8);
  ctx.closePath();
  ctx.fill();

  // 2. Main blazing beam tapered body
  ctx.globalAlpha = Math.pow(t, 0.52);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(startX, -w * 0.95);
  ctx.lineTo(tipX * 0.95, -w * 0.62);
  ctx.lineTo(tipX + 18, 0);
  ctx.lineTo(tipX * 0.95, w * 0.62);
  ctx.lineTo(startX, w * 0.95);
  ctx.closePath();
  ctx.fill();

  // 3. Vibrant inner cyan/gold plasma core
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(startX, -w * 0.58);
  ctx.lineTo(tipX * 0.96, -w * 0.34);
  ctx.lineTo(tipX + 12, 0);
  ctx.lineTo(tipX * 0.96, w * 0.34);
  ctx.lineTo(startX, w * 0.58);
  ctx.closePath();
  ctx.fill();

  // 4. White blinding core lance
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(startX - 4, -w * 0.28);
  ctx.lineTo(tipX * 0.98, -w * 0.14);
  ctx.lineTo(tipX + 8, 0);
  ctx.lineTo(tipX * 0.98, w * 0.14);
  ctx.lineTo(startX - 4, w * 0.28);
  ctx.closePath();
  ctx.fill();

  // 5. Twin spiral DNA helix energy ribbons twisting down the entire beam!
  ctx.lineCap = 'round';
  for (let helix = 0; helix < 2; helix++) {
    ctx.strokeStyle = helix === 0 ? accent : '#ffffff';
    ctx.lineWidth = Math.max(1.4, (helix === 0 ? 3.8 : 2.2) * t);
    ctx.beginPath();
    const steps = 18;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const hx = startX + f * length * 0.95;
      const hy = Math.sin(f * Math.PI * 5 - inv * 16 + helix * Math.PI) * (w * (0.95 - f * 0.25));
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.stroke();
  }

  // 6. Expanding sonic hex/cone shock rings racing along the beam!
  for (let k = 0; k < 4; k++) {
    const f = (k / 4 + inv * 1.9) % 1;
    const rx = startX + 12 + f * length * 0.88;
    const ry = w * (1.28 + f * 0.55);
    ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : accent;
    ctx.lineWidth = Math.max(1.3, 3.6 * t);
    ctx.beginPath();
    for (let s = 0; s <= 6; s++) {
      const a = (s / 6) * Math.PI * 2 + inv * 3 + k;
      const hx = rx + Math.cos(a) * Math.max(3, 8 * t);
      const hy = Math.sin(a) * ry;
      if (s === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.stroke();
  }

  // 6b. Inward crackling mana focus arcs snapping toward muzzle
  drawLightningBolt(ctx, startX - 22, -w * 1.35, startX + 18, -w * 0.15, 7 * t, 4, inv * 16, secondary, 1.5 * t + 0.5);
  drawLightningBolt(ctx, startX - 22, w * 1.35, startX + 18, w * 0.15, 7 * t, 4, inv * 21 + 3, accent, 1.5 * t + 0.5);

  // 7. Muzzle burst flare + flying tip impact star
  drawStarFlare(ctx, startX + 4, 0, w * 2.2, '#ffffff', inv * 2.2);
  drawStarFlare(ctx, tipX, 0, w * 1.6, accent, -inv * 3);

  // 8. Dual stacked perspective ornate Frieren magic circles at muzzle!
  ctx.save();
  ctx.translate(startX - 2, 0);
  ctx.scale(0.42, 1.38);
  drawOrnateMagicCircle(ctx, Math.max(22, width * 1.75), inv * 4.8, primary, accent, Math.pow(t, 0.55), 6);
  ctx.restore();

  ctx.save();
  ctx.translate(startX + 26, 0);
  ctx.scale(0.32, 1.05);
  drawOrnateMagicCircle(ctx, Math.max(16, width * 1.25), -inv * 6.5, secondary, '#ffffff', Math.pow(t, 0.55) * 0.9, 6);
  ctx.restore();

  ctx.restore();
}

// ==================== FRIEREN INSPIRED JUDRADJIM SKY LIGHTNING PILLAR ====================
export function drawJudradjimPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const colW = Math.max(6, radius * 0.48 * Math.pow(t, 0.5));
  const skyH = 440;
  const alpha = Math.pow(t, 0.52);

  ctx.save();
  ctx.translate(x, y);

  // 1. Ground scorch magic seal crater expanding outward
  ctx.save();
  ctx.scale(1, 0.48);
  drawOrnateMagicCircle(ctx, radius * (0.48 + inv * 0.72), inv * 2.2, primary, accent, alpha * 0.85, 8);
  ctx.restore();

  // 2. Ground burst dome & flying jagged rock/energy shards
  ctx.globalAlpha = alpha * 0.36;
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(0, 0, radius * (0.36 + inv * 0.52), Math.PI, 0);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = alpha;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + ((i + 0.5) / 6) * Math.PI;
    const dist = radius * (0.28 + inv * 0.85);
    const sx = Math.cos(a) * dist;
    const sy = Math.sin(a) * dist * 0.78 - inv * 28;
    ctx.fillStyle = i % 2 === 0 ? accent : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 9 * t);
    ctx.lineTo(sx + 6 * t, sy);
    ctx.lineTo(sx, sy + 7 * t);
    ctx.lineTo(sx - 6 * t, sy);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Tapered sky-to-earth roaring plasma column (flares wide at impact & top!)
  ctx.globalAlpha = alpha * 0.3;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-colW * 2.1, -skyH);
  ctx.lineTo(colW * 2.1, -skyH);
  ctx.lineTo(colW * 1.45, -skyH * 0.35);
  ctx.lineTo(colW * 2.35, 8);
  ctx.lineTo(-colW * 2.35, 8);
  ctx.lineTo(-colW * 1.45, -skyH * 0.35);
  ctx.closePath();
  ctx.fill();

  ctx.globalAlpha = alpha * 0.92;
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(-colW * 0.95, -skyH);
  ctx.lineTo(colW * 0.95, -skyH);
  ctx.lineTo(colW * 0.65, -skyH * 0.4);
  ctx.lineTo(colW * 1.15, 6);
  ctx.lineTo(-colW * 1.15, 6);
  ctx.lineTo(-colW * 0.65, -skyH * 0.4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-colW * 0.42, -skyH);
  ctx.lineTo(colW * 0.42, -skyH);
  ctx.lineTo(colW * 0.28, -skyH * 0.4);
  ctx.lineTo(colW * 0.56, 4);
  ctx.lineTo(-colW * 0.56, 4);
  ctx.lineTo(-colW * 0.28, -skyH * 0.4);
  ctx.closePath();
  ctx.fill();

  // 4. Branching vertical lightning forks hugging the pillar!
  drawLightningBolt(ctx, -colW * 0.4, -skyH + 20, colW * 0.6, 0, colW * 1.2, 10, inv * 18, accent, 3.0 * t + 1);
  drawLightningBolt(ctx, colW * 0.4, -skyH + 20, -colW * 0.5, 0, colW * 1.0, 9, inv * 24 + 5, primary, 2.2 * t + 0.6);
  drawLightningBolt(ctx, -colW * 0.9, -skyH * 0.62, -radius * 0.72, 4, colW * 0.9, 5, inv * 31 + 2, '#ffffff', 1.6 * t + 0.4);
  drawLightningBolt(ctx, colW * 0.9, -skyH * 0.58, radius * 0.75, 4, colW * 0.9, 5, inv * 29 + 7, accent, 1.6 * t + 0.4);

  // 5. Sky-tear jagged rift silhouette overhead + casting circle + blinding impact star flare
  ctx.save();
  ctx.translate(0, -skyH + 42);
  ctx.fillStyle = '#090b12';
  ctx.beginPath();
  ctx.moveTo(-radius * 1.08, -2);
  ctx.lineTo(-radius * 0.35, -14 * t);
  ctx.lineTo(0, -24 * t);
  ctx.lineTo(radius * 0.38, -11 * t);
  ctx.lineTo(radius * 1.08, 2);
  ctx.lineTo(radius * 0.3, 14 * t);
  ctx.lineTo(-radius * 0.35, 16 * t);
  ctx.closePath();
  ctx.fill();
  ctx.scale(1, 0.36);
  drawOrnateMagicCircle(ctx, radius * 0.85, -inv * 3.0, primary, accent, alpha * 0.9, 6);
  ctx.restore();

  drawStarFlare(ctx, 0, -4, radius * 0.58 * Math.min(1, t * 1.4), '#ffffff', inv * 2.5);

  ctx.restore();
}

// ==================== MASSIVE TAPERED BANKAI / GETSUGA CRESCENT WAVE ====================
export function drawGreatCleaveWave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const alpha = Math.pow(t, 0.48);
  const r = Math.max(28, radius);
  const thick = Math.max(12, r * 0.42 * Math.min(1, t * 1.45));

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Dark sumi-e ink shadow backing
  drawTaperedCrescent(ctx, r * 0.84 - 5, -1.24, 1.24, thick * 1.18, 0.16, '#09090f', 20);
  // Vivid primary wave energy body
  drawTaperedCrescent(ctx, r * 0.86, -1.18, 1.18, thick, 0.1, primary, 20);
  // Luminous secondary blade band
  drawTaperedCrescent(ctx, r * 0.9, -1.08, 1.08, thick * 0.56, -0.02, secondary, 18);
  // Razor white leading crest
  drawTaperedCrescent(ctx, r * 0.95, -0.96, 0.96, thick * 0.24, -0.18, accent, 16);

  // Trailing speed ribbons peeling back off the crescent tips
  ctx.globalAlpha = alpha * 0.65;
  ctx.fillStyle = primary;
  for (const s of [-1, 1]) {
    const tipA = s * 1.02;
    const tx = Math.cos(tipA) * r * 0.86;
    const ty = Math.sin(tipA) * r * 0.86;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx - r * 0.65, ty + s * 6);
    ctx.lineTo(tx - r * 0.3, ty - s * 5);
    ctx.closePath();
    ctx.fill();
  }

  // Sharp front glint stars along blade crest
  drawStarFlare(ctx, r * 0.98, 0, Math.max(8, r * 0.22), '#ffffff', 0.2);

  ctx.restore();
}

// ==================== COLOSSAL ORNATE DOMAIN NOVA ====================
export function drawDomainNova(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const r = Math.max(28, radius * (0.44 + inv * 0.62));
  const alpha = Math.pow(t, 0.52);

  ctx.save();
  ctx.translate(x, y);

  // Ornate rotating magic field
  drawOrnateMagicCircle(ctx, r, inv * 2.1, primary, accent, alpha * 0.95, 8);

  // Tapered sweeping shockwave crescent ring echoing outward
  ctx.globalAlpha = alpha * 0.85;
  drawTaperedCrescent(ctx, r * 0.72, inv * 3, inv * 3 + Math.PI * 1.35, 14 * t + 3, 0.05, secondary, 18);
  drawTaperedCrescent(ctx, r * 0.72, inv * 3 + Math.PI, inv * 3 + Math.PI * 2.15, 10 * t + 2, 0, '#ffffff', 16);

  // 8 orbiting glowing diamond crests around perimeter
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 - inv * 1.6;
    drawStarFlare(ctx, Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 9 * t + 3, i % 2 === 0 ? accent : '#ffffff', a);
  }

  drawStarFlare(ctx, 0, 0, r * 0.34, '#ffffff', inv * 2.5);
  ctx.restore();
}

// ==================== ORNATE GATE OF BABYLON PORTAL RING ====================
export function drawPortalGate(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  t: number,
  color: string,
  accent: string
) {
  const inv = 1 - t;
  const r = 22 * scale * Math.min(1, t * 2.2);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(0.42, 1.0);
  // Asymmetric golden ripple echo ring
  ctx.globalAlpha = Math.pow(t, 0.6) * 0.6;
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.2, 3.2 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * (1.12 + inv * 0.55), 0, Math.PI * 2);
  ctx.stroke();
  drawOrnateMagicCircle(ctx, r, inv * 5.2, color, accent, Math.pow(t, 0.5), 6);
  drawStarFlare(ctx, 0, 0, r * 0.6, '#ffffff', inv * 3);
  ctx.restore();
}

// ==================== ZERO-REPETITION CALLIGRAPHY & COMBO CHOREOGRAPHY PRIMITIVES ====================

/**
 * Sumi-e calligraphy dry-brush crescent slash with bristle streaks, flying ink droplets,
 * and asymmetric sweeping momentum. Changing `variant` (0..3) and `polarity` (+1/-1)
 * produces unmistakably distinct strokes so consecutive swings never repeat!
 */
export function drawSumiSlash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  arc: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string,
  variant = 0,
  polarity = 1,
  intensity = 2
) {
  const inv = 1 - t;
  const alpha = Math.pow(t, 0.52);
  const v = ((variant % 4) + 4) % 4;
  // Asymmetric lead-in & follow-through whip rotation
  const sweepProg = (1 - Math.pow(t, 2.2)) * (0.28 + v * 0.08);
  const tilt = v === 0 ? -0.14 : v === 1 ? 0.18 : v === 2 ? 0.0 : -0.22;
  const startA = (-arc * (0.48 + (v % 2) * 0.1) + sweepProg * 0.6) * polarity;
  const endA = (arc * (0.56 - (v === 2 ? 0.06 : 0)) + sweepProg * 0.25) * polarity;
  const a0 = Math.min(startA, endA);
  const a1 = Math.max(startA, endA);
  const r = radius * (0.9 + inv * (0.16 + v * 0.03));
  const thick = (20 + intensity * 3.8 + (v === 3 ? 10 : 0)) * Math.pow(t, 0.62);
  const squashY = v === 0 ? 0.88 : v === 1 ? 0.78 : v === 2 ? 0.96 : 0.84;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + tilt * polarity);
  ctx.scale(1, squashY);
  ctx.globalAlpha = alpha;

  // 1. Wild ink outer backing shadow smear
  drawTaperedCrescent(ctx, r - 4, a0 - 0.06, a1 + 0.06, thick * 1.24, 0.18, '#080910', 18);

  // 2. Primary color blade body
  drawTaperedCrescent(ctx, r, a0, a1, thick * 0.96, 0.1, primary, 18);

  // 3. Dry-brush split bristle streaks (2–3 jagged offset ribbons trailing back)
  ctx.globalAlpha = alpha * 0.78;
  const streaks = v === 3 ? 3 : 2;
  for (let s = 0; s < streaks; s++) {
    const rOff = -thick * (0.38 + s * 0.28) - inv * (6 + s * 5);
    const aShift = (s === 0 ? -0.14 : 0.08) * polarity;
    const stA = a0 + aShift;
    const enA = a1 - (0.16 + s * 0.12);
    if (enA > stA + 0.2) {
      drawTaperedCrescent(
        ctx,
        r + rOff,
        stA,
        enA,
        Math.max(2, thick * (0.28 - s * 0.06)),
        -0.06,
        s % 2 === 0 ? secondary : accent,
        12
      );
    }
  }

  // 4. Incandescent razor leading flash edge
  ctx.globalAlpha = alpha;
  const leadA0 = polarity > 0 ? a0 + (a1 - a0) * 0.16 : a0;
  const leadA1 = polarity > 0 ? a1 : a1 - (a1 - a0) * 0.16;
  drawTaperedCrescent(ctx, r + 5, leadA0, leadA1, Math.max(2.2, thick * 0.3), -0.18, '#ffffff', 14);

  // 5. Flying tangential calligraphy ink droplets (seeded per variant, zero flicker!)
  const drops = 5 + (v === 3 ? 3 : 0);
  for (let d = 0; d < drops; d++) {
    const f = (d + 0.4) / drops;
    const da = a0 + (a1 - a0) * f;
    const spread = 12 + inv * (28 + (d % 3) * 14) + ((d * 7 + v * 11) % 14);
    const dx = Math.cos(da) * (r + spread);
    const dy = Math.sin(da) * (r + spread);
    const dr = Math.max(1.2, (4.2 - (d % 3) * 0.9) * t);
    ctx.fillStyle = d % 3 === 0 ? '#080910' : d % 2 === 0 ? primary : '#ffffff';
    ctx.beginPath();
    ctx.ellipse(dx, dy, dr * 2.1, dr * 0.65, da + 0.35 * polarity, 0, Math.PI * 2);
    ctx.fill();
  }

  // 6. Sharp lead tip glint star
  const tipA = polarity > 0 ? a1 - 0.06 : a0 + 0.06;
  drawStarFlare(ctx, Math.cos(tipA) * (r + 5), Math.sin(tipA) * (r + 5), (10 + intensity * 2.4) * t + 2, '#ffffff', tipA + inv * 2.5);

  ctx.restore();
}

/** Asymmetric scissor X-cut for multi-beat combos with jagged snap sparks */
export function drawTwinCrossSlash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string,
  polarity = 1,
  intensity = 2
) {
  const inv = 1 - t;
  const alpha = Math.pow(t, 0.5);
  const len = radius * (0.86 + inv * 0.36);
  const wOuter = (15 + intensity * 3.0) * Math.pow(t, 0.65);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const cuts = [
    { rot: -0.52 * polarity, lenM: 1.08, col: primary, offset: -6 * polarity },
    { rot: 0.44 * polarity, lenM: 0.96, col: secondary, offset: 8 * polarity },
  ];

  for (let c = 0; c < cuts.length; c++) {
    const cut = cuts[c];
    // Slightly staggered timing so it reads as a lethal rapid double-snip!
    const localT = c === 0 ? t : Math.min(1, t * 1.12);
    const curLen = len * cut.lenM * Math.min(1, (1 - localT) * 6 + 0.45);
    const w = wOuter * (c === 0 ? 1.0 : 0.84);
    ctx.save();
    ctx.translate(0, cut.offset * inv);
    ctx.rotate(cut.rot);
    // Ink border
    ctx.fillStyle = '#080910';
    ctx.beginPath();
    ctx.moveTo(-curLen * 0.82, 0);
    ctx.lineTo(0, -w * 1.3);
    ctx.lineTo(curLen * 1.14, 0);
    ctx.lineTo(0, w * 1.3);
    ctx.closePath();
    ctx.fill();
    // Color slash
    ctx.fillStyle = cut.col;
    ctx.beginPath();
    ctx.moveTo(-curLen * 0.78, 0);
    ctx.lineTo(0, -w);
    ctx.lineTo(curLen * 1.08, 0);
    ctx.lineTo(0, w);
    ctx.closePath();
    ctx.fill();
    // Razor white core
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-curLen * 0.68, 0);
    ctx.lineTo(0, -w * 0.34);
    ctx.lineTo(curLen * 1.02, 0);
    ctx.lineTo(0, w * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Snap glint at X intersection
  drawStarFlare(ctx, len * 0.08, 0, (18 + intensity * 4) * t + 3, accent, inv * 2.2);
  drawStarFlare(ctx, len * 0.08, 0, (12 + intensity * 2.5) * t + 2, '#ffffff', -inv * 3.1);
  ctx.restore();
}

/** Corkscrew spiral vortex drill thrust for Yari combo finishers */
export function drawSpiralLance(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string,
  intensity = 2
) {
  const inv = 1 - t;
  const alpha = Math.pow(t, 0.52);
  const curLen = length * (0.72 + inv * 0.44);
  const w = (13 + intensity * 2.2) * Math.pow(t, 0.6);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  // Main piercing ink + energy spear
  ctx.fillStyle = '#080910';
  ctx.beginPath();
  ctx.moveTo(-16, -w * 1.25);
  ctx.lineTo(curLen * 1.04, 0);
  ctx.lineTo(-16, w * 1.25);
  ctx.lineTo(6, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-12, -w * 0.92);
  ctx.lineTo(curLen, 0);
  ctx.lineTo(-12, w * 0.92);
  ctx.lineTo(8, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-4, -w * 0.34);
  ctx.lineTo(curLen * 0.96, 0);
  ctx.lineTo(-4, w * 0.34);
  ctx.closePath();
  ctx.fill();

  // Dual counter-rotating corkscrew ribbons
  ctx.lineCap = 'round';
  for (let h = 0; h < 2; h++) {
    ctx.strokeStyle = h === 0 ? accent : secondary;
    ctx.lineWidth = Math.max(1.4, (4.2 - h * 1.2) * t);
    ctx.beginPath();
    const steps = 16;
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const sx = -8 + f * curLen * 0.94;
      const env = Math.sin(f * Math.PI * 0.92) * (1 - f * 0.55);
      const sy = Math.sin(f * Math.PI * 4.5 - inv * 18 + h * Math.PI) * (w * 1.9 * env);
      if (s === 0) ctx.moveTo(sx, sy);
      else ctx.lineTo(sx, sy);
    }
    ctx.stroke();
  }

  // Trailing shockwave cone rings
  for (let k = 0; k < 3; k++) {
    const f = 0.2 + k * 0.28 + inv * 0.22;
    const rx = Math.min(curLen * 0.9, curLen * f);
    const ry = (w * 1.65 - k * 3) * (0.85 + inv * 0.35);
    ctx.strokeStyle = k === 0 ? '#ffffff' : secondary;
    ctx.lineWidth = Math.max(1.2, (3.4 - k * 0.7) * t);
    ctx.beginPath();
    ctx.ellipse(rx, 0, Math.max(2, 6 * t), Math.max(3, ry), 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  drawStarFlare(ctx, curLen, 0, (14 + intensity * 2.5) * t + 3, '#ffffff', inv * 4);
  ctx.restore();
}

/** Crisp directional blade-cut glint drawn directly across struck enemies */
export function drawHitSlashMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number,
  color: string
) {
  const inv = 1 - t;
  const len = radius * (0.9 + inv * 0.65);
  const w = Math.max(1.2, 5.2 * t);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.pow(t, 0.45);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-len, 0);
  ctx.lineTo(0, -w * 1.35);
  ctx.lineTo(len, 0);
  ctx.lineTo(0, w * 1.35);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-len * 0.85, 0);
  ctx.lineTo(0, -w * 0.48);
  ctx.lineTo(len * 0.85, 0);
  ctx.lineTo(0, w * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ==================== BESPOKE ACTIVE SKILL VFX (NO RECOLORED COPIES!) ====================

/** Falling giant astral/cryo greatsword meteor slamming diagonally into an ice-star crater */
export function drawAstralMeteor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const alpha = Math.pow(t, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;

  // Expanding crystalline impact star ring on floor
  ctx.save();
  ctx.scale(1, 0.48);
  ctx.strokeStyle = secondary;
  ctx.lineWidth = Math.max(2, 6 * t);
  ctx.beginPath();
  ctx.arc(0, 0, radius * (0.35 + inv * 0.85), 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1.2, 3 * t);
  ctx.beginPath();
  ctx.arc(0, 0, radius * (0.2 + inv * 0.65), 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Giant shattering ice/astral crystal shards erupting radially
  for (let i = 0; i < 8; i++) {
    const a = Math.PI * 1.05 + (i / 7) * Math.PI * 0.9;
    const dist = radius * (0.22 + inv * 0.95);
    const sx = Math.cos(a) * dist;
    const sy = Math.sin(a) * dist * 0.72 - inv * 32;
    ctx.fillStyle = i % 2 === 0 ? primary : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(sx, sy - 14 * t);
    ctx.lineTo(sx + 6 * t, sy);
    ctx.lineTo(sx, sy + 8 * t);
    ctx.lineTo(sx - 6 * t, sy);
    ctx.closePath();
    ctx.fill();
  }

  // Colossal greatsword blade embedded diagonally at center with sky streak wake!
  ctx.save();
  ctx.rotate(-0.42);
  const skyDrop = Math.max(0, (t - 0.72) / 0.28) * -210;
  ctx.translate(0, skyDrop);
  // Sky fall wake
  ctx.globalAlpha = alpha * 0.35;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(-18 * t, -260);
  ctx.lineTo(18 * t, -260);
  ctx.lineTo(8 * t, 0);
  ctx.lineTo(-8 * t, 0);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = alpha;
  // Blade silhouette
  ctx.fillStyle = '#0c4a6e';
  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.lineTo(-14, -76);
  ctx.lineTo(14, -76);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.lineTo(-10, -72);
  ctx.lineTo(10, -72);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.lineTo(-3.5, -70);
  ctx.lineTo(3.5, -70);
  ctx.closePath();
  ctx.fill();
  // Crossguard & pommel gem
  ctx.fillStyle = accent;
  ctx.fillRect(-26, -78, 52, 8);
  ctx.fillRect(-5, -104, 10, 26);
  drawStarFlare(ctx, 0, -106, 12 * t + 3, '#ffffff', inv * 3);
  ctx.restore();

  drawStarFlare(ctx, 0, -4, radius * 0.52 * t + 4, '#ffffff', inv * 2.4);
  ctx.restore();
}

/** Crushing gravity black-hole domain (distinct from sakura blossom vortex!) */
export function drawVoidDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const r = Math.max(30, radius * (0.98 - inv * 0.12));
  const alpha = Math.pow(t, 0.45);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha * 0.34;
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Inward-spiraling gravity accretion crescent arms
  ctx.rotate(-inv * 5.2);
  for (let s = 0; s < 4; s++) {
    const ba = (s / 4) * Math.PI * 2;
    drawTaperedCrescent(ctx, r * (0.86 - inv * 0.25), ba, ba + 1.32, 16 * t + 3, 0.14, s % 2 === 0 ? primary : accent, 12);
  }
  // Event horizon crimson-lined void sphere
  ctx.fillStyle = '#07020f';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36 * (0.85 + Math.sin(inv * Math.PI) * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(2, 4.5 * t);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(1, 2 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.44 * (0.85 + Math.sin(inv * Math.PI) * 0.28), 0, Math.PI * 2);
  ctx.stroke();
  // Imploding void shard specks
  for (let k = 0; k < 8; k++) {
    const ka = (k / 8) * Math.PI * 2 + inv * 3;
    const kr = r * (1.05 - inv * 0.72);
    drawStarFlare(ctx, Math.cos(ka) * kr, Math.sin(ka) * kr, 7 * t + 1.5, k % 2 === 0 ? accent : '#e9d5ff', ka);
  }
  ctx.restore();
}

/** Swirling healing sakura lotus cyclone (distinct from void gravity hole!) */
export function drawSakuraDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const r = Math.max(30, radius * (0.45 + inv * 0.65));
  const alpha = Math.pow(t, 0.5);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha * 0.18;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = alpha;

  // Blossoming 8-petal lotus ring
  ctx.save();
  ctx.rotate(inv * 2.2);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    drawSakuraPetal(ctx, Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.28, a, i % 2 === 0 ? accent : primary, secondary);
  }
  ctx.restore();

  // Outer sweeping wind petal cyclone
  for (let i = 0; i < 12; i++) {
    const a = -inv * 4.2 + (i / 12) * Math.PI * 2;
    const pr = r * (0.85 + Math.sin(i * 2.1 + inv * 5) * 0.18);
    drawSakuraPetal(ctx, Math.cos(a) * pr, Math.sin(a) * pr, 7.5 * t + 3, a + inv * 5, i % 2 === 0 ? '#fff1f2' : '#fda4af', '#e11d48');
  }
  ctx.strokeStyle = '#fff1f2';
  ctx.lineWidth = Math.max(1.2, 3 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2);
  ctx.stroke();
  drawStarFlare(ctx, 0, 0, r * 0.24, '#fef08a', inv * 2);
  ctx.restore();
}

/** Undulating nine-tails foxfire spirit projectile ribbon (distinct from sword wave!) */
export function drawFoxfireOrb(
  ctx: CanvasRenderingContext2D,
  radius: number,
  time: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const s = Math.max(14, radius * 0.52);
  // Flowing undulating flame tail behind orb
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(s * 0.2, -s * 0.72);
  ctx.quadraticCurveTo(-s * 1.1, -s * 0.5 + Math.sin(time * 16) * 8, -s * 2.5, Math.sin(time * 14) * 12);
  ctx.quadraticCurveTo(-s * 1.1, s * 0.5 + Math.sin(time * 16) * 8, s * 0.2, s * 0.72);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.moveTo(s * 0.4, -s * 0.46);
  ctx.quadraticCurveTo(-s * 0.8, -s * 0.26 + Math.cos(time * 18) * 6, -s * 1.9, Math.sin(time * 15) * 9);
  ctx.quadraticCurveTo(-s * 0.8, s * 0.26 + Math.cos(time * 18) * 6, s * 0.4, s * 0.46);
  ctx.closePath();
  ctx.fill();
  // Fox-mask eye flare core
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(2, 0, s * 0.38, 0, Math.PI * 2);
  ctx.fill();
  drawStarFlare(ctx, 4, 0, s * 0.62, '#ffffff', time * 4);
}

// ==================== DYNAMIC EVOLVING CHARACTER AURAS ====================

export type AuraWeaponFamily = 'katana' | 'ofuda' | 'shuriken' | 'yari' | 'bow' | 'bell';

/** Unique ground pressure aura tailored to the equipped Weapon Family */
export function drawWeaponFamilyGroundAura(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  radius: number,
  family: AuraWeaponFamily,
  primary: string,
  accent: string,
  rank: number,
  time: number,
  attacking: boolean,
  aimAngle: number
) {
  const speed = attacking ? 2.5 : 1.0;
  const rot = time * (0.75 + rank * 0.22) * speed;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(1, 0.46);

  // Soft additive luminous base glow wash (Donghua Xianxia energy halo)
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.16 + rank * 0.032 + (attacking ? 0.12 : 0);
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.96, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.12 + rank * 0.02;
  ctx.fillStyle = '#fef9c3';
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.58, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.62 + rank * 0.07;
  if (family === 'katana') {
    // Sweeping razor wind-sheath crescent arcs
    ctx.rotate(rot);
    drawTaperedCrescent(ctx, radius, 0, Math.PI * 0.85, 5 + rank, 0.08, primary, 12);
    drawTaperedCrescent(ctx, radius, Math.PI, Math.PI * 1.85, 5 + rank, 0.08, accent, 12);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.78, 0, Math.PI * 2);
    ctx.stroke();
  } else if (family === 'ofuda') {
    // Rotating octagon seal + 4 floating talisman diamonds
    ctx.rotate(rot * 0.7);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * radius;
      const y = Math.sin(a) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.save();
      ctx.translate(Math.cos(a) * radius * 0.98, Math.sin(a) * radius * 0.98);
      ctx.rotate(a);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(-5, -3.5, 10, 7);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-2, -1, 4, 2);
      ctx.restore();
    }
  } else if (family === 'shuriken') {
    // High-speed counter-spinning ninja vortex ring with razor teeth
    ctx.rotate(rot * 1.8);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      drawTaperedCrescent(ctx, radius * 0.95, a - 0.38, a + 0.38, 6.5, 0.14, i % 2 === 0 ? primary : '#e2e8f0', 8);
    }
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.65, 0, Math.PI * 2);
    ctx.stroke();
  } else if (family === 'yari') {
    // Coiled dragon ring + forward piercing lance chevrons
    ctx.rotate(aimAngle);
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.86, 0, Math.PI * 2);
    ctx.stroke();
    for (let k = 0; k < 2; k++) {
      const ox = radius * (0.95 + k * 0.25);
      ctx.strokeStyle = k === 0 ? '#ffffff' : accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(ox - 12, -12);
      ctx.lineTo(ox + 6, 0);
      ctx.lineTo(ox - 12, 12);
      ctx.stroke();
    }
  } else if (family === 'bow') {
    // Precision astral compass reticle
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.92, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(rot * 0.5);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.62, Math.sin(a) * radius * 0.62);
      ctx.lineTo(Math.cos(a) * radius * 1.15, Math.sin(a) * radius * 1.15);
      ctx.stroke();
    }
    drawStarFlare(ctx, Math.cos(aimAngle - rot * 0.5) * radius * 0.98, Math.sin(aimAngle - rot * 0.5) * radius * 0.98, 7, '#ffffff', 0);
  } else {
    // Bell / Scythe / Fan: expanding resonant golden temple soundwave ripples
    for (let k = 0; k < 2; k++) {
      const p = (time * 0.9 + k * 0.5) % 1;
      ctx.globalAlpha = (1 - p) * (0.65 + rank * 0.05);
      ctx.strokeStyle = k === 0 ? primary : accent;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, radius * (0.5 + p * 0.72), 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/** Anime Combo "Overdrive Zone" ki-flame spikes when combo >= 15 (dopamine visual reward!) */
export function drawComboOverdriveAura(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  combo: number,
  time: number,
  primary: string
) {
  if (combo < 15) return;
  const tier = combo >= 50 ? 3 : combo >= 30 ? 2 : 1;
  const spikes = 4 + tier * 2;
  const color = tier === 3 ? '#fde047' : tier === 2 ? '#fb7185' : primary;
  ctx.save();
  ctx.translate(px, py - 18);
  for (let i = 0; i < spikes; i++) {
    const phase = (time * (2.6 + tier * 0.6) + i * 0.43) % 1;
    const xOff = Math.sin(i * 2.4 + time * 3.1) * (18 + tier * 6);
    const h = (18 + tier * 11) * Math.sin(phase * Math.PI);
    const w = 4.5 + tier * 1.4;
    ctx.globalAlpha = (0.28 + tier * 0.12) * Math.sin(phase * Math.PI);
    ctx.fillStyle = i % 2 === 0 ? color : '#ffffff';
    ctx.beginPath();
    ctx.moveTo(xOff - w, 14);
    ctx.lineTo(xOff, 14 - h - phase * 24);
    ctx.lineTo(xOff + w, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Crisp build-synergy back crest behind Akari's shoulders */
export function drawBuildBackAura(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  archetype: 'sword' | 'mage' | 'occult' | null,
  skillCount: number,
  time: number,
  attacking: boolean
) {
  if (!archetype || skillCount < 2) return;
  const isMax = skillCount >= 3;
  ctx.save();
  ctx.translate(px, py - 24);
  if (archetype === 'sword') {
    // Blade-Saint soaring wing crescents
    ctx.globalAlpha = isMax ? 0.68 : 0.42;
    const spread = Math.sin(time * 3.2) * 0.08 + (attacking ? 0.14 : 0);
    drawTaperedCrescent(ctx, isMax ? 38 : 30, -Math.PI * 0.85 - spread, -Math.PI * 0.25, isMax ? 7 : 5, 0.1, '#fde047', 10);
    drawTaperedCrescent(ctx, isMax ? 38 : 30, -Math.PI * 0.75, -Math.PI * 0.15 + spread, isMax ? 7 : 5, 0.1, '#38bdf8', 10);
  } else if (archetype === 'mage') {
    drawOrnateMagicCircle(ctx, isMax ? 36 : 29, time * (attacking ? 2.4 : 0.8), '#38bdf8', '#fde047', isMax ? 0.82 : 0.52, isMax ? 8 : 6);
  } else {
    // Occult cursed halo with pulsing jagged spikes
    ctx.globalAlpha = isMax ? 0.72 : 0.48;
    ctx.rotate(-time * 1.4);
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = isMax ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, isMax ? 34 : 28, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < (isMax ? 8 : 6); i++) {
      const a = (i / (isMax ? 8 : 6)) * Math.PI * 2;
      drawStarFlare(ctx, Math.cos(a) * (isMax ? 36 : 29), Math.sin(a) * (isMax ? 36 : 29), isMax ? 6 : 4, i % 2 === 0 ? '#fde047' : '#fb7185', a);
    }
  }
  ctx.restore();
}

// ==================== NEW ANIME SKILL & ULTIMATE VFX ====================

/** Jujutsu Kaisen-inspired Black Flash (Kokusen): violent jagged black-crimson lightning & spatial crack */
export function drawBlackFlashStrike(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number,
  primary: string,
  accent: string
) {
  const inv = 1 - t;
  const r = Math.max(24, radius * (0.55 + inv * 0.6));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.pow(t, 0.48);

  // Dark distortion shock core
  ctx.fillStyle = '#09090b';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.52 * t + 6, 0, Math.PI * 2);
  ctx.fill();

  // Jagged black-crimson Kokusen lightning arcs radiating outward
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + inv * 0.9;
    const len = r * (0.85 + (i % 2) * 0.35);
    const midR = len * 0.48;
    const jitter = (i % 2 === 0 ? 1 : -1) * (10 + inv * 12);
    ctx.strokeStyle = i % 2 === 0 ? '#09090b' : primary;
    ctx.lineWidth = Math.max(2, (8 - i % 2 * 2) * t);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * midR - Math.sin(a) * jitter, Math.sin(a) * midR + Math.cos(a) * jitter);
    ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
    ctx.stroke();

    ctx.strokeStyle = i % 2 === 0 ? primary : accent;
    ctx.lineWidth = Math.max(1.2, 2.8 * t);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * midR - Math.sin(a) * jitter, Math.sin(a) * midR + Math.cos(a) * jitter);
    ctx.lineTo(Math.cos(a) * len * 0.94, Math.sin(a) * len * 0.94);
    ctx.stroke();
  }

  // Crimson ring & white impact spark core
  ctx.strokeStyle = primary;
  ctx.lineWidth = Math.max(1.5, 5 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
  ctx.stroke();
  drawStarFlare(ctx, 0, 0, r * 0.42 * t + 6, '#ffffff', inv * 2.5);
  ctx.restore();
}

/** Demon Slayer-inspired undulating Eastern Dragon ribbon wave (Water or Hinokami Flame) */
export function drawWaterDragonWave(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  radius: number,
  t: number,
  time: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const s = Math.max(22, radius * 0.72);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.min(1, t * 1.4);

  // Flowing undulating serpent body behind head
  const drawBody = (offsetY: number, width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 6; i++) {
      const u = i / 6;
      const bx = s * 0.55 - u * s * 2.55;
      const by = offsetY + Math.sin(u * Math.PI * 2.3 - time * 14) * s * (0.28 + u * 0.14);
      if (i === 0) ctx.moveTo(bx, by);
      else ctx.lineTo(bx, by);
    }
    ctx.stroke();
  };

  drawBody(2, s * 0.74, secondary);
  drawBody(0, s * 0.48, primary);
  drawBody(-2, s * 0.2, accent);

  // Stylized dragon head silhouette with horns & bright eye
  ctx.fillStyle = secondary;
  ctx.beginPath();
  ctx.moveTo(s * 0.92, 0);
  ctx.lineTo(s * 0.24, -s * 0.38);
  ctx.lineTo(s * 0.02, -s * 0.22);
  ctx.lineTo(-s * 0.16, -s * 0.48);
  ctx.lineTo(s * 0.12, 0);
  ctx.lineTo(-s * 0.16, s * 0.48);
  ctx.lineTo(s * 0.02, s * 0.22);
  ctx.lineTo(s * 0.24, s * 0.38);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.moveTo(s * 0.85, 0);
  ctx.lineTo(s * 0.28, -s * 0.2);
  ctx.lineTo(s * 0.18, 0);
  ctx.lineTo(s * 0.28, s * 0.2);
  ctx.closePath();
  ctx.fill();

  // Sparkling eye & foam whiskers
  drawStarFlare(ctx, s * 0.42, -s * 0.09, s * 0.22, '#ffffff', time * 6);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(s * 0.56, -s * 0.12);
  ctx.quadraticCurveTo(s * 0.2, -s * 0.62, -s * 0.36, -s * 0.42);
  ctx.moveTo(s * 0.56, s * 0.12);
  ctx.quadraticCurveTo(s * 0.2, s * 0.62, -s * 0.36, s * 0.42);
  ctx.stroke();
  ctx.restore();
}

/** Naruto-inspired spinning 4-blade Rasen-Shuriken chakra vortex orb */
export function drawRasenShurikenOrb(
  ctx: CanvasRenderingContext2D,
  radius: number,
  time: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const s = Math.max(16, radius * 0.72);
  ctx.save();
  ctx.rotate(time * 18);

  // Outer swirling wind ring
  ctx.globalAlpha = 0.55;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, s * 1.15, 0, Math.PI * 1.45);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.94, Math.PI, Math.PI * 2.5);
  ctx.stroke();

  // 4 sweeping shuriken chakra blades
  ctx.globalAlpha = 0.95;
  for (let i = 0; i < 4; i++) {
    ctx.rotate(Math.PI * 0.5);
    ctx.fillStyle = secondary;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.24);
    ctx.quadraticCurveTo(s * 0.75, -s * 0.7, s * 1.32, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.68, s * 0.18, 0, s * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(s * 0.1, -s * 0.1);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.34, s * 1.1, -s * 0.08);
    ctx.quadraticCurveTo(s * 0.58, s * 0.04, s * 0.1, s * 0.08);
    ctx.closePath();
    ctx.fill();
  }

  // Intense Rasengan core
  ctx.fillStyle = primary;
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** DMC / Iaijutsu-inspired dimensional shatter slash grid */
export function drawJudgmentCutGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number,
  primary: string,
  secondary: string,
  accent: string
) {
  const inv = 1 - t;
  const r = Math.max(28, radius * (0.72 + inv * 0.34));
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.pow(t, 0.52);

  // Darkened glass sphere silhouette
  ctx.fillStyle = secondary;
  ctx.globalAlpha = Math.pow(t, 0.7) * 0.42;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.86, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = Math.pow(t, 0.48);
  // Crisp crisscrossing dimensional slice ribbons
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI + inv * 0.18;
    const len = r * (0.95 + (i % 2) * 0.25);
    const w = Math.max(1.2, (i % 2 === 0 ? 5.2 : 3.2) * t);
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = primary;
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.lineTo(0, -w);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, w);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.moveTo(-len * 0.88, 0);
    ctx.lineTo(0, -w * 0.42);
    ctx.lineTo(len * 0.88, 0);
    ctx.lineTo(0, w * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.strokeStyle = accent;
  ctx.lineWidth = Math.max(1.2, 2.6 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  ctx.stroke();
  drawStarFlare(ctx, 0, 0, r * 0.26 * t + 4, '#ffffff', inv * 1.4);
  ctx.restore();
}

/** Jujutsu Kaisen-inspired Malevolent Shrine dark-crimson Domain backdrop */
export function drawMalevolentShrineDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number
) {
  const inv = 1 - t;
  const r = Math.max(140, radius * (0.55 + Math.min(1, inv * 2.8) * 0.55));
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.pow(t, 0.55) * 0.46;

  // Blood-black domain aura circle
  ctx.fillStyle = '#140407';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = Math.pow(t, 0.48);
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.stroke();

  // Ornate cursed shrine Torii silhouette behind player
  ctx.fillStyle = '#09090b';
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.rect(-72, -110, 144, 16);
  ctx.rect(-56, -86, 112, 11);
  ctx.rect(-44, -96, 14, 108);
  ctx.rect(30, -96, 14, 108);
  ctx.fill();
  ctx.stroke();

  // Dramatic shrine roofline peak
  ctx.fillStyle = '#450a0a';
  ctx.beginPath();
  ctx.moveTo(-98, -108);
  ctx.lineTo(0, -148);
  ctx.lineTo(98, -108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Radial dismantle ring ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + inv * 0.6;
    ctx.strokeStyle = i % 2 === 0 ? '#ef4444' : '#fca5a5';
    ctx.lineWidth = 2.4 * t;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72);
    ctx.lineTo(Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98);
    ctx.stroke();
  }
  ctx.restore();
}

/** Jujutsu Kaisen-inspired Hollow Purple colossal erasure orb projectile */
export function drawHollowPurpleCore(
  ctx: CanvasRenderingContext2D,
  radius: number,
  time: number
) {
  const r = Math.max(30, radius);
  ctx.save();
  // Swirling red + blue convergence ribbons
  ctx.globalAlpha = 0.78;
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.24, time * 8, time * 8 + Math.PI * 1.1);
  ctx.stroke();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.24, time * 8 + Math.PI, time * 8 + Math.PI * 2.1);
  ctx.stroke();

  // Intense violet void halo & jagged sparks
  ctx.globalAlpha = 0.38;
  ctx.fillStyle = '#9333ea';
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = 0.96;
  ctx.fillStyle = '#4c1d95';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e879f9';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
  drawStarFlare(ctx, 0, 0, r * 1.08, '#f5d0fe', time * 6);
  ctx.restore();
}

/** Fate-inspired colossal Excalibur golden holy beam */
export function drawExcaliburBeam(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  t: number
) {
  const inv = 1 - t;
  const w = Math.max(12, width * (0.65 + Math.sin(inv * Math.PI) * 0.75));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.pow(t, 0.45);

  // Outer golden aura wash
  ctx.fillStyle = '#f59e0b';
  ctx.globalAlpha = Math.pow(t, 0.5) * 0.5;
  ctx.beginPath();
  ctx.rect(0, -w * 1.4, length, w * 2.8);
  ctx.fill();

  // Mid radiant gold blade column
  ctx.globalAlpha = Math.pow(t, 0.4);
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.rect(0, -w * 0.86, length, w * 1.72);
  ctx.fill();

  // Blinding white core beam
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.rect(0, -w * 0.42, length, w * 0.84);
  ctx.fill();

  // 3 radiant cross-ring halos pulsing down the beam
  for (let i = 0; i < 3; i++) {
    const px = length * ((i * 0.32 + inv * 0.7) % 0.95);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = Math.max(2, 5 * t);
    ctx.beginPath();
    ctx.ellipse(px, 0, w * 0.32, w * 1.55, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawStarFlare(ctx, 14, 0, w * 1.8, '#ffffff', inv * 2);
  ctx.restore();
}

/** Bleach-inspired Senbonzakura / Hyorinmaru Frost-Blossom Bankai Cyclone */
export function drawBankaiBlossomStorm(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  t: number
) {
  const inv = 1 - t;
  const r = Math.max(80, radius * (0.38 + inv * 0.78));
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = Math.pow(t, 0.52) * 0.25;
  ctx.fillStyle = '#bae6fd';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalAlpha = Math.pow(t, 0.48);
  ctx.strokeStyle = '#7dd3fc';
  ctx.lineWidth = Math.max(2, 5 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.94, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fda4af';
  ctx.lineWidth = Math.max(1.5, 3.2 * t);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.68, inv * 3, inv * 3 + Math.PI * 1.5);
  ctx.stroke();

  // Orbiting ice crystals & sakura petals
  for (let i = 0; i < 16; i++) {
    const a = inv * 5.2 + (i / 16) * Math.PI * 2;
    const pr = r * (0.55 + (i % 3) * 0.18);
    drawSakuraPetal(
      ctx,
      Math.cos(a) * pr,
      Math.sin(a) * pr,
      10 * t + 3,
      a + 1.2,
      i % 2 === 0 ? '#fff1f2' : '#bae6fd',
      i % 2 === 0 ? '#f43f5e' : '#0284c7'
    );
  }
  drawStarFlare(ctx, 0, 0, r * 0.24 * t + 6, '#ffffff', inv * 2.2);
  ctx.restore();
}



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
  | 'taiko_halo';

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
  // KATANA (1-5)
  wpn_01: { formation: 'twin_guard', fxStyle: 'wind_iai', secondaryColor: '#e0f2fe', ribbonColor: '#7dd3fc', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.0 },
  wpn_02: { formation: 'petal_spiral', fxStyle: 'sakura_waltz', secondaryColor: '#fecdd3', ribbonColor: '#fb7185', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.25 },
  wpn_03: { formation: 'wing_fan', fxStyle: 'raikiri_zigzag', secondaryColor: '#fef08a', ribbonColor: '#38bdf8', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.55 },
  wpn_04: { formation: 'twin_wing_high', fxStyle: 'dragon_flame', secondaryColor: '#fde047', ribbonColor: '#f97316', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.45 },
  wpn_05: { formation: 'eclipse_crown', fxStyle: 'blood_moon_rift', secondaryColor: '#fde047', ribbonColor: '#e11d48', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.75 },

  // OFUDA (6-10)
  wpn_06: { formation: 'carousel', fxStyle: 'gale_seal', secondaryColor: '#bae6fd', ribbonColor: '#38bdf8', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.2 },
  wpn_07: { formation: 'carousel', fxStyle: 'frost_crystal', secondaryColor: '#e0f2fe', ribbonColor: '#0ea5e9', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.35 },
  wpn_08: { formation: 'vertical_ring', fxStyle: 'fire_gate', secondaryColor: '#fde047', ribbonColor: '#f97316', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.5 },
  wpn_09: { formation: 'domain_pillars', fxStyle: 'thunder_rods', secondaryColor: '#fef08a', ribbonColor: '#a855f7', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.6 },
  wpn_10: { formation: 'solar_halo', fxStyle: 'solar_decree', secondaryColor: '#ffffff', ribbonColor: '#f59e0b', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.8 },

  // SHURIKEN / KUNAI (11-15)
  wpn_11: { formation: 'side_darts', fxStyle: 'steel_sonic', secondaryColor: '#f1f5f9', ribbonColor: '#94a3b8', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.5 },
  wpn_12: { formation: 'planetary', fxStyle: 'shadow_split', secondaryColor: '#c7d2fe', ribbonColor: '#6366f1', bladeCountBonus: 1, hasImpactFrame: false, orbitSpeed: 1.8 },
  wpn_13: { formation: 'saw_ring', fxStyle: 'windmill_vortex', secondaryColor: '#cffafe', ribbonColor: '#06b6d4', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 2.3 },
  wpn_14: { formation: 'rain_crown', fxStyle: 'crimson_rain', secondaryColor: '#fecdd3', ribbonColor: '#e11d48', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.9 },
  wpn_15: { formation: 'infinity_loop', fxStyle: 'infinity_mirror', secondaryColor: '#f5d0fe', ribbonColor: '#e879f9', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 2.4 },

  // YARI / NAGINATA (16-20)
  wpn_16: { formation: 'spear_rail', fxStyle: 'bamboo_cone', secondaryColor: '#d1fae5', ribbonColor: '#34d399', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 0.9 },
  wpn_17: { formation: 'crescent_guard', fxStyle: 'tidal_wave', secondaryColor: '#e0f2fe', ribbonColor: '#0284c7', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.1 },
  wpn_18: { formation: 'twin_cross', fxStyle: 'void_singularity', secondaryColor: '#ddd6fe', ribbonColor: '#7c3aed', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.25 },
  wpn_19: { formation: 'dragon_spine', fxStyle: 'storm_dragon', secondaryColor: '#fef08a', ribbonColor: '#06b6d4', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.55 },
  wpn_20: { formation: 'heaven_gates', fxStyle: 'heaven_laser', secondaryColor: '#fef08a', ribbonColor: '#f43f5e', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.65 },

  // BOW / CANNON (21-25)
  wpn_21: { formation: 'archer_prism', fxStyle: 'starlight_snap', secondaryColor: '#fef3c7', ribbonColor: '#f59e0b', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.1 },
  wpn_22: { formation: 'archer_prism', fxStyle: 'lunar_prism', secondaryColor: '#e0e7ff', ribbonColor: '#818cf8', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.3 },
  wpn_23: { formation: 'battery_wings', fxStyle: 'magma_blast', secondaryColor: '#fde047', ribbonColor: '#dc2626', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.15 },
  wpn_24: { formation: 'constellation', fxStyle: 'aurora_constellation', secondaryColor: '#cffafe', ribbonColor: '#0284c7', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.45 },
  wpn_25: { formation: 'orbital_rings', fxStyle: 'railgun_beam', secondaryColor: '#fef9c3', ribbonColor: '#38bdf8', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.9 },

  // BELL / FAN / SCYTHE / TAIKO / RING (26-30)
  wpn_26: { formation: 'bell_crown', fxStyle: 'acoustic_ripple', secondaryColor: '#fef9c3', ribbonColor: '#f59e0b', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.15 },
  wpn_27: { formation: 'fan_wings', fxStyle: 'tempest_tornado', secondaryColor: '#a7f3d0', ribbonColor: '#10b981', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.6 },
  wpn_28: { formation: 'reaper_orbit', fxStyle: 'reaper_guillotine', secondaryColor: '#f5d0fe', ribbonColor: '#9333ea', bladeCountBonus: 0, hasImpactFrame: false, orbitSpeed: 1.75 },
  wpn_29: { formation: 'taiko_halo', fxStyle: 'raijin_tomoe', secondaryColor: '#fef08a', ribbonColor: '#3b82f6', bladeCountBonus: 0, hasImpactFrame: true, orbitSpeed: 1.5 },
  wpn_30: { formation: 'eclipse_crown', fxStyle: 'eclipse_sovereign', secondaryColor: '#fef08a', ribbonColor: '#fda4af', bladeCountBonus: 1, hasImpactFrame: true, orbitSpeed: 1.9 },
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

// Compute unique idle floating orbit coordinates for ALL 27 formation geometries across the 30 weapons!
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
    // Primary hovering weapon floats expressively near her forward shoulder aiming cleanly toward target
    return {
      tx: px + side * 27 + Math.cos(aimA) * 14 + Math.cos(w * 0.6) * 3,
      ty: py - 30 + Math.sin(aimA) * 8 + Math.sin(w) * 5,
      ta: aimA + Math.sin(w * 0.5) * 0.08,
      scaleMult: 1.08,
    };
  }

  switch (formation) {
    case 'twin_guard': {
      return {
        tx: px - side * 26 + Math.cos(w) * 4,
        ty: py - 32 + Math.sin(w * 1.1) * 7,
        ta: aimA - side * 0.35 + Math.sin(w) * 0.12,
        scaleMult: 0.85,
      };
    }
    case 'petal_spiral': {
      const a = time * 1.6 + (i / total) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 44,
        ty: py - 24 + Math.sin(a) * 20 + Math.sin(w) * 5,
        ta: a + Math.PI * 0.45,
        scaleMult: 0.82,
      };
    }
    case 'wing_fan':
    case 'twin_wing_high': {
      const spread = formation === 'twin_wing_high' ? Math.PI * 1.15 : Math.PI * 0.92;
      const fa = -Math.PI * 0.5 - spread * 0.5 + f * spread;
      const r = (formation === 'twin_wing_high' ? 56 : 48) + Math.sin(w) * 4;
      return {
        tx: px - side * 10 + Math.cos(fa) * r * 1.15,
        ty: py - 30 + Math.sin(fa) * r * 0.78,
        ta: side >= 0 ? fa + 0.6 : fa - 0.6,
        scaleMult: 0.84,
      };
    }
    case 'eclipse_crown': {
      const a = time * 0.95 + (cloneIdx / cloneCount) * Math.PI * 2;
      const rx = 58 + rank * 3;
      const ry = 32;
      return {
        tx: px + Math.cos(a) * rx,
        ty: py - 34 + Math.sin(a) * ry + Math.cos(w) * 3,
        ta: Math.atan2(Math.sin(a) * ry, Math.cos(a) * rx) + Math.PI * 0.5,
        scaleMult: 0.88,
      };
    }
    case 'carousel': {
      const a = time * (1.8 + rank * 0.25) + (i / total) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * (36 + rank * 3),
        ty: py - 26 + Math.sin(a) * 14 + Math.sin(time * 3 + i) * 5,
        ta: a + Math.PI * 0.5,
        scaleMult: 0.86,
      };
    }
    case 'vertical_ring': {
      const a = time * 1.1 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px - side * 12 + Math.cos(a) * 38,
        ty: py - 32 + Math.sin(a) * 36,
        ta: aimA,
        scaleMult: 0.82,
      };
    }
    case 'domain_pillars': {
      const a = time * 0.9 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 52,
        ty: py - 22 + Math.sin(a) * 26,
        ta: -Math.PI * 0.5,
        scaleMult: 0.9,
      };
    }
    case 'solar_halo': {
      const a = -time * 0.85 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 62,
        ty: py - 32 + Math.sin(a) * 52,
        ta: a + Math.PI * 0.5,
        scaleMult: 0.92,
      };
    }
    case 'side_darts': {
      const offset = (i - (total - 1) * 0.5) * 16;
      return {
        tx: px - side * 24 + Math.cos(w) * 4,
        ty: py - 26 + offset,
        ta: aimA,
        scaleMult: 0.85,
      };
    }
    case 'planetary': {
      const a = time * 2.6 + (i / total) * Math.PI * 2;
      const tilt = i % 2 === 0 ? 1 : -1;
      return {
        tx: px + Math.cos(a) * 46,
        ty: py - 24 + Math.sin(a) * 16 * tilt,
        ta: time * 7 * tilt + i,
        scaleMult: 0.84,
      };
    }
    case 'saw_ring': {
      const a = time * 3.8 + (i / total) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 52,
        ty: py - 20 + Math.sin(a) * 24,
        ta: time * 14 + i,
        scaleMult: 0.92,
      };
    }
    case 'rain_crown': {
      const span = 1.65;
      const frac = cloneCount === 1 ? 0.5 : cloneIdx / (cloneCount - 1);
      const xOff = (frac - 0.5) * 86;
      return {
        tx: px + xOff,
        ty: py - 58 - Math.sin(frac * Math.PI) * 18 + Math.sin(w * 1.4) * 5,
        ta: Math.PI * 0.5 - (frac - 0.5) * span * 0.2,
        scaleMult: 0.84,
      };
    }
    case 'infinity_loop': {
      const t = time * 2.4 + (i / total) * Math.PI * 2;
      const denom = 1 + Math.sin(t) * Math.sin(t);
      const rx = 58 * (Math.cos(t) / denom);
      const ry = 28 * ((Math.sin(t) * Math.cos(t)) / denom);
      return {
        tx: px + rx,
        ty: py - 26 + ry,
        ta: time * 12 + i,
        scaleMult: 0.88,
      };
    }
    case 'spear_rail': {
      return {
        tx: px - side * 20,
        ty: py - 36 + Math.sin(w) * 6,
        ta: aimA,
        scaleMult: 0.9,
      };
    }
    case 'crescent_guard': {
      const a = -Math.PI * 0.5 + (f - 0.5) * 1.8;
      return {
        tx: px + Math.cos(a) * 44,
        ty: py - 24 + Math.sin(a) * 26,
        ta: a + Math.PI * 0.5,
        scaleMult: 0.88,
      };
    }
    case 'twin_cross': {
      const a = -Math.PI * 0.5 + (f - 0.5) * 2.1;
      return {
        tx: px + Math.cos(a) * 48,
        ty: py - 30 + Math.sin(a) * 32,
        ta: a + Math.PI * 0.25,
        scaleMult: 0.9,
      };
    }
    case 'dragon_spine': {
      const s = cloneIdx + 1;
      return {
        tx: px - side * (16 + s * 9),
        ty: py - 28 - s * 4 + Math.sin(time * 4 - s * 0.9) * 12,
        ta: aimA + Math.cos(time * 4 - s * 0.9) * 0.25,
        scaleMult: 0.9 - s * 0.04,
      };
    }
    case 'heaven_gates': {
      const rowY = cloneIdx < 4 ? -64 : -42;
      const idxInRow = cloneIdx % 4;
      const xSpread = (idxInRow - 1.5) * 26;
      return {
        tx: px - side * 14 + xSpread,
        ty: py + rowY + Math.sin(w * 1.2) * 4,
        ta: aimA,
        scaleMult: 0.88,
      };
    }
    case 'archer_prism':
    case 'constellation': {
      const a = aimA + Math.PI + (f - 0.5) * 1.5;
      return {
        tx: px + Math.cos(a) * 42,
        ty: py - 28 + Math.sin(a) * 28,
        ta: aimA,
        scaleMult: 0.82,
      };
    }
    case 'battery_wings': {
      const yOff = (f - 0.5) * 46;
      return {
        tx: px - side * 28 + Math.cos(w) * 3,
        ty: py - 28 + yOff,
        ta: aimA,
        scaleMult: 0.84,
      };
    }
    case 'orbital_rings': {
      const a = time * 1.5 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 58,
        ty: py - 28 + Math.sin(a) * 34,
        ta: aimA,
        scaleMult: 0.86,
      };
    }
    case 'bell_crown': {
      const a = time * 1.4 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 42,
        ty: py - 38 + Math.sin(a) * 14,
        ta: 0,
        scaleMult: 0.84,
      };
    }
    case 'fan_wings': {
      const sideSign = cloneIdx % 2 === 0 ? -1 : 1;
      const tier = Math.floor(cloneIdx / 2) + 1;
      return {
        tx: px + sideSign * (24 + tier * 16),
        ty: py - 28 - tier * 8 + Math.sin(w) * 6,
        ta: sideSign * 0.4 + Math.sin(w) * 0.2,
        scaleMult: 0.88,
      };
    }
    case 'reaper_orbit': {
      const a = time * 1.9 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 52,
        ty: py - 24 + Math.sin(a) * 28,
        ta: a + Math.PI * 0.5,
        scaleMult: 0.94,
      };
    }
    case 'taiko_halo': {
      const a = time * 1.2 + (cloneIdx / cloneCount) * Math.PI * 2;
      return {
        tx: px + Math.cos(a) * 50,
        ty: py - 36 + Math.sin(a) * 46,
        ta: a,
        scaleMult: 0.86,
      };
    }
  }
}

// Render the DUAL celestial flowing silk ribbons ("hagoromo") behind the mage for instant high-budget anime grace!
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
  const segs = 11;
  const len = 46 + rank * 7 + (attacking ? 14 : 0);
  const driftX = -vx * 0.095;
  const driftY = -vy * 0.065;

  for (const side of [-1, 1]) {
    const startX = px + side * 12;
    const startY = py - 24;
    ctx.save();
    // Outer translucent silk aura ribbon
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const t = s / segs;
      const sway = Math.sin(time * (3.6 + rank * 0.35) - t * 4.2 + side) * (8 + t * 14);
      const lift = -Math.sin(t * Math.PI * 0.85) * 16 + t * 8;
      const x = startX + side * (t * len * 0.82) + driftX * t + sway * 0.55;
      const y = startY + lift + driftY * t + Math.cos(time * 3.1 - t * 3.8 + side) * (4 + t * 8);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = primaryColor;
    ctx.globalAlpha = 0.28 + rank * 0.06 + (attacking ? 0.16 : 0);
    ctx.lineWidth = (5 + rank * 1.1) * (attacking ? 1.2 : 1);
    ctx.lineCap = 'round';
    ctx.stroke();

    // Inner luminous white silk thread
    ctx.strokeStyle = secondaryColor;
    ctx.globalAlpha = 0.58 + rank * 0.06;
    ctx.lineWidth = 1.8 + rank * 0.25;
    ctx.stroke();
    ctx.restore();
  }
}

// Render subtle rising Xianxia spirit energy wisps spiraling up around the mage
export function drawRisingAuraWisps(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  time: number,
  color: string,
  accent: string,
  rank: number
) {
  const strands = Math.min(5, 1 + rank);
  ctx.save();
  for (let i = 0; i < strands; i++) {
    const phase = (time * 0.85 + i / strands) % 1;
    const h = phase * (48 + rank * 10);
    const a = time * 4.2 + (i / strands) * Math.PI * 2 + phase * 3.8;
    const r = (24 + rank * 4) * (1 - phase * 0.45);
    const x = px + Math.cos(a) * r;
    const y = py + 2 - h;
    ctx.globalAlpha = Math.sin(phase * Math.PI) * (0.28 + rank * 0.09);
    ctx.fillStyle = i % 2 === 0 ? color : accent;
    const sz = 2 + (1 - phase) * (1.8 + rank * 0.5);
    ctx.fillRect(x - sz * 0.5, y - sz * 0.5, sz, sz * 1.8);
  }
  ctx.restore();
}

// Draw bespoke high-budget sakuga VFX for each of the 30 unique weapon styles!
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
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = Math.pow(t, 0.65);

  switch (fxStyle) {
    case 'wind_iai': {
      // Crisp calligraphy sumi-e ink wind slash + thin razor white sonic streak
      const r = radius * (0.9 + inv * 0.2);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 22 * t;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r, -1.1, 1.1);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, -1.35, 1.35);
      ctx.stroke();
      // Iai horizontal wind line cutting straight across
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-radius * 0.2, -2 * t, radius * 1.45, 4 * t);
      break;
    }

    case 'sakura_waltz': {
      // Sweeping pink ribbon vortex + orbiting 5-petal sakura silhouettes!
      const r = radius * (0.85 + inv * 0.22);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 24 * t;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r, -1.35 + inv * 0.6, 1.35 + inv * 0.6);
      ctx.stroke();
      ctx.strokeStyle = secondary;
      ctx.lineWidth = 8 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r - 12, -1.6 + inv * 0.8, 1.1 + inv * 0.8);
      ctx.stroke();
      for (let p = 0; p < 7; p++) {
        const pa = -1.3 + (p / 6) * 2.6 + inv * 0.5;
        const pr = r + Math.sin(p * 2.3 + inv * 6) * 18;
        ctx.save();
        ctx.translate(Math.cos(pa) * pr, Math.sin(pa) * pr);
        ctx.rotate(pa + inv * 5);
        ctx.fillStyle = p % 2 === 0 ? '#fda4af' : '#fff1f2';
        ctx.beginPath();
        ctx.ellipse(0, 0, 7 * t + 2, 3.5 * t + 1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }

    case 'raikiri_zigzag': {
      // Violent electric lightning arc slash + jagged radial bolts leaping off the curve!
      const r = radius * (0.9 + inv * 0.16);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 24 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * t;
      for (let b = 0; b < 3; b++) {
        ctx.beginPath();
        const off = (b - 1) * 10;
        for (let s = 0; s <= 12; s++) {
          const a = -1.3 + (s / 12) * 2.6;
          const jitter = Math.sin(s * 7.1 + b * 3 + inv * 25) * 16 * t;
          const px = Math.cos(a) * (r + off + jitter);
          const py = Math.sin(a) * (r + off + jitter);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = b === 1 ? '#ffffff' : secondary;
        ctx.lineWidth = (b === 1 ? 5 : 3) * t;
        ctx.stroke();
      }
      break;
    }

    case 'dragon_flame': {
      // Coiling solar fire dragon ribbon sweeping across with billowing flame tongues!
      const r = radius * (0.92 + inv * 0.22);
      for (let layer = 0; layer < 3; layer++) {
        ctx.strokeStyle = layer === 0 ? '#dc2626' : layer === 1 ? '#f97316' : '#fef08a';
        ctx.lineWidth = (38 - layer * 11) * t;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s <= 16; s++) {
          const f = s / 16;
          const a = -1.45 + f * 2.9;
          const coil = Math.sin(f * Math.PI * 3 + inv * 12 + layer) * 10;
          const px = Math.cos(a) * (r + coil);
          const py = Math.sin(a) * (r + coil);
          if (s === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // Blazing solar sparks bursting outward
      ctx.fillStyle = '#fef9c3';
      for (let i = 0; i < 8; i++) {
        const a = -1.2 + (i / 7) * 2.4;
        const dr = r + 14 + inv * 38;
        ctx.fillRect(Math.cos(a) * dr - 3, Math.sin(a) * dr - 3, 6 * t, 6 * t);
      }
      break;
    }

    case 'blood_moon_rift': {
      // APOCALYPTIC Muramasa blood-moon crescent + black ink sky fracture!
      const r = radius * (0.9 + inv * 0.28);
      // Deep obsidian-crimson eclipse smear shadow
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 48 * t;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r, -1.55, 1.55);
      ctx.stroke();
      // Glowing crimson arc
      ctx.strokeStyle = '#f43f5e';
      ctx.lineWidth = 28 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 2, -1.45, 1.45);
      ctx.stroke();
      // Golden divine edge
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 10 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, -1.3, 1.3);
      ctx.stroke();
      // White dimensional razor tear shooting straight through target
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-radius * 0.3, 0);
      ctx.lineTo(radius * 0.6, -14 * t);
      ctx.lineTo(radius * 1.55, 0);
      ctx.lineTo(radius * 0.6, 14 * t);
      ctx.closePath();
      ctx.fill();
      // Shattered crimson moon shards floating off arc
      for (let i = 0; i < 6; i++) {
        const a = -1.2 + (i / 5) * 2.4;
        const d = r + 18 + inv * 44;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d - 8 * t);
        ctx.lineTo(Math.cos(a) * d + 10 * t, Math.sin(a) * d);
        ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d + 8 * t);
        ctx.lineTo(Math.cos(a) * d - 5 * t, Math.sin(a) * d);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'frost_crystal': {
      // Crisp 6-pointed crystalline snowflake shattering outward!
      const r = radius * (0.45 + inv * 0.78);
      ctx.rotate(inv * 1.8);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 6 * t;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        // Crystal chevron branches
        const mid = r * 0.58;
        ctx.moveTo(Math.cos(a) * mid, Math.sin(a) * mid);
        ctx.lineTo(Math.cos(a + 0.35) * r * 0.85, Math.sin(a + 0.35) * r * 0.85);
        ctx.moveTo(Math.cos(a) * mid, Math.sin(a) * mid);
        ctx.lineTo(Math.cos(a - 0.35) * r * 0.85, Math.sin(a - 0.35) * r * 0.85);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5 * t;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * r * 0.62;
        const py = Math.sin(a) * r * 0.62;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      break;
    }

    case 'solar_decree': {
      // Radiant golden sun seal with 12 flaming solar rays!
      const r = radius * (0.5 + inv * 0.72);
      ctx.rotate(inv * 1.6);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 10 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        const len = i % 2 === 0 ? r * 1.55 : r * 1.15;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.1) * r * 0.7, Math.sin(a - 0.1) * r * 0.7);
        ctx.lineTo(Math.cos(a) * len, Math.sin(a) * len);
        ctx.lineTo(Math.cos(a + 0.1) * r * 0.7, Math.sin(a + 0.1) * r * 0.7);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'tidal_wave': {
      // Sweeping Hokusai-style foaming water crescent!
      const r = radius * (0.85 + inv * 0.25);
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 30 * t;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, r, -1.25, 1.25);
      ctx.stroke();
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = 14 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, -1.15, 1.15);
      ctx.stroke();
      ctx.strokeStyle = '#f0f9ff';
      ctx.lineWidth = 5 * t;
      for (let c = 0; c < 5; c++) {
        const a = -1.1 + (c / 4) * 2.2;
        ctx.beginPath();
        ctx.arc(Math.cos(a) * (r + 14), Math.sin(a) * (r + 14), 8 * t, 0, Math.PI);
        ctx.stroke();
      }
      break;
    }

    case 'void_singularity': {
      // Dark violet collapsing gravitational black-hole slash vortex!
      const r = radius * (1.0 - inv * 0.25);
      ctx.rotate(-inv * 5.0);
      ctx.fillStyle = '#0f0524';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
      for (let s = 0; s < 3; s++) {
        const a = (s / 3) * Math.PI * 2;
        ctx.strokeStyle = s === 0 ? '#e879f9' : '#7c3aed';
        ctx.lineWidth = 12 * t;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.82, a, a + 1.45);
        ctx.stroke();
      }
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'storm_dragon': {
      // Coiling sinusoidal Azure Dragon lightning spear surging forward!
      const len = radius * (0.9 + inv * 0.35);
      for (let layer = 0; layer < 2; layer++) {
        ctx.strokeStyle = layer === 0 ? '#06b6d4' : '#fef08a';
        ctx.lineWidth = (layer === 0 ? 22 : 9) * t;
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let s = 0; s <= 18; s++) {
          const f = s / 18;
          const sx = f * len;
          const sy = Math.sin(f * Math.PI * 4 - inv * 14) * (24 * (1 - f * 0.3)) * (layer === 0 ? 1 : 0.75);
          if (s === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
      }
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(len * 0.88, -14 * t);
      ctx.lineTo(len * 1.18, 0);
      ctx.lineTo(len * 0.88, 14 * t);
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'heaven_laser':
    case 'railgun_beam': {
      // Monumental multi-ring accelerator hyper-beam slicing horizontally across the screen!
      const beamLen = radius * (fxStyle === 'railgun_beam' ? 1.05 : 1.38);
      const beamW = (fxStyle === 'railgun_beam' ? 30 : 38) * t;
      ctx.fillStyle = primary;
      ctx.fillRect(0, -beamW, beamLen, beamW * 2);
      ctx.fillStyle = secondary;
      ctx.fillRect(0, -beamW * 0.55, beamLen, beamW * 1.1);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, -beamW * 0.28, beamLen, beamW * 0.56);
      // Stacked accelerator shock rings flying along beam!
      for (let k = 0; k < 4; k++) {
        const rx = 24 + k * (beamLen * 0.22) + inv * 40;
        ctx.strokeStyle = k % 2 === 0 ? '#ffffff' : '#fde047';
        ctx.lineWidth = 4 * t;
        ctx.beginPath();
        ctx.ellipse(rx, 0, 9 * t, beamW * 1.45, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'raijin_tomoe': {
      // Iconic Thunder-God Drum firing 8 jagged lightning pillars outward from spinning tomoe ring!
      const r = radius * (0.42 + inv * 0.65);
      ctx.rotate(inv * 2.5);
      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 14 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.strokeStyle = i % 2 === 0 ? '#fde047' : '#ffffff';
        ctx.lineWidth = 6 * t;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
        ctx.lineTo(Math.cos(a + 0.08) * r * 0.9, Math.sin(a + 0.08) * r * 0.9);
        ctx.lineTo(Math.cos(a - 0.06) * r * 1.25, Math.sin(a - 0.06) * r * 1.25);
        ctx.stroke();
      }
      break;
    }

    case 'reaper_guillotine': {
      // Brutal 360-degree phantom purple execution scythe ring!
      const r = radius * (0.78 + inv * 0.25);
      ctx.rotate(inv * 6.0);
      ctx.strokeStyle = '#581c87';
      ctx.lineWidth = 34 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 1.72);
      ctx.stroke();
      ctx.strokeStyle = '#e879f9';
      ctx.lineWidth = 14 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 4, 0.2, Math.PI * 1.8);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r + 8, 0.8, Math.PI * 1.8);
      ctx.stroke();
      break;
    }

    case 'eclipse_sovereign': {
      // Colossal Tsukuyomi golden-rose dual eclipse domain + void fracture shards!
      const r = radius * (0.45 + inv * 0.68);
      ctx.rotate(inv * 1.9);
      ctx.strokeStyle = '#e11d48';
      ctx.lineWidth = 20 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 8 * t;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.16, r * 0.48, 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.16, r * 0.48, -0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3 * t;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'infinity_mirror': {
      // Magenta figure-8 infinity slash ribbons!
      const r = radius * 0.75;
      ctx.rotate(inv * 3.0);
      ctx.strokeStyle = primary;
      ctx.lineWidth = 14 * t;
      ctx.beginPath();
      for (let s = 0; s <= 24; s++) {
        const a = (s / 24) * Math.PI * 2;
        const d = 1 + Math.sin(a) * Math.sin(a);
        const ix = (r * Math.cos(a)) / d;
        const iy = (r * Math.sin(a) * Math.cos(a)) / d;
        if (s === 0) ctx.moveTo(ix, iy);
        else ctx.lineTo(ix, iy);
      }
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4 * t;
      ctx.stroke();
      break;
    }

    case 'bamboo_cone':
    case 'steel_sonic': {
      // Triple stacked sonic Mach piercing rings!
      for (let k = 0; k < 3; k++) {
        const rx = 18 + k * 28 + inv * 32;
        const ry = (18 + k * 9) * (0.7 + inv * 0.5);
        ctx.strokeStyle = k === 0 ? '#ffffff' : primary;
        ctx.lineWidth = (6 - k * 1.2) * t;
        ctx.beginPath();
        ctx.ellipse(rx, 0, 8 * t, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'crimson_rain':
    case 'thunder_rods':
    case 'fire_gate':
    case 'gale_seal':
    case 'shadow_split':
    case 'windmill_vortex':
    case 'starlight_snap':
    case 'lunar_prism':
    case 'magma_blast':
    case 'aurora_constellation':
    case 'acoustic_ripple':
    case 'tempest_tornado': {
      // Distinct crisp geometric burst tuned by style & intensity
      const r = radius * (0.38 + inv * 0.72);
      ctx.rotate(inv * (fxStyle === 'windmill_vortex' || fxStyle === 'tempest_tornado' ? 6.5 : 2.1));
      ctx.strokeStyle = primary;
      ctx.lineWidth = (10 + intensity * 2) * t;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      const spokes =
        fxStyle === 'magma_blast' ? 8 : fxStyle === 'aurora_constellation' ? 6 : fxStyle === 'lunar_prism' ? 4 : 5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3.5 * t;
      ctx.beginPath();
      for (let k = 0; k <= spokes; k++) {
        const a = (k / spokes) * Math.PI * 2;
        const rr = k % 2 === 0 ? r * 1.2 : r * 0.55;
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      if (fxStyle === 'acoustic_ripple') {
        ctx.strokeStyle = secondary;
        ctx.lineWidth = 4 * t;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
  }

  ctx.restore();
}

// High-contrast Ufotable / One-Piece anime IMPACT FRAME overlay (1-2 frames!)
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
  // Inverted ink silhouette flash
  ctx.fillStyle = progress > 0.5 ? '#06070c' : '#fffdf5';
  ctx.globalAlpha = 0.62;
  ctx.fillRect(0, 0, viewW, viewH);

  // Brutal radial ink wedge lines shooting from attack focal point
  const strokeCol = progress > 0.5 ? accent : '#090b12';
  ctx.fillStyle = strokeCol;
  ctx.globalAlpha = 0.85;
  const maxR = Math.hypot(viewW, viewH);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + progress * 1.3;
    const spread = 0.03 + (i % 3) * 0.015;
    const innerR = 45 + (i % 4) * 28;
    ctx.beginPath();
    ctx.moveTo(screenX + Math.cos(a) * innerR, screenY + Math.sin(a) * innerR);
    ctx.lineTo(screenX + Math.cos(a - spread) * maxR, screenY + Math.sin(a - spread) * maxR);
    ctx.lineTo(screenX + Math.cos(a + spread) * maxR, screenY + Math.sin(a + spread) * maxR);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

import { useEffect, useMemo, useRef } from 'react';
import { BookOpen, Flame, Pause, Repeat, Shield, Swords, Volume2, VolumeX } from 'lucide-react';
import { BIOME_LABELS, WEATHER_LABELS, getCharacterById, getSkillById, getWeaponById } from '../game/catalog';
import { drawSkillIconDataUrl, drawWeaponIconDataUrl } from '../game/sprites';
import type { HudSnapshot, PersistentSave } from '../game/types';

interface HudProps {
  hud: HudSnapshot;
  save: PersistentSave;
  onBindMinimap: (canvas: HTMLCanvasElement | null) => void;
  onSelectSlot: (idx: number) => void;
  onTriggerUlt: () => void;
  onSummonBoss: () => void;
  onToggleAutoAttack: () => void;
  onOpenArmory: () => void;
  onOpenBestiary: () => void;
  onToggleMute: () => void;
  onTogglePause: () => void;
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function Hud({
  hud,
  save,
  onBindMinimap,
  onSelectSlot,
  onTriggerUlt,
  onSummonBoss,
  onToggleAutoAttack,
  onOpenArmory,
  onOpenBestiary,
  onToggleMute,
  onTogglePause,
}: HudProps) {
  const miniRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    onBindMinimap(miniRef.current);
    return () => onBindMinimap(null);
  }, [onBindMinimap]);

  const weaponIcons = useMemo(() => {
    const map: Record<string, string> = {};
    for (const id of hud.equippedSlots) {
      map[id] = drawWeaponIconDataUrl(getWeaponById(id));
    }
    return map;
  }, [hud.equippedSlots]);

  const skillIcons = useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of hud.activeSkills) {
      map[s.skillId] = drawSkillIconDataUrl(getSkillById(s.skillId));
    }
    return map;
  }, [hud.activeSkills]);

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const ghostHpPct = Math.max(0, Math.min(100, (hud.ghostHp / Math.max(1, hud.maxHp)) * 100));
  const spiritPct = Math.max(0, Math.min(100, (hud.spirit / Math.max(1, hud.maxSpirit)) * 100));
  const xpPct = Math.max(0, Math.min(100, (hud.xp / Math.max(1, hud.xpToNext)) * 100));
  const biome = BIOME_LABELS[hud.biome];
  const char = getCharacterById(hud.characterId);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Left: Character, Vitality, Spirit, XP & Biome/Weather */}
      <div className="fixed top-4 left-4 flex flex-col gap-2 w-[245px] sm:w-[275px]">
        <div className="bg-[#0d1018]/88 border border-[#d4a65a]/45 p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.55)]">
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#f3d18d] truncate">
              Lv.{hud.level} {char.name}
            </span>
            <span className="text-xs font-mono-num font-bold text-[#f8fafc] hud-text-shadow">
              {hud.hp}/{hud.maxHp}
            </span>
          </div>
          {/* HP Bar */}
          <div className="relative h-3.5 bg-[#1b1f2c] border border-[#090b12] overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#fde68a] transition-all duration-300"
              style={{ width: `${ghostHpPct}%` }}
            />
            <div
              className="absolute inset-y-0 left-0 bg-[#e11d48]"
              style={{ width: `${hpPct}%` }}
            />
            <div className="absolute inset-x-0 top-0 h-1 bg-white/25" />
          </div>

          {/* Spirit Bar */}
          <div className="flex items-center justify-between mt-1.5 mb-0.5">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#7dd3fc]">
              Spirit {hud.ultReady ? '[Q SIAP]' : ''}
            </span>
            <span className="text-[10px] font-mono-num text-[#bae6fd]">{hud.spirit}%</span>
          </div>
          <div className="relative h-2 bg-[#162030] border border-[#090b12] overflow-hidden">
            <div
              className="absolute inset-y-0 left-0"
              style={{
                width: `${spiritPct}%`,
                backgroundColor: hud.ultReady ? '#fde047' : '#38bdf8',
              }}
            />
          </div>

          {/* XP Bar */}
          <div className="relative h-1.5 bg-[#111520] mt-2 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#34d399]"
              style={{ width: `${xpPct}%` }}
            />
          </div>
        </div>

        {/* Unboxed biome & weather metadata */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#e8dfc8]/92 hud-text-shadow px-1">
          <span className="font-semibold" style={{ color: biome.accent }}>
            {biome.name}
          </span>
          <span aria-hidden="true">·</span>
          <span>{WEATHER_LABELS[hud.weather]}</span>
        </div>

        {hud.combo >= 3 && (
          <div className="px-1 flex items-baseline gap-2 hud-text-shadow">
            <span className="text-2xl font-display font-bold text-[#fde047] hud-stroke">
              {hud.combo}
            </span>
            <span className="text-[11px] font-bold tracking-wider uppercase text-[#fda4af]">
              Kombo
            </span>
          </div>
        )}
      </div>

      {/* Top-Center: Stage / Wave / Timer + Colossal Boss Bar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 w-[min(520px,54vw)]">
        <div className="flex items-center gap-2 text-[11px] font-mono-num text-[#f3efe6] hud-text-shadow whitespace-nowrap">
          <span className="font-display font-bold text-[#fde68a]">
            STAGE {hud.stageId}{hud.stageLoop > 0 ? ` (+${hud.stageLoop})` : ''}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#c084fc] font-bold">Tier {hud.difficultyTier}</span>
          <span aria-hidden="true">·</span>
          <span>Gel. {hud.waveNumber}</span>
          <span aria-hidden="true">·</span>
          <span>{formatTime(hud.elapsed)}</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#fda4af]">{hud.enemyCount} Yokai</span>
        </div>

        {hud.boss && (
          <div className="w-full bg-[#0d1018]/92 border-2 border-[#e11d48]/80 px-3.5 py-2 shadow-md">
            <div className="flex items-baseline justify-between gap-2 mb-1">
              <div className="flex items-baseline gap-2 truncate">
                <span className="text-sm font-display font-bold text-[#fde68a] tracking-wide truncate">
                  #{hud.boss.index} {hud.boss.name}
                </span>
                <span className="text-[10px] text-[#fda4af] truncate hidden sm:inline">
                  {hud.boss.epithet}
                </span>
              </div>
              <span className="text-[11px] font-mono-num font-bold text-[#f8fafc] whitespace-nowrap">
                F{hud.boss.phase} · {hud.boss.hp.toLocaleString('id-ID')}
              </span>
            </div>
            <div className="relative h-3.5 bg-[#1e1520] border border-[#090b12] overflow-hidden">
              <div
                className="absolute inset-0 bg-[#fde68a] origin-left will-change-transform"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, hud.boss.ghostHp / Math.max(1, hud.boss.maxHp)))})`,
                }}
              />
              <div
                className="absolute inset-0 origin-left will-change-transform"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, hud.boss.hp / Math.max(1, hud.boss.maxHp)))})`,
                  backgroundColor: hud.boss.phase === 3 ? '#f43f5e' : hud.boss.color,
                }}
              />
            </div>
          </div>
        )}

        {/* Transient Action Banner (nested so boss mount never jumps its fixed position) */}
        {hud.bannerText && (
          <div className="mt-1 px-7 py-2 bg-[#0d1018]/92 border-y border-[#d4a65a]/75 text-center shadow-md">
            <div className="font-display text-lg font-bold text-[#fde68a] tracking-wider hud-text-shadow whitespace-nowrap">
              {hud.bannerText}
            </div>
            {hud.bannerSub && (
              <div className="text-[11px] text-[#f3efe6]/85 mt-0.5 whitespace-nowrap">{hud.bannerSub}</div>
            )}
          </div>
        )}
      </div>

      {/* Top-Right: Utility Buttons + Minimap */}
      <div className="fixed top-4 right-4 flex flex-col items-end gap-2">
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            title={`Auto-Attack: ${hud.autoAttack ? 'ON' : 'OFF'} (R)`}
            aria-label="Toggle Auto-Attack"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleAutoAttack();
            }}
            className={`w-9 h-9 flex items-center justify-center border cursor-pointer ${
              hud.autoAttack
                ? 'bg-[#064e3b]/90 border-[#34d399]/75 text-[#6ee7b7]'
                : 'bg-[#0d1018]/90 border-[#d4a65a]/35 text-[#94a3b8]'
            }`}
          >
            <Repeat className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Senjata & Upgrade (Tab)"
            aria-label="Senjata dan Upgrade"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenArmory();
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#0d1018]/90 hover:bg-[#1f2638] border border-[#d4a65a]/45 text-[#f3d18d] cursor-pointer"
          >
            <Swords className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Bestiary Yokai (B)"
            aria-label="Bestiary Yokai"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenBestiary();
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#0d1018]/90 hover:bg-[#1f2638] border border-[#d4a65a]/45 text-[#f3d18d] cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Panggil Bos Berikutnya (G)"
            aria-label="Panggil Bos"
            disabled={Boolean(hud.boss)}
            onClick={(e) => {
              e.currentTarget.blur();
              onSummonBoss();
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#0d1018]/90 hover:bg-[#3a1622] border border-[#e11d48]/60 text-[#fda4af] disabled:opacity-40 cursor-pointer"
          >
            <Flame className="w-4 h-4" />
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Suara (M)"
            aria-label="Suara"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#0d1018]/90 hover:bg-[#1f2638] border border-[#d4a65a]/45 text-[#e8dfc8] cursor-pointer"
          >
            {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            type="button"
            tabIndex={-1}
            title="Jeda (Esc)"
            aria-label="Jeda"
            onClick={(e) => {
              e.currentTarget.blur();
              onTogglePause();
            }}
            className="w-9 h-9 flex items-center justify-center bg-[#0d1018]/90 hover:bg-[#1f2638] border border-[#d4a65a]/45 text-[#e8dfc8] cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>

        {/* Live Minimap Canvas */}
        <div className="bg-[#0d1018]/90 border border-[#d4a65a]/45 p-1 shadow-[0_4px_16px_rgba(0,0,0,0.6)]">
          <canvas
            ref={miniRef}
            width={116}
            height={116}
            className="block w-[104px] h-[104px] sm:w-[116px] sm:h-[116px] pixelated"
          />
          <div className="mt-1 flex items-center justify-between text-[10px] font-mono-num text-[#dfd5c2] px-0.5">
            <span>Skor {hud.score}</span>
            <span>Kill {hud.kills}</span>
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono-num text-[#fde047] px-0.5">
            <span>Magatama</span>
            <span>{hud.coins.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {hud.nearShrine && (
          <div className="bg-[#0d1018]/92 border border-[#34d399]/60 px-2.5 py-1 text-[11px] font-semibold text-[#6ee7b7]">
            [F] Pulihkan HP & Spirit
          </div>
        )}
        {hud.nearAltarBossIndex && !hud.boss && (
          <div className="bg-[#0d1018]/92 border border-[#f43f5e]/70 px-2.5 py-1 text-[11px] font-semibold text-[#fda4af]">
            [F] Tantang Bos #{hud.nearAltarBossIndex}
          </div>
        )}
      </div>

      {/* Bottom-Center: Active Skills Row + Primary Weapon Quick-Swap Slots */}
      <div className="fixed bottom-3 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 pointer-events-auto">
        {/* Focused 3-Slot Build Skills + Resonance Label */}
        {hud.activeSkills.length > 0 && (
          <div className="flex flex-col items-center gap-1">
            {hud.buildLabel && (
              <div
                className="text-[10px] font-mono-num font-bold tracking-wider uppercase hud-text-shadow"
                style={{ color: hud.buildColor ?? '#fde68a' }}
                title={hud.buildBonusText}
              >
                {hud.buildLabel}
              </div>
            )}
            <div className="flex items-center gap-1.5">
              {hud.activeSkills.map((sk) => (
                <div
                  key={sk.skillId}
                  title={`${sk.name} (Lv.${sk.level}${sk.evolved ? ' EVOLUSI' : ''})${sk.bonusSummary ? ` · ${sk.bonusSummary}` : ''}`}
                  className={`relative w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#0b0e16]/92 border overflow-hidden ${
                    sk.evolved ? 'border-[#fde047]' : sk.bonusSummary ? 'border-[#38bdf8]/80' : 'border-[#d4a65a]/45'
                  }`}
                >
                  <div
                    className="absolute inset-x-0 bottom-0 bg-white/10"
                    style={{ height: `${(1 - sk.cooldownRatio) * 100}%` }}
                  />
                  <img
                    src={skillIcons[sk.skillId]}
                    alt={sk.name}
                    className="w-7 h-7 sm:w-8 sm:h-8 relative pointer-events-none"
                  />
                  <span
                    className={`absolute bottom-0 right-0.5 text-[8px] font-mono-num font-bold leading-none ${
                      sk.evolved ? 'text-[#fde047]' : 'text-[#f8fafc]'
                    }`}
                  >
                    {sk.evolved ? '★' : sk.level}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Primary Weapon Quick-Swap + Dash + Ult */}
        <div className="flex items-end gap-2">
          {hud.equippedSlots.map((id, idx) => {
            const w = getWeaponById(id);
            const lvl = save.weaponLevels[id] ?? 1;
            const active = idx === hud.activeSlot;
            return (
              <button
                key={id}
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onSelectSlot(idx);
                }}
                className={`relative w-12 h-12 sm:w-13 sm:h-13 flex flex-col items-center justify-center border-2 transition-transform cursor-pointer ${
                  active
                    ? 'bg-[#221c2c]/95 border-[#fde047] -translate-y-1 shadow-[0_6px_14px_rgba(253,224,71,0.22)]'
                    : 'bg-[#0d1018]/88 border-[#d4a65a]/35 hover:border-[#d4a65a]/75'
                }`}
                title={`${w.name} Lv.${lvl}`}
                aria-label={`Slot ${idx + 1}: ${w.name}`}
              >
                <span className="absolute top-0.5 left-1 text-[9px] font-mono-num text-[#dfd5c2]/80">
                  {idx + 1}
                </span>
                <span className="absolute top-0.5 right-1 text-[9px] font-mono-num text-[#fde047]">
                  +{lvl}
                </span>
                <img
                  src={weaponIcons[id]}
                  alt={w.name}
                  className="w-8 h-8 sm:w-9 sm:h-9 pixelated pointer-events-none"
                />
              </button>
            );
          })}

          <div
            className="relative w-11 h-11 sm:w-12 sm:h-12 flex flex-col items-center justify-center bg-[#0d1018]/88 border border-[#38bdf8]/45 text-[9px] font-bold text-[#7dd3fc] overflow-hidden"
            title="Dash (Space)"
          >
            <div
              className="absolute inset-x-0 bottom-0 bg-[#38bdf8]/25"
              style={{ height: `${hud.dashReadyRatio * 100}%` }}
            />
            <Shield className="w-3.5 h-3.5 relative" />
            <span className="relative mt-0.5">SPC</span>
          </div>

          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onTriggerUlt();
            }}
            disabled={!hud.ultReady}
            className={`relative w-12 h-12 sm:w-13 sm:h-13 flex flex-col items-center justify-center border-2 text-[10px] font-bold cursor-pointer ${
              hud.ultReady
                ? 'bg-[#4c0519]/95 border-[#fde047] text-[#fde047]'
                : 'bg-[#0d1018]/80 border-[#475569]/50 text-[#94a3b8] opacity-75 cursor-default'
            }`}
            title="Tsukuyomi Cleave (Q)"
            aria-label="Ultimate Tsukuyomi Cleave"
          >
            <Flame className="w-4 h-4" />
            <span>ULT Q</span>
          </button>
        </div>
      </div>
    </div>
  );
}

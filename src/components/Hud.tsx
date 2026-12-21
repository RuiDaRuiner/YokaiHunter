import { useEffect, useMemo, useRef } from 'react';
import { BookOpen, Flame, Pause, Repeat, Shield, Skull, Swords, Volume2, VolumeX } from 'lucide-react';
import { BIOME_LABELS, WEATHER_LABELS, getCharacterById, getSkillById, getWeaponById } from '../game/catalog';
import { drawPetIconDataUrl, getPetById } from '../game/pets';
import { drawSkillIconDataUrl, drawWeaponIconDataUrl } from '../game/sprites';
import type { HudSnapshot, PersistentSave } from '../game/types';

interface HudProps {
  hud: HudSnapshot;
  save: PersistentSave;
  onBindMinimap: (canvas: HTMLCanvasElement | null) => void;
  onSelectSlot: (idx: number) => void;
  onTriggerUlt: () => void;
  onCycleUlt: () => void;
  onSummonBoss: () => void;
  onAddCurse: () => void;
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
  onCycleUlt,
  onSummonBoss,
  onAddCurse,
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

  const hpRatio = Math.max(0, Math.min(1, hud.hp / Math.max(1, hud.maxHp)));
  const ghostHpRatio = Math.max(0, Math.min(1, hud.ghostHp / Math.max(1, hud.maxHp)));
  const spiritRatio = Math.max(0, Math.min(1, hud.spirit / Math.max(1, hud.maxSpirit)));
  const xpRatio = Math.max(0, Math.min(1, hud.xp / Math.max(1, hud.xpToNext)));
  const biome = BIOME_LABELS[hud.biome];
  const char = getCharacterById(hud.characterId);
  const activePet = useMemo(() => getPetById(hud.equippedPetId), [hud.equippedPetId]);
  const activePetIcon = useMemo(() => (activePet ? drawPetIconDataUrl(activePet) : ''), [activePet]);

  return (
    <div className="fixed inset-0 z-10 pointer-events-none">
      {/* Top-Left: Character, Vitality, Spirit, XP & Biome/Weather */}
      <div
        className="fixed flex flex-col gap-1.5 sm:gap-2 w-[166px] sm:w-[275px]"
        style={{
          top: 'max(10px, env(safe-area-inset-top))',
          left: 'max(10px, env(safe-area-inset-left))',
        }}
      >
        <div className="bg-[#0d1018]/88 border border-[#d4a65a]/45 p-1.5 sm:p-2.5 shadow-[0_4px_16px_rgba(0,0,0,0.55)]">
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
              className="absolute inset-0 bg-[#fde68a] origin-left transition-transform duration-300 will-change-transform"
              style={{ transform: `scaleX(${ghostHpRatio})` }}
            />
            <div
              className="absolute inset-0 bg-[#e11d48] origin-left will-change-transform"
              style={{ transform: `scaleX(${hpRatio})` }}
            />
            <div className="absolute inset-x-0 top-0 h-1 bg-white/25" />
          </div>

          {/* Spirit Bar */}
          <div className="flex items-center justify-between mt-1.5 mb-0.5">
            <span className="text-[10px] font-bold tracking-widest uppercase text-[#7dd3fc]">
              Spirit {hud.ultReady ? `[Q] ${hud.ultName}` : ''}
            </span>
            <span className="text-[10px] font-mono-num text-[#bae6fd]">{hud.spirit}%</span>
          </div>
          <div className="relative h-2 bg-[#162030] border border-[#090b12] overflow-hidden">
            <div
              className="absolute inset-0 origin-left will-change-transform"
              style={{
                transform: `scaleX(${spiritRatio})`,
                backgroundColor: hud.ultReady ? '#fde047' : '#38bdf8',
              }}
            />
          </div>

          {/* XP Bar */}
          <div className="relative h-1.5 bg-[#111520] mt-2 overflow-hidden">
            <div
              className="absolute inset-0 bg-[#34d399] origin-left will-change-transform"
              style={{ transform: `scaleX(${xpRatio})` }}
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

        {/* Compact Active Pet Companion Badge */}
        {activePet && (
          <div className="hidden sm:flex items-center gap-2 bg-[#0d1018]/85 border border-[#d4a65a]/40 p-1.5 w-[205px]">
            <div
              className="w-9 h-9 shrink-0 bg-[#090b12] border overflow-hidden"
              style={{ borderColor: activePet.primaryColor }}
            >
              <img src={activePetIcon} alt={activePet.name} className="w-9 h-9" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[10px] font-display font-bold truncate" style={{ color: activePet.accentColor }}>
                {activePet.name}
              </div>
              <div className="h-1 bg-[#161c2c] mt-1 overflow-hidden">
                <div
                  className="h-full origin-left will-change-transform"
                  style={{
                    transform: `scaleX(${Math.max(0, Math.min(1, hud.petCooldownRatio))})`,
                    backgroundColor: activePet.primaryColor,
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {hud.combo >= 3 && (
          <div className="px-1 flex flex-col gap-0.5 hud-text-shadow max-w-[155px]">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-2xl font-display font-bold hud-stroke ${
                  hud.comboFeverActive ? 'text-[#fde047]' : 'text-[#fef3c7]'
                }`}
              >
                {hud.combo}
              </span>
              <span
                className={`text-[11px] font-bold tracking-wider uppercase ${
                  hud.comboFeverActive ? 'text-[#fde047]' : 'text-[#fda4af]'
                }`}
              >
                {hud.comboFeverActive ? 'Kombo Fever' : 'Kombo'}
              </span>
            </div>
            <div className="h-1 bg-[#141724]/85 overflow-hidden">
              <div
                className={`h-full origin-left will-change-transform ${
                  hud.comboFeverActive ? 'bg-[#fde047]' : 'bg-[#fb7185]'
                }`}
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, hud.comboTimer / 2.85))})`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Top-Center: Stage / Wave / Timer + Colossal Boss Bar */}
      <div
        className="fixed left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 sm:gap-2 w-[min(520px,58vw)]"
        style={{ top: 'max(10px, env(safe-area-inset-top))' }}
      >
        <div className="hidden md:flex items-center gap-2 text-[11px] font-mono-num text-[#f3efe6] hud-text-shadow whitespace-nowrap">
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
          <span className="font-bold tracking-wider" style={{ color: hud.threatColor }}>
            {hud.threatLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-[#fda4af]">{hud.enemyCount} Yokai</span>
        </div>
        <div className="flex md:hidden items-center gap-1.5 text-[9px] font-mono-num text-[#f3efe6] hud-text-shadow whitespace-nowrap mt-[92px] sm:mt-0">
          <span className="font-display font-bold text-[#fde68a]">S{hud.stageId}</span>
          <span>·</span>
          <span>G{hud.waveNumber}</span>
          <span>·</span>
          <span>{formatTime(hud.elapsed)}</span>
          <span>·</span>
          <span className="font-bold" style={{ color: hud.threatColor }}>
            {hud.threatLabel}
          </span>
        </div>

        {hud.activeEvent && hud.activeEventName && hud.activeEventDuration > 0 && (() => {
          const evColor =
            hud.activeEvent === 'blood_moon_frenzy'
              ? '#fb7185'
              : hud.activeEvent === 'treasure_rush'
              ? '#fde047'
              : hud.activeEvent === 'elite_ambush'
              ? '#c084fc'
              : '#38bdf8';
          const evRatio = Math.max(0, Math.min(1, hud.activeEventTimer / Math.max(0.1, hud.activeEventDuration)));
          return (
            <div
              className="w-[min(280px,54vw)] bg-[#0d1018]/92 border px-2.5 py-1 shadow-md"
              style={{ borderColor: `${evColor}b3` }}
            >
              <div className="flex items-center justify-between text-[10px] font-mono-num font-bold tracking-wider uppercase mb-0.5">
                <span style={{ color: evColor }}>{hud.activeEventName}</span>
                <span className="text-[#f8fafc]">{Math.ceil(hud.activeEventTimer)}d</span>
              </div>
              <div className="h-1 bg-[#141824] overflow-hidden">
                <div
                  className="h-full origin-left will-change-transform"
                  style={{ transform: `scaleX(${evRatio})`, backgroundColor: evColor }}
                />
              </div>
            </div>
          );
        })()}

        {!hud.boss && hud.stageKillGoal && hud.stageKillGoal > 0 && (
          <div className="flex items-center gap-2 w-[min(240px,46vw)]">
            <div className="flex-1 h-1.5 bg-[#121622]/90 border border-[#d4a65a]/30 overflow-hidden">
              <div
                className="h-full bg-[#fb7185] origin-left will-change-transform"
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, (hud.stageKills ?? 0) / hud.stageKillGoal))})`,
                }}
              />
            </div>
            <span className="text-[9px] font-mono-num text-[#fde68a]/90 hud-text-shadow whitespace-nowrap">
              {Math.max(0, hud.stageKillGoal - (hud.stageKills ?? 0)) === 0
                ? 'Bos Siap!'
                : `Bos ${Math.max(0, hud.stageKillGoal - (hud.stageKills ?? 0))} kill`}
            </span>
          </div>
        )}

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
      <div
        className="fixed flex flex-col items-end gap-1.5 sm:gap-2"
        style={{
          top: 'max(10px, env(safe-area-inset-top))',
          right: 'max(10px, env(safe-area-inset-right))',
        }}
      >
        <div className="flex flex-wrap justify-end items-center gap-1 sm:gap-1.5 pointer-events-auto max-w-[164px] sm:max-w-none">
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
            title={`Kutukan [C]: Lv.${hud.curseLevel}/10 (+${hud.curseLevel * 25}% Magatama, +${hud.curseLevel * 18}% XP, +${hud.curseLevel * 15}% Skor · Musuh lebih ganas)`}
            aria-label="Tambah Kutukan"
            disabled={hud.curseLevel >= 10}
            onClick={(e) => {
              e.currentTarget.blur();
              onAddCurse();
            }}
            className={`relative h-9 px-2 flex items-center justify-center gap-1 border cursor-pointer disabled:opacity-55 ${
              hud.curseLevel > 0
                ? 'bg-[#3b0d1b]/92 border-[#fb7185]/80 text-[#fda4af]'
                : 'bg-[#0d1018]/90 hover:bg-[#2a1220] border-[#d4a65a]/45 text-[#fda4af]'
            }`}
          >
            <Skull className="w-3.5 h-3.5" />
            <span className="text-[10px] font-mono-num font-bold leading-none">
              {hud.curseLevel > 0 ? `+${hud.curseLevel}` : 'C'}
            </span>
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
            className="block w-[74px] h-[74px] sm:w-[116px] sm:h-[116px] pixelated"
          />
          <div className="mt-1 flex items-center justify-between text-[9px] sm:text-[10px] font-mono-num text-[#dfd5c2] px-0.5">
            <span>Skor {hud.score}</span>
            <span className="hidden sm:inline">Kill {hud.kills}</span>
          </div>
          <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono-num text-[#fde047] px-0.5">
            <span className="hidden sm:inline">Magatama</span>
            <span className="sm:hidden">Mgt</span>
            <span>{hud.coins.toLocaleString('id-ID')}</span>
          </div>
        </div>

        {hud.nearShrine && (
          (hud.nearShrineCooldownSec ?? 0) > 0 ? (
            <div className="bg-[#0d1018]/88 border border-[#64748b]/55 px-2.5 py-1 text-[11px] font-mono-num text-[#cbd5e1]">
              Kuil mengisi ({hud.nearShrineCooldownSec}d)
            </div>
          ) : (
            <div className="bg-[#0d1018]/92 border border-[#34d399]/75 px-2.5 py-1 text-[11px] font-semibold text-[#6ee7b7]">
              [F] Pulihkan HP & Spirit
            </div>
          )
        )}
        {hud.nearAltarBossIndex && !hud.boss && (
          <div className="bg-[#0d1018]/92 border border-[#f43f5e]/70 px-2.5 py-1 text-[11px] font-semibold text-[#fda4af]">
            [F] Tantang Bos #{hud.nearAltarBossIndex}
          </div>
        )}
      </div>

      {/* Bottom-Center: Active Skills Row + Primary Weapon Quick-Swap Slots */}
      <div
        className="fixed left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 sm:gap-1.5 pointer-events-auto scale-[0.82] sm:scale-100 origin-bottom"
        style={{ bottom: 'max(10px, env(safe-area-inset-bottom))' }}
      >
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
                    className="absolute inset-0 bg-white/10 origin-bottom will-change-transform"
                    style={{ transform: `scaleY(${Math.max(0, Math.min(1, 1 - sk.cooldownRatio))})` }}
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
        <div className="flex items-end gap-1.5 sm:gap-2">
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
                className={`relative w-11 h-11 sm:w-13 sm:h-13 flex flex-col items-center justify-center border-2 transition-transform cursor-pointer ${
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
                  className="w-7 h-7 sm:w-9 sm:h-9 pixelated pointer-events-none"
                />
              </button>
            );
          })}

          <div
            className="hidden sm:flex relative w-11 h-11 sm:w-12 sm:h-12 flex-col items-center justify-center bg-[#0d1018]/88 border border-[#38bdf8]/45 text-[9px] font-bold text-[#7dd3fc] overflow-hidden"
            title="Dash (Space)"
          >
            <div
              className="absolute inset-0 bg-[#38bdf8]/25 origin-bottom will-change-transform"
              style={{ transform: `scaleY(${Math.max(0, Math.min(1, hud.dashReadyRatio))})` }}
            />
            <Shield className="w-3.5 h-3.5 relative" />
            <span className="relative mt-0.5">SPC</span>
          </div>

          <div className="hidden sm:flex items-end gap-1">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onTriggerUlt();
              }}
              disabled={!hud.ultReady}
              className={`relative w-14 h-12 sm:h-13 flex flex-col items-center justify-center border-2 text-[9px] font-bold cursor-pointer px-1 ${
                hud.ultReady
                  ? 'bg-[#2a1020]/95 text-[#fde047]'
                  : 'bg-[#0d1018]/80 border-[#475569]/50 text-[#94a3b8] opacity-75 cursor-default'
              }`}
              style={hud.ultReady ? { borderColor: hud.ultColor, boxShadow: `0 0 14px ${hud.ultColor}55` } : undefined}
              title={`${hud.ultName} (Q)`}
              aria-label={`Ultimate ${hud.ultName}`}
            >
              <Flame className="w-4 h-4" style={{ color: hud.ultReady ? hud.ultColor : undefined }} />
              <span className="truncate max-w-full">Q · ULT</span>
            </button>
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                onCycleUlt();
              }}
              className="w-7 h-12 sm:h-13 flex flex-col items-center justify-center border border-[#d4a65a]/45 bg-[#0d1018]/88 hover:bg-[#1e2538] text-[9px] font-mono-num font-bold text-[#fde68a] cursor-pointer"
              title="Ganti Ultimate (U)"
              aria-label="Ganti Ultimate"
            >
              <span>U</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

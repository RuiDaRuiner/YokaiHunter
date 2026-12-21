import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { CHARACTERS, STAGES, ULTIMATES, WEATHER_LABELS } from '../game/catalog';
import { drawPetIconDataUrl, getPetById } from '../game/pets';
import type { CharacterId, UltimateId } from '../game/types';

interface TitleScreenProps {
  bestScore: number;
  bestTimeSec?: number;
  bestStage?: number;
  discoveredGhosts: number;
  defeatedBosses: number;
  equippedPetId?: string | null;
  unlockedPetsCount?: number;
  selectedCharacter: CharacterId;
  selectedStage: number;
  selectedUltimate: UltimateId;
  clearedStages: Record<number, number>;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectStage: (stageId: number) => void;
  onSelectUltimate: (ultId: UltimateId) => void;
  onRandomizeWorld: () => void;
  onStart: () => void;
  onOpenArmory: () => void;
  onOpenBestiary: () => void;
}

export function TitleScreen({
  bestScore,
  bestTimeSec = 0,
  bestStage = 1,
  discoveredGhosts,
  defeatedBosses,
  equippedPetId = null,
  unlockedPetsCount = 1,
  selectedStage,
  selectedUltimate,
  clearedStages,
  onSelectStage,
  onSelectUltimate,
  onRandomizeWorld,
  onStart,
  onOpenArmory,
  onOpenBestiary,
}: TitleScreenProps) {
  const akari = CHARACTERS[0];
  const clearedCount = Object.keys(clearedStages).length;
  const activePet = useMemo(() => getPetById(equippedPetId), [equippedPetId]);
  const activePetIcon = useMemo(() => (activePet ? drawPetIconDataUrl(activePet) : ''), [activePet]);

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-7 md:p-9 pointer-events-none overflow-y-auto game-scroll"
      style={{
        paddingTop: 'max(16px, env(safe-area-inset-top))',
        paddingBottom: 'max(16px, env(safe-area-inset-bottom))',
      }}
    >
      {/* Subtle scrim so live procedural world tour breathes behind selection */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 72% 38%, rgba(9,11,18,0.08) 0%, rgba(9,11,18,0.72) 68%, rgba(9,11,18,0.92) 100%)',
        }}
      />

      {/* Top quiet stats row */}
      <div className="relative flex flex-wrap items-center justify-end gap-4 sm:gap-6 text-[11px] sm:text-xs text-[#dfd5c2]/90 font-mono-num hud-text-shadow">
        {bestTimeSec > 0 && (
          <span className="text-[#7dd3fc]">
            WAKTU {Math.floor(bestTimeSec / 60)}:{(Math.floor(bestTimeSec) % 60).toString().padStart(2, '0')}
          </span>
        )}
        {bestStage > 1 && <span className="text-[#c084fc]">REKOR STAGE {bestStage}</span>}
        {bestScore > 0 && <span>TERBAIK {bestScore.toLocaleString('id-ID')}</span>}
        <span>YOKAI {discoveredGhosts}/80</span>
        <span>BOS {defeatedBosses}/20</span>
        <span>PET {unlockedPetsCount}/20</span>
        <span>STAGE {clearedCount}/5</span>
      </div>

      {/* Main Content: Lockup + CTA + Akari Hero & Stage Picker */}
      <div className="relative my-auto grid grid-cols-1 xl:grid-cols-[minmax(320px,500px)_1fr] gap-5 sm:gap-6 items-end pointer-events-auto">
        {/* Left: Emblem & Primary Actions */}
        <div className="flex flex-col items-start gap-4 sm:gap-5">
          <svg
            viewBox="0 0 580 148"
            className="w-full max-w-[320px] sm:max-w-[460px] h-auto"
            role="img"
            aria-label="Yokai Hunter: Crimson Moon"
          >
            <circle cx="62" cy="70" r="46" fill="#be123c" />
            <circle cx="76" cy="58" r="38" fill="#12141e" />
            <path d="M12 118 L118 22 L124 27 L18 124 Z" fill="#f3efe6" />
            <rect x="26" y="102" width="14" height="4" transform="rotate(-42 26 102)" fill="#fbbf24" />
            <text
              x="48"
              y="84"
              fill="#fde68a"
              fontSize="26"
              fontWeight="700"
              fontFamily="serif"
              textAnchor="middle"
            >
              鬼狩
            </text>
            <text
              x="138"
              y="72"
              fill="#f7f2e8"
              fontSize="44"
              fontWeight="700"
              fontFamily="Cinzel, Georgia, serif"
              letterSpacing="2"
              style={{ paintOrder: 'stroke fill' }}
              stroke="#090b12"
              strokeWidth="6"
            >
              YOKAI HUNTER
            </text>
            <text
              x="141"
              y="104"
              fill="#fda4af"
              fontSize="16"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="6"
              style={{ paintOrder: 'stroke fill' }}
              stroke="#090b12"
              strokeWidth="4"
            >
              CRIMSON MOON
            </text>
            <line x1="140" y1="116" x2="548" y2="116" stroke="#d4a65a" strokeWidth="2" strokeOpacity="0.8" />
          </svg>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-start="true"
              onClick={onStart}
              className="px-7 py-3 text-sm font-bold tracking-wider uppercase text-[#0f1016] bg-[#f3d18d] hover:bg-[#fde4b0] active:translate-y-0.5 transition-transform border-2 border-[#090b12] shadow-[0_5px_0_#090b12] cursor-pointer whitespace-nowrap"
            >
              Mulai Berburu
            </button>
            <button
              type="button"
              onClick={onOpenArmory}
              className="px-4 py-3 text-xs sm:text-sm font-semibold text-[#f3efe6] bg-[#161a26]/95 hover:bg-[#22283a] border border-[#d4a65a]/55 cursor-pointer whitespace-nowrap transition-colors"
            >
              Senjata &amp; Pet (20)
            </button>
            <button
              type="button"
              onClick={onOpenBestiary}
              className="px-4 py-3 text-xs sm:text-sm font-semibold text-[#f3efe6] bg-[#161a26]/95 hover:bg-[#22283a] border border-[#d4a65a]/55 cursor-pointer whitespace-nowrap transition-colors"
            >
              Bestiary (100)
            </button>
            <button
              type="button"
              onClick={onRandomizeWorld}
              title="Acak Dunia & Biome"
              className="px-3.5 py-3 text-xs font-semibold text-[#e8dfc8] bg-[#161a26]/95 hover:bg-[#22283a] border border-[#d4a65a]/40 cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Acak Map
            </button>
          </div>
        </div>

        {/* Right: Single Akari Hero Showcase + 5 Vampire Survivors Stages */}
        <div className="flex flex-col gap-4 max-w-3xl xl:justify-self-end w-full">
          {/* Akari Hero Showcase */}
          <div className="bg-[#0d1018]/88 border border-[#d4a65a]/45 p-3 sm:p-3.5 flex items-center gap-3.5 max-w-md">
            <div
              aria-label="Akari"
              className="w-16 h-[72px] shrink-0 bg-[#090b12]/90 border border-[#fde047]/35 overflow-hidden relative pixelated"
              style={{
                backgroundImage: "url('/assets/schoolgirl_sheet.png')",
                backgroundSize: '800% 400%',
                backgroundPosition: '0% 0%',
                backgroundRepeat: 'no-repeat',
                imageRendering: 'pixelated',
              }}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-base font-bold text-[#f7f2e8] tracking-wide">
                  {akari.name}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: akari.accentColor }}>
                  {akari.title}
                </span>
              </div>
              <div className="text-[11px] text-[#cbd5e1] leading-snug mt-0.5">
                {akari.description}
              </div>
              <div className="text-[10px] font-mono-num text-[#fda4af] mt-1.5">
                {akari.signatureLabel} · DMG×{akari.damageMult.toFixed(2)} · AREA×{akari.areaMult.toFixed(2)}
              </div>
            </div>
            {activePet && (
              <div
                className="w-14 shrink-0 flex flex-col items-center gap-0.5 border bg-[#090b12]/90 p-1"
                style={{ borderColor: activePet.primaryColor }}
                title={`${activePet.name} — ${activePet.passiveSummary}`}
              >
                <img src={activePetIcon} alt={activePet.name} className="w-11 h-11" />
                <span className="text-[8px] font-mono-num text-[#fde68a] truncate w-full text-center">
                  {activePet.name.split(' ')[0]}
                </span>
              </div>
            )}
          </div>

          {/* Selectable Anime Ultimates */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#fde047] mb-1.5 hud-text-shadow">
              Pilih Jurus Ultimate [Q] · Ganti di Arena [U]
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5">
              {ULTIMATES.map((u) => {
                const active = selectedUltimate === u.id;
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => onSelectUltimate(u.id)}
                    className={`text-left px-2.5 py-2 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#221628]/95 border-[#fde047]'
                        : 'bg-[#0d1018]/86 border-white/15 hover:border-[#d4a65a]/65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className="text-[9px] font-mono-num font-bold tracking-wider truncate"
                        style={{ color: u.primaryColor }}
                      >
                        {u.shortLabel}
                      </span>
                      <span
                        className="w-2 h-2 rounded-full shrink-0"
                        style={{ backgroundColor: u.primaryColor }}
                      />
                    </div>
                    <div className="font-display text-[10px] font-bold text-[#f7f2e8] truncate mt-0.5">
                      {u.name}
                    </div>
                    <div className="text-[9px] text-[#94a3b8] truncate">
                      {u.inspiration}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stages */}
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[#fda4af] mb-2 hud-text-shadow">
              Pilih Stage & Cuaca (5 Tingkat)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {STAGES.map((st) => {
                const active = selectedStage === st.id;
                const cleared = (clearedStages[st.id] ?? 0) > 0;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStage(st.id)}
                    className={`text-left p-2.5 border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#221622]/95 border-[#fde047]'
                        : 'bg-[#0d1018]/86 border-white/15 hover:border-[#d4a65a]/65'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-1">
                      <span
                        className="text-[10px] font-mono-num font-bold"
                        style={{ color: st.accentColor }}
                      >
                        STAGE {st.id}
                      </span>
                      {cleared && (
                        <span className="text-[9px] font-mono-num text-[#34d399]">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="font-display text-[11px] font-bold text-[#f7f2e8] truncate mt-0.5">
                      {st.name}
                    </div>
                    <div className="text-[10px] text-[#cbd5e1] truncate mt-0.5">
                      {WEATHER_LABELS[st.weather]}
                    </div>
                    <div className="text-[9px] font-mono-num text-[#94a3b8] mt-1">
                      HP×{st.enemyHpMult.toFixed(1)} · XP×{st.xpMult.toFixed(1)}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom control hint line */}
      <div className="relative flex flex-wrap items-center justify-between gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-[#dfd5c2]/80 hud-text-shadow pt-3">
        <span className="hidden sm:inline">WASD Gerak · Auto-Attack [R] · Space Dash · Q Ulti · U Ganti Ulti · C Kutuk · 1-5 Senjata · G Bos</span>
        <span className="sm:hidden">Joystick Kiri Gerak · Auto-Attack Aktif · Tombol Kanan Dash &amp; Ult</span>
        <span>Endless · 20 Pet Anime · 5 Ulti · 18 Skill · 36 Senjata · 80 Yokai · 20 Bos</span>
      </div>
    </div>
  );
}

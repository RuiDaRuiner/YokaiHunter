interface TitleScreenProps {
  bestScore: number;
  discoveredGhosts: number;
  defeatedBosses: number;
  onStart: () => void;
  onOpenArmory: () => void;
  onOpenBestiary: () => void;
}

export function TitleScreen({
  bestScore,
  discoveredGhosts,
  defeatedBosses,
  onStart,
  onOpenArmory,
  onOpenBestiary,
}: TitleScreenProps) {
  return (
    <div className="fixed inset-0 z-20 flex flex-col justify-between p-8 md:p-12 pointer-events-none">
      {/* Subtle scrim only on left/bottom for effortless readability over live shrine camera tour */}
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 65% 42%, rgba(9,11,18,0.1) 0%, rgba(9,11,18,0.68) 72%, rgba(9,11,18,0.88) 100%)',
        }}
      />

      {/* Top quiet stats row */}
      <div className="relative flex items-center justify-end gap-5 text-xs text-[#dfd5c2]/85 font-mono-num hud-text-shadow">
        {bestScore > 0 && <span>TERBAIK {bestScore.toLocaleString('id-ID')}</span>}
        <span>YOKAI {discoveredGhosts}/80</span>
        <span>BOS {defeatedBosses}/20</span>
      </div>

      {/* Main Title Emblem & Primary CTA anchored in calm negative space */}
      <div className="relative max-w-xl my-auto flex flex-col items-start gap-7 pointer-events-auto">
        <svg
          viewBox="0 0 580 148"
          className="w-full max-w-[520px] h-auto"
          role="img"
          aria-label="Yokai Hunter: Crimson Moon"
        >
          {/* Crimson moon disk behind crest */}
          <circle cx="62" cy="70" r="46" fill="#be123c" />
          <circle cx="76" cy="58" r="38" fill="#12141e" />
          {/* Diagonal katana blade silhouette */}
          <path d="M12 118 L118 22 L124 27 L18 124 Z" fill="#f3efe6" />
          <rect x="26" y="102" width="14" height="4" transform="rotate(-42 26 102)" fill="#fbbf24" />
          {/* Crisp Kanji crest mark */}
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
          {/* Main Display Lockup */}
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

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            data-start="true"
            onClick={onStart}
            className="px-8 py-3.5 text-sm font-bold tracking-wider uppercase text-[#0f1016] bg-[#f3d18d] hover:bg-[#fde4b0] active:translate-y-0.5 transition-transform border-2 border-[#090b12] shadow-[0_6px_0_#090b12] cursor-pointer whitespace-nowrap"
          >
            Mulai Berburu
          </button>
          <button
            type="button"
            onClick={onOpenArmory}
            className="px-5 py-3.5 text-sm font-semibold text-[#f3efe6] bg-[#161a26]/95 hover:bg-[#22283a] border border-[#d4a65a]/55 cursor-pointer whitespace-nowrap transition-colors"
          >
            Senjata (30)
          </button>
          <button
            type="button"
            onClick={onOpenBestiary}
            className="px-5 py-3.5 text-sm font-semibold text-[#f3efe6] bg-[#161a26]/95 hover:bg-[#22283a] border border-[#d4a65a]/55 cursor-pointer whitespace-nowrap transition-colors"
          >
            Bestiary (100)
          </button>
        </div>
      </div>

      {/* Single flat borderless control hint line in bottom safe margin */}
      <div className="relative flex flex-wrap items-center justify-between gap-4 text-xs text-[#dfd5c2]/80 hud-text-shadow">
        <span>WASD Gerak · Klik / J Serang · Space Dash · Q Ultimate · 1-5 Senjata · G Panggil Bos · Tab Upgrade</span>
        <span>80 Yokai · 20 Bos Raksasa · 30 Senjata</span>
      </div>
    </div>
  );
}

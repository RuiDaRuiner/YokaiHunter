import type { ChestReward, HudSnapshot } from '../game/types';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onOpenArmory: () => void;
  onOpenBestiary: () => void;
  onTitle: () => void;
}

export function PauseModal({
  onResume,
  onRestart,
  onOpenArmory,
  onOpenBestiary,
  onTitle,
}: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080f]/80 p-4">
      <div className="w-full max-w-sm bg-[#101420] border-2 border-[#d4a65a]/70 p-6 text-center shadow-[0_16px_48px_rgba(0,0,0,0.85)]">
        <h2 className="font-display text-2xl font-bold text-[#f7f2e8] mb-5">Jeda</h2>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="w-full py-3 text-sm font-bold bg-[#f3d18d] hover:bg-[#fde68a] text-[#090b12] cursor-pointer"
          >
            Lanjutkan
          </button>
          <button
            type="button"
            onClick={onOpenArmory}
            className="w-full py-2.5 text-sm font-semibold bg-[#181e2e] hover:bg-[#242c44] border border-[#d4a65a]/40 text-[#f3efe6] cursor-pointer"
          >
            Senjata & Upgrade
          </button>
          <button
            type="button"
            onClick={onOpenBestiary}
            className="w-full py-2.5 text-sm font-semibold bg-[#181e2e] hover:bg-[#242c44] border border-[#d4a65a]/40 text-[#f3efe6] cursor-pointer"
          >
            Bestiary (100)
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="w-full py-2.5 text-sm font-semibold bg-[#181e2e] hover:bg-[#242c44] border border-white/15 text-[#f3efe6] cursor-pointer"
          >
            Ulangi Perburuan
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2 text-xs text-[#cbd5e1] hover:text-white cursor-pointer mt-1"
          >
            Kembali ke Judul
          </button>
        </div>
      </div>
    </div>
  );
}

interface ChestModalProps {
  rewards: ChestReward[];
  onClose: () => void;
}

export function ChestModal({ rewards, onClose }: ChestModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080f]/82 p-4">
      <div className="w-full max-w-md bg-[#131120] border-2 border-[#fde047] p-6 text-center shadow-[0_18px_56px_rgba(253,224,71,0.18)]">
        <div className="text-[11px] font-mono-num tracking-widest uppercase text-[#fde047]">
          Peti Pusaka Terbuka
        </div>
        <h2 className="font-display text-2xl font-bold text-[#f7f2e8] mt-1 mb-5">
          Anugerah Yokai Elit
        </h2>

        <div className="flex flex-col gap-2.5 mb-6 text-left">
          {rewards.map((r, i) => (
            <div
              key={`${r.title}_${i}`}
              className="bg-[#1b192c] border border-white/12 px-4 py-3"
            >
              <div className="font-display text-sm font-bold" style={{ color: r.accent }}>
                {r.title}
              </div>
              <div className="text-xs text-[#cbd5e1] mt-0.5">{r.description}</div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3 text-sm font-bold bg-[#fde047] hover:bg-[#fef08a] text-[#090b12] cursor-pointer"
        >
          Lanjutkan [Enter]
        </button>
      </div>
    </div>
  );
}

interface GameOverModalProps {
  hud: HudSnapshot;
  onRestart: () => void;
  onOpenArmory: () => void;
  onTitle: () => void;
}

export function GameOverModal({ hud, onRestart, onOpenArmory, onTitle }: GameOverModalProps) {
  const isVictory = hud.outcome === 'victory';
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#06080f]/86 p-4">
      <div className="w-full max-w-md bg-[#101420] border-2 border-[#d4a65a]/75 p-7 text-center shadow-[0_18px_56px_rgba(0,0,0,0.88)]">
        <div
          className={`text-xs font-mono-num uppercase tracking-widest ${
            isVictory ? 'text-[#34d399]' : 'text-[#fb7185]'
          }`}
        >
          Stage {hud.stageId}{hud.stageLoop > 0 ? ` (+${hud.stageLoop})` : ''} · Tier {hud.difficultyTier} · {hud.stageName}
        </div>
        <h2 className="font-display text-3xl font-bold text-[#f7f2e8] mt-1 mb-6">
          {isVictory ? 'Kemenangan Legendaris' : 'Gugur di Bawah Bulan'}
        </h2>

        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-[#161b29] border border-white/10 p-3">
            <div className="text-[10px] uppercase text-[#94a3b8]">Skor</div>
            <div className="font-mono-num text-lg font-bold text-[#fde68a]">
              {hud.score.toLocaleString('id-ID')}
            </div>
          </div>
          <div className="bg-[#161b29] border border-white/10 p-3">
            <div className="text-[10px] uppercase text-[#94a3b8]">Yokai</div>
            <div className="font-mono-num text-lg font-bold text-[#f7f2e8]">{hud.kills}</div>
          </div>
          <div className="bg-[#161b29] border border-white/10 p-3">
            <div className="text-[10px] uppercase text-[#94a3b8]">Gelombang</div>
            <div className="font-mono-num text-lg font-bold text-[#fda4af]">
              {hud.waveNumber}
            </div>
          </div>
        </div>

        <p className="text-xs text-[#dfd5c2]/85 mb-5 font-mono-num">
          +{hud.runCoins} Magatama tersimpan · Bos {hud.bossesDefeatedCount}/20 · Terbaik {hud.bestScore.toLocaleString('id-ID')}
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            data-start="true"
            onClick={onRestart}
            className="w-full py-3.5 text-sm font-bold bg-[#f3d18d] hover:bg-[#fde68a] text-[#090b12] cursor-pointer"
          >
            Main Lagi
          </button>
          <button
            type="button"
            onClick={onOpenArmory}
            className="w-full py-2.5 text-sm font-semibold bg-[#181e2e] hover:bg-[#242c44] border border-[#d4a65a]/45 text-[#f3efe6] cursor-pointer"
          >
            Upgrade Senjata
          </button>
          <button
            type="button"
            onClick={onTitle}
            className="w-full py-2 text-xs text-[#cbd5e1] hover:text-white cursor-pointer"
          >
            Layar Utama
          </button>
        </div>
      </div>
    </div>
  );
}

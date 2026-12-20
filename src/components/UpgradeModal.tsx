import type { LevelUpgradeDef } from '../game/types';

interface UpgradeModalProps {
  level: number;
  choices: LevelUpgradeDef[];
  onPick: (upgrade: LevelUpgradeDef) => void;
}

export function UpgradeModal({ level, choices, onPick }: UpgradeModalProps) {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#07090f]/80 p-4">
      <div className="w-full max-w-3xl bg-[#101420] border-2 border-[#d4a65a]/75 p-6 shadow-[0_14px_48px_rgba(0,0,0,0.85)]">
        <div className="text-center mb-6">
          <div className="text-xs font-mono-num tracking-widest uppercase text-[#f3d18d]">
            Naik Level · Level {level}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f2e8] mt-1">
            Pilih Gulungan Kekuatan
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {choices.map((upg) => (
            <button
              key={upg.id}
              type="button"
              onClick={() => onPick(upg)}
              className="group text-left bg-[#161b2b] hover:bg-[#1f263c] border border-[#d4a65a]/40 hover:border-[#fde047] p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer"
            >
              <div>
                <div
                  className="w-10 h-10 mb-3 flex items-center justify-center border border-[#090b12] font-display font-bold text-lg text-[#090b12]"
                  style={{ backgroundColor: upg.accent }}
                >
                  {upg.name[0]}
                </div>
                <h3 className="font-display text-lg font-bold text-[#f7f2e8] group-hover:text-[#fde68a]">
                  {upg.name}
                </h3>
                <p className="text-sm text-[#cbd5e1] mt-2 leading-relaxed">{upg.description}</p>
              </div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#f3d18d]">
                Ambil →
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

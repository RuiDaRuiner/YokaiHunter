import { useMemo } from 'react';
import { RefreshCw } from 'lucide-react';
import { getSkillById } from '../game/catalog';
import { RARITY_LABEL } from '../game/rules';
import { drawSkillIconDataUrl } from '../game/sprites';
import type { DraftChoice, Rarity } from '../game/types';

interface UpgradeModalProps {
  level: number;
  choices: DraftChoice[];
  rerollsLeft: number;
  buildLabel?: string;
  buildColor?: string;
  buildBonusText?: string;
  onPick: (choice: DraftChoice) => void;
  onReroll: () => void;
}

const RARITY_COLOR: Record<Rarity, string> = {
  common: '#cbd5e1',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#fb923c',
  mythic: '#fde047',
};

export function UpgradeModal({
  level,
  choices,
  rerollsLeft,
  buildLabel,
  buildColor,
  buildBonusText,
  onPick,
  onReroll,
}: UpgradeModalProps) {
  const skillIcons = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of choices) {
      if (c.skillId) {
        map[c.skillId] = drawSkillIconDataUrl(getSkillById(c.skillId));
      }
    }
    return map;
  }, [choices]);

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#07090f]/82 p-3 sm:p-4 overflow-y-auto">
      <div className="w-full max-w-4xl max-h-[94dvh] overflow-y-auto game-scroll bg-[#101420] border-2 border-[#d4a65a]/75 p-4 sm:p-6 shadow-[0_14px_48px_rgba(0,0,0,0.85)] anim-modal-pop">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-xs font-mono-num tracking-widest uppercase text-[#f3d18d]">
              Naik Level · Level {level}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#f7f2e8] mt-1">
              Bangun Build & Evolusi
            </h2>
            {buildLabel && (
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-bold" style={{ color: buildColor ?? '#fde68a' }}>
                  {buildLabel}
                </span>
                {buildBonusText && (
                  <span className="text-[#cbd5e1]/85 font-mono-num">· {buildBonusText}</span>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={rerollsLeft <= 0}
            onClick={onReroll}
            className="px-4 py-2 text-xs font-bold flex items-center gap-2 bg-[#1a2033] hover:bg-[#252e47] disabled:opacity-40 border border-[#d4a65a]/50 text-[#fde68a] cursor-pointer disabled:cursor-not-allowed"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Reroll ({rerollsLeft}) [R]
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {choices.map((c, idx) => {
            const rarityCol = RARITY_COLOR[c.rarity];
            const isEvo = c.kind === 'skill_evolve';
            const isSkillStat = c.kind === 'skill_stat';
            return (
              <button
                key={c.uid}
                type="button"
                onClick={() => onPick(c)}
                className={`group text-left p-5 flex flex-col justify-between gap-4 transition-transform duration-150 hover:-translate-y-1 cursor-pointer border-2 anim-card-rise ${
                  isEvo
                    ? 'bg-[#2a1724] hover:bg-[#3a1f30] border-[#fde047] shadow-[0_0_24px_rgba(253,224,71,0.22)]'
                    : isSkillStat
                    ? 'bg-[#122030] hover:bg-[#192b40]'
                    : 'bg-[#161b2b] hover:bg-[#1f263c]'
                }`}
                style={{
                  ...(isEvo ? undefined : { borderColor: `${rarityCol}88` }),
                  animationDelay: `${idx * 65}ms`,
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    {c.skillId ? (
                      <div
                        className="w-12 h-12 flex items-center justify-center bg-[#090b12] border"
                        style={{ borderColor: rarityCol }}
                      >
                        <img
                          src={skillIcons[c.skillId]}
                          alt={c.title}
                          className="w-10 h-10"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-11 h-11 flex items-center justify-center border border-[#090b12] font-display font-bold text-lg text-[#090b12]"
                        style={{ backgroundColor: c.accent }}
                      >
                        {c.title[0]}
                      </div>
                    )}
                    <span className="text-[10px] font-mono-num uppercase tracking-wider" style={{ color: rarityCol }}>
                      [{idx + 1}] {isEvo ? 'EVOLUSI' : isSkillStat ? 'MOD SKILL' : RARITY_LABEL[c.rarity]}
                    </span>
                  </div>

                  <div className="text-[10px] font-semibold uppercase tracking-wider text-[#94a3b8]">
                    {c.subtitle}
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#f7f2e8] group-hover:text-[#fde68a] mt-0.5 leading-snug">
                    {c.title}
                  </h3>
                  <p className="text-sm text-[#cbd5e1] mt-2 leading-relaxed">{c.description}</p>
                </div>

                <div
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: isEvo ? '#fde047' : rarityCol }}
                >
                  {isEvo
                    ? 'Aktifkan Evolusi →'
                    : isSkillStat
                    ? 'Perkuat Skill →'
                    : c.kind === 'skill_new'
                    ? 'Pasang ke Build →'
                    : 'Ambil →'}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

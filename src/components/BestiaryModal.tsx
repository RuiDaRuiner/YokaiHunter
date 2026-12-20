import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { BIOME_LABELS, BOSSES, GHOSTS } from '../game/catalog';
import { SpriteAtlas } from '../game/sprites';
import type { PersistentSave } from '../game/types';

interface BestiaryModalProps {
  save: PersistentSave;
  atlas: SpriteAtlas;
  canSummonBoss: boolean;
  onSummonBoss: (bossIndex: number) => void;
  onClose: () => void;
}

export function BestiaryModal({
  save,
  atlas,
  canSummonBoss,
  onSummonBoss,
  onClose,
}: BestiaryModalProps) {
  const [tab, setTab] = useState<'ghosts' | 'bosses'>('ghosts');
  const [tierFilter, setTierFilter] = useState<number>(0);

  const ghostIcons = useMemo(() => {
    const map: Record<string, string> = {};
    if (tab === 'ghosts') {
      for (const g of GHOSTS) map[g.id] = atlas.getDataUrlForGhost(g);
    }
    return map;
  }, [atlas, tab]);

  const bossIcons = useMemo(() => {
    const map: Record<string, string> = {};
    if (tab === 'bosses') {
      for (const b of BOSSES) map[b.id] = atlas.getDataUrlForBoss(b);
    }
    return map;
  }, [atlas, tab]);

  const ghostsFiltered = tierFilter === 0 ? GHOSTS : GHOSTS.filter((g) => g.tier === tierFilter);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#06080f]/86 p-3 sm:p-6">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#101420] border-2 border-[#d4a65a]/70 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#d4a65a]/30">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f7f2e8]">
              Ensiklopedia Yokai (80 Hantu · 20 Bos)
            </h2>
            <p className="text-xs text-[#dfd5c2]/80 mt-0.5 font-mono-num">
              Hantu Ditemukan: {Object.keys(save.discoveredGhosts).length}/80 · Bos Dikalahkan: {Object.keys(save.defeatedBosses).length}/20
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('ghosts')}
              className={`px-3.5 py-2 text-xs font-bold border cursor-pointer ${
                tab === 'ghosts'
                  ? 'bg-[#f3d18d] text-[#090b12] border-[#f3d18d]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35'
              }`}
            >
              80 Hantu
            </button>
            <button
              type="button"
              onClick={() => setTab('bosses')}
              className={`px-3.5 py-2 text-xs font-bold border cursor-pointer ${
                tab === 'bosses'
                  ? 'bg-[#e11d48] text-white border-[#e11d48]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35'
              }`}
            >
              20 Bos Raksasa
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="w-9 h-9 flex items-center justify-center bg-[#171c2b] hover:bg-[#3a1622] border border-[#d4a65a]/35 text-[#f7f2e8] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {tab === 'ghosts' ? (
          <div className="flex flex-col flex-1 min-h-0">
            <div className="flex items-center gap-1.5 px-5 py-2.5 border-b border-white/10 overflow-x-auto">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTierFilter(t)}
                  className={`px-3 py-1 text-xs font-mono-num whitespace-nowrap cursor-pointer ${
                    tierFilter === t
                      ? 'bg-[#2a2238] text-[#fde047] border-b-2 border-[#fde047]'
                      : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  {t === 0 ? 'Semua' : `Tier ${t}`}
                </button>
              ))}
            </div>
            <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {ghostsFiltered.map((g) => {
                const kills = save.discoveredGhosts[g.id] ?? 0;
                return (
                  <div
                    key={g.id}
                    className={`p-3 border flex flex-col gap-2 ${
                      kills > 0 ? 'bg-[#171d2e] border-[#d4a65a]/45' : 'bg-[#111520] border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <img
                        src={ghostIcons[g.id]}
                        alt={g.name}
                        className="w-11 h-11 pixelated bg-[#0a0d14] border border-white/10 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-[10px] font-mono-num text-[#94a3b8]">
                          #{g.index} · T{g.tier}
                        </div>
                        <div className="font-display text-xs font-bold text-[#f7f2e8] truncate">
                          {g.name}
                        </div>
                        <div className="text-[10px] text-[#cbd5e1] truncate">{g.title}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-[#dfd5c2]/80 border-t border-white/10 pt-1.5">
                      <span>{g.archetype}</span>
                      <span style={{ color: BIOME_LABELS[g.biome].accent }}>{kills > 0 ? `×${kills}` : 'Belum'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {BOSSES.map((b) => {
              const kills = save.defeatedBosses[b.id] ?? 0;
              return (
                <div
                  key={b.id}
                  className={`p-3.5 border flex flex-col justify-between gap-3 ${
                    kills > 0 ? 'bg-[#1c1a2a] border-[#34d399]/60' : 'bg-[#161420] border-[#e11d48]/45'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={bossIcons[b.id]}
                      alt={b.name}
                      className="w-16 h-16 pixelated bg-[#090b12] border border-white/15 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-[10px] font-mono-num text-[#fda4af]">
                        BOS #{b.index} · {BIOME_LABELS[b.biome].name}
                      </div>
                      <h3 className="font-display text-sm font-bold text-[#fde68a] truncate">
                        {b.name}
                      </h3>
                      <p className="text-xs text-[#cbd5e1] truncate">{b.epithet}</p>
                      <div className="text-[10px] font-mono-num text-[#e2e8f0] mt-1">
                        HP {b.hp.toLocaleString('id-ID')} · +{b.coins} Magatama
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                    <span className="text-[11px] font-mono-num text-[#dfd5c2]">
                      {kills > 0 ? `Terkalahkan ×${kills}` : 'Belum Ditebas'}
                    </span>
                    {canSummonBoss && (
                      <button
                        type="button"
                        onClick={() => {
                          onSummonBoss(b.index);
                          onClose();
                        }}
                        className="px-3 py-1.5 text-[11px] font-bold bg-[#e11d48] hover:bg-[#f43f5e] text-white cursor-pointer"
                      >
                        Tantang
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

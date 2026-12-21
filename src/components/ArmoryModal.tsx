import { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { META_UPGRADES, ULTIMATES, WEAPONS } from '../game/catalog';
import {
  PETS,
  PET_SUMMON_COST,
  computePetUpgradeCost,
  drawPetIconDataUrl,
  getPetCooldownAtLevel,
  getPetDamageAtLevel,
} from '../game/pets';
import {
  computeMetaUpgradeCost,
  computeWeaponUpgradeCost,
  getWeaponCooldownAtLevel,
  getWeaponDamageAtLevel,
} from '../game/rules';
import { drawWeaponIconDataUrl } from '../game/sprites';
import type { PersistentSave, PetDef, Rarity, UltimateId, WeaponFamily } from '../game/types';

interface ArmoryModalProps {
  save: PersistentSave;
  onClose: () => void;
  onUnlockWeapon: (weaponId: string) => void;
  onUpgradeWeapon: (weaponId: string) => void;
  onEquipWeapon: (weaponId: string) => void;
  onSelectUltimate: (ultId: UltimateId) => void;
  onBuyMeta: (metaId: string) => void;
  onUnlockPet: (petId: string) => void;
  onUpgradePet: (petId: string) => void;
  onEquipPet: (petId: string | null) => void;
  onSummonPetGacha: () => { pet: PetDef; isNew: boolean; refundedCoins: number; upgradedLevel: number } | null;
}

const FAMILY_LABELS: Array<{ id: 'all' | WeaponFamily; label: string }> = [
  { id: 'all', label: 'Semua (36)' },
  { id: 'katana', label: 'Katana' },
  { id: 'ofuda', label: 'Ofuda' },
  { id: 'shuriken', label: 'Shuriken' },
  { id: 'yari', label: 'Yari' },
  { id: 'bow', label: 'Busur' },
  { id: 'bell', label: 'Lonceng' },
];

const RARITY_COLOR = {
  common: '#cbd5e1',
  rare: '#38bdf8',
  epic: '#c084fc',
  legendary: '#fb923c',
  mythic: '#fde047',
};

const PET_RARITY_LABELS: Array<{ id: 'all' | Rarity; label: string }> = [
  { id: 'all', label: 'Semua (20)' },
  { id: 'mythic', label: 'Mitos (3)' },
  { id: 'legendary', label: 'Legendaris (4)' },
  { id: 'epic', label: 'Epik (5)' },
  { id: 'rare', label: 'Langka (4)' },
  { id: 'common', label: 'Umum (4)' },
];

export function ArmoryModal({
  save,
  onClose,
  onUnlockWeapon,
  onUpgradeWeapon,
  onEquipWeapon,
  onSelectUltimate,
  onBuyMeta,
  onUnlockPet,
  onUpgradePet,
  onEquipPet,
  onSummonPetGacha,
}: ArmoryModalProps) {
  const [tab, setTab] = useState<'weapons' | 'pets' | 'ultimates' | 'mastery'>('weapons');
  const [family, setFamily] = useState<'all' | WeaponFamily>('all');
  const [petRarity, setPetRarity] = useState<'all' | Rarity>('all');
  const [gachaResult, setGachaResult] = useState<{
    pet: PetDef;
    isNew: boolean;
    refundedCoins: number;
    upgradedLevel: number;
  } | null>(null);

  const icons = useMemo(() => {
    const map: Record<string, string> = {};
    for (const w of WEAPONS) {
      map[w.id] = drawWeaponIconDataUrl(w);
    }
    return map;
  }, []);

  const petIcons = useMemo(() => {
    const map: Record<string, string> = {};
    for (const p of PETS) {
      map[p.id] = drawPetIconDataUrl(p);
    }
    return map;
  }, []);

  const filtered = useMemo(
    () => (family === 'all' ? WEAPONS : WEAPONS.filter((w) => w.family === family)),
    [family]
  );

  const filteredPets = useMemo(
    () => (petRarity === 'all' ? PETS : PETS.filter((p) => p.rarity === petRarity)),
    [petRarity]
  );

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#06080f]/86 p-3 sm:p-6">
      <div className="w-full max-w-5xl max-h-[90vh] flex flex-col bg-[#101420] border-2 border-[#d4a65a]/70 shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#d4a65a]/30">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#f7f2e8]">
              Gudang Senjata & Upgrade Hunter
            </h2>
            <p className="text-xs text-[#dfd5c2]/80 mt-0.5 font-mono-num">
              Magatama: <span className="text-[#fde047] font-bold">{save.coins.toLocaleString('id-ID')}</span> · Terbuka {save.unlockedWeapons.length}/36 · Slot Aktif {save.equippedSlots.length}/5
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('weapons')}
              className={`px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                tab === 'weapons'
                  ? 'bg-[#f3d18d] text-[#090b12] border-[#f3d18d]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35 hover:bg-[#232a40]'
              }`}
            >
              Senjata (36)
            </button>
            <button
              type="button"
              onClick={() => setTab('pets')}
              className={`px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                tab === 'pets'
                  ? 'bg-[#f3d18d] text-[#090b12] border-[#f3d18d]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35 hover:bg-[#232a40]'
              }`}
            >
              Pet (20)
            </button>
            <button
              type="button"
              onClick={() => setTab('ultimates')}
              className={`px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                tab === 'ultimates'
                  ? 'bg-[#f3d18d] text-[#090b12] border-[#f3d18d]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35 hover:bg-[#232a40]'
              }`}
            >
              Jurus Ulti (5)
            </button>
            <button
              type="button"
              onClick={() => setTab('mastery')}
              className={`px-3.5 py-2 text-xs font-bold cursor-pointer border ${
                tab === 'mastery'
                  ? 'bg-[#f3d18d] text-[#090b12] border-[#f3d18d]'
                  : 'bg-[#171c2b] text-[#e8dfc8] border-[#d4a65a]/35 hover:bg-[#232a40]'
              }`}
            >
              Upgrade Permanen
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

        {/* Body */}
        {tab === 'weapons' ? (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Family filter */}
            <div className="flex items-center gap-1.5 px-5 py-3 border-b border-white/10 overflow-x-auto">
              {FAMILY_LABELS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFamily(f.id)}
                  className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    family === f.id
                      ? 'bg-[#2a2238] text-[#fde047] border-b-2 border-[#fde047]'
                      : 'text-[#cbd5e1] hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filtered.map((w) => {
                const unlocked = save.unlockedWeapons.includes(w.id);
                const equippedIdx = save.equippedSlots.indexOf(w.id);
                const lvl = save.weaponLevels[w.id] ?? 1;
                const dmg = getWeaponDamageAtLevel(w, lvl);
                const cd = getWeaponCooldownAtLevel(w, lvl);
                const upgCost = computeWeaponUpgradeCost(w, lvl);
                const canUnlock = save.coins >= w.cost;
                const canUpgrade = unlocked && lvl < 10 && save.coins >= upgCost;

                return (
                  <div
                    key={w.id}
                    className={`flex flex-col justify-between gap-3 p-3.5 border ${
                      equippedIdx >= 0
                        ? 'bg-[#1f1c2d] border-[#fde047]/80'
                        : 'bg-[#151926] border-white/12'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 shrink-0 flex items-center justify-center bg-[#0b0e16] border border-[#d4a65a]/30">
                        <img src={icons[w.id]} alt={w.name} className="w-12 h-12 pixelated" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3
                            className="font-display text-sm font-bold truncate"
                            style={{ color: RARITY_COLOR[w.rarity] }}
                          >
                            {w.name}
                          </h3>
                          {unlocked && (
                            <span className="text-[11px] font-mono-num text-[#fde047]">
                              +{lvl}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#94a3b8] uppercase tracking-wider">
                          {w.rarity} · {w.family} · {w.attackPattern.replace('_', ' ')}
                        </div>
                        <p className="text-xs text-[#cbd5e1] mt-1 leading-snug">{w.description}</p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#dfd5c2] pt-2 border-t border-white/10">
                      <span>DMG {dmg}</span>
                      <span>CD {cd.toFixed(2)}s</span>
                      <span>CRIT {Math.round(w.critChance * 100)}%</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!unlocked ? (
                        <button
                          type="button"
                          disabled={!canUnlock}
                          onClick={() => onUnlockWeapon(w.id)}
                          className="w-full py-2 text-xs font-bold bg-[#f3d18d] hover:bg-[#fde68a] disabled:bg-[#232838] disabled:text-[#64748b] text-[#090b12] cursor-pointer disabled:cursor-not-allowed"
                        >
                          Buka · {w.cost} Magatama
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEquipWeapon(w.id)}
                            className={`flex-1 py-2 text-xs font-bold cursor-pointer border ${
                              equippedIdx >= 0
                                ? 'bg-[#362c4a] text-[#fde047] border-[#fde047]/60'
                                : 'bg-[#1c2235] hover:bg-[#26304b] text-[#f7f2e8] border-white/15'
                            }`}
                          >
                            {equippedIdx >= 0 ? `Slot ${equippedIdx + 1}` : 'Pasang'}
                          </button>
                          <button
                            type="button"
                            disabled={!canUpgrade || lvl >= 10}
                            onClick={() => onUpgradeWeapon(w.id)}
                            className="flex-1 py-2 text-xs font-bold bg-[#e11d48] hover:bg-[#f43f5e] disabled:bg-[#232838] disabled:text-[#64748b] text-white cursor-pointer disabled:cursor-not-allowed"
                          >
                            {lvl >= 10 ? 'MAX' : `Up · ${upgCost}`}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : tab === 'pets' ? (
          <div className="flex flex-col flex-1 min-h-0">
            {/* Gacha Summon Header & Rarity Filter */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-white/10 bg-[#0d111d]">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {PET_RARITY_LABELS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPetRarity(f.id)}
                    className={`px-3 py-1.5 text-xs font-semibold whitespace-nowrap cursor-pointer ${
                      petRarity === f.id
                        ? 'bg-[#2a2238] text-[#fde047] border-b-2 border-[#fde047]'
                        : 'text-[#cbd5e1] hover:text-white'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-mono-num text-[#cbd5e1]">
                  Pity Mitos: {save.petPity ?? 0}/20 · Terkumpul {save.unlockedPets.length}/20
                </span>
                <button
                  type="button"
                  disabled={save.coins < PET_SUMMON_COST}
                  onClick={() => {
                    const res = onSummonPetGacha();
                    if (res) setGachaResult(res);
                  }}
                  className="px-4 py-2 text-xs font-bold bg-[#f43f5e] hover:bg-[#fb7185] disabled:bg-[#232838] disabled:text-[#64748b] text-white border border-[#fde047]/60 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Panggil Roh · {PET_SUMMON_COST} Mgt
                </button>
              </div>
            </div>

            {gachaResult && (
              <div
                className="mx-5 mt-3 p-3 flex items-center justify-between gap-3 border-2 bg-[#1a1628]"
                style={{ borderColor: RARITY_COLOR[gachaResult.pet.rarity] }}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={petIcons[gachaResult.pet.id]}
                    alt={gachaResult.pet.name}
                    className="w-12 h-12 shrink-0 border border-white/20"
                  />
                  <div className="min-w-0">
                    <div
                      className="font-display text-sm font-bold truncate"
                      style={{ color: RARITY_COLOR[gachaResult.pet.rarity] }}
                    >
                      {gachaResult.isNew ? 'PET BARU! ' : `NAIK LEVEL (+${gachaResult.upgradedLevel})! `}
                      {gachaResult.pet.name}
                    </div>
                    <div className="text-[11px] text-[#cbd5e1] truncate">
                      {gachaResult.pet.rarity.toUpperCase()} · {gachaResult.pet.inspiration}
                      {gachaResult.refundedCoins > 0 ? ` · +${gachaResult.refundedCoins} Mgt kembali` : ''}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGachaResult(null)}
                  className="text-xs px-2.5 py-1 bg-[#252b40] text-[#f8fafc] hover:bg-[#323a55] cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            )}

            <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredPets.map((p) => {
                const unlocked = save.unlockedPets.includes(p.id);
                const equipped = save.equippedPet === p.id;
                const lvl = save.petLevels[p.id] ?? 1;
                const dmg = getPetDamageAtLevel(p, lvl);
                const cd = getPetCooldownAtLevel(p, lvl);
                const upgCost = computePetUpgradeCost(p, lvl);
                const canUnlock = save.coins >= p.cost;
                const canUpgrade = unlocked && lvl < 10 && save.coins >= upgCost;
                const isGiant = p.scale >= 1.95;

                return (
                  <div
                    key={p.id}
                    className={`flex flex-col justify-between gap-2.5 p-3.5 border ${
                      equipped
                        ? 'bg-[#221a2d] border-[#fde047]'
                        : isGiant
                        ? 'bg-[#1a1522] border-[#fb923c]/55'
                        : 'bg-[#151926] border-white/12'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="w-16 h-16 shrink-0 flex items-center justify-center bg-[#090b12] border overflow-hidden"
                        style={{ borderColor: `${RARITY_COLOR[p.rarity]}88` }}
                      >
                        <img src={petIcons[p.id]} alt={p.name} className="w-16 h-16" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-1.5">
                          <h3
                            className="font-display text-sm font-bold truncate"
                            style={{ color: RARITY_COLOR[p.rarity] }}
                          >
                            {p.name}
                          </h3>
                          {unlocked && (
                            <span className="text-[11px] font-mono-num text-[#fde047] shrink-0">
                              +{lvl}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#94a3b8] uppercase tracking-wider truncate">
                          {p.rarity} · {p.inspiration}{isGiant ? ' · RAKSASA' : ''}
                        </div>
                        <p className="text-[11px] text-[#e2e8f0] mt-1 leading-snug">
                          <span className="font-semibold" style={{ color: p.accentColor }}>
                            {p.skillName}:
                          </span>{' '}
                          {p.skillDesc}
                        </p>
                      </div>
                    </div>

                    <div className="text-[10px] font-mono-num text-[#bae6fd] bg-[#0b0e16]/85 px-2 py-1 border border-white/10">
                      {p.passiveSummary}
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono-num text-[#dfd5c2]">
                      <span>DMG {dmg}</span>
                      <span>CD {cd.toFixed(2)}d</span>
                      <span>Skala {p.scale.toFixed(1)}×</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {!unlocked ? (
                        <button
                          type="button"
                          disabled={!canUnlock}
                          onClick={() => onUnlockPet(p.id)}
                          className="w-full py-2 text-xs font-bold bg-[#f3d18d] hover:bg-[#fde68a] disabled:bg-[#232838] disabled:text-[#64748b] text-[#090b12] cursor-pointer disabled:cursor-not-allowed"
                        >
                          Buka · {p.cost.toLocaleString('id-ID')} Mgt
                        </button>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onEquipPet(equipped ? null : p.id)}
                            className={`flex-1 py-2 text-xs font-bold cursor-pointer border ${
                              equipped
                                ? 'bg-[#fde047] text-[#090b12] border-[#fde047]'
                                : 'bg-[#1c2235] hover:bg-[#26304b] text-[#f7f2e8] border-white/15'
                            }`}
                          >
                            {equipped ? 'Aktif' : 'Pasang'}
                          </button>
                          <button
                            type="button"
                            disabled={!canUpgrade || lvl >= 10}
                            onClick={() => onUpgradePet(p.id)}
                            className="flex-1 py-2 text-xs font-bold bg-[#e11d48] hover:bg-[#f43f5e] disabled:bg-[#232838] disabled:text-[#64748b] text-white cursor-pointer disabled:cursor-not-allowed"
                          >
                            {lvl >= 10 ? 'MAX' : `Up · ${upgCost}`}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : tab === 'ultimates' ? (
          <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ULTIMATES.map((u) => {
              const active = save.selectedUltimate === u.id;
              return (
                <div
                  key={u.id}
                  className={`p-4 flex flex-col justify-between gap-3 border-2 ${
                    active
                      ? 'bg-[#22172a] border-[#fde047]'
                      : 'bg-[#151926] border-white/12'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        className="font-display text-lg font-bold"
                        style={{ color: u.primaryColor }}
                      >
                        {u.name}
                      </h3>
                      <span
                        className="text-[10px] font-mono-num font-bold uppercase tracking-wider px-2 py-0.5 bg-[#0b0e16] border border-white/15"
                        style={{ color: u.accentColor }}
                      >
                        {u.inspiration}
                      </span>
                    </div>
                    <div className="text-xs text-[#fde68a]/90 font-semibold mt-0.5">
                      {u.subtitle}
                    </div>
                    <p className="text-xs text-[#cbd5e1] mt-2 leading-relaxed">
                      {u.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectUltimate(u.id)}
                    className={`w-full py-2.5 text-xs font-bold cursor-pointer border ${
                      active
                        ? 'bg-[#fde047] text-[#090b12] border-[#fde047]'
                        : 'bg-[#1c2235] hover:bg-[#2a3350] text-[#f7f2e8] border-white/15'
                    }`}
                  >
                    {active ? 'Dipasang [Q]' : 'Pasang Ultimate'}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto game-scroll p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {META_UPGRADES.map((m) => {
              const cur = save.metaLevels[m.id] ?? 0;
              const max = cur >= m.maxLevel;
              const cost = computeMetaUpgradeCost(m.id, cur);
              const canBuy = !max && save.coins >= cost;
              return (
                <div
                  key={m.id}
                  className="bg-[#151926] border border-[#d4a65a]/30 p-4 flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-baseline justify-between">
                      <h3 className="font-display text-lg font-bold text-[#f7f2e8]">{m.name}</h3>
                      <span className="text-xs font-mono-num text-[#fde047]">
                        Lv.{cur}/{m.maxLevel}
                      </span>
                    </div>
                    <p className="text-sm text-[#cbd5e1] mt-1">{m.description}</p>
                    <div className="h-2 bg-[#0b0e16] mt-3 overflow-hidden">
                      <div
                        className="h-full bg-[#d4a65a]"
                        style={{ width: `${(cur / m.maxLevel) * 100}%` }}
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!canBuy}
                    onClick={() => onBuyMeta(m.id)}
                    className="w-full py-2.5 text-xs font-bold bg-[#f3d18d] hover:bg-[#fde68a] disabled:bg-[#232838] disabled:text-[#64748b] text-[#090b12] cursor-pointer disabled:cursor-not-allowed"
                  >
                    {max ? 'Level Maksimal' : `Tingkatkan · ${cost} Magatama`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

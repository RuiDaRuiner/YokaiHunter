import { useCallback, useEffect, useRef, useState } from 'react';
import { ArmoryModal } from './components/ArmoryModal';
import { BestiaryModal } from './components/BestiaryModal';
import { Hud } from './components/Hud';
import { GameOverModal, PauseModal } from './components/StatusModals';
import { TitleScreen } from './components/TitleScreen';
import { UpgradeModal } from './components/UpgradeModal';
import { YokaiGameEngine } from './game/engine';
import { createDefaultSave } from './game/rules';
import type { GamePhase, HudSnapshot, PersistentSave } from './game/types';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<YokaiGameEngine | null>(null);
  const returnPhaseRef = useRef<GamePhase>('title');

  const [hud, setHud] = useState<HudSnapshot | null>(null);
  const [save, setSave] = useState<PersistentSave>(() => createDefaultSave());

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const engine = new YokaiGameEngine(
      canvas,
      (snap) => setHud(snap),
      (nextSave) => setSave(nextSave)
    );
    engineRef.current = engine;
    engine.startLoop();

    // Support ?autostart=1 for instant gameplay verification & quick play
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') {
      engine.startNewRun();
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const openArmory = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || !hud) return;
    returnPhaseRef.current = hud.phase === 'gameover' ? 'title' : hud.phase;
    eng.setPhase('armory');
  }, [hud]);

  const openBestiary = useCallback(() => {
    const eng = engineRef.current;
    if (!eng || !hud) return;
    returnPhaseRef.current = hud.phase === 'gameover' ? 'title' : hud.phase;
    eng.setPhase('bestiary');
  }, [hud]);

  const closeOverlay = useCallback(() => {
    const eng = engineRef.current;
    if (!eng) return;
    const target = returnPhaseRef.current === 'armory' || returnPhaseRef.current === 'bestiary'
      ? 'playing'
      : returnPhaseRef.current;
    eng.setPhase(target);
  }, []);

  const bindMinimap = useCallback((c: HTMLCanvasElement | null) => {
    engineRef.current?.setMinimapCanvas(c);
  }, []);

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0b0d14]">
      <canvas
        ref={canvasRef}
        data-testid="game-canvas"
        className="block w-full h-full cursor-crosshair pixelated"
      />

      {hud?.phase === 'title' && (
        <TitleScreen
          bestScore={save.bestScore}
          discoveredGhosts={Object.keys(save.discoveredGhosts).length}
          defeatedBosses={Object.keys(save.defeatedBosses).length}
          onStart={() => engineRef.current?.startNewRun()}
          onOpenArmory={openArmory}
          onOpenBestiary={openBestiary}
        />
      )}

      {hud && hud.phase !== 'title' && (
        <Hud
          hud={hud}
          save={save}
          onBindMinimap={bindMinimap}
          onSelectSlot={(idx) => engineRef.current?.selectWeaponSlot(idx)}
          onTriggerUlt={() => engineRef.current?.triggerUltimate()}
          onSummonBoss={() => engineRef.current?.summonBoss()}
          onOpenArmory={openArmory}
          onOpenBestiary={openBestiary}
          onToggleMute={() => engineRef.current?.toggleMute()}
          onTogglePause={() => engineRef.current?.togglePause()}
        />
      )}

      {hud?.phase === 'levelup' && (
        <UpgradeModal
          level={hud.level}
          choices={hud.levelUpChoices}
          onPick={(upg) => engineRef.current?.selectLevelUpgrade(upg)}
        />
      )}

      {hud?.phase === 'paused' && (
        <PauseModal
          onResume={() => engineRef.current?.setPhase('playing')}
          onRestart={() => engineRef.current?.startNewRun()}
          onOpenArmory={openArmory}
          onOpenBestiary={openBestiary}
          onTitle={() => engineRef.current?.setPhase('title')}
        />
      )}

      {hud?.phase === 'armory' && (
        <ArmoryModal
          save={save}
          onClose={closeOverlay}
          onUnlockWeapon={(id) => engineRef.current?.unlockWeapon(id)}
          onUpgradeWeapon={(id) => engineRef.current?.upgradeWeapon(id)}
          onEquipWeapon={(id) => engineRef.current?.equipWeapon(id)}
          onBuyMeta={(id) => engineRef.current?.buyMetaUpgrade(id)}
        />
      )}

      {hud?.phase === 'bestiary' && engineRef.current && (
        <BestiaryModal
          save={save}
          atlas={engineRef.current.atlas}
          canSummonBoss={returnPhaseRef.current === 'playing'}
          onSummonBoss={(idx) => {
            engineRef.current?.setPhase('playing');
            engineRef.current?.summonBoss(idx);
          }}
          onClose={closeOverlay}
        />
      )}

      {hud?.phase === 'gameover' && (
        <GameOverModal
          hud={hud}
          onRestart={() => engineRef.current?.startNewRun()}
          onOpenArmory={openArmory}
          onTitle={() => engineRef.current?.setPhase('title')}
        />
      )}
    </main>
  );
}

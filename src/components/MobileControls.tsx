import { useEffect, useRef, useState } from 'react';
import { Flame, Hand, Shield } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface MobileControlsProps {
  hud: HudSnapshot;
  onMove: (dx: number, dy: number) => void;
  onDash: () => void;
  onUlt: () => void;
  onInteract: () => void;
}

const JOY_MAX_R = 38;

export function MobileControls({ hud, onMove, onDash, onUlt, onInteract }: MobileControlsProps) {
  const [isTouch, setIsTouch] = useState(false);
  const baseRef = useRef<HTMLDivElement | null>(null);
  const puckRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const originRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  useEffect(() => {
    const coarse =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches ||
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0);
    setIsTouch(coarse);
  }, []);

  useEffect(() => {
    if (hud.phase !== 'playing' && activePointerId.current !== null) {
      activePointerId.current = null;
      if (puckRef.current) puckRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
      onMove(0, 0);
    }
  }, [hud.phase, onMove]);

  if (!isTouch || hud.phase !== 'playing') return null;

  const canInteract =
    (hud.nearShrine && (hud.nearShrineCooldownSec ?? 0) <= 0) ||
    Boolean(hud.nearAltarBossIndex && !hud.boss);

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    activePointerId.current = e.pointerId;
    const rect = baseRef.current?.getBoundingClientRect();
    originRef.current = {
      x: rect ? rect.left + rect.width * 0.5 : e.clientX,
      y: rect ? rect.top + rect.height * 0.5 : e.clientY,
    };
    updateStick(e.clientX, e.clientY);
  };

  const updateStick = (cx: number, cy: number) => {
    const dx = cx - originRef.current.x;
    const dy = cy - originRef.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(JOY_MAX_R, dist);
    const nx = dist > 0.001 ? dx / dist : 0;
    const ny = dist > 0.001 ? dy / dist : 0;
    if (puckRef.current) {
      puckRef.current.style.transform = `translate3d(${(nx * clamped).toFixed(1)}px, ${(ny * clamped).toFixed(1)}px, 0px)`;
    }
    const strength = dist < 6 ? 0 : clamped / JOY_MAX_R;
    onMove(nx * strength, ny * strength);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    updateStick(e.clientX, e.clientY);
  };

  const handleJoyEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    activePointerId.current = null;
    if (puckRef.current) puckRef.current.style.transform = 'translate3d(0px, 0px, 0px)';
    onMove(0, 0);
  };

  return (
    <div className="fixed inset-0 z-20 pointer-events-none select-none">
      {/* Bottom-Left: Ergonomic Analog Virtual Joystick (zero React re-renders per drag!) */}
      <div
        ref={baseRef}
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyEnd}
        onPointerCancel={handleJoyEnd}
        className="pointer-events-auto fixed touch-none flex items-center justify-center rounded-full border-2 border-[#d4a65a]/45 bg-[#0b0e16]/52 backdrop-blur-[1px]"
        style={{
          width: 108,
          height: 108,
          left: 'max(14px, env(safe-area-inset-left))',
          bottom: 'max(18px, env(safe-area-inset-bottom))',
        }}
        aria-label="Joystick Gerak"
      >
        <div className="w-16 h-16 rounded-full border border-white/12 pointer-events-none" />
        <div
          ref={puckRef}
          className="absolute w-12 h-12 rounded-full border-2 border-[#fde68a]/80 bg-[#f3d18d]/32 shadow-[0_0_16px_rgba(253,224,71,0.22)] pointer-events-none will-change-transform"
        />
      </div>

      {/* Bottom-Right: Thumb-Friendly Combat Action Cluster */}
      <div
        className="pointer-events-auto fixed flex items-end gap-2.5 touch-none"
        style={{
          right: 'max(14px, env(safe-area-inset-right))',
          bottom: 'max(20px, env(safe-area-inset-bottom))',
        }}
      >
        {canInteract && (
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              onInteract();
            }}
            className="w-14 h-14 rounded-full flex flex-col items-center justify-center border-2 border-[#6ee7b7] bg-[#064e3b]/85 text-[#a7f3d0] active:scale-95 transition-transform shadow-[0_4px_16px_rgba(52,211,153,0.3)]"
            aria-label="Interaksi"
          >
            <Hand className="w-5 h-5" />
            <span className="text-[9px] font-bold mt-0.5">AKSI</span>
          </button>
        )}

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            onDash();
          }}
          className="relative w-14 h-14 rounded-full flex flex-col items-center justify-center border-2 border-[#38bdf8]/80 bg-[#0c1d30]/78 text-[#bae6fd] overflow-hidden active:scale-95 transition-transform"
          aria-label="Dash"
        >
          <div
            className="absolute inset-0 bg-[#38bdf8]/30 origin-bottom will-change-transform"
            style={{ transform: `scaleY(${Math.max(0, Math.min(1, hud.dashReadyRatio))})` }}
          />
          <Shield className="w-5 h-5 relative" />
          <span className="text-[9px] font-bold relative mt-0.5">DASH</span>
        </button>

        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            if (hud.ultReady) onUlt();
          }}
          disabled={!hud.ultReady}
          className={`w-16 h-16 rounded-full flex flex-col items-center justify-center border-2 active:scale-95 transition-transform ${
            hud.ultReady
              ? 'bg-[#2a1020]/92 text-[#fde047]'
              : 'bg-[#0d1018]/72 border-white/25 text-[#94a3b8] opacity-70'
          }`}
          style={hud.ultReady ? { borderColor: hud.ultColor, boxShadow: `0 0 22px ${hud.ultColor}66` } : undefined}
          aria-label={`Ultimate ${hud.ultName}`}
        >
          <Flame className="w-6 h-6" style={{ color: hud.ultReady ? hud.ultColor : undefined }} />
          <span className="text-[10px] font-bold mt-0.5">{hud.ultReady ? 'ULT!' : `${hud.spirit}%`}</span>
        </button>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Volume2, VolumeX, X } from 'lucide-react';
import { UI_TEXT, ZONES, type Language } from '../data/gameData';
import { sound } from '../lib/audio';

interface Props {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: { score: number; coins: number }) => void;
  onExit: () => void;
}

interface ReefItem {
  id: number;
  kind: 'pearl' | 'star' | 'bubble' | 'urchin';
  x: number;
  y: number;
  speed: number;
}

export function CoralSnorkel({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[3];
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [hud, setHud] = useState({ score: 0, air: 100, time: meta.durationSec });

  const stateRef = useRef({
    diverY: 240,
    targetY: 240,
    air: 100,
    score: 0,
    timeLeft: meta.durationSec,
    items: [] as ReefItem[],
    spawnTimer: 0.4,
    nextId: 1,
    hudTimer: 0,
    hitFlash: 0,
  });

  const nudgeY = (dy: number) => {
    stateRef.current.targetY = Math.max(70, Math.min(430, stateRef.current.targetY + dy));
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') nudgeY(-48);
      if (e.key === 'ArrowDown' || e.key === 's') nudgeY(48);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 500;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (!doneRef.current) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        s.air = Math.max(0, s.air - dt * 5.2);
        if (s.timeLeft <= 0 || s.air <= 0) {
          doneRef.current = true;
          sound.victory();
          onFinish({ score: s.score, coins: Math.round(s.score * 0.45) });
          return;
        }
        if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt);
        s.diverY += (s.targetY - s.diverY) * Math.min(1, dt * 10);

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = 0.65 + Math.random() * 0.35;
          const r = Math.random();
          const kind: ReefItem['kind'] =
            r < 0.32 ? 'pearl' : r < 0.54 ? 'star' : r < 0.72 ? 'bubble' : 'urchin';
          s.items.push({
            id: s.nextId++,
            kind,
            x: W + 30,
            y: 78 + Math.random() * (H - 150),
            speed: 135 + Math.random() * 65,
          });
        }

        const alive: ReefItem[] = [];
        for (const it of s.items) {
          it.x -= it.speed * dt;
          if (Math.hypot(it.x - 84, it.y - s.diverY) < 34) {
            if (it.kind === 'pearl') {
              sound.coin();
              s.score += 25;
            } else if (it.kind === 'star') {
              sound.coin();
              s.score += 20;
            } else if (it.kind === 'bubble') {
              sound.splash();
              s.air = Math.min(100, s.air + 24);
              s.score += 10;
            } else {
              sound.hit();
              s.air = Math.max(0, s.air - 18);
              s.hitFlash = 0.5;
            }
            continue;
          }
          if (it.x > -40) alive.push(it);
        }
        s.items = alive;

        s.hudTimer += dt;
        if (s.hudTimer > 0.12) {
          s.hudTimer = 0;
          setHud({ score: s.score, air: Math.round(s.air), time: Math.ceil(s.timeLeft) });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Sunlit turquoise water gradient
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#38BDF8');
      bg.addColorStop(0.35, '#0284C7');
      bg.addColorStop(1, '#0C4A6E');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // God rays
      ctx.fillStyle = 'rgba(255,255,255,0.09)';
      for (let i = 0; i < 4; i++) {
        const rx = 50 + i * 100 + Math.sin(now * 0.001 + i) * 18;
        ctx.beginPath();
        ctx.moveTo(rx, 0);
        ctx.lineTo(rx + 46, 0);
        ctx.lineTo(rx - 20, H);
        ctx.lineTo(rx - 66, H);
        ctx.closePath();
        ctx.fill();
      }

      // Sandy seabed & coral silhouettes
      ctx.fillStyle = '#F2DCB3';
      ctx.fillRect(0, H - 38, W, 38);
      for (let cx = 20; cx < W + 40; cx += 72) {
        const ox = cx - ((now * 0.05) % 72);
        ctx.fillStyle = cx % 144 === 20 ? '#E85D26' : '#EC4899';
        ctx.beginPath();
        ctx.arc(ox, H - 38, 18, Math.PI, Math.PI * 2);
        ctx.fill();
      }

      // Reef items
      for (const it of s.items) {
        ctx.save();
        ctx.translate(it.x, it.y);
        if (it.kind === 'pearl') {
          ctx.fillStyle = '#FDE68A';
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-4, -4, 5, 0, Math.PI * 2);
          ctx.fill();
        } else if (it.kind === 'star') {
          ctx.fillStyle = '#FB923C';
          ctx.beginPath();
          for (let i = 0; i < 5; i++) {
            const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
            const px = Math.cos(a) * 15;
            const py = Math.sin(a) * 15;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        } else if (it.kind === 'bubble') {
          ctx.strokeStyle = '#E0F2FE';
          ctx.fillStyle = 'rgba(224,242,254,0.35)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // Sea urchin hazard
          ctx.fillStyle = '#3B0764';
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#581C87';
          ctx.lineWidth = 3;
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // Snorkeler diver
      ctx.save();
      ctx.translate(84, s.diverY);
      if (s.hitFlash > 0) ctx.globalAlpha = 0.55;
      // Flippers
      const kick = Math.sin(now * 0.015) * 6;
      ctx.fillStyle = '#F2A900';
      ctx.fillRect(-36, -6 + kick, 16, 6);
      ctx.fillRect(-36, 4 - kick, 16, 6);
      // Body
      ctx.fillStyle = '#0E3B43';
      ctx.beginPath();
      ctx.roundRect(-22, -10, 38, 20, 9);
      ctx.fill();
      // Head & mask
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(20, -2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(21, -7, 10, 8);
      // Snorkel pipe
      ctx.strokeStyle = '#E85D26';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, -12);
      ctx.lineTo(14, -24);
      ctx.stroke();
      ctx.restore();

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [meta.durationSec, onFinish]);

  const handleMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * 500;
    stateRef.current.targetY = Math.max(70, Math.min(430, y));
  };

  return (
    <div className="min-h-screen bg-[#0E3B43] text-[#F6F2E9] flex flex-col">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#09262B] border-b border-white/10">
        <div className="flex items-center gap-3">
          <button onClick={onExit} className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20" aria-label={t.exit}>
            <X className="w-5 h-5" />
          </button>
          <span className="font-display font-bold truncate">{lang === 'si' ? meta.titleSi : meta.titleEn}</span>
        </div>
        <div className="flex items-center gap-3 text-xs tabular-nums">
          <span className="text-[#F2A900] font-mono font-bold text-sm">{hud.score}</span>
          <span>O2 {hud.air}%</span>
          <span>{hud.time}s</span>
          <button onClick={onToggleMute} className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-3 px-4 py-4">
        <p className="text-xs text-white/80 text-center max-w-sm">
          {lang === 'si' ? meta.howToPlaySi : meta.howToPlayEn}
        </p>
        <div className="w-full max-w-[400px] aspect-[400/500] max-h-[68vh] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <canvas
            ref={canvasRef}
            onPointerDown={handleMove}
            onPointerMove={(e) => {
              if (e.buttons === 1 || e.pointerType === 'touch') handleMove(e);
            }}
            className="w-full h-full block touch-game"
          />
        </div>
        <div className="w-full max-w-[400px] grid grid-cols-2 gap-3">
          <button
            onClick={() => nudgeY(-54)}
            className="min-h-[50px] rounded-xl bg-white/12 hover:bg-white/22 flex items-center justify-center gap-1 font-semibold text-sm"
          >
            <ChevronUp className="w-5 h-5" />
            {lang === 'si' ? 'ඉහළට' : 'Up'}
          </button>
          <button
            onClick={() => nudgeY(54)}
            className="min-h-[50px] rounded-xl bg-white/12 hover:bg-white/22 flex items-center justify-center gap-1 font-semibold text-sm"
          >
            <ChevronDown className="w-5 h-5" />
            {lang === 'si' ? 'පහළට' : 'Down'}
          </button>
        </div>
      </div>
    </div>
  );
}

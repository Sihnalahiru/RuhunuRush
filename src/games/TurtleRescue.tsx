import React, { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { UI_TEXT, ZONES, type Language } from '../data/gameData';
import { sound } from '../lib/audio';

interface Props {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: { score: number; coins: number; saved?: number }) => void;
  onExit: () => void;
}

interface Turtle {
  id: number;
  x: number;
  y: number;
  speed: number;
  wobble: number;
}

interface Threat {
  id: number;
  kind: 'crab' | 'crow';
  x: number;
  y: number;
  vx: number;
  vy: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  life: number;
  color: string;
}

export function TurtleRescue({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[0];
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [hud, setHud] = useState({ score: 0, saved: 0, missed: 0, time: meta.durationSec });

  const stateRef = useRef({
    turtles: [] as Turtle[],
    threats: [] as Threat[],
    ripples: [] as Ripple[],
    score: 0,
    saved: 0,
    missed: 0,
    timeLeft: meta.durationSec,
    turtleTimer: 0.5,
    threatTimer: 1.0,
    nextId: 1,
    hudTimer: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 560;
    const SEA_Y = 128;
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
        if (s.timeLeft <= 0) {
          doneRef.current = true;
          sound.victory();
          onFinish({ score: s.score, coins: Math.round(s.score * 0.45), saved: s.saved });
          return;
        }

        s.turtleTimer -= dt;
        if (s.turtleTimer <= 0) {
          s.turtleTimer = 2.0 + Math.random() * 1.1;
          s.turtles.push({
            id: s.nextId++,
            x: 56 + Math.random() * (W - 112),
            y: H - 46,
            speed: 44 + Math.random() * 16,
            wobble: Math.random() * Math.PI * 2,
          });
        }

        s.threatTimer -= dt;
        if (s.threatTimer <= 0) {
          s.threatTimer = Math.max(0.95, 1.85 - (meta.durationSec - s.timeLeft) * 0.02);
          const isCrow = Math.random() < 0.45;
          const fromLeft = Math.random() < 0.5;
          if (isCrow) {
            s.threats.push({
              id: s.nextId++,
              kind: 'crow',
              x: fromLeft ? -24 : W + 24,
              y: 160 + Math.random() * 230,
              vx: (fromLeft ? 1 : -1) * (88 + Math.random() * 35),
              vy: 14,
            });
          } else {
            s.threats.push({
              id: s.nextId++,
              kind: 'crab',
              x: fromLeft ? -20 : W + 20,
              y: 200 + Math.random() * 260,
              vx: (fromLeft ? 1 : -1) * (72 + Math.random() * 26),
              vy: 0,
            });
          }
        }

        // Update turtles
        const nextTurtles: Turtle[] = [];
        for (const tu of s.turtles) {
          tu.y -= tu.speed * dt;
          tu.wobble += dt * 7;
          if (tu.y <= SEA_Y) {
            sound.splash();
            s.saved += 1;
            s.score += 25;
            s.ripples.push({ x: tu.x, y: SEA_Y + 8, r: 8, life: 0.7, color: '#E0F2FE' });
            continue;
          }
          nextTurtles.push(tu);
        }
        s.turtles = nextTurtles;

        // Update threats
        const nextThreats: Threat[] = [];
        for (const th of s.threats) {
          // Gently steer toward nearest turtle if close
          const target = s.turtles[0];
          if (target) {
            const dx = target.x - th.x;
            const dy = target.y - th.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 170) {
              th.vx += (dx / dist) * dt * 70;
              th.vy += (dy / dist) * dt * 55;
            }
          }
          th.x += th.vx * dt;
          th.y += th.vy * dt;

          // Check hit with turtle
          let caught = false;
          for (let i = s.turtles.length - 1; i >= 0; i--) {
            const tu = s.turtles[i];
            if (Math.hypot(tu.x - th.x, tu.y - th.y) < 28) {
              sound.hit();
              s.missed += 1;
              s.score = Math.max(0, s.score - 10);
              s.ripples.push({ x: tu.x, y: tu.y, r: 6, life: 0.5, color: '#DC2626' });
              s.turtles.splice(i, 1);
              caught = true;
              break;
            }
          }
          if (caught) continue;
          if (th.x > -60 && th.x < W + 60 && th.y > 40 && th.y < H + 40) {
            nextThreats.push(th);
          }
        }
        s.threats = nextThreats;

        s.ripples = s.ripples.filter((r) => {
          r.r += 56 * dt;
          r.life -= dt;
          return r.life > 0;
        });

        s.hudTimer += dt;
        if (s.hudTimer > 0.12) {
          s.hudTimer = 0;
          setHud({ score: s.score, saved: s.saved, missed: s.missed, time: Math.ceil(s.timeLeft) });
        }
      }

      // Draw
      ctx.save();
      ctx.scale(dpr, dpr);

      // Golden Rekawa beach
      ctx.fillStyle = '#F2D694';
      ctx.fillRect(0, 0, W, H);
      // Warm wet shoreline
      ctx.fillStyle = '#DFBF79';
      ctx.fillRect(0, SEA_Y - 12, W, 38);
      // Sparkling ocean
      ctx.fillStyle = '#0E7490';
      ctx.fillRect(0, 0, W, SEA_Y);
      ctx.fillStyle = '#159895';
      ctx.fillRect(0, SEA_Y - 40, W, 40);
      // Surf line
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.moveTo(0, SEA_Y);
      for (let x = 0; x <= W; x += 20) {
        const y = SEA_Y + Math.sin(now * 0.004 + x * 0.06) * 6;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, SEA_Y - 12);
      ctx.lineTo(0, SEA_Y - 12);
      ctx.closePath();
      ctx.fill();

      // Sand tracks
      ctx.strokeStyle = 'rgba(120, 80, 30, 0.16)';
      ctx.lineWidth = 2;
      for (const tu of s.turtles) {
        ctx.beginPath();
        ctx.moveTo(tu.x - 8, tu.y + 12);
        ctx.lineTo(tu.x - 8, H);
        ctx.moveTo(tu.x + 8, tu.y + 12);
        ctx.lineTo(tu.x + 8, H);
        ctx.stroke();
      }

      // Turtles
      for (const tu of s.turtles) {
        ctx.save();
        ctx.translate(tu.x, tu.y);
        const flap = Math.sin(tu.wobble) * 0.35;
        ctx.rotate(Math.sin(tu.wobble * 0.5) * 0.08);
        // Flippers
        ctx.fillStyle = '#2D6A4F';
        ctx.beginPath();
        ctx.ellipse(-15, -4 + flap * 6, 9, 4, -0.4, 0, Math.PI * 2);
        ctx.ellipse(15, -4 - flap * 6, 9, 4, 0.4, 0, Math.PI * 2);
        ctx.ellipse(-11, 12, 6, 3.5, 0.6, 0, Math.PI * 2);
        ctx.ellipse(11, 12, 6, 3.5, -0.6, 0, Math.PI * 2);
        ctx.fill();
        // Head
        ctx.beginPath();
        ctx.arc(0, -14, 6, 0, Math.PI * 2);
        ctx.fill();
        // Shell
        ctx.fillStyle = '#1B4332';
        ctx.beginPath();
        ctx.ellipse(0, 2, 13, 15, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#74C69D';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      // Threats (Crabs & Crows)
      for (const th of s.threats) {
        ctx.save();
        ctx.translate(th.x, th.y);
        if (th.kind === 'crab') {
          ctx.fillStyle = '#DC2626';
          ctx.beginPath();
          ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
          ctx.fill();
          // Claws
          ctx.beginPath();
          ctx.arc(-18, -9, 6, 0, Math.PI * 2);
          ctx.arc(18, -9, 6, 0, Math.PI * 2);
          ctx.fill();
          // Eyes
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(-5, -4, 3, 0, Math.PI * 2);
          ctx.arc(5, -4, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const wing = Math.sin(now * 0.015 + th.id) * 10;
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(-18, -14 + wing, -30, wing);
          ctx.lineTo(-10, 6);
          ctx.lineTo(10, 6);
          ctx.lineTo(30, wing);
          ctx.quadraticCurveTo(18, -14 + wing, 0, 0);
          ctx.fill();
          ctx.fillStyle = '#F2A900';
          ctx.beginPath();
          ctx.moveTo(-4, 6);
          ctx.lineTo(0, 15);
          ctx.lineTo(4, 6);
          ctx.fill();
        }
        ctx.restore();
      }

      // Ripples
      for (const r of s.ripples) {
        ctx.globalAlpha = Math.max(0, r.life / 0.7);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [meta.durationSec, onFinish]);

  const handlePointer = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 560;
    const s = stateRef.current;

    for (let i = s.threats.length - 1; i >= 0; i--) {
      const th = s.threats[i];
      if (Math.hypot(th.x - x, th.y - y) < 42) {
        sound.coin();
        s.score += 15;
        s.ripples.push({ x: th.x, y: th.y, r: 8, life: 0.45, color: '#F2A900' });
        s.threats.splice(i, 1);
        return;
      }
    }
    s.ripples.push({ x, y, r: 4, life: 0.35, color: 'rgba(255,255,255,0.6)' });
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
        <div className="w-full max-w-[400px] aspect-[400/560] max-h-[72vh] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointer}
            className="w-full h-full block touch-game cursor-pointer"
          />
        </div>
        <div className="flex items-center gap-6 text-xs text-white/80 tabular-nums">
          <span>{lang === 'si' ? 'සුරැකි පැටවුන්' : 'Saved'}: {hud.saved}</span>
          <span>·</span>
          <span>{lang === 'si' ? 'මඟහැරුණු' : 'Missed'}: {hud.missed}</span>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import { UI_TEXT, ZONES, type Language } from '../data/gameData';
import { sound } from '../lib/audio';

interface Props {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: { score: number; coins: number }) => void;
  onExit: () => void;
}

export function SurfLessons({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[4];
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const steerRef = useRef(0);
  const [hud, setHud] = useState({ score: 0, combo: 1, inZone: true, time: meta.durationSec });

  const stateRef = useRef({
    surferX: 0.5,
    velX: 0,
    zoneCenter: 0.5,
    zoneWidth: 0.28,
    score: 0,
    streak: 0,
    timeLeft: meta.durationSec,
    hudTimer: 0,
  });

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') steerRef.current = -1;
      if (e.key === 'ArrowRight' || e.key === 'd') steerRef.current = 1;
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'ArrowRight' || e.key === 'd') {
        steerRef.current = 0;
      }
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 480;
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
          onFinish({ score: Math.round(s.score), coins: Math.round(s.score * 0.35) });
          return;
        }

        // Shifting wave sweet spot
        const elapsed = meta.durationSec - s.timeLeft;
        s.zoneCenter =
          0.5 +
          Math.sin(elapsed * 0.85) * 0.25 +
          Math.sin(elapsed * 1.9) * 0.08;
        s.zoneWidth = Math.max(0.18, 0.29 - elapsed * 0.0022);

        // Gentle ocean drift pulls surfer slightly away from center
        const drift = Math.sin(elapsed * 1.45) * 0.65;
        s.velX += (steerRef.current * 2.1 + drift * 0.55) * dt;
        s.velX *= 0.92;
        s.surferX = Math.max(0.08, Math.min(0.92, s.surferX + s.velX * dt));

        const dist = Math.abs(s.surferX - s.zoneCenter);
        const inZone = dist <= s.zoneWidth / 2;
        if (inZone) {
          s.streak = Math.min(12, s.streak + dt * 2.2);
          const mult = Math.floor(s.streak / 4) + 1;
          s.score += dt * 10 * mult;
        } else {
          s.streak = Math.max(0, s.streak - dt * 3);
        }

        s.hudTimer += dt;
        if (s.hudTimer > 0.12) {
          s.hudTimer = 0;
          setHud({
            score: Math.round(s.score),
            combo: Math.floor(s.streak / 4) + 1,
            inZone,
            time: Math.ceil(s.timeLeft),
          });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Weligama golden sunset sky
      const sky = ctx.createLinearGradient(0, 0, 0, 220);
      sky.addColorStop(0, '#FB923C');
      sky.addColorStop(1, '#FDE68A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 220);
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(200, 140, 48, 0, Math.PI * 2);
      ctx.fill();

      // Curling turquoise wave body
      ctx.fillStyle = '#0E7490';
      ctx.fillRect(0, 195, W, H - 195);
      ctx.fillStyle = '#159895';
      ctx.beginPath();
      ctx.moveTo(0, 210);
      for (let x = 0; x <= W; x += 20) {
        const wy = 210 + Math.sin(now * 0.005 + x * 0.03) * 8;
        ctx.lineTo(x, wy);
      }
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Balance bar guide across the wave face
      const barY = 305;
      const barX = 28;
      const barW = W - 56;
      ctx.fillStyle = 'rgba(9,38,43,0.45)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 28, 14);
      ctx.fill();

      // Sweet spot zone
      const zx = barX + (s.zoneCenter - s.zoneWidth / 2) * barW;
      const zw = s.zoneWidth * barW;
      ctx.fillStyle = '#22C55E';
      ctx.beginPath();
      ctx.roundRect(zx, barY + 3, zw, 22, 11);
      ctx.fill();

      // Surfer & surfboard
      const sx = barX + s.surferX * barW;
      const tilt = Math.max(-0.35, Math.min(0.35, s.velX * 0.28));
      ctx.save();
      ctx.translate(sx, barY - 40);
      ctx.rotate(tilt);
      // Board
      ctx.fillStyle = '#F2A900';
      ctx.beginPath();
      ctx.ellipse(0, 28, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      // Legs & torso
      ctx.strokeStyle = '#09262B';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-10, 22);
      ctx.lineTo(-4, 4);
      ctx.lineTo(10, 22);
      ctx.stroke();
      ctx.fillStyle = '#E85D26';
      ctx.beginPath();
      ctx.roundRect(-8, -22, 16, 26, 6);
      ctx.fill();
      // Arms wide for balance
      ctx.strokeStyle = '#FDBA74';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-26, -12);
      ctx.lineTo(26, -12);
      ctx.stroke();
      // Head
      ctx.fillStyle = '#FDBA74';
      ctx.beginPath();
      ctx.arc(0, -32, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Indicator arrow on bar
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(sx, barY + 14, 9, 0, Math.PI * 2);
      ctx.fill();

      // Foam spray below
      ctx.fillStyle = 'rgba(224,242,254,0.65)';
      for (let fx = 0; fx < W; fx += 44) {
        const fy = 408 + Math.sin(now * 0.008 + fx) * 6;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 26, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [meta.durationSec, onFinish]);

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
          <span>{hud.combo}x</span>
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
        <div className="w-full max-w-[400px] aspect-[400/480] max-h-[65vh] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <canvas ref={canvasRef} className="w-full h-full block touch-game" />
        </div>
        <div className="w-full max-w-[400px] grid grid-cols-2 gap-3">
          <button
            onPointerDown={() => { steerRef.current = -1; }}
            onPointerUp={() => { steerRef.current = 0; }}
            onPointerLeave={() => { steerRef.current = 0; }}
            className="min-h-[56px] rounded-xl bg-white/15 hover:bg-white/25 active:bg-[#E85D26] flex items-center justify-center gap-1 font-semibold transition"
          >
            <ChevronLeft className="w-5 h-5" />
            {t.left}
          </button>
          <button
            onPointerDown={() => { steerRef.current = 1; }}
            onPointerUp={() => { steerRef.current = 0; }}
            onPointerLeave={() => { steerRef.current = 0; }}
            className="min-h-[56px] rounded-xl bg-white/15 hover:bg-white/25 active:bg-[#E85D26] flex items-center justify-center gap-1 font-semibold transition"
          >
            {t.right}
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-white/75">
          {hud.inZone
            ? lang === 'si' ? 'නියමයි! සමබරතාවය රැකගෙන ඉන්නවා' : 'Balanced on the wave!'
            : lang === 'si' ? 'කොළ කලාපයට එන්න!' : 'Steer back into the green zone!'}
        </p>
      </div>
    </div>
  );
}

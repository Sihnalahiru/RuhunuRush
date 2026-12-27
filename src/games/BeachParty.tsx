import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { UI_TEXT, ZONES, type Language } from '../data/gameData';
import { sound } from '../lib/audio';

interface Props {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: { score: number; coins: number }) => void;
  onExit: () => void;
}

interface BeatNote {
  id: number;
  lane: number;
  y: number;
  hit: boolean;
}

const LANE_COLORS = ['#E85D26', '#F2A900', '#159895'];
const LANE_LABELS_EN = ['BASS', 'Baila', 'CLAP'];
const LANE_LABELS_SI = ['ගැටබෙර', 'බයිලා', 'තාල'];

export function BeachParty({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[5];
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [hud, setHud] = useState({ score: 0, combo: 0, time: meta.durationSec });

  const stateRef = useRef({
    notes: [] as BeatNote[],
    score: 0,
    combo: 0,
    timeLeft: meta.durationSec,
    spawnTimer: 0.35,
    nextId: 1,
    hudTimer: 0,
    pulseLane: [-1, -1, -1],
    flashText: '',
    flashLife: 0,
  });

  const hitLane = (lane: number) => {
    if (doneRef.current) return;
    const s = stateRef.current;
    s.pulseLane[lane] = 0.22;
    sound.drum(lane);

    const TARGET_Y = 398;
    let bestIdx = -1;
    let bestDist = 999;
    s.notes.forEach((n, i) => {
      if (!n.hit && n.lane === lane) {
        const d = Math.abs(n.y - TARGET_Y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
    });

    if (bestIdx !== -1 && bestDist < 62) {
      s.notes[bestIdx].hit = true;
      const perfect = bestDist < 24;
      s.combo += 1;
      const pts = (perfect ? 30 : 18) + Math.min(20, s.combo * 2);
      s.score += pts;
      s.flashText = perfect ? (lang === 'si' ? 'නියම තාලේ!' : 'Perfect!') : (lang === 'si' ? 'හොඳයි!' : 'Nice!');
      s.flashLife = 0.5;
    } else {
      s.combo = 0;
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'a' || e.key === '1' || e.key === 'ArrowLeft') hitLane(0);
      else if (e.key === 's' || e.key === '2' || e.key === 'ArrowDown' || e.key === ' ') hitLane(1);
      else if (e.key === 'd' || e.key === '3' || e.key === 'ArrowRight') hitLane(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 480;
    const TARGET_Y = 398;
    const laneX = (l: number) => 78 + l * 122;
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
          onFinish({ score: s.score, coins: Math.round(s.score * 0.35) });
          return;
        }

        // Lively 6/8 Baila rhythm interval
        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0) {
          s.spawnTimer = 0.56 + (Math.random() < 0.35 ? -0.18 : 0.08);
          s.notes.push({
            id: s.nextId++,
            lane: Math.floor(Math.random() * 3),
            y: 44,
            hit: false,
          });
        }

        const speed = 220 + (meta.durationSec - s.timeLeft) * 2.2;
        s.notes = s.notes.filter((n) => {
          n.y += speed * dt;
          if (!n.hit && n.y > TARGET_Y + 66) {
            s.combo = 0;
            return false;
          }
          return !n.hit && n.y < H + 30;
        });

        for (let i = 0; i < 3; i++) {
          if (s.pulseLane[i] > 0) s.pulseLane[i] = Math.max(0, s.pulseLane[i] - dt);
        }
        if (s.flashLife > 0) s.flashLife = Math.max(0, s.flashLife - dt);

        s.hudTimer += dt;
        if (s.hudTimer > 0.12) {
          s.hudTimer = 0;
          setHud({ score: s.score, combo: s.combo, time: Math.ceil(s.timeLeft) });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Sunset twilight beach backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1D2B44');
      sky.addColorStop(0.55, '#7C2D12');
      sky.addColorStop(1, '#2A1D1B');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // String lights across top
      ctx.strokeStyle = 'rgba(255,247,230,0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 26);
      ctx.quadraticCurveTo(W / 2, 74, W, 26);
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const lx = 34 + i * 56;
        const ly = 36 + Math.sin((i / 6) * Math.PI) * 18;
        ctx.fillStyle = i % 2 === 0 ? '#FDE047' : '#FB923C';
        ctx.beginPath();
        ctx.arc(lx, ly, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lane tracks
      for (let l = 0; l < 3; l++) {
        const x = laneX(l);
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, 60);
        ctx.lineTo(x, TARGET_Y + 34);
        ctx.stroke();

        // Target ring
        const pulse = s.pulseLane[l] > 0 ? 1.18 : 1;
        ctx.save();
        ctx.translate(x, TARGET_Y);
        ctx.scale(pulse, pulse);
        ctx.fillStyle = s.pulseLane[l] > 0 ? LANE_COLORS[l] : 'rgba(255,255,255,0.12)';
        ctx.strokeStyle = '#FEF08A';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Falling lantern beats
      for (const n of s.notes) {
        const x = laneX(n.lane);
        ctx.fillStyle = LANE_COLORS[n.lane];
        ctx.beginPath();
        ctx.arc(x, n.y, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      if (s.flashLife > 0) {
        ctx.globalAlpha = Math.min(1, s.flashLife * 2);
        ctx.font = 'bold 22px "Bricolage Grotesque", "Noto Sans Sinhala", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FEF08A';
        ctx.fillText(s.flashText, W / 2, 160);
        ctx.globalAlpha = 1;
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [meta.durationSec, onFinish]);

  const labels = lang === 'si' ? LANE_LABELS_SI : LANE_LABELS_EN;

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
        <div className="w-full max-w-[400px] grid grid-cols-3 gap-2">
          {[0, 1, 2].map((l) => (
            <button
              key={l}
              onPointerDown={() => hitLane(l)}
              className="min-h-[58px] rounded-xl font-bold text-sm text-white active:scale-95 transition shadow"
              style={{ backgroundColor: LANE_COLORS[l] }}
            >
              {labels[l]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

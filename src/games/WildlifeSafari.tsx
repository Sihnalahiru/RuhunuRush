import React, { useEffect, useRef, useState } from 'react';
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

type AnimalKind = 'elephant' | 'leopard' | 'peacock' | 'deer';

interface Animal {
  id: number;
  kind: AnimalKind;
  slot: number;
  life: number;
  maxLife: number;
  snapped: boolean;
}

const ANIMAL_META: Record<AnimalKind, { points: number; labelEn: string; labelSi: string; color: string }> = {
  elephant: { points: 35, labelEn: 'Elephant', labelSi: 'අලියා', color: '#475569' },
  leopard: { points: 65, labelEn: 'Leopard!', labelSi: 'දිවියා!', color: '#D97706' },
  peacock: { points: 30, labelEn: 'Peacock', labelSi: 'මොණරා', color: '#0D9488' },
  deer: { points: 25, labelEn: 'Spotted Deer', labelSi: 'තිත් මුවා', color: '#92400E' },
};

const SLOTS = [
  { x: 96, y: 185 },
  { x: 304, y: 185 },
  { x: 200, y: 295 },
  { x: 96, y: 400 },
  { x: 304, y: 400 },
];

export function WildlifeSafari({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[1];
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const [hud, setHud] = useState({ score: 0, photos: 0, time: meta.durationSec });

  const stateRef = useRef({
    animals: [] as Animal[],
    score: 0,
    photos: 0,
    timeLeft: meta.durationSec,
    spawnTimer: 0.4,
    flash: 0,
    nextId: 1,
    hudTimer: 0,
    popups: [] as { x: number; y: number; text: string; life: number }[],
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 520;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    let raf = 0;
    let last = performance.now();

    const drawAnimal = (kind: AnimalKind, x: number, y: number, scale: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);

      if (kind === 'elephant') {
        ctx.fillStyle = '#64748B';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
        // Big ears
        ctx.fillStyle = '#475569';
        ctx.beginPath();
        ctx.ellipse(-26, -2, 13, 18, -0.2, 0, Math.PI * 2);
        ctx.ellipse(26, -2, 13, 18, 0.2, 0, Math.PI * 2);
        ctx.fill();
        // Trunk & tusks
        ctx.fillStyle = '#64748B';
        ctx.fillRect(-6, 8, 12, 26);
        ctx.fillStyle = '#FFF7E6';
        ctx.beginPath();
        ctx.moveTo(-10, 12);
        ctx.lineTo(-16, 26);
        ctx.lineTo(-6, 18);
        ctx.moveTo(10, 12);
        ctx.lineTo(16, 26);
        ctx.lineTo(6, 18);
        ctx.fill();
        // Eyes
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-9, -4, 3, 0, Math.PI * 2);
        ctx.arc(9, -4, 3, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'leopard') {
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        // Ears
        ctx.beginPath();
        ctx.arc(-16, -16, 7, 0, Math.PI * 2);
        ctx.arc(16, -16, 7, 0, Math.PI * 2);
        ctx.fill();
        // Spots
        ctx.fillStyle = '#451A03';
        [[-8, -10], [8, -9], [0, -14], [-11, 2], [11, 3]].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.arc(sx, sy, 3, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(0, 9, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(-7, -2, 2.8, 0, Math.PI * 2);
        ctx.arc(7, -2, 2.8, 0, Math.PI * 2);
        ctx.arc(0, 6, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (kind === 'peacock') {
        // Fan feathers
        ctx.fillStyle = '#0D9488';
        ctx.beginPath();
        ctx.arc(0, 2, 32, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F2A900';
        for (let i = -2; i <= 2; i++) {
          ctx.beginPath();
          ctx.arc(i * 11, -18 + Math.abs(i) * 4, 4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.ellipse(0, 6, 12, 18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.beginPath();
        ctx.moveTo(-4, -3);
        ctx.lineTo(0, 5);
        ctx.lineTo(4, -3);
        ctx.fill();
      } else {
        // Spotted deer
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.ellipse(0, 4, 18, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(-14, -14, 5, 11, -0.6, 0, Math.PI * 2);
        ctx.ellipse(14, -14, 5, 11, 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF7ED';
        ctx.beginPath();
        ctx.arc(-6, -2, 2.5, 0, Math.PI * 2);
        ctx.arc(6, -2, 2.5, 0, Math.PI * 2);
        ctx.arc(-5, 14, 2.5, 0, Math.PI * 2);
        ctx.arc(6, 12, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = stateRef.current;

      if (!doneRef.current) {
        s.timeLeft = Math.max(0, s.timeLeft - dt);
        if (s.timeLeft <= 0) {
          doneRef.current = true;
          sound.victory();
          onFinish({ score: s.score, coins: Math.round(s.score * 0.4) });
          return;
        }

        if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 3);

        s.spawnTimer -= dt;
        if (s.spawnTimer <= 0 && s.animals.length < 3) {
          s.spawnTimer = 0.85 + Math.random() * 0.7;
          const used = new Set(s.animals.map((a) => a.slot));
          const free = SLOTS.map((_, i) => i).filter((i) => !used.has(i));
          if (free.length > 0) {
            const slot = free[Math.floor(Math.random() * free.length)];
            const roll = Math.random();
            const kind: AnimalKind =
              roll < 0.16 ? 'leopard' : roll < 0.44 ? 'elephant' : roll < 0.72 ? 'peacock' : 'deer';
            const maxLife = kind === 'leopard' ? 1.5 : 2.3;
            s.animals.push({ id: s.nextId++, kind, slot, life: maxLife, maxLife, snapped: false });
          }
        }

        s.animals = s.animals.filter((a) => {
          a.life -= dt;
          return a.life > 0 && !a.snapped;
        });

        s.popups = s.popups.filter((p) => {
          p.y -= 32 * dt;
          p.life -= dt;
          return p.life > 0;
        });

        s.hudTimer += dt;
        if (s.hudTimer > 0.12) {
          s.hudTimer = 0;
          setHud({ score: s.score, photos: s.photos, time: Math.ceil(s.timeLeft) });
        }
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Golden sky & Yala lagoon backdrop
      const sky = ctx.createLinearGradient(0, 0, 0, 220);
      sky.addColorStop(0, '#F59E0B');
      sky.addColorStop(1, '#FDE68A');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, 220);

      // Sun
      ctx.fillStyle = '#FFFBEB';
      ctx.beginPath();
      ctx.arc(200, 95, 42, 0, Math.PI * 2);
      ctx.fill();

      // Lagoon strip
      ctx.fillStyle = '#159895';
      ctx.fillRect(0, 180, W, 72);

      // Scrubland grass
      ctx.fillStyle = '#6B8E23';
      ctx.fillRect(0, 220, W, H - 220);
      ctx.fillStyle = '#2D6A4F';
      ctx.fillRect(0, 320, W, H - 320);

      // Bushes marking spotting clearings
      for (const sl of SLOTS) {
        ctx.fillStyle = '#1B4332';
        ctx.beginPath();
        ctx.ellipse(sl.x, sl.y + 34, 52, 22, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#40916C';
        ctx.beginPath();
        ctx.ellipse(sl.x - 16, sl.y + 30, 26, 15, 0, 0, Math.PI * 2);
        ctx.ellipse(sl.x + 18, sl.y + 32, 26, 14, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw active animals
      for (const a of s.animals) {
        const sl = SLOTS[a.slot];
        const pop = Math.min(1, (a.maxLife - a.life) * 6, a.life * 4);
        drawAnimal(a.kind, sl.x, sl.y, Math.max(0.1, pop));

        // Camera viewfinder corners
        ctx.strokeStyle = a.kind === 'leopard' ? '#FEF08A' : '#FFFFFF';
        ctx.lineWidth = 2.5;
        const r = 38;
        ctx.beginPath();
        ctx.moveTo(sl.x - r, sl.y - r + 12);
        ctx.lineTo(sl.x - r, sl.y - r);
        ctx.lineTo(sl.x - r + 12, sl.y - r);
        ctx.moveTo(sl.x + r - 12, sl.y - r);
        ctx.lineTo(sl.x + r, sl.y - r);
        ctx.lineTo(sl.x + r, sl.y - r + 12);
        ctx.moveTo(sl.x - r, sl.y + r - 12);
        ctx.lineTo(sl.x - r, sl.y + r);
        ctx.lineTo(sl.x - r + 12, sl.y + r);
        ctx.moveTo(sl.x + r - 12, sl.y + r);
        ctx.lineTo(sl.x + r, sl.y + r);
        ctx.lineTo(sl.x + r, sl.y + r - 12);
        ctx.stroke();
      }

      // Popups
      for (const p of s.popups) {
        ctx.globalAlpha = Math.min(1, p.life);
        ctx.font = 'bold 16px "Bricolage Grotesque", "Noto Sans Sinhala", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#09262B';
        ctx.lineWidth = 3;
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillStyle = '#FEF08A';
        ctx.fillText(p.text, p.x, p.y);
      }
      ctx.globalAlpha = 1;

      if (s.flash > 0) {
        ctx.fillStyle = `rgba(255, 255, 255, ${s.flash * 0.55})`;
        ctx.fillRect(0, 0, W, H);
      }

      ctx.restore();
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [meta.durationSec, onFinish]);

  const handleTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 520;
    const s = stateRef.current;

    for (const a of s.animals) {
      const sl = SLOTS[a.slot];
      if (!a.snapped && Math.hypot(sl.x - x, sl.y - y) < 52) {
        a.snapped = true;
        sound.shutter();
        s.flash = 1;
        const info = ANIMAL_META[a.kind];
        s.score += info.points;
        s.photos += 1;
        s.popups.push({
          x: sl.x,
          y: sl.y - 38,
          text: `${lang === 'si' ? info.labelSi : info.labelEn} +${info.points}`,
          life: 1.0,
        });
        return;
      }
    }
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
        <div className="w-full max-w-[400px] aspect-[400/520] max-h-[72vh] rounded-2xl overflow-hidden border border-white/15 shadow-2xl">
          <canvas
            ref={canvasRef}
            onPointerDown={handleTap}
            className="w-full h-full block touch-game cursor-crosshair"
          />
        </div>
        <div className="text-xs text-white/80 tabular-nums">
          {lang === 'si' ? 'ඡායාරූප' : 'Photos'}: {hud.photos}
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';
import { FOOD_POWERUPS, UI_TEXT, type Language, type TukLivery } from '../data/gameData';
import { sound } from '../lib/audio';

interface TukTukRaceProps {
  lang: Language;
  livery: TukLivery;
  muted: boolean;
  onToggleMute: () => void;
  onFinish: (result: { score: number; coins: number; distance: number }) => void;
  onExit: () => void;
}

type EntityKind =
  | 'coin'
  | 'kottu'
  | 'rice'
  | 'thambili'
  | 'hopper'
  | 'rival'
  | 'pothole'
  | 'cow'
  | 'peacock';

interface Entity {
  id: number;
  kind: EntityKind;
  lane: number;
  y: number;
  speedMul: number;
  nudgeX: number;
  nudgeVel: number;
  color?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
}

const TOWNS = ['GALLE', 'UNAWATUNA', 'WELIGAMA', 'MIRISSA', 'MATARA', 'REKAWA', 'YALA'];

export function TukTukRace({ lang, livery, muted, onToggleMute, onFinish, onExit }: TukTukRaceProps) {
  const t = UI_TEXT[lang];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pausedRef = useRef(false);
  const finishedRef = useRef(false);

  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState({
    score: 0,
    coins: 0,
    distance: 0,
    hearts: 3,
    town: TOWNS[0],
    kottuLeft: 0,
    riceLeft: 0,
    thambiliLeft: 0,
    hopperLeft: 0,
    hornReady: true,
  });

  const gameRef = useRef({
    lane: 1,
    laneX: 1,
    hearts: 3,
    score: 0,
    coins: 0,
    distance: 0,
    speed: 310,
    spawnTimer: 0.7,
    coinTimer: 0.45,
    roadOffset: 0,
    hitFlash: 0,
    kottuTime: 0,
    riceTime: 0,
    thambiliTime: 0,
    hopperTime: 0,
    hornCooldown: 0,
    hornWave: 0,
    entities: [] as Entity[],
    particles: [] as Particle[],
    texts: [] as FloatingText[],
    nextId: 1,
    lastTownIndex: 0,
    hudTimer: 0,
    touchStartX: null as number | null,
  });

  const triggerSteer = (delta: -1 | 1) => {
    if (pausedRef.current || finishedRef.current) return;
    const g = gameRef.current;
    const next = Math.max(0, Math.min(2, g.lane + delta));
    g.lane = next;
  };

  const triggerHorn = () => {
    if (pausedRef.current || finishedRef.current) return;
    const g = gameRef.current;
    if (g.hornCooldown > 0) return;
    sound.horn();
    g.hornCooldown = 1.6;
    g.hornWave = 1;
    let nudged = 0;
    for (const ent of g.entities) {
      if ((ent.kind === 'cow' || ent.kind === 'peacock' || ent.kind === 'rival') && ent.y > 120 && ent.y < 610) {
        if (Math.abs(ent.lane - g.lane) <= 1 && ent.nudgeVel === 0) {
          ent.nudgeVel = ent.lane >= g.lane ? 260 : -260;
          nudged++;
        }
      }
    }
    if (nudged > 0) {
      const bonus = nudged * 35;
      g.score += bonus;
      g.texts.push({
        x: 200,
        y: 440,
        text: lang === 'si' ? `පීප්! +${bonus}` : `Peep! +${bonus}`,
        color: '#F2A900',
        life: 1.0,
      });
    }
  };

  const togglePause = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        triggerSteer(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        triggerSteer(1);
      } else if (e.key === ' ') {
        e.preventDefault();
        triggerHorn();
      } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        togglePause();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lang]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 400;
    const H = 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;

    const ROAD_X = 62;
    const ROAD_W = 248;
    const LANE_W = ROAD_W / 3;
    const PLAYER_Y = 505;
    const laneCenter = (l: number) => ROAD_X + LANE_W * l + LANE_W / 2;

    const burst = (x: number, y: number, color: string, count = 10) => {
      const g = gameRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 60 + Math.random() * 140;
        g.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          size: 3 + Math.random() * 4,
        });
      }
    };

    let rafId = 0;
    let lastTime = performance.now();

    const drawTukTuk = (x: number, y: number, body: string, roof: string, stripe: string, isPlayer: boolean, g: typeof gameRef.current) => {
      ctx.save();
      ctx.translate(x, y);

      if (isPlayer) {
        if (g.kottuTime > 0) {
          // Turbo flames
          const fLen = 18 + Math.sin(performance.now() * 0.04) * 8;
          ctx.fillStyle = '#E85D26';
          ctx.beginPath();
          ctx.moveTo(-12, 34);
          ctx.lineTo(0, 34 + fLen + 10);
          ctx.lineTo(12, 34);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.moveTo(-6, 34);
          ctx.lineTo(0, 34 + fLen);
          ctx.lineTo(6, 34);
          ctx.closePath();
          ctx.fill();
        }
        if (g.riceTime > 0 || g.kottuTime > 0) {
          ctx.strokeStyle = g.kottuTime > 0 ? '#F2A900' : '#4ADE80';
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.65 + Math.sin(performance.now() * 0.012) * 0.25;
          ctx.beginPath();
          ctx.ellipse(0, 0, 36, 46, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
        if (g.hornWave > 0) {
          const r = 30 + (1 - g.hornWave) * 120;
          ctx.strokeStyle = '#FEF08A';
          ctx.lineWidth = 3;
          ctx.globalAlpha = g.hornWave * 0.8;
          ctx.beginPath();
          ctx.arc(0, -18, r, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
          ctx.globalAlpha = 1;
        }
      }

      // Ground shadow
      ctx.fillStyle = 'rgba(14, 24, 29, 0.28)';
      ctx.beginPath();
      ctx.roundRect(-24, -29, 52, 68, 12);
      ctx.fill();

      // Rear wheels
      ctx.fillStyle = '#142429';
      ctx.fillRect(-26, 10, 7, 18);
      ctx.fillRect(19, 10, 7, 18);
      // Front wheel nose
      ctx.fillRect(-4, -36, 8, 12);

      // Main chassis
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.roundRect(-22, -28, 44, 60, 12);
      ctx.fill();

      // Roof canopy
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.roundRect(-20, -16, 40, 40, 9);
      ctx.fill();

      // Stripe
      ctx.fillStyle = stripe;
      ctx.fillRect(-19, -22, 38, 6);
      ctx.fillRect(-16, 20, 32, 5);

      // Windshield
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.roundRect(-15, -26, 30, 11, 4);
      ctx.fill();

      // Headlights
      if (isPlayer) {
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(-13, -29, 3.5, 0, Math.PI * 2);
        ctx.arc(13, -29, 3.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = '#FCA5A5';
        ctx.fillRect(-14, 29, 8, 4);
        ctx.fillRect(6, 29, 8, 4);
      }

      if (isPlayer && g.hitFlash > 0 && Math.floor(g.hitFlash * 16) % 2 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath();
        ctx.roundRect(-22, -28, 44, 60, 12);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawEntity = (ent: Entity) => {
      const x = laneCenter(ent.lane) + ent.nudgeX;
      const y = ent.y;
      ctx.save();
      ctx.translate(x, y);

      if (ent.kind === 'coin') {
        const pulse = 1 + Math.sin(performance.now() * 0.008 + ent.id) * 0.1;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#F2A900';
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFF7E6';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#4B1E12';
        ctx.font = 'bold 10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Rs', 0, 1);
      } else if (ent.kind === 'kottu') {
        // Steaming Kottu plate
        ctx.fillStyle = '#FFF7E6';
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#E85D26';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#C2410C';
        ctx.beginPath();
        ctx.arc(0, 0, 12, 0, Math.PI * 2);
        ctx.fill();
        // Chopped roti bits
        ctx.fillStyle = '#FDE047';
        ctx.fillRect(-7, -4, 6, 3);
        ctx.fillRect(1, 2, 6, 3);
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(-2, -7, 4, 4);
        ctx.fillStyle = '#7C2D12';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('K', 0, 29);
      } else if (ent.kind === 'rice') {
        // Banana leaf Rice & Curry
        ctx.fillStyle = '#15803D';
        ctx.beginPath();
        ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#BBF7D0';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, -1, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F2A900';
        ctx.beginPath();
        ctx.arc(-8, 6, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.arc(8, 5, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#166534';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('R&C', 0, 27);
      } else if (ent.kind === 'thambili') {
        // Bright orange king coconut
        ctx.fillStyle = '#FB923C';
        ctx.beginPath();
        ctx.arc(0, 2, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#9A3412';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#4ADE80';
        ctx.fillRect(-3, -15, 6, 6);
        ctx.fillStyle = '#FEF08A';
        ctx.fillRect(-1, -13, 3, 12);
      } else if (ent.kind === 'hopper') {
        // Crispy egg hopper
        ctx.fillStyle = '#FEF3C7';
        ctx.beginPath();
        ctx.arc(0, 0, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(0, 1, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, 1, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0E7490';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('2x', 0, 27);
      } else if (ent.kind === 'pothole') {
        ctx.fillStyle = '#262B2E';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 14, 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#52595D';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#0C4A6E';
        ctx.beginPath();
        ctx.ellipse(-3, 2, 11, 6, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (ent.kind === 'rival') {
        ctx.restore();
        drawTukTuk(x, y, ent.color ?? '#0284C7', '#1E293B', '#F8FAFC', false, gameRef.current);
        return;
      } else if (ent.kind === 'cow') {
        // Friendly Sri Lankan roadside cow
        ctx.fillStyle = '#FFF7ED';
        ctx.beginPath();
        ctx.ellipse(0, 0, 22, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#7C2D12';
        ctx.beginPath();
        ctx.arc(-6, -3, 6, 0, Math.PI * 2);
        ctx.arc(7, 4, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.beginPath();
        ctx.arc(18, -2, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#142429';
        ctx.fillRect(15, -5, 2, 2);
        ctx.fillRect(19, -5, 2, 2);
      } else if (ent.kind === 'peacock') {
        // Vibrant peacock
        ctx.fillStyle = '#0D9488';
        ctx.beginPath();
        ctx.arc(0, 4, 15, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#F2A900';
        ctx.beginPath();
        ctx.arc(-6, -2, 3, 0, Math.PI * 2);
        ctx.arc(0, -5, 3, 0, Math.PI * 2);
        ctx.arc(6, -2, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1D4ED8';
        ctx.beginPath();
        ctx.ellipse(0, 6, 6, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const g = gameRef.current;

      if (!pausedRef.current && !finishedRef.current) {
        const baseSpeed = 300 + Math.min(260, g.distance * 0.25);
        const speedMul = g.kottuTime > 0 ? 1.55 : g.thambiliTime > 0 ? 0.85 : 1;
        g.speed = baseSpeed * speedMul;
        g.roadOffset = (g.roadOffset + g.speed * dt) % 64;
        g.distance += (g.speed * dt) / 18;
        const scoreMult = g.hopperTime > 0 ? 2 : 1;
        g.score += dt * 14 * speedMul * scoreMult;

        if (g.kottuTime > 0) g.kottuTime = Math.max(0, g.kottuTime - dt);
        if (g.riceTime > 0) g.riceTime = Math.max(0, g.riceTime - dt);
        if (g.thambiliTime > 0) g.thambiliTime = Math.max(0, g.thambiliTime - dt);
        if (g.hopperTime > 0) g.hopperTime = Math.max(0, g.hopperTime - dt);
        if (g.hitFlash > 0) g.hitFlash = Math.max(0, g.hitFlash - dt);
        if (g.hornCooldown > 0) g.hornCooldown = Math.max(0, g.hornCooldown - dt);
        if (g.hornWave > 0) g.hornWave = Math.max(0, g.hornWave - dt * 2.1);

        // Smooth lane interpolation
        g.laneX += (g.lane - g.laneX) * Math.min(1, dt * 14);

        // Town milestone notification
        const townIdx = Math.floor(g.distance / 110) % TOWNS.length;
        if (townIdx !== g.lastTownIndex) {
          g.lastTownIndex = townIdx;
          g.texts.push({ x: W / 2, y: 150, text: `→ ${TOWNS[townIdx]}`, color: '#FFF7E6', life: 1.5 });
        }

        // Spawn obstacles & food power-ups
        g.spawnTimer -= dt;
        if (g.spawnTimer <= 0) {
          g.spawnTimer = Math.max(0.46, 0.98 - g.distance * 0.00055);
          const lane = Math.floor(Math.random() * 3);
          const roll = Math.random();
          if (roll < 0.12) {
            g.entities.push({ id: g.nextId++, kind: 'kottu', lane, y: -50, speedMul: 0.72, nudgeX: 0, nudgeVel: 0 });
          } else if (roll < 0.21) {
            g.entities.push({ id: g.nextId++, kind: 'rice', lane, y: -50, speedMul: 0.72, nudgeX: 0, nudgeVel: 0 });
          } else if (roll < 0.29) {
            g.entities.push({ id: g.nextId++, kind: 'thambili', lane, y: -50, speedMul: 0.72, nudgeX: 0, nudgeVel: 0 });
          } else if (roll < 0.36) {
            g.entities.push({ id: g.nextId++, kind: 'hopper', lane, y: -50, speedMul: 0.72, nudgeX: 0, nudgeVel: 0 });
          } else if (roll < 0.56) {
            const colors = ['#0284C7', '#16A34A', '#9333EA', '#E11D48', '#D97706'];
            g.entities.push({
              id: g.nextId++,
              kind: 'rival',
              lane,
              y: -60,
              speedMul: 0.55 + Math.random() * 0.25,
              nudgeX: 0,
              nudgeVel: 0,
              color: colors[Math.floor(Math.random() * colors.length)],
            });
          } else if (roll < 0.76) {
            g.entities.push({ id: g.nextId++, kind: 'pothole', lane, y: -40, speedMul: 1, nudgeX: 0, nudgeVel: 0 });
          } else if (roll < 0.89) {
            g.entities.push({ id: g.nextId++, kind: 'cow', lane, y: -40, speedMul: 0.82, nudgeX: 0, nudgeVel: 0 });
          } else {
            g.entities.push({ id: g.nextId++, kind: 'peacock', lane, y: -40, speedMul: 0.82, nudgeX: 0, nudgeVel: 0 });
          }
        }

        // Spawn rupee coins
        g.coinTimer -= dt;
        if (g.coinTimer <= 0) {
          g.coinTimer = 0.58 + Math.random() * 0.35;
          const lane = Math.floor(Math.random() * 3);
          g.entities.push({ id: g.nextId++, kind: 'coin', lane, y: -30, speedMul: 0.9, nudgeX: 0, nudgeVel: 0 });
        }

        // Move & check collisions
        const px = ROAD_X + LANE_W * g.laneX + LANE_W / 2;
        const alive: Entity[] = [];
        for (const ent of g.entities) {
          ent.y += g.speed * ent.speedMul * dt;
          if (ent.nudgeVel !== 0) {
            ent.nudgeX += ent.nudgeVel * dt;
          }
          // Thambili coin magnet
          if (ent.kind === 'coin' && g.thambiliTime > 0 && ent.y > 260 && ent.y < 560) {
            const ex = laneCenter(ent.lane) + ent.nudgeX;
            ent.nudgeX += (px - ex) * dt * 8;
          }

          const ex = laneCenter(ent.lane) + ent.nudgeX;
          const dx = Math.abs(ex - px);
          const dy = Math.abs(ent.y - PLAYER_Y);
          const hit = dx < 34 && dy < 40;

          if (hit) {
            if (ent.kind === 'coin') {
              sound.coin();
              g.coins += 10;
              g.score += 15 * scoreMult;
              burst(ex, ent.y, '#F2A900', 6);
              continue;
            }
            if (ent.kind === 'kottu') {
              sound.kottuBoost();
              g.kottuTime = 5;
              g.score += 60 * scoreMult;
              burst(ex, ent.y, '#E85D26', 14);
              g.texts.push({ x: px, y: PLAYER_Y - 56, text: lang === 'si' ? 'කොත්තු ටර්බෝ!' : 'Kottu Turbo!', color: '#E85D26', life: 1.1 });
              continue;
            }
            if (ent.kind === 'rice') {
              sound.heal();
              g.hearts = Math.min(3, g.hearts + 1);
              g.riceTime = 4;
              g.score += 50 * scoreMult;
              burst(ex, ent.y, '#4ADE80', 14);
              g.texts.push({ x: px, y: PLAYER_Y - 56, text: lang === 'si' ? 'බත් සහ කරි!' : 'Rice & Curry!', color: '#16A34A', life: 1.1 });
              continue;
            }
            if (ent.kind === 'thambili') {
              sound.splash();
              g.thambiliTime = 6;
              g.score += 40 * scoreMult;
              burst(ex, ent.y, '#FB923C', 12);
              g.texts.push({ x: px, y: PLAYER_Y - 56, text: lang === 'si' ? 'තැඹිලි!' : 'Thambili Magnet!', color: '#FB923C', life: 1.1 });
              continue;
            }
            if (ent.kind === 'hopper') {
              sound.coin();
              g.hopperTime = 7;
              g.score += 45 * scoreMult;
              burst(ex, ent.y, '#38BDF8', 12);
              g.texts.push({ x: px, y: PLAYER_Y - 56, text: lang === 'si' ? '2x ආප්ප!' : '2x Hoppers!', color: '#0284C7', life: 1.1 });
              continue;
            }
            // Obstacle hit
            if (g.kottuTime > 0 || g.riceTime > 0) {
              sound.splash();
              burst(ex, ent.y, '#F2A900', 12);
              g.score += 30;
              continue;
            }
            if (g.hitFlash <= 0) {
              sound.hit();
              g.hearts -= 1;
              g.hitFlash = 1.6;
              burst(px, PLAYER_Y, '#DC2626', 16);
              if (g.hearts <= 0) {
                finishedRef.current = true;
                sound.victory();
                onFinish({
                  score: Math.round(g.score),
                  coins: g.coins,
                  distance: Math.round(g.distance),
                });
              }
            }
            continue;
          }

          if (ent.y < H + 80) alive.push(ent);
        }
        g.entities = alive;

        // Particles & floating texts
        g.particles = g.particles.filter((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          return p.life > 0;
        });
        g.texts = g.texts.filter((ft) => {
          ft.y -= 36 * dt;
          ft.life -= dt;
          return ft.life > 0;
        });

        g.hudTimer += dt;
        if (g.hudTimer > 0.1) {
          g.hudTimer = 0;
          setHud({
            score: Math.round(g.score),
            coins: g.coins,
            distance: Math.round(g.distance),
            hearts: g.hearts,
            town: TOWNS[g.lastTownIndex],
            kottuLeft: Math.ceil(g.kottuTime),
            riceLeft: Math.ceil(g.riceTime),
            thambiliLeft: Math.ceil(g.thambiliTime),
            hopperLeft: Math.ceil(g.hopperTime),
            hornReady: g.hornCooldown <= 0,
          });
        }
      }

      // Draw world
      ctx.save();
      ctx.scale(dpr, dpr);

      // Left lush palm grass
      ctx.fillStyle = '#2D6A4F';
      ctx.fillRect(0, 0, ROAD_X, H);
      // Right beach sand & ocean
      ctx.fillStyle = '#F2DCB3';
      ctx.fillRect(ROAD_X + ROAD_W, 0, 26, H);
      ctx.fillStyle = '#159895';
      ctx.fillRect(ROAD_X + ROAD_W + 26, 0, W, H);
      // Ocean surf foam wave
      ctx.fillStyle = '#E0F2FE';
      for (let sy = -40; sy < H + 40; sy += 64) {
        const y = sy + g.roadOffset;
        const sway = Math.sin(now * 0.004 + sy * 0.05) * 4;
        ctx.beginPath();
        ctx.ellipse(ROAD_X + ROAD_W + 28 + sway, y, 7, 26, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Scrolling roadside palm fronds & cabanas on left
      for (let py = -64; py < H + 64; py += 96) {
        const y = py + (g.roadOffset * 1.5) % 96;
        // Palm crown
        ctx.fillStyle = '#1B4332';
        ctx.beginPath();
        ctx.arc(26, y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#40916C';
        ctx.beginPath();
        ctx.arc(28, y - 2, 13, 0, Math.PI * 2);
        ctx.fill();
      }

      // Road shoulder curbs
      ctx.fillStyle = '#E5DED0';
      ctx.fillRect(ROAD_X - 8, 0, 8, H);
      ctx.fillRect(ROAD_X + ROAD_W, 0, 8, H);

      // Asphalt surface
      ctx.fillStyle = '#333C40';
      ctx.fillRect(ROAD_X, 0, ROAD_W, H);

      // Dashed lane dividers
      ctx.fillStyle = '#F6F2E9';
      for (let y = -64; y < H + 64; y += 64) {
        const dy = y + g.roadOffset;
        ctx.fillRect(ROAD_X + LANE_W - 2, dy, 4, 30);
        ctx.fillRect(ROAD_X + LANE_W * 2 - 2, dy, 4, 30);
      }

      // Speed lines during Kottu Turbo
      if (g.kottuTime > 0) {
        ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
        for (let i = 0; i < 10; i++) {
          const lx = ROAD_X + ((i * 29) % ROAD_W);
          const ly = ((now * 1.2 + i * 90) % H);
          ctx.fillRect(lx, ly, 2, 34);
        }
      }

      // Draw entities
      for (const ent of g.entities) {
        drawEntity(ent);
      }

      // Draw player tuk-tuk
      const px = ROAD_X + LANE_W * g.laneX + LANE_W / 2;
      drawTukTuk(px, PLAYER_Y, livery.body, livery.roof, livery.stripe, true, g);

      // Draw particles
      for (const p of g.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating texts
      for (const ft of g.texts) {
        ctx.globalAlpha = Math.min(1, ft.life);
        ctx.font = 'bold 17px "Bricolage Grotesque", "Noto Sans Sinhala", sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#09262B';
        ctx.lineWidth = 4;
        ctx.strokeText(ft.text, ft.x, ft.y);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
      }
      ctx.globalAlpha = 1;

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [livery, lang, onFinish]);

  const handleTouchStart = (e: React.TouchEvent<HTMLCanvasElement>) => {
    gameRef.current.touchStartX = e.touches[0]?.clientX ?? null;
  };
  const handleTouchEnd = (e: React.TouchEvent<HTMLCanvasElement>) => {
    const startX = gameRef.current.touchStartX;
    const endX = e.changedTouches[0]?.clientX;
    gameRef.current.touchStartX = null;
    if (startX !== null && endX !== undefined) {
      const dx = endX - startX;
      if (Math.abs(dx) > 24) {
        triggerSteer(dx > 0 ? 1 : -1);
        return;
      }
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (endX !== undefined) {
      const relX = endX - rect.left;
      if (relX < rect.width * 0.4) triggerSteer(-1);
      else if (relX > rect.width * 0.6) triggerSteer(1);
    }
  };

  const activeBoosts = [
    { id: 'kottu', left: hud.kottuLeft, info: FOOD_POWERUPS[0] },
    { id: 'rice', left: hud.riceLeft, info: FOOD_POWERUPS[1] },
    { id: 'thambili', left: hud.thambiliLeft, info: FOOD_POWERUPS[2] },
    { id: 'hopper', left: hud.hopperLeft, info: FOOD_POWERUPS[3] },
  ].filter((b) => b.left > 0);

  return (
    <div className="min-h-screen bg-[#0E3B43] text-[#F6F2E9] flex flex-col">
      {/* Compact Game Top Bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-[#09262B]/95 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onExit}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            aria-label={t.exit}
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-baseline gap-3 text-sm tabular-nums whitespace-nowrap overflow-hidden">
            <span className="font-mono font-bold text-[#F2A900] text-base">{hud.score}</span>
            <span className="text-white/60 text-xs">{hud.distance}m</span>
            <span className="hidden sm:inline text-white/60 text-xs">· {hud.town}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="text-xs font-mono text-[#FDE68A] mr-1 tabular-nums">
            Rs.{hud.coins}
          </span>
          <span className="text-xs tracking-wider mr-1" aria-label={`Hearts ${hud.hearts} of 3`}>
            {'●'.repeat(hud.hearts)}
            <span className="opacity-30">{'●'.repeat(Math.max(0, 3 - hud.hearts))}</span>
          </span>
          <button
            onClick={onToggleMute}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            aria-label={muted ? t.soundOff : t.soundOn}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={togglePause}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
            aria-label={paused ? t.resume : t.pause}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Play Stage */}
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 px-3 py-3 max-w-5xl mx-auto w-full">
        <div className="relative w-full max-w-[400px] aspect-[400/640] max-h-[72vh] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-[#159895]">
          <canvas
            ref={canvasRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="w-full h-full block touch-game"
          />

          {/* Active Power-up Indicators */}
          {activeBoosts.length > 0 && (
            <div className="absolute top-3 left-3 flex flex-col gap-1.5 pointer-events-none">
              {activeBoosts.map((b) => (
                <div
                  key={b.id}
                  className="px-2.5 py-1 rounded-md text-xs font-semibold text-white shadow tabular-nums"
                  style={{ backgroundColor: b.info.color }}
                >
                  {lang === 'si' ? b.info.nameSi : b.info.nameEn} · {b.left}s
                </div>
              ))}
            </div>
          )}

          {paused && (
            <div className="absolute inset-0 bg-[#09262B]/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4 p-6">
              <h2 className="text-2xl font-display font-bold">{t.pause}</h2>
              <button
                onClick={togglePause}
                className="w-full max-w-[220px] min-h-[48px] rounded-xl bg-[#E85D26] hover:bg-[#d14f1c] font-semibold text-white transition-colors"
              >
                {t.resume}
              </button>
              <button
                onClick={onExit}
                className="w-full max-w-[220px] min-h-[44px] rounded-xl bg-white/10 hover:bg-white/20 text-sm font-medium transition-colors"
              >
                {t.exit}
              </button>
            </div>
          )}
        </div>

        {/* Desktop Side Legend & Touch Buttons */}
        <div className="w-full max-w-[400px] lg:max-w-[260px] flex flex-col gap-4">
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => triggerSteer(-1)}
              className="min-h-[54px] rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 flex items-center justify-center gap-1 font-semibold transition"
              aria-label={t.left}
            >
              <ChevronLeft className="w-5 h-5" />
              <span className="text-sm">{t.left}</span>
            </button>
            <button
              onClick={triggerHorn}
              className={`min-h-[54px] rounded-xl font-bold text-sm transition active:scale-95 ${
                hud.hornReady
                  ? 'bg-[#F2A900] text-[#142429] hover:bg-[#e29b00]'
                  : 'bg-white/10 text-white/50'
              }`}
            >
              {t.horn}
            </button>
            <button
              onClick={() => triggerSteer(1)}
              className="min-h-[54px] rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 flex items-center justify-center gap-1 font-semibold transition"
              aria-label={t.right}
            >
              <span className="text-sm">{t.right}</span>
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <p className="text-xs text-white/70 text-center lg:text-left">
            {t.controlsHint}
          </p>

          <div className="hidden lg:block border-t border-white/10 pt-4 space-y-2.5">
            <div className="text-xs font-semibold text-white/80">
              {t.foodsHeading}
            </div>
            {FOOD_POWERUPS.map((f) => (
              <div key={f.id} className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-white">
                  {lang === 'si' ? f.nameSi : f.nameEn}
                </span>
                <span className="text-white/65 text-right">
                  {lang === 'si' ? f.effectSi : f.effectEn}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

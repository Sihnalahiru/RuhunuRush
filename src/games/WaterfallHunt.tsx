import { useEffect, useState } from 'react';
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

type StoneKind = 'safe' | 'mossy' | 'gap';

function makeRow(step: number): StoneKind[] {
  const safeIdx = Math.floor(Math.random() * 3);
  const row: StoneKind[] = ['gap', 'gap', 'gap'];
  row[safeIdx] = 'safe';
  // Add a second safe stone early on so beginners flow easily
  if (step < 6) {
    const second = (safeIdx + 1 + Math.floor(Math.random() * 2)) % 3;
    row[second] = 'safe';
  } else {
    const other = (safeIdx + 1 + Math.floor(Math.random() * 2)) % 3;
    row[other] = 'mossy';
  }
  return row;
}

export function WaterfallHunt({ lang, muted, onToggleMute, onFinish, onExit }: Props) {
  const meta = ZONES[2];
  const t = UI_TEXT[lang];
  const [score, setScore] = useState(0);
  const [climbed, setClimbed] = useState(0);
  const [timeLeft, setTimeLeft] = useState(meta.durationSec);
  const [playerCol, setPlayerCol] = useState(1);
  const [rows, setRows] = useState<StoneKind[][]>(() => [
    makeRow(0),
    makeRow(1),
    makeRow(2),
    makeRow(3),
  ]);
  const [feedback, setFeedback] = useState<'none' | 'good' | 'slip'>('none');

  useEffect(() => {
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timeLeft === 0) {
      sound.victory();
      onFinish({ score, coins: Math.round(score * 0.45) });
    }
  }, [timeLeft, score, onFinish]);

  const jumpTo = (col: number) => {
    if (timeLeft <= 0) return;
    const targetRow = rows[0];
    const kind = targetRow[col];
    setPlayerCol(col);

    if (kind === 'safe') {
      sound.splash();
      setFeedback('good');
      setScore((s) => s + 25);
      setClimbed((c) => c + 1);
      setRows((prev) => [...prev.slice(1), makeRow(climbed + 4)]);
    } else if (kind === 'mossy') {
      sound.coin();
      setFeedback('good');
      setScore((s) => s + 10);
      setClimbed((c) => c + 1);
      setRows((prev) => [...prev.slice(1), makeRow(climbed + 4)]);
    } else {
      sound.hit();
      setFeedback('slip');
      setScore((s) => Math.max(0, s - 15));
    }

    window.setTimeout(() => setFeedback('none'), 180);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === '1' || e.key === 'a') jumpTo(0);
      else if (e.key === 'ArrowUp' || e.key === '2' || e.key === 'w') jumpTo(1);
      else if (e.key === 'ArrowRight' || e.key === '3' || e.key === 'd') jumpTo(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const colLabels = lang === 'si' ? ['වම', 'මැද', 'දකුණ'] : ['Left', 'Center', 'Right'];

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
          <span className="text-[#F2A900] font-mono font-bold text-sm">{score}</span>
          <span>{timeLeft}s</span>
          <button onClick={onToggleMute} className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg bg-white/10 hover:bg-white/20">
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center gap-4 px-4 py-4">
        <p className="text-xs text-white/80 text-center max-w-sm">
          {lang === 'si' ? meta.howToPlaySi : meta.howToPlayEn}
        </p>

        {/* Emerald Waterfall Stream Board */}
        <div
          className={`w-full max-w-[400px] rounded-2xl border border-white/15 overflow-hidden shadow-2xl p-4 flex flex-col gap-4 transition-transform ${
            feedback === 'slip' ? 'translate-x-1 bg-[#124E57]' : 'bg-gradient-to-b from-[#0E7490] via-[#159895] to-[#0E3B43]'
          }`}
        >
          {/* Cascade Header */}
          <div className="flex items-center justify-between text-xs text-white/85 pb-2 border-b border-white/15 tabular-nums">
            <span>{lang === 'si' ? 'දිය ඇල්ලට උස' : 'Cascade Steps'}: {climbed}</span>
            <span>{Math.min(100, climbed * 5)}%</span>
          </div>

          {/* Upcoming stone rows (top to bottom) */}
          <div className="flex flex-col-reverse gap-3">
            {rows.map((row, rIdx) => (
              <div
                key={rIdx}
                className={`grid grid-cols-3 gap-3 transition-opacity ${
                  rIdx === 0 ? 'opacity-100 scale-100' : 'opacity-65 scale-[0.97]'
                }`}
              >
                {row.map((kind, cIdx) => {
                  const isNext = rIdx === 0;
                  return (
                    <button
                      key={cIdx}
                      disabled={!isNext}
                      onClick={() => jumpTo(cIdx)}
                      className={`h-16 rounded-xl font-semibold text-xs transition active:scale-95 border-2 flex flex-col items-center justify-center ${
                        kind === 'safe'
                          ? 'bg-[#D6D3C4] border-[#40916C] text-[#1B4332] shadow-md'
                          : kind === 'mossy'
                          ? 'bg-[#A3B18A] border-[#F2A900] text-[#1B4332]'
                          : 'bg-[#09262B]/40 border-dashed border-white/25 text-white/40'
                      }`}
                    >
                      {kind === 'safe'
                        ? lang === 'si' ? 'හොඳයි' : 'Solid'
                        : kind === 'mossy'
                        ? lang === 'si' ? 'පෙඳ' : 'Mossy'
                        : '~~~'}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Player marker */}
          <div className="grid grid-cols-3 gap-3 pt-2 border-t border-white/15">
            {[0, 1, 2].map((cIdx) => (
              <div key={cIdx} className="h-10 flex items-center justify-center">
                {playerCol === cIdx && (
                  <div className="w-8 h-8 rounded-full bg-[#E85D26] border-2 border-[#FEF08A] shadow-lg" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Dedicated thumb jump pads */}
        <div className="w-full max-w-[400px] grid grid-cols-3 gap-2">
          {[0, 1, 2].map((c) => (
            <button
              key={c}
              onClick={() => jumpTo(c)}
              className="min-h-[50px] rounded-xl bg-white/12 hover:bg-white/22 active:scale-95 font-semibold text-sm transition"
            >
              {colLabels[c]}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

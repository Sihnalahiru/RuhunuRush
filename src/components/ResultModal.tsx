import { Award, RotateCcw } from 'lucide-react';
import { TROPHIES, UI_TEXT, ZONES, type Language, type ZoneId } from '../data/gameData';

interface ResultModalProps {
  lang: Language;
  zone: ZoneId;
  score: number;
  coins: number;
  distance?: number;
  isNewBest: boolean;
  newTrophies: string[];
  onRestart: () => void;
  onExit: () => void;
}

export function ResultModal({
  lang,
  zone,
  score,
  coins,
  distance,
  isNewBest,
  newTrophies,
  onRestart,
  onExit,
}: ResultModalProps) {
  const t = UI_TEXT[lang];
  const zoneMeta = zone === 'tuktuk' ? null : ZONES.find((z) => z.id === zone);
  const title = zone === 'tuktuk' ? t.gameOver : t.roundComplete;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#09262B]/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#F6F2E9] text-[#142429] p-6 shadow-2xl border border-[#0E3B43]/15">
        <p className="text-xs text-[#51646A]">
          {zoneMeta ? (lang === 'si' ? zoneMeta.locationSi : zoneMeta.locationEn) : 'Galle · Mirissa · Yala'}
        </p>
        <h2 className="mt-1 text-2xl font-display font-bold text-[#0E3B43]">
          {title}
        </h2>
        {isNewBest && (
          <p className="mt-1 text-sm font-semibold text-[#E85D26]">
            {t.newRecord}
          </p>
        )}

        <div className="mt-5 grid grid-cols-2 gap-4 py-4 border-y border-[#0E3B43]/10 tabular-nums">
          <div>
            <div className="text-xs text-[#51646A]">{t.score}</div>
            <div className="text-3xl font-mono font-bold text-[#0E3B43]">{score}</div>
          </div>
          <div>
            <div className="text-xs text-[#51646A]">{t.coinsEarned}</div>
            <div className="text-3xl font-mono font-bold text-[#2D6A4F]">Rs.{coins}</div>
          </div>
          {distance !== undefined && (
            <div className="col-span-2 text-xs text-[#51646A]">
              {t.distance}: <span className="font-mono font-semibold text-[#142429]">{distance} m</span>
            </div>
          )}
        </div>

        {newTrophies.length > 0 && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E3B43]">
              <Award className="w-4 h-4 text-[#E85D26]" />
              {t.trophyUnlocked}
            </div>
            {newTrophies.map((id) => {
              const tr = TROPHIES.find((x) => x.id === id);
              if (!tr) return null;
              return (
                <div key={id} className="text-sm font-medium text-[#142429]">
                  {lang === 'si' ? tr.titleSi : tr.titleEn}
                </div>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex items-center gap-3">
          <button
            onClick={onRestart}
            className="flex-1 min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#E85D26] hover:bg-[#d14f1c] text-white font-semibold text-sm transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            {t.restart}
          </button>
          <button
            onClick={onExit}
            className="flex-1 min-h-[48px] rounded-xl bg-white border border-[#0E3B43]/15 hover:bg-[#EFE9DD] text-[#0E3B43] font-semibold text-sm transition-colors"
          >
            {t.backToHub}
          </button>
        </div>
      </div>
    </div>
  );
}

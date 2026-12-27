import { useEffect, useMemo, useState } from 'react';
import { Award, Compass, Home, Palette, Play, Volume2, VolumeX } from 'lucide-react';
import {
  FOOD_POWERUPS,
  HERO_IMAGE,
  TROPHIES,
  TUK_LIVERIES,
  UI_TEXT,
  ZONES,
  type AppTab,
  type Language,
  type ZoneId,
} from './data/gameData';
import { evaluateNewTrophies, loadSave, persistSave, type SaveState } from './lib/storage';
import { sound } from './lib/audio';
import { TukTukPreview } from './components/TukTukPreview';
import { BeachPartyArt } from './components/BeachPartyArt';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ResultModal } from './components/ResultModal';
import { TukTukRace } from './games/TukTukRace';
import { TurtleRescue } from './games/TurtleRescue';
import { WildlifeSafari } from './games/WildlifeSafari';
import { WaterfallHunt } from './games/WaterfallHunt';
import { CoralSnorkel } from './games/CoralSnorkel';
import { SurfLessons } from './games/SurfLessons';
import { BeachParty } from './games/BeachParty';

interface RoundResult {
  zone: ZoneId;
  score: number;
  coins: number;
  distance?: number;
  isNewBest: boolean;
  newTrophies: string[];
}

export function App() {
  const [save, setSave] = useState<SaveState>(() => loadSave());
  const [tab, setTab] = useState<AppTab>('home');
  const [activeZone, setActiveZone] = useState<ZoneId | null>(null);
  const [gameKey, setGameKey] = useState(0);
  const [result, setResult] = useState<RoundResult | null>(null);

  const lang: Language = save.language;
  const t = UI_TEXT[lang];

  useEffect(() => {
    sound.setMuted(save.muted);
    persistSave(save);
  }, [save]);

  useEffect(() => {
    document.documentElement.lang = lang === 'si' ? 'si' : 'en';
  }, [lang]);

  const activeLivery = useMemo(
    () => TUK_LIVERIES.find((l) => l.id === save.activeLivery) ?? TUK_LIVERIES[0],
    [save.activeLivery]
  );

  const toggleLanguage = (next: Language) => {
    setSave((prev) => ({ ...prev, language: next }));
  };

  const toggleMute = () => {
    setSave((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const launchZone = (zone: ZoneId) => {
    setResult(null);
    setGameKey((k) => k + 1);
    setActiveZone(zone);
    window.scrollTo({ top: 0 });
  };

  const handleFinish = (zone: ZoneId, data: { score: number; coins: number; distance?: number }) => {
    setSave((prev) => {
      const prevBest = prev.bestScores[zone] ?? 0;
      const isNewBest = data.score > prevBest;
      const newTrophies = evaluateNewTrophies(prev, zone, data.score);
      setResult({
        zone,
        score: data.score,
        coins: data.coins,
        distance: data.distance,
        isNewBest,
        newTrophies,
      });
      return {
        ...prev,
        rupees: prev.rupees + data.coins,
        totalRaces: prev.totalRaces + 1,
        bestScores: {
          ...prev.bestScores,
          [zone]: Math.max(prevBest, data.score),
        },
        unlockedTrophies: [...prev.unlockedTrophies, ...newTrophies],
      };
    });
  };

  const handleUnlockOrSelectLivery = (liveryId: string, cost: number) => {
    setSave((prev) => {
      if (prev.unlockedLiveries.includes(liveryId)) {
        return { ...prev, activeLivery: liveryId };
      }
      if (prev.rupees < cost) return prev;
      sound.coin();
      return {
        ...prev,
        rupees: prev.rupees - cost,
        unlockedLiveries: [...prev.unlockedLiveries, liveryId],
        activeLivery: liveryId,
      };
    });
  };

  // Active Game Views
  if (activeZone) {
    const exitToHub = () => {
      setResult(null);
      setActiveZone(null);
    };
    const restartGame = () => {
      setResult(null);
      setGameKey((k) => k + 1);
    };

    return (
      <>
        {activeZone === 'tuktuk' && (
          <TukTukRace
            key={gameKey}
            lang={lang}
            livery={activeLivery}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('tuktuk', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'turtle' && (
          <TurtleRescue
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('turtle', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'wildlife' && (
          <WildlifeSafari
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('wildlife', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'waterfall' && (
          <WaterfallHunt
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('waterfall', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'snorkel' && (
          <CoralSnorkel
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('snorkel', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'surf' && (
          <SurfLessons
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('surf', r)}
            onExit={exitToHub}
          />
        )}
        {activeZone === 'party' && (
          <BeachParty
            key={gameKey}
            lang={lang}
            muted={save.muted}
            onToggleMute={toggleMute}
            onFinish={(r) => handleFinish('party', r)}
            onExit={exitToHub}
          />
        )}

        {result && (
          <ResultModal
            lang={lang}
            zone={result.zone}
            score={result.score}
            coins={result.coins}
            distance={result.distance}
            isNewBest={result.isNewBest}
            newTrophies={result.newTrophies}
            onRestart={restartGame}
            onExit={exitToHub}
          />
        )}
      </>
    );
  }

  const zonesCleared = ZONES.filter((z) => save.bestScores[z.id] > 0).length;

  return (
    <div className="min-h-screen bg-[#F6F2E9] text-[#142429] flex flex-col pb-20 md:pb-0">
      {/* Three-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F6F2E9]/95 backdrop-blur-md border-b border-[#0E3B43]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <button
            onClick={() => setTab('home')}
            className="font-display font-bold text-xl tracking-tight text-[#0E3B43] whitespace-nowrap shrink-0"
          >
            {t.brand}
          </button>

          {/* Zone 2: 4 clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium">
            {([
              ['home', t.navHome],
              ['zones', t.navZones],
              ['garage', t.navGarage],
              ['trophies', t.navTrophies],
            ] as [AppTab, string][]).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  tab === id
                    ? 'text-[#0E3B43] border-[#E85D26] font-semibold'
                    : 'text-[#51646A] border-transparent hover:text-[#0E3B43]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            onClick={() => launchZone('tuktuk')}
            className="min-h-[40px] px-4 py-2 rounded-lg bg-[#E85D26] hover:bg-[#d14f1c] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            {t.playNow}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8 md:py-12 space-y-12">
        {tab === 'home' && (
          <>
            {/* Hero Split */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    {/* Interactive Language Switcher */}
                    <div className="inline-flex items-center p-1 rounded-lg bg-[#EFE9DD]" role="group" aria-label="Language">
                      <button
                        onClick={() => toggleLanguage('en')}
                        className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          lang === 'en' ? 'bg-white text-[#0E3B43] shadow-sm' : 'text-[#51646A] hover:text-[#0E3B43]'
                        }`}
                      >
                        English
                      </button>
                      <button
                        onClick={() => toggleLanguage('si')}
                        className={`min-h-[34px] px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                          lang === 'si' ? 'bg-white text-[#0E3B43] shadow-sm' : 'text-[#51646A] hover:text-[#0E3B43]'
                        }`}
                      >
                        සිංහල
                      </button>
                    </div>

                    <button
                      onClick={toggleMute}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-3 rounded-lg text-xs font-medium text-[#0E3B43] hover:bg-[#EFE9DD] transition-colors whitespace-nowrap"
                    >
                      {save.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      {save.muted ? t.soundOff : t.soundOn}
                    </button>

                    <PWAInstallButton lang={lang} />
                  </div>

                  <p className="text-xs text-[#51646A]">
                    Galle · Unawatuna · Weligama · Mirissa · Yala
                  </p>
                  <h1 className="font-display font-bold text-[#0E3B43] text-[clamp(2.2rem,4vw,3.6rem)] leading-[1.08] tracking-tight text-balance">
                    {t.heroTitle}
                  </h1>
                  <p className="text-base leading-relaxed text-[#51646A] max-w-xl">
                    {t.heroSubtitle}
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => launchZone('tuktuk')}
                      className="min-h-[48px] px-6 py-3 rounded-xl bg-[#E85D26] hover:bg-[#d14f1c] text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      {t.startRace}
                    </button>
                    <button
                      onClick={() => setTab('zones')}
                      className="min-h-[48px] px-5 py-3 rounded-xl bg-white border border-[#0E3B43]/15 hover:bg-[#EFE9DD] text-[#0E3B43] font-semibold text-sm transition-colors whitespace-nowrap"
                    >
                      {t.exploreZones}
                    </button>
                  </div>
                  <p className="text-xs text-[#51646A]">
                    {t.controlsHint}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 relative rounded-2xl overflow-hidden bg-[#0E3B43] min-h-[260px] shadow-md">
                <img
                  src={HERO_IMAGE}
                  alt="Sri Lankan Tuk-Tuk racing along the sunny southern coast past Galle lighthouse and palms"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover lg:h-full"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09262B]/65 via-transparent to-transparent pointer-events-none" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                  <div className="text-sm font-medium">
                    {lang === 'si' ? activeLivery.nameSi : activeLivery.nameEn}
                  </div>
                  <button
                    onClick={() => setTab('garage')}
                    className="text-xs underline underline-offset-4 hover:text-[#FEF08A] whitespace-nowrap"
                  >
                    {t.navGarage}
                  </button>
                </div>
              </div>
            </section>

            {/* Progress Summary Strip */}
            <section className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-[#0E3B43]/10 tabular-nums">
              <div>
                <div className="text-xs text-[#51646A]">{t.bestLabel} ({t.navHome})</div>
                <div className="mt-1 text-2xl font-mono font-bold text-[#0E3B43]">{save.bestScores.tuktuk}</div>
              </div>
              <div>
                <div className="text-xs text-[#51646A]">{t.rupeesLabel}</div>
                <div className="mt-1 text-2xl font-mono font-bold text-[#2D6A4F]">Rs.{save.rupees}</div>
              </div>
              <div>
                <div className="text-xs text-[#51646A]">{t.trophiesLabel}</div>
                <div className="mt-1 text-2xl font-mono font-bold text-[#0E3B43]">
                  {save.unlockedTrophies.length}/{TROPHIES.length}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#51646A]">{t.navZones}</div>
                <div className="mt-1 text-2xl font-mono font-bold text-[#0E3B43]">
                  {zonesCleared}/{ZONES.length}
                </div>
              </div>
            </section>

            {/* Authentic Local Food Power-Ups */}
            <section className="space-y-5">
              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3B43]">{t.foodsHeading}</h2>
                <p className="mt-1 text-sm text-[#51646A]">{t.foodsSub}</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {FOOD_POWERUPS.map((f) => (
                  <div
                    key={f.id}
                    className="rounded-xl bg-white p-5 border border-[#0E3B43]/10 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs text-[#51646A] tabular-nums">
                      <span>{f.durationSec}s</span>
                    </div>
                    <h3 className="font-display font-bold text-lg text-[#0E3B43]">
                      {lang === 'si' ? f.nameSi : f.nameEn}
                    </h3>
                    <p className="text-sm text-[#51646A]">
                      {lang === 'si' ? f.effectSi : f.effectEn}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Preview of 6 Zones */}
            <section className="space-y-5">
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0E3B43]">{t.zonesHeading}</h2>
                  <p className="mt-1 text-sm text-[#51646A]">{t.zonesSub}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ZONES.map((z) => (
                  <article
                    key={z.id}
                    className="rounded-2xl bg-white border border-[#0E3B43]/10 overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] w-full bg-[#0E3B43] relative overflow-hidden">
                      {z.image ? (
                        <img
                          src={z.image}
                          alt={z.titleEn}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <BeachPartyArt className="w-full h-full" />
                      )}
                    </div>
                    <div className="p-5 flex-1 flex flex-col gap-3">
                      <p className="text-xs text-[#51646A]">
                        {lang === 'si' ? z.locationSi : z.locationEn} · {t.bestLabel} {save.bestScores[z.id]}
                      </p>
                      <h3 className="font-display font-bold text-xl text-[#0E3B43]">
                        {lang === 'si' ? z.titleSi : z.titleEn}
                      </h3>
                      <p className="text-sm text-[#51646A] leading-relaxed flex-1">
                        {lang === 'si' ? z.shortDescSi : z.shortDescEn}
                      </p>
                      <button
                        onClick={() => launchZone(z.id)}
                        className="mt-2 w-full min-h-[44px] rounded-lg bg-[#0E3B43] hover:bg-[#09262B] text-white text-sm font-semibold transition-colors"
                      >
                        {t.playZone}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {tab === 'zones' && (
          <section className="space-y-6">
            <div>
              <h1 className="font-display text-3xl font-bold text-[#0E3B43]">{t.zonesHeading}</h1>
              <p className="mt-1 text-sm text-[#51646A]">{t.zonesSub}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {ZONES.map((z) => (
                <article
                  key={z.id}
                  className="rounded-2xl bg-white border border-[#0E3B43]/10 overflow-hidden flex flex-col"
                >
                  <div className="aspect-[4/3] w-full bg-[#0E3B43] overflow-hidden">
                    {z.image ? (
                      <img
                        src={z.image}
                        alt={z.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BeachPartyArt className="w-full h-full" />
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <p className="text-xs text-[#51646A] tabular-nums">
                      {lang === 'si' ? z.locationSi : z.locationEn} · {t.bestLabel} {save.bestScores[z.id]}
                    </p>
                    <h2 className="font-display font-bold text-xl text-[#0E3B43]">
                      {lang === 'si' ? z.titleSi : z.titleEn}
                    </h2>
                    <p className="text-sm text-[#51646A] flex-1">
                      {lang === 'si' ? z.howToPlaySi : z.howToPlayEn}
                    </p>
                    <button
                      onClick={() => launchZone(z.id)}
                      className="mt-2 w-full min-h-[44px] rounded-lg bg-[#E85D26] hover:bg-[#d14f1c] text-white text-sm font-semibold transition-colors"
                    >
                      {t.playZone}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === 'garage' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#0E3B43]">{t.garageHeading}</h1>
                <p className="mt-1 text-sm text-[#51646A]">{t.garageSub}</p>
              </div>
              <div className="text-lg font-mono font-bold text-[#2D6A4F] tabular-nums">
                Rs.{save.rupees}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {TUK_LIVERIES.map((liv) => {
                const isOwned = save.unlockedLiveries.includes(liv.id);
                const isEquipped = save.activeLivery === liv.id;
                const canAfford = save.rupees >= liv.cost;

                return (
                  <article
                    key={liv.id}
                    className={`rounded-2xl bg-white p-5 border flex flex-col gap-3 ${
                      isEquipped ? 'border-[#E85D26] ring-1 ring-[#E85D26]/30' : 'border-[#0E3B43]/10'
                    }`}
                  >
                    <div className="rounded-xl bg-[#EFE9DD] p-3">
                      <TukTukPreview livery={liv} />
                    </div>
                    <p className="text-xs text-[#51646A] tabular-nums">
                      {isOwned ? (isEquipped ? t.equipped : t.unlocked) : `Rs.${liv.cost}`}
                    </p>
                    <h2 className="font-display font-bold text-xl text-[#0E3B43]">
                      {lang === 'si' ? liv.nameSi : liv.nameEn}
                    </h2>
                    <p className="text-sm text-[#51646A] flex-1">
                      {lang === 'si' ? liv.descSi : liv.descEn}
                    </p>
                    <button
                      onClick={() => handleUnlockOrSelectLivery(liv.id, liv.cost)}
                      disabled={!isOwned && !canAfford}
                      className={`mt-2 w-full min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                        isEquipped
                          ? 'bg-[#2D6A4F] text-white'
                          : isOwned
                          ? 'bg-[#0E3B43] hover:bg-[#09262B] text-white'
                          : canAfford
                          ? 'bg-[#E85D26] hover:bg-[#d14f1c] text-white'
                          : 'bg-[#EFE9DD] text-[#51646A] cursor-not-allowed'
                      }`}
                    >
                      {isEquipped
                        ? t.equipped
                        : isOwned
                        ? t.equip
                        : canAfford
                        ? `${t.unlock} · Rs.${liv.cost}`
                        : t.needMore}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === 'trophies' && (
          <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold text-[#0E3B43]">{t.trophiesHeading}</h1>
                <p className="mt-1 text-sm text-[#51646A]">{t.trophiesSub}</p>
              </div>
              <div className="text-lg font-mono font-bold text-[#0E3B43] tabular-nums">
                {save.unlockedTrophies.length} / {TROPHIES.length}
              </div>
            </div>

            <div className="divide-y divide-[#0E3B43]/10 bg-white rounded-2xl border border-[#0E3B43]/10 overflow-hidden">
              {TROPHIES.map((tr) => {
                const earned = save.unlockedTrophies.includes(tr.id);
                return (
                  <div
                    key={tr.id}
                    className={`p-5 flex items-center justify-between gap-4 ${earned ? '' : 'opacity-65'}`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="text-xs text-[#51646A]">
                        {earned ? t.unlocked : t.locked} · {tr.requirement}
                      </div>
                      <h2 className="font-display font-bold text-lg text-[#0E3B43]">
                        {lang === 'si' ? tr.titleSi : tr.titleEn}
                      </h2>
                      <p className="text-sm text-[#51646A]">
                        {lang === 'si' ? tr.descSi : tr.descEn}
                      </p>
                    </div>
                    <Award
                      className={`w-6 h-6 shrink-0 ${earned ? 'text-[#E85D26]' : 'text-[#51646A]/40'}`}
                    />
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="border-t border-[#0E3B43]/10 py-6 px-4 text-center text-xs text-[#51646A]">
        {t.footerText}
      </footer>

      {/* Mobile Bottom Tab Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-[#F6F2E9]/95 backdrop-blur-md border-t border-[#0E3B43]/10 grid grid-cols-4"
        aria-label="Primary"
      >
        {([
          ['home', t.navHome, Home],
          ['zones', t.navZones, Compass],
          ['garage', t.navGarage, Palette],
          ['trophies', t.navTrophies, Award],
        ] as [AppTab, string, typeof Home][]).map(([id, label, Icon]) => {
          const active = tab === id;
          return (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors ${
                active ? 'text-[#E85D26]' : 'text-[#51646A]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">{label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}

export default App;

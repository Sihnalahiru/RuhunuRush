import { useState } from 'react';
import { Download } from 'lucide-react';
import { UI_TEXT, type Language } from '../data/gameData';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton({ lang }: { lang: Language }) {
  const t = UI_TEXT[lang];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        onClick={() => { void install(); }}
        className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#0E3B43]/15 bg-white text-sm font-medium text-[#0E3B43] hover:bg-[#EFE9DD] transition-colors whitespace-nowrap shrink-0"
      >
        <Download className="w-4 h-4" />
        {t.installApp}
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-[#0E3B43]/15 bg-white text-sm font-medium text-[#0E3B43] hover:bg-[#EFE9DD] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          {t.installApp}
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-[#0E3B43]/10">
              <h3 className="text-lg font-display font-bold text-[#0E3B43]">{t.installIosTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#51646A]">{t.installIosBody}</p>
              <button
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full min-h-[44px] rounded-xl bg-[#0E3B43] text-white text-sm font-semibold hover:bg-[#09262B] transition-colors"
              >
                {t.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

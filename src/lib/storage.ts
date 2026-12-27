import type { Language, ZoneId } from '../data/gameData';

export interface SaveState {
  language: Language;
  muted: boolean;
  rupees: number;
  bestScores: Record<ZoneId, number>;
  unlockedLiveries: string[];
  activeLivery: string;
  unlockedTrophies: string[];
  totalRaces: number;
}

const STORAGE_KEY = 'ruhuna_rush_save_v1';

export const DEFAULT_SAVE: SaveState = {
  language: 'en',
  muted: false,
  rupees: 100,
  bestScores: {
    tuktuk: 0,
    turtle: 0,
    wildlife: 0,
    waterfall: 0,
    snorkel: 0,
    surf: 0,
    party: 0,
  },
  unlockedLiveries: ['galle-red'],
  activeLivery: 'galle-red',
  unlockedTrophies: [],
  totalRaces: 0,
};

export function loadSave(): SaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<SaveState>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      bestScores: {
        ...DEFAULT_SAVE.bestScores,
        ...(parsed.bestScores ?? {}),
      },
      unlockedLiveries: Array.isArray(parsed.unlockedLiveries) && parsed.unlockedLiveries.length > 0
        ? parsed.unlockedLiveries
        : ['galle-red'],
      unlockedTrophies: Array.isArray(parsed.unlockedTrophies) ? parsed.unlockedTrophies : [],
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

export function persistSave(state: SaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function evaluateNewTrophies(save: SaveState, zone: ZoneId, score: number): string[] {
  const earned: string[] = [];
  const check = (id: string, condition: boolean) => {
    if (condition && !save.unlockedTrophies.includes(id)) {
      earned.push(id);
    }
  };
  check('first-drive', zone === 'tuktuk' && score >= 150);
  check('kottu-master', zone === 'tuktuk' && score >= 800);
  check('turtle-guardian', zone === 'turtle' && score >= 160);
  check('safari-lens', zone === 'wildlife' && score >= 180);
  check('waterfall-seeker', zone === 'waterfall' && score >= 180);
  check('reef-diver', zone === 'snorkel' && score >= 180);
  check('wave-rider', zone === 'surf' && score >= 220);
  check('baila-star', zone === 'party' && score >= 220);
  return earned;
}

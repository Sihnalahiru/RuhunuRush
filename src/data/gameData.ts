export type Language = 'en' | 'si';

export type ZoneId =
  | 'tuktuk'
  | 'turtle'
  | 'wildlife'
  | 'waterfall'
  | 'snorkel'
  | 'surf'
  | 'party';

export type AppTab = 'home' | 'zones' | 'garage' | 'trophies';

export interface ZoneMeta {
  id: Exclude<ZoneId, 'tuktuk'>;
  locationEn: string;
  locationSi: string;
  titleEn: string;
  titleSi: string;
  shortDescEn: string;
  shortDescSi: string;
  howToPlayEn: string;
  howToPlaySi: string;
  image?: string;
  accent: string;
  durationSec: number;
}

export interface TukLivery {
  id: string;
  nameEn: string;
  nameSi: string;
  cost: number;
  body: string;
  roof: string;
  stripe: string;
  descEn: string;
  descSi: string;
}

export interface TrophyDef {
  id: string;
  titleEn: string;
  titleSi: string;
  descEn: string;
  descSi: string;
  zone: ZoneId | 'any';
  requirement: string;
}

export interface FoodPowerUpInfo {
  id: 'kottu' | 'rice' | 'thambili' | 'hopper';
  nameEn: string;
  nameSi: string;
  effectEn: string;
  effectSi: string;
  color: string;
  durationSec: number;
}

export const HERO_IMAGE = '/src/assets/images/hero_tuktuk_coast_1798357107238.jpg';

export const ZONES: ZoneMeta[] = [
  {
    id: 'turtle',
    locationEn: 'Rekawa · Kosgoda',
    locationSi: 'රැකව · කොස්ගොඩ',
    titleEn: 'Turtle Rescue',
    titleSi: 'කැස්බෑ පැටවුන් සුරැකීම',
    shortDescEn: 'Guide baby sea turtles safely from golden sand to the waves while shooing crabs and crows.',
    shortDescSi: 'කකුළුවන් හා කපුටන්ගෙන් බේරාගෙන කැස්බෑ පැටවුන්ව ආරක්ෂිතව මුහුදට යවන්න.',
    howToPlayEn: 'Tap crabs and crows to shoo them away before they reach the baby turtles.',
    howToPlaySi: 'කැස්බෑ පැටවුන් වෙත එන කකුළුවන් සහ කපුටන් මත තට්ටු කර එළවා දමන්න.',
    image: '/src/assets/images/zone_turtle_rescue_1798357108112.jpg',
    accent: '#159895',
    durationSec: 40,
  },
  {
    id: 'wildlife',
    locationEn: 'Yala · Bundala Edge',
    locationSi: 'යාල · බුන්දල අද්දර',
    titleEn: 'Wildlife Safari',
    titleSi: 'වනජීවී සෆාරි',
    shortDescEn: 'Spot elephants, peacocks, leopards, and deer across the golden scrubland and snap timed photos.',
    shortDescSi: 'අලි, මොණරු, කොටි සහ මුවන් නියම වෙලාවට කැමරාවෙන් ඡායාරූප ගන්න.',
    howToPlayEn: 'Tap each wild animal right when it enters the sunny clearing to capture a crisp shot.',
    howToPlaySi: 'සතුන් පැහැදිලිව පෙනෙන විටම ඔවුන් මත තට්ටු කර ලකුණු දිනාගන්න.',
    image: '/src/assets/images/zone_wildlife_safari_1798357108081.jpg',
    accent: '#2D6A4F',
    durationSec: 40,
  },
  {
    id: 'waterfall',
    locationEn: 'Deniyaya · Inland',
    locationSi: 'දෙනියාය · කඳුකරය',
    titleEn: 'Waterfall Hunting',
    titleSi: 'දිය ඇලි ගවේෂණය',
    shortDescEn: 'Hop across mossy stepping stones and rising currents to uncover hidden jungle waterfalls.',
    shortDescSi: 'පෙඳ බැඳුණු ගල් මතින් පැන සැඟවුණු වනගත දිය ඇලි සොයා යන්න.',
    howToPlayEn: 'Tap Left, Center, or Right stone before the timer dips to leap upward to the cascade pool.',
    howToPlaySi: 'වෙලාව අවසන් වීමට පෙර ආරක්ෂිත පාෂාණය තෝරා දිය ඇල්ල වෙත නගින්න.',
    image: '/src/assets/images/zone_waterfall_hunt_1798357108698.jpg',
    accent: '#0E7490',
    durationSec: 40,
  },
  {
    id: 'snorkel',
    locationEn: 'Hikkaduwa Reef',
    locationSi: 'හික්කඩුව කොරල් පරය',
    titleEn: 'Coral Snorkeling',
    titleSi: 'කොරල් පරයේ කිමිදීම',
    shortDescEn: 'Glide through sunny reef currents collecting pearls and starfish while dodging sea urchins.',
    shortDescSi: 'මුතු බෙල්ලන් සහ තරු මාළු එකතු කරමින් කොරල් පරය හරහා පිහිනන්න.',
    howToPlayEn: 'Drag or tap up and down (or arrow keys) to steer the diver, catch pearls, and grab air bubbles.',
    howToPlaySi: 'උඩට පහළට ඇදගෙන යමින් මුතු එකතු කරන්න; වායු බුබුළු අල්ලාගෙන හුස්ම රැකගන්න.',
    image: '/src/assets/images/zone_reef_snorkel_1798357109871.jpg',
    accent: '#0284C7',
    durationSec: 40,
  },
  {
    id: 'surf',
    locationEn: 'Weligama Bay',
    locationSi: 'වැලිගම බොක්ක',
    titleEn: 'Surfing Lessons',
    titleSi: 'සර්ෆින් පාඩම්',
    shortDescEn: 'Keep your balance inside the golden wave curl, carve smoothly, and chain coastal combos.',
    shortDescSi: 'වැලිගම රළ පහරේ සමබරතාවය රැකගෙන සර්ෆින් ඉගෙන ගන්න.',
    howToPlayEn: 'Hold Left/Right controls (or arrow keys) to stay centered inside the glowing green wave zone.',
    howToPlaySi: 'වම සහ දකුණ බොත්තම් භාවිතයෙන් සර්ෆ් පුවරුව රළේ මැද තබාගන්න.',
    image: '/src/assets/images/zone_surf_lessons_1798357109256.jpg',
    accent: '#E85D26',
    durationSec: 40,
  },
  {
    id: 'party',
    locationEn: 'Mirissa · Unawatuna',
    locationSi: 'මිරිස්ස · උණවටුන',
    titleEn: 'Beach Party',
    titleSi: 'වෙරළ සාදය',
    shortDescEn: 'Catch the Baila sunset drum beat under glowing palm lanterns and pump up the beach vibe.',
    shortDescSi: 'වෙරළේ පහන් එළිය යට බයිලා රිද්මයට තාල තබමින් සාදය උණුසුම් කරන්න.',
    howToPlayEn: 'Tap the 3 drum pads when falling lantern beats cross the golden ring.',
    howToPlaySi: 'වැටෙන ආලෝක තාල රන් වළල්ලට ළඟා වන විටම අදාළ බෙර පදය තට්ටු කරන්න.',
    accent: '#D97706',
    durationSec: 40,
  },
];

export const FOOD_POWERUPS: FoodPowerUpInfo[] = [
  {
    id: 'kottu',
    nameEn: 'Kottu Roti',
    nameSi: 'කොත්තු රොටි',
    effectEn: 'Spicy Turbo + Shield',
    effectSi: 'උණුසුම් ටර්බෝ වේගය + ආරක්ෂාව',
    color: '#E85D26',
    durationSec: 5,
  },
  {
    id: 'rice',
    nameEn: 'Rice & Curry',
    nameSi: 'බත් සහ කරි',
    effectEn: 'Full Heart Restore + Aura',
    effectSi: 'ශක්තිය පිරී යයි + රන් ආරක්ෂාව',
    color: '#2D6A4F',
    durationSec: 4,
  },
  {
    id: 'thambili',
    nameEn: 'Thambili',
    nameSi: 'තැඹිලි',
    effectEn: 'Coin Magnet + Smooth Cruise',
    effectSi: 'කාසි ආකර්ෂණය + සිසිල් ගමන',
    color: '#F2A900',
    durationSec: 6,
  },
  {
    id: 'hopper',
    nameEn: 'Egg Hopper',
    nameSi: 'බිත්තර ආප්ප',
    effectEn: '2x Score Multiplier',
    effectSi: '2x ලකුණු ගුණකය',
    color: '#0E7490',
    durationSec: 7,
  },
];

export const TUK_LIVERIES: TukLivery[] = [
  {
    id: 'galle-red',
    nameEn: 'Classic Galle Red',
    nameSi: 'ගාලු රතු ත්‍රීවීල්',
    cost: 0,
    body: '#E85D26',
    roof: '#4B1E12',
    stripe: '#F2A900',
    descEn: 'The timeless coastal chariot with mango trim.',
    descSi: 'දකුණේ පාරවල්වල සුපුරුදු රතු සහ කහ පැහැය.',
  },
  {
    id: 'mirissa-teal',
    nameEn: 'Mirissa Lagoon',
    nameSi: 'මිරිස්ස කලපු නිල්',
    cost: 180,
    body: '#159895',
    roof: '#0E3B43',
    stripe: '#FDE047',
    descEn: 'Sea-foam teal inspired by calm southern mornings.',
    descSi: 'උදෑසන මිරිස්ස මුහුදේ නිල්වන් පැහැය.',
  },
  {
    id: 'mango-king',
    nameEn: 'Ceylon Mango',
    nameSi: 'සීලෝන් අඹ කහ',
    cost: 320,
    body: '#F2A900',
    roof: '#2D6A4F',
    stripe: '#FFF7E6',
    descEn: 'Bright king-coconut gold with deep palm canopy.',
    descSi: 'තැඹිලි සහ පොල් කොළ පැහැති ආකර්ෂණීය පෙනුම.',
  },
  {
    id: 'unawatuna-coral',
    nameEn: 'Unawatuna Sunset',
    nameSi: 'උණවටුන සැන්දෑව',
    cost: 480,
    body: '#D94848',
    roof: '#1E293B',
    stripe: '#FDBA74',
    descEn: 'Warm coral dusk hues made for golden-hour cruises.',
    descSi: 'හිරු බැස යන වෙරළේ උණුසුම් වර්ණ සංයෝජනය.',
  },
  {
    id: 'fort-heritage',
    nameEn: 'Fort Royal Green',
    nameSi: 'කොටුව රාජකීය කොළ',
    cost: 650,
    body: '#2D6A4F',
    roof: '#D97706',
    stripe: '#F6F2E9',
    descEn: 'Heritage colonial green trimmed in brass cream.',
    descSi: 'ගාලු කොටුවේ පෞරාණික හැඩය සිහිගන්වන කොළ පැහැය.',
  },
];

export const TROPHIES: TrophyDef[] = [
  {
    id: 'first-drive',
    titleEn: 'Galle Highway Rookie',
    titleSi: 'ගාලු පාරේ පළමු ගමන',
    descEn: 'Complete your first Tuk-Tuk coastal race.',
    descSi: 'පළමු ත්‍රීවීල් තරඟය සාර්ථකව අවසන් කරන්න.',
    zone: 'tuktuk',
    requirement: 'Score 150+',
  },
  {
    id: 'kottu-master',
    titleEn: 'Kottu Turbo Chef',
    titleSi: 'කොත්තු ටර්බෝ විශේෂඥ',
    descEn: 'Reach 800+ points in the Tuk-Tuk Coastal Race.',
    descSi: 'ත්‍රීවීල් තරඟයේ ලකුණු 800 ඉක්මවා යන්න.',
    zone: 'tuktuk',
    requirement: 'Score 800+',
  },
  {
    id: 'turtle-guardian',
    titleEn: 'Rekawa Turtle Guardian',
    titleSi: 'රැකව කැස්බෑ ආරක්ෂකයා',
    descEn: 'Save 8 or more baby turtles in Turtle Rescue.',
    descSi: 'කැස්බෑ පැටවුන් 8ක් හෝ වැඩි ගණනක් සුරකින්න.',
    zone: 'turtle',
    requirement: 'Score 160+',
  },
  {
    id: 'safari-lens',
    titleEn: 'Yala Golden Lens',
    titleSi: 'යාල වනජීවී ඡායාරූප ශිල්පී',
    descEn: 'Earn 180+ points in Wildlife Safari.',
    descSi: 'වනජීවී සෆාරි තරඟයේ ලකුණු 180 ඉක්මවන්න.',
    zone: 'wildlife',
    requirement: 'Score 180+',
  },
  {
    id: 'waterfall-seeker',
    titleEn: 'Cascade Explorer',
    titleSi: 'දිය ඇලි ගවේෂක',
    descEn: 'Earn 180+ points in Waterfall Hunting.',
    descSi: 'දිය ඇලි ගවේෂණයේ ලකුණු 180 ඉක්මවන්න.',
    zone: 'waterfall',
    requirement: 'Score 180+',
  },
  {
    id: 'reef-diver',
    titleEn: 'Hikkaduwa Pearl Diver',
    titleSi: 'හික්කඩුව කොරල් කිමිදුම්කරු',
    descEn: 'Earn 180+ points in Coral Snorkeling.',
    descSi: 'කොරල් පරයේ කිමිදීමෙන් ලකුණු 180 ඉක්මවන්න.',
    zone: 'snorkel',
    requirement: 'Score 180+',
  },
  {
    id: 'wave-rider',
    titleEn: 'Weligama Wave Rider',
    titleSi: 'වැලිගම රළ පදින්නා',
    descEn: 'Earn 220+ points in Surfing Lessons.',
    descSi: 'සර්ෆින් පාඩමෙන් ලකුණු 220 ඉක්මවන්න.',
    zone: 'surf',
    requirement: 'Score 220+',
  },
  {
    id: 'baila-star',
    titleEn: 'Mirissa Baila Captain',
    titleSi: 'මිරිස්ස බයිලා තරුව',
    descEn: 'Earn 220+ points in Beach Party.',
    descSi: 'වෙරළ සාදයේ ලකුණු 220 ඉක්මවන්න.',
    zone: 'party',
    requirement: 'Score 220+',
  },
];

export const UI_TEXT: Record<Language, {
  brand: string;
  navHome: string;
  navZones: string;
  navGarage: string;
  navTrophies: string;
  playNow: string;
  heroTitle: string;
  heroSubtitle: string;
  startRace: string;
  exploreZones: string;
  bestLabel: string;
  rupeesLabel: string;
  trophiesLabel: string;
  zonesHeading: string;
  zonesSub: string;
  foodsHeading: string;
  foodsSub: string;
  garageHeading: string;
  garageSub: string;
  trophiesHeading: string;
  trophiesSub: string;
  equipped: string;
  equip: string;
  unlock: string;
  unlocked: string;
  locked: string;
  needMore: string;
  playZone: string;
  soundOn: string;
  soundOff: string;
  installApp: string;
  installIosTitle: string;
  installIosBody: string;
  close: string;
  pause: string;
  resume: string;
  exit: string;
  restart: string;
  score: string;
  highScore: string;
  timeLeft: string;
  distance: string;
  coinsEarned: string;
  newRecord: string;
  gameOver: string;
  roundComplete: string;
  backToHub: string;
  horn: string;
  left: string;
  right: string;
  jump: string;
  controlsHint: string;
  trophyUnlocked: string;
  footerText: string;
}> = {
  en: {
    brand: 'Ruhuna Rush',
    navHome: 'Race',
    navZones: 'Zones',
    navGarage: 'Garage',
    navTrophies: 'Trophies',
    playNow: 'Play Now',
    heroTitle: 'Down South vibes, on three wheels.',
    heroSubtitle: 'Speed past Galle palms and turquoise waves. Fuel up with Kottu and Rice & Curry, then explore six playable coastal adventures.',
    startRace: 'Start Tuk-Tuk Race',
    exploreZones: 'Explore 6 Zones',
    bestLabel: 'Best',
    rupeesLabel: 'Rupees',
    trophiesLabel: 'Trophies',
    zonesHeading: 'Six Down South Experiences',
    zonesSub: 'Play any coastal challenge directly, or discover them along your journey from Galle to Mirissa.',
    foodsHeading: 'Authentic Food Power-Ups',
    foodsSub: 'Grab local favourites on the southern highway for turbo speed, shields, and bonus points.',
    garageHeading: 'Tuk-Tuk Paint Garage',
    garageSub: 'Spend rupees earned in races and mini-games to unlock iconic southern liveries.',
    trophiesHeading: 'Coastal Trophy Shelf',
    trophiesSub: 'Complete challenges across the southern coast to collect every stamp.',
    equipped: 'Active',
    equip: 'Select',
    unlock: 'Unlock',
    unlocked: 'Collected',
    locked: 'Locked',
    needMore: 'Need more Rs.',
    playZone: 'Play',
    soundOn: 'Sound On',
    soundOff: 'Muted',
    installApp: 'Install App',
    installIosTitle: 'Add Ruhuna Rush to Home Screen',
    installIosBody: 'Tap Share in Safari, then choose Add to Home Screen to play offline like a mobile app.',
    close: 'Close',
    pause: 'Pause',
    resume: 'Resume',
    exit: 'Exit',
    restart: 'Play Again',
    score: 'Score',
    highScore: 'Best',
    timeLeft: 'Time',
    distance: 'Distance',
    coinsEarned: 'Rupees Earned',
    newRecord: 'New Personal Best!',
    gameOver: 'Ride Complete',
    roundComplete: 'Zone Complete',
    backToHub: 'Back to Coast',
    horn: 'Horn',
    left: 'Left',
    right: 'Right',
    jump: 'Leap',
    controlsHint: 'Arrow keys / A-D or swipe · Space for horn',
    trophyUnlocked: 'New Trophy Unlocked',
    footerText: 'Made for the Sri Lanka Down South spirit · Saves progress locally on your device.',
  },
  si: {
    brand: 'රුහුණු රෂ්',
    navHome: 'තරඟය',
    navZones: 'කලාප',
    navGarage: 'ගරාජය',
    navTrophies: 'කුසලාන',
    playNow: 'ක්‍රීඩා කරන්න',
    heroTitle: 'දකුණු වෙරළේ අසිරිය, ත්‍රීවීල් රේස් එකක් එක්ක.',
    heroSubtitle: 'ගාල්ලේ පොල් තුරු සහ මුහුදු රළ අතරින් ත්‍රීවීල් එක පදින්න. කොත්තු, බත් සහ කරි බලයෙන් වේගවත් වී දකුණේ අත්දැකීම් 6ක් විඳින්න.',
    startRace: 'ත්‍රීවීල් තරඟය අරඹන්න',
    exploreZones: 'කලාප 6 බලන්න',
    bestLabel: 'වැඩිම',
    rupeesLabel: 'රුපියල්',
    trophiesLabel: 'කුසලාන',
    zonesHeading: 'දකුණු ලක අත්දැකීම් 6',
    zonesSub: 'ඔබ කැමති වෙරළබඩ ක්‍රීඩාව කෙලින්ම තෝරාගෙන ක්‍රීඩා කරන්න.',
    foodsHeading: 'දේශීය ආහාර බලයන්',
    foodsSub: 'ගමන අතරතුර හමුවන දේශීය කෑම බීම වලින් වේගය, ආරක්ෂාව සහ දෙගුණ ලකුණු ලබාගන්න.',
    garageHeading: 'ත්‍රීවීල් වර්ණ ගරාජය',
    garageSub: 'ක්‍රීඩා කර උපයන රුපියල් වලින් අලුත් ත්‍රීවීල් වර්ණ මිලදී ගන්න.',
    trophiesHeading: 'දකුණු වෙරළේ කුසලාන',
    trophiesSub: 'සෑම කලාපයකම අභියෝග ජයගෙන සියලු කුසලාන එකතු කරන්න.',
    equipped: 'තෝරාගෙන ඇත',
    equip: 'තෝරන්න',
    unlock: 'ගන්න',
    unlocked: 'ලබාගෙන ඇත',
    locked: 'වසා ඇත',
    needMore: 'තව රු. අවශ්‍යයි',
    playZone: 'ක්‍රීඩා කරන්න',
    soundOn: 'ශබ්දය සක්‍රීයයි',
    soundOff: 'නිශ්ශබ්දයි',
    installApp: 'දුරකථනයට දාගන්න',
    installIosTitle: 'මුල් තිරයට එක් කරන්න',
    installIosBody: 'Safari හි Share බොත්තම ඔබා "Add to Home Screen" තෝරන්න.',
    close: 'වසන්න',
    pause: 'නවත්වන්න',
    resume: 'දිගටම කරන්න',
    exit: 'ඉවත් වන්න',
    restart: 'නැවත ක්‍රීඩා කරන්න',
    score: 'ලකුණු',
    highScore: 'වැඩිම',
    timeLeft: 'වෙලාව',
    distance: 'දුර',
    coinsEarned: 'ලැබුණු රුපියල්',
    newRecord: 'අලුත් වාර්තාවක්!',
    gameOver: 'ගමන අවසන්',
    roundComplete: 'අභියෝගය අවසන්',
    backToHub: 'ආපසු යන්න',
    horn: 'හෝන්',
    left: 'වමට',
    right: 'දකුණට',
    jump: 'පනින්න',
    controlsHint: 'ඊතල යතුරු / ඇදගෙන යන්න · Space හෝන්',
    trophyUnlocked: 'අලුත් කුසලානයක් ලැබුණා',
    footerText: 'ශ්‍රී ලංකාවේ දකුණු වෙරළේ සුන්දරත්වය වෙනුවෙන් · සියලු ලකුණු ඔබේ උපාංගයේ සුරැකේ.',
  },
};

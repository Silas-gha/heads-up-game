export const DECK_CATEGORIES = [
  'Popular',
  'Brands',
  'Soccer',
  'Anime',
  'Countries',
  'Act It Out',
  'Animals',
  'Movies',
  'TV Shows',
  'Music',
  'Video Games',
  'Food & Drinks',
  'Superheroes',
  'Sports',
  'Party',
  'Personas',
  'Kids',
  'Holidays',
  'Science',
  'Travel',
  '90s & 2000s Nostalgia',
  'Memes & Internet',
  'Books & Literature',
  'Historical Figures',
  'Occupations & Jobs',
  'Everyday Objects',
  'Mythology & Fantasy',
] as const;

export type DeckCategory = (typeof DECK_CATEGORIES)[number];

export type DeckBadge = 'FREE' | 'POPULAR' | 'NEW' | 'UPDATED';

export interface Deck {
  id: string;
  title: string;
  subtitle: string;
  category: DeckCategory | 'Custom';
  badge?: DeckBadge;
  emoji: string;
  gradient: [string, string];
  words: string[];
  isCustom?: boolean;
}

export type WordOutcome = 'correct' | 'pass';

export interface RoundWordEntry {
  word: string;
  outcome: WordOutcome;
}

export type RoundPhase = 'prepare' | 'countdown' | 'playing' | 'finished';

export type TimerMode = 'countdown' | 'untimed';

export interface GameSettings {
  roundDuration: number;
  timerMode: TimerMode;
  bonusSecondsPerCorrect: 0 | 3 | 5;
  soundEnabled: boolean;
  tiltEnabled: boolean;
  cameraEnabled: boolean;
  layoutMode: 'sections' | 'grid';
}

export interface ReplayClip {
  id: string;
  deckId: string;
  deckTitle: string;
  score: number;
  passed: number;
  createdAt: number;
  mimeType: string;
  blob: Blob;
}

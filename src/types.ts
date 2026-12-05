export type NavTab = 'plan' | 'tabs' | 'chords' | 'studio';

export type ChordCategory = 'open' | 'color' | 'power' | 'octave' | 'barre';

export interface ChordShape {
  id: string;
  name: string;
  fullName: string;
  category: ChordCategory;
  /** 6 strings from Low E (index 0) to High e (index 5). -1 = muted (x), 0 = open, >0 = fret number */
  frets: [number, number, number, number, number, number];
  /** Finger numbers 1-4, or 0 for open/muted */
  fingers: [number, number, number, number, number, number];
  /** Optional barre info */
  barre?: {
    fret: number;
    fromString: number; // 0 = Low E, 5 = High e
    toString: number;
    finger: number;
  };
  /** Starting fret shown at top of diagram (1 for open chords) */
  baseFret?: number;
  notes: string[];
  vibe: string;
  tip: string;
  stage: 1 | 2;
}

export type TabCategory = 'song' | 'exercise' | 'riff';

export type TabFormat = 'text' | 'gp';

export interface GuitarTab {
  id: string;
  title: string;
  artist: string;
  category: TabCategory;
  format?: TabFormat;
  /** Built-in static Guitar Pro file path relative to site base (e.g. 'tabs/chronostasis.gp') */
  gpUrl?: string;
  /** User-uploaded Guitar Pro file key stored locally in IndexedDB */
  gpStorageId?: string;
  gpFileName?: string;
  genre: string;
  tuning: string;
  capo: number;
  bpm: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  tags: string[];
  favorite: boolean;
  sourceUrl?: string;
  sourceLabel?: string;
  notes: string;
  content: string;
  updatedAt: string;
  isBuiltin?: boolean;
}

export interface DailyTask {
  id: string;
  day: string;
  focus: string;
  goal: string;
}

export interface StudyWeek {
  week: number;
  title: string;
  subtitle: string;
  focus: string;
  milestone: string;
  days: DailyTask[];
}

export interface ChecklistItem {
  id: string;
  text: string;
  weekHint: string;
}

export interface RoutineStep {
  id: string;
  title: string;
  minutes: number;
  detail: string;
}

export interface PracticeLogEntry {
  id: string;
  date: string;
  item: string;
  bpm: number;
  clean: 'clean' | 'mostly' | 'needs-work';
  issue: string;
  nextStep: string;
}

export interface ChordChangeRecord {
  id: string;
  date: string;
  pair: string;
  count: number;
}

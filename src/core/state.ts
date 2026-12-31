export interface Settings {
  music: number;
  sfx: number;
  muted: boolean;
  reducedMotion: boolean;
  largeText: boolean;
  highContrast: boolean;
  captions: boolean;
}

export interface LevelRecord {
  stars: number;
  points: number;
}

export interface CheckpointRecord {
  answers: Record<string, string>;
  correctCount: number;
  total: number;
  reviewConcepts: string[];
  completed: boolean;
  attempts: number;
  hadMistake: boolean;
  reviewBonusGiven: boolean;
}

export interface SaveData {
  version: number;
  completedLevels: Record<string, LevelRecord>;
  resiliencePoints: number;
  badges: string[];
  knowledgeStamps: string[];
  checkpoints: Record<string, CheckpointRecord>;
  reviewConcepts: string[];
  pendingCheckpoint: string | null;
  settings: Settings;
}

const STORAGE_KEY = 'agridisaster_rescue_v1';

export function defaultSettings(): Settings {
  return {
    music: 50,
    sfx: 70,
    muted: false,
    reducedMotion: false,
    largeText: false,
    highContrast: false,
    captions: true,
  };
}

function defaultSave(): SaveData {
  return {
    version: 1,
    completedLevels: {},
    resiliencePoints: 0,
    badges: [],
    knowledgeStamps: [],
    checkpoints: {},
    reviewConcepts: [],
    pendingCheckpoint: null,
    settings: defaultSettings(),
  };
}

let state: SaveData | null = null;

function load(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      const base = defaultSave();
      return {
        ...base,
        ...parsed,
        version: 1,
        settings: { ...defaultSettings(), ...(parsed.settings ?? {}) },
        completedLevels: parsed.completedLevels ?? {},
        checkpoints: parsed.checkpoints ?? {},
        badges: parsed.badges ?? [],
        knowledgeStamps: parsed.knowledgeStamps ?? [],
        reviewConcepts: parsed.reviewConcepts ?? [],
      };
    }
  } catch {
    // Corrupt or unavailable storage: fall back to a clean save.
  }
  return defaultSave();
}

export function getSave(): SaveData {
  if (!state) state = load();
  return state;
}

export function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(getSave()));
  } catch {
    // Storage may be full or blocked; the game still works in memory.
  }
}

export function getSettings(): Settings {
  return getSave().settings;
}

export function updateSettings(patch: Partial<Settings>): void {
  Object.assign(getSave().settings, patch);
  persist();
}

export function resetSave(): void {
  state = defaultSave();
  persist();
}

export function ensureCheckpointRecord(groupId: string, total: number): CheckpointRecord {
  const save = getSave();
  if (!save.checkpoints[groupId]) {
    save.checkpoints[groupId] = {
      answers: {},
      correctCount: 0,
      total,
      reviewConcepts: [],
      completed: false,
      attempts: 0,
      hadMistake: false,
      reviewBonusGiven: false,
    };
  }
  return save.checkpoints[groupId];
}

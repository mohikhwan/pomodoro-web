import type {
  AmbientSoundId,
  BackdropId,
  ChimeId,
  PersistedAppState,
  PomodoroSettings,
  TimerMode,
} from "@/types/pomodoro";

export const DEFAULT_SETTINGS: PomodoroSettings = {
  durations: {
    focus: 25,
    shortBreak: 5,
    longBreak: 15,
  },
  longBreakInterval: 4,
  autoStartNext: false,
  keepScreenAwake: true,
  notificationsEnabled: false,
  appearance: "dark",
  backdrop: "aurora",
  audio: {
    chimeEnabled: true,
    chimeId: "glass",
    chimeVolume: 0.7,
    ambientId: "none",
    ambientVolume: 0.35,
    tickEnabled: false,
    tickFocusOnly: true,
    tickVolume: 0.35,
    uiSoundsEnabled: false,
    uiSoundsVolume: 0.45,
  },
};

export const DEFAULT_PERSISTED_STATE: PersistedAppState = {
  version: 1,
  settings: DEFAULT_SETTINGS,
  tasks: [],
  activeTaskId: null,
};

export const TIMER_MODES: Array<{
  id: TimerMode;
  label: string;
  shortLabel: string;
  shortcut: string;
}> = [
  { id: "focus", label: "Focus", shortLabel: "Focus", shortcut: "1" },
  { id: "shortBreak", label: "Short Break", shortLabel: "Short", shortcut: "2" },
  { id: "longBreak", label: "Long Break", shortLabel: "Long", shortcut: "3" },
];

export const BACKDROP_OPTIONS: Array<{
  id: BackdropId;
  label: string;
  swatch: string;
}> = [
  {
    id: "aurora",
    label: "Aurora",
    swatch: "linear-gradient(135deg, #2dd4bf 0%, #38bdf8 50%, #a78bfa 100%)",
  },
  {
    id: "ocean",
    label: "Ocean",
    swatch: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 55%, #06b6d4 100%)",
  },
  {
    id: "dusk",
    label: "Dusk",
    swatch: "linear-gradient(135deg, #fb923c 0%, #f472b6 50%, #a855f7 100%)",
  },
  {
    id: "minimal",
    label: "Minimal",
    swatch: "linear-gradient(135deg, #cbd5e1 0%, #64748b 50%, #1e293b 100%)",
  },
];

export const CHIME_OPTIONS: Array<{
  id: ChimeId;
  label: string;
  description: string;
}> = [
  { id: "glass", label: "Liquid Glass", description: "Crystalline harmonic shimmer" },
  { id: "bell", label: "Soft Bell", description: "Pure singing bell resonance" },
  { id: "marimba", label: "Warm Marimba", description: "Gentle ascending wooden triad" },
  { id: "gong", label: "Calm Bowl", description: "Deep warm meditation tone" },
];

export const AMBIENT_OPTIONS: Array<{
  id: AmbientSoundId;
  label: string;
  description: string;
}> = [
  { id: "none", label: "Off", description: "Pure silence" },
  { id: "rain", label: "Soft Rain", description: "Gentle rain against glass" },
  { id: "brown", label: "Brown Noise", description: "Deep warm low-frequency hum" },
  { id: "pink", label: "Pink Noise", description: "Balanced natural acoustic mist" },
];

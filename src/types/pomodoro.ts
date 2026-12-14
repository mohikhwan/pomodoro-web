export type TimerMode = "focus" | "shortBreak" | "longBreak";

export type ResolvedAppearance = "dark" | "light";

export type ThemeAppearance = ResolvedAppearance | "auto";

export type BackdropId = "aurora" | "ocean" | "dusk" | "minimal";

export type ChimeId = "glass" | "bell" | "marimba" | "gong";

export type AmbientSoundId = "none" | "rain" | "brown" | "pink";

export type ActiveDrawer = "none" | "tasks" | "audio" | "settings";

export interface TimerDurations {
  focus: number; // minutes
  shortBreak: number; // minutes
  longBreak: number; // minutes
}

export interface AudioSettings {
  chimeEnabled: boolean;
  chimeId: ChimeId;
  chimeVolume: number; // 0..1
  ambientId: AmbientSoundId;
  ambientVolume: number; // 0..1
  tickEnabled: boolean;
  tickFocusOnly: boolean;
  tickVolume: number; // 0..1
  uiSoundsEnabled: boolean;
  uiSoundsVolume: number; // 0..1
}

export interface PomodoroSettings {
  durations: TimerDurations;
  longBreakInterval: number; // focus sessions before long break
  autoStartNext: boolean;
  keepScreenAwake: boolean;
  notificationsEnabled: boolean;
  appearance: ThemeAppearance;
  backdrop: BackdropId;
  audio: AudioSettings;
}

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  createdAt: number;
}

export interface PersistedAppState {
  version: 1;
  settings: PomodoroSettings;
  tasks: TaskItem[];
  activeTaskId: string | null;
}

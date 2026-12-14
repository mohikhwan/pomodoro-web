import { DEFAULT_PERSISTED_STATE, DEFAULT_SETTINGS } from "@/lib/defaults";
import type {
  AmbientSoundId,
  BackdropId,
  ChimeId,
  PersistedAppState,
  TaskItem,
  ThemeAppearance,
} from "@/types/pomodoro";

const STORAGE_KEY = "pomodoro.liquid.v1";

const VALID_APPEARANCES: ThemeAppearance[] = ["dark", "auto", "light"];
const VALID_BACKDROPS: BackdropId[] = ["aurora", "ocean", "dusk", "minimal"];
const VALID_CHIMES: ChimeId[] = ["glass", "bell", "marimba", "gong"];
const VALID_AMBIENT: AmbientSoundId[] = ["none", "rain", "brown", "pink"];

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

function sanitizeTasks(raw: unknown): TaskItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(
      (item): item is TaskItem =>
        Boolean(item) &&
        typeof item === "object" &&
        typeof (item as TaskItem).id === "string" &&
        typeof (item as TaskItem).title === "string"
    )
    .map((item) => ({
      id: item.id,
      title: item.title.slice(0, 140),
      completed: Boolean(item.completed),
      createdAt:
        typeof item.createdAt === "number" && Number.isFinite(item.createdAt)
          ? item.createdAt
          : Date.now(),
    }));
}

export function loadPersistedState(): PersistedAppState {
  if (typeof window === "undefined") {
    return DEFAULT_PERSISTED_STATE;
  }

  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) return DEFAULT_PERSISTED_STATE;

    const parsed = JSON.parse(rawText) as Partial<PersistedAppState>;
    const rawSettings = parsed.settings;
    const rawAudio = rawSettings?.audio;

    const tasks = sanitizeTasks(parsed.tasks);
    const activeTaskId =
      typeof parsed.activeTaskId === "string" &&
      tasks.some((task) => task.id === parsed.activeTaskId)
        ? parsed.activeTaskId
        : null;

    return {
      version: 1,
      settings: {
        durations: {
          focus: Math.round(
            clampNumber(
              rawSettings?.durations?.focus,
              1,
              120,
              DEFAULT_SETTINGS.durations.focus
            )
          ),
          shortBreak: Math.round(
            clampNumber(
              rawSettings?.durations?.shortBreak,
              1,
              60,
              DEFAULT_SETTINGS.durations.shortBreak
            )
          ),
          longBreak: Math.round(
            clampNumber(
              rawSettings?.durations?.longBreak,
              1,
              90,
              DEFAULT_SETTINGS.durations.longBreak
            )
          ),
        },
        longBreakInterval: Math.round(
          clampNumber(
            rawSettings?.longBreakInterval,
            2,
            8,
            DEFAULT_SETTINGS.longBreakInterval
          )
        ),
        autoStartNext:
          typeof rawSettings?.autoStartNext === "boolean"
            ? rawSettings.autoStartNext
            : DEFAULT_SETTINGS.autoStartNext,
        keepScreenAwake:
          typeof rawSettings?.keepScreenAwake === "boolean"
            ? rawSettings.keepScreenAwake
            : DEFAULT_SETTINGS.keepScreenAwake,
        notificationsEnabled:
          typeof rawSettings?.notificationsEnabled === "boolean"
            ? rawSettings.notificationsEnabled
            : DEFAULT_SETTINGS.notificationsEnabled,
        appearance: VALID_APPEARANCES.includes(
          rawSettings?.appearance as ThemeAppearance
        )
          ? (rawSettings!.appearance as ThemeAppearance)
          : DEFAULT_SETTINGS.appearance,
        backdrop: VALID_BACKDROPS.includes(rawSettings?.backdrop as BackdropId)
          ? (rawSettings!.backdrop as BackdropId)
          : DEFAULT_SETTINGS.backdrop,
        audio: {
          chimeEnabled:
            typeof rawAudio?.chimeEnabled === "boolean"
              ? rawAudio.chimeEnabled
              : DEFAULT_SETTINGS.audio.chimeEnabled,
          chimeId: VALID_CHIMES.includes(rawAudio?.chimeId as ChimeId)
            ? (rawAudio!.chimeId as ChimeId)
            : DEFAULT_SETTINGS.audio.chimeId,
          chimeVolume: clampNumber(
            rawAudio?.chimeVolume,
            0,
            1,
            DEFAULT_SETTINGS.audio.chimeVolume
          ),
          ambientId: VALID_AMBIENT.includes(rawAudio?.ambientId as AmbientSoundId)
            ? (rawAudio!.ambientId as AmbientSoundId)
            : DEFAULT_SETTINGS.audio.ambientId,
          ambientVolume: clampNumber(
            rawAudio?.ambientVolume,
            0,
            1,
            DEFAULT_SETTINGS.audio.ambientVolume
          ),
          tickEnabled:
            typeof rawAudio?.tickEnabled === "boolean"
              ? rawAudio.tickEnabled
              : DEFAULT_SETTINGS.audio.tickEnabled,
          tickFocusOnly:
            typeof rawAudio?.tickFocusOnly === "boolean"
              ? rawAudio.tickFocusOnly
              : DEFAULT_SETTINGS.audio.tickFocusOnly,
          tickVolume: clampNumber(
            rawAudio?.tickVolume,
            0,
            1,
            DEFAULT_SETTINGS.audio.tickVolume
          ),
          uiSoundsEnabled:
            typeof rawAudio?.uiSoundsEnabled === "boolean"
              ? rawAudio.uiSoundsEnabled
              : DEFAULT_SETTINGS.audio.uiSoundsEnabled,
          uiSoundsVolume: clampNumber(
            rawAudio?.uiSoundsVolume,
            0,
            1,
            DEFAULT_SETTINGS.audio.uiSoundsVolume
          ),
        },
      },
      tasks,
      activeTaskId,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export function savePersistedState(state: PersistedAppState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota / private-browsing errors gracefully
  }
}

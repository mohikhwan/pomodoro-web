"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Bell,
  CheckCircle2,
  ListTodo,
  Maximize2,
  Minimize2,
  Monitor,
  Moon,
  Pause,
  PictureInPicture2,
  Play,
  RotateCcw,
  Settings,
  SkipForward,
  Sparkles,
  Sun,
  Target,
  Volume2,
  WifiOff,
  X,
} from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import { AudioDrawer } from "@/components/AudioDrawer";
import { LiquidGlassFilter } from "@/components/LiquidGlassFilter";
import {
  ModeSwitchDialog,
  type PendingTimerAction,
} from "@/components/ModeSwitchDialog";
import { PipTimerView } from "@/components/PipTimerView";
import { SettingsDrawer } from "@/components/SettingsDrawer";
import { TasksDrawer } from "@/components/TasksDrawer";
import { TimerRing } from "@/components/TimerRing";
import { usePictureInPicture } from "@/hooks/usePictureInPicture";
import { usePomodoroTimer } from "@/hooks/usePomodoroTimer";
import { useResolvedAppearance } from "@/hooks/useResolvedAppearance";
import { useTabIndicator } from "@/hooks/useTabIndicator";
import { useWakeLock } from "@/hooks/useWakeLock";
import { useZenMode } from "@/hooks/useZenMode";
import { audioEngine } from "@/lib/audio";
import { DEFAULT_PERSISTED_STATE, DEFAULT_SETTINGS, TIMER_MODES } from "@/lib/defaults";
import {
  buildSessionCompleteNotification,
  getNotificationPermission,
  requestNotificationPermission,
  showLocalNotification,
  type LocalNotificationPayload,
  type NotificationPermissionState,
} from "@/lib/notifications";
import { loadPersistedState, savePersistedState } from "@/lib/storage";
import type {
  ActiveDrawer,
  AudioSettings,
  ChimeId,
  PersistedAppState,
  PomodoroSettings,
  TimerDurations,
  TimerMode,
} from "@/types/pomodoro";

export function PomodoroApp() {
  const [appState, setAppState] = useState<PersistedAppState>(
    DEFAULT_PERSISTED_STATE
  );
  const [hydrated, setHydrated] = useState(false);
  const [activeDrawer, setActiveDrawer] = useState<ActiveDrawer>("none");
  const [pendingTimerAction, setPendingTimerAction] =
    useState<PendingTimerAction | null>(null);
  const [notificationPermission, setNotificationPermission] =
    useState<NotificationPermissionState>("unsupported");
  const [toastBanner, setToastBanner] =
    useState<LocalNotificationPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const [isOffline, setIsOffline] = useState(false);

  const triggerInAppBanner = useCallback((payload: LocalNotificationPayload) => {
    setToastBanner(payload);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastBanner(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Hydrate persisted state from localStorage once on mount
  useEffect(() => {
    const loaded = loadPersistedState();
    setAppState(loaded);
    setHydrated(true);
  }, []);

  // Persist changes back to localStorage after hydration
  useEffect(() => {
    if (!hydrated) return;
    savePersistedState(appState);
  }, [appState, hydrated]);

  const resolvedAppearance = useResolvedAppearance(appState.settings.appearance);

  // Sync resolved appearance theme attribute & meta theme-color
  useEffect(() => {
    document.documentElement.dataset.appearance = resolvedAppearance;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute(
        "content",
        resolvedAppearance === "dark" ? "#070b14" : "#e0f2fe"
      );
    }
  }, [resolvedAppearance]);

  // Register offline Service Worker & monitor connectivity status
  useEffect(() => {
    if (typeof window === "undefined") return;

    const syncOnlineStatus = () => setIsOffline(!navigator.onLine);
    syncOnlineStatus();
    window.addEventListener("online", syncOnlineStatus);
    window.addEventListener("offline", syncOnlineStatus);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Non-fatal in restricted or dev contexts
      });
    }

    return () => {
      window.removeEventListener("online", syncOnlineStatus);
      window.removeEventListener("offline", syncOnlineStatus);
    };
  }, []);

  // Sync browser notification permission on mount and when returning to the tab
  useEffect(() => {
    const syncPermission = () => {
      setNotificationPermission(getNotificationPermission());
    };
    syncPermission();
    document.addEventListener("visibilitychange", syncPermission);
    return () => {
      document.removeEventListener("visibilitychange", syncPermission);
    };
  }, []);

  const { settings, tasks, activeTaskId } = appState;

  const activeTask = useMemo(
    () => tasks.find((t) => t.id === activeTaskId) ?? null,
    [tasks, activeTaskId]
  );

  const handleSessionComplete = useCallback(
    (completedMode: TimerMode, nextMode: TimerMode) => {
      if (settings.audio.chimeEnabled) {
        audioEngine.playChime(
          settings.audio.chimeId,
          settings.audio.chimeVolume
        );
      }

      if (settings.notificationsEnabled) {
        const payload = buildSessionCompleteNotification(
          completedMode,
          nextMode,
          settings.durations[nextMode],
          activeTask?.title ?? null
        );
        triggerInAppBanner(payload);
        void showLocalNotification(payload);
      }
    },
    [
      settings.audio.chimeEnabled,
      settings.audio.chimeId,
      settings.audio.chimeVolume,
      settings.notificationsEnabled,
      settings.durations,
      activeTask?.title,
      triggerInAppBanner,
    ]
  );

  const timer = usePomodoroTimer({
    durations: settings.durations,
    longBreakInterval: settings.longBreakInterval,
    autoStartNext: settings.autoStartNext,
    onSessionComplete: handleSessionComplete,
  });

  // Screen Wake Lock while timer is running
  const wakeLock = useWakeLock(settings.keepScreenAwake && timer.isRunning);

  // Live browser tab title countdown & dynamic progress favicon
  useTabIndicator({
    formattedTime: timer.formattedTime,
    mode: timer.mode,
    isRunning: timer.isRunning,
    isFresh: timer.isFresh,
    progress: timer.progress,
  });

  // Document Picture-in-Picture floating mini timer window
  const pip = usePictureInPicture({ appearance: resolvedAppearance });

  // Fullscreen Zen Mode
  const zen = useZenMode();

  const handleToggleZen = useCallback(() => {
    if (!zen.isZenMode) {
      setActiveDrawer("none");
      void zen.enter();
    } else {
      zen.exit();
    }
  }, [zen]);

  const playUiClick = useCallback(() => {
    if (!settings.audio.uiSoundsEnabled) return;
    audioEngine.unlock();
    audioEngine.playClick(settings.audio.uiSoundsVolume);
  }, [settings.audio.uiSoundsEnabled, settings.audio.uiSoundsVolume]);

  const playUiModeSwitch = useCallback(
    (nextMode: TimerMode) => {
      if (!settings.audio.uiSoundsEnabled) return;
      audioEngine.unlock();
      audioEngine.playModeSwitch(nextMode, settings.audio.uiSoundsVolume);
    },
    [settings.audio.uiSoundsEnabled, settings.audio.uiSoundsVolume]
  );

  const hasActiveSession = timer.isRunning || !timer.isFresh;

  const handleToggleTimer = useCallback(() => {
    audioEngine.unlock();
    playUiClick();
    timer.toggle();
  }, [playUiClick, timer]);

  const handleResetTimer = useCallback(() => {
    if (hasActiveSession) {
      setPendingTimerAction({ type: "reset" });
      if (pip.isOpen) {
        window.focus();
      }
      return;
    }
    playUiClick();
    timer.reset();
  }, [hasActiveSession, pip.isOpen, playUiClick, timer]);

  const handleSkipTimer = useCallback(() => {
    if (hasActiveSession) {
      setPendingTimerAction({ type: "skip" });
      if (pip.isOpen) {
        window.focus();
      }
      return;
    }
    playUiClick();
    timer.skip();
  }, [hasActiveSession, pip.isOpen, playUiClick, timer]);

  const handleReturnFromPip = useCallback(() => {
    pip.close();
    window.focus();
  }, [pip]);

  // Subtle whole-second timer ticking (guarded against 200ms poll duplicates & tab-resume bursts)
  const remainingSeconds = Math.max(0, Math.ceil(timer.remainingMs / 1000));
  const lastTickedSecondRef = useRef<number | null>(null);
  const lastTickTimeRef = useRef<number>(0);

  useEffect(() => {
    const shouldTick =
      timer.isRunning &&
      settings.audio.tickEnabled &&
      (!settings.audio.tickFocusOnly || timer.mode === "focus");

    if (!shouldTick) {
      lastTickedSecondRef.current = null;
      return;
    }

    if (lastTickedSecondRef.current === null) {
      lastTickedSecondRef.current = remainingSeconds;
      return;
    }

    if (remainingSeconds === lastTickedSecondRef.current) {
      return;
    }

    const prevSecond = lastTickedSecondRef.current;
    lastTickedSecondRef.current = remainingSeconds;

    // Tick only on downward whole-second transitions > 0, never bursting on wake
    if (remainingSeconds > 0 && remainingSeconds < prevSecond) {
      const now = Date.now();
      if (now - lastTickTimeRef.current >= 450) {
        lastTickTimeRef.current = now;
        audioEngine.playTick(
          settings.audio.tickVolume,
          remainingSeconds % 2 === 0
        );
      }
    }
  }, [
    remainingSeconds,
    timer.isRunning,
    timer.mode,
    settings.audio.tickEnabled,
    settings.audio.tickFocusOnly,
    settings.audio.tickVolume,
  ]);

  // Sync synthesized ambient soundscape with audio settings
  useEffect(() => {
    if (!hydrated) return;
    if (settings.audio.ambientId === "none") {
      audioEngine.stopAmbient();
      return;
    }
    audioEngine.setAmbient(
      settings.audio.ambientId,
      settings.audio.ambientVolume
    );
  }, [hydrated, settings.audio.ambientId, settings.audio.ambientVolume]);

  useEffect(() => {
    return () => {
      audioEngine.stopAmbient();
    };
  }, []);

  // State updaters
  const updateSettings = useCallback((patch: Partial<PomodoroSettings>) => {
    setAppState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const updateDurations = useCallback((patch: Partial<TimerDurations>) => {
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        durations: { ...prev.settings.durations, ...patch },
      },
    }));
  }, []);

  const updateAudio = useCallback((patch: Partial<AudioSettings>) => {
    audioEngine.unlock();
    setAppState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        audio: { ...prev.settings.audio, ...patch },
      },
    }));
  }, []);

  const resetDefaultSettings = useCallback(() => {
    audioEngine.stopAmbient();
    setAppState((prev) => ({
      ...prev,
      settings: DEFAULT_SETTINGS,
    }));
  }, []);

  const addTask = useCallback((title: string) => {
    const id =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setAppState((prev) => ({
      ...prev,
      tasks: [{ id, title, completed: false, createdAt: Date.now() }, ...prev.tasks],
      activeTaskId: prev.activeTaskId ?? id,
    }));
  }, []);

  const toggleTask = useCallback((id: string) => {
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === id ? { ...t, completed: !t.completed } : t
      ),
    }));
  }, []);

  const deleteTask = useCallback((id: string) => {
    setAppState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
      activeTaskId: prev.activeTaskId === id ? null : prev.activeTaskId,
    }));
  }, []);

  const selectActiveTask = useCallback((id: string | null) => {
    setAppState((prev) => ({ ...prev, activeTaskId: id }));
  }, []);

  const clearCompletedTasks = useCallback(() => {
    setAppState((prev) => {
      const remaining = prev.tasks.filter((t) => !t.completed);
      const stillExists = remaining.some((t) => t.id === prev.activeTaskId);
      return {
        ...prev,
        tasks: remaining,
        activeTaskId: stillExists ? prev.activeTaskId : null,
      };
    });
  }, []);

  const previewChime = useCallback(
    (chimeId: ChimeId) => {
      audioEngine.unlock();
      audioEngine.playChime(chimeId, settings.audio.chimeVolume);
    },
    [settings.audio.chimeVolume]
  );

  const previewTick = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playTick(settings.audio.tickVolume, true);
  }, [settings.audio.tickVolume]);

  const previewUiSound = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playClick(settings.audio.uiSoundsVolume);
  }, [settings.audio.uiSoundsVolume]);

  // Guard mode switching while a session is running or paused mid-session
  const requestModeSwitch = useCallback(
    (nextMode: TimerMode) => {
      if (nextMode === timer.mode) return;
      if (hasActiveSession) {
        setPendingTimerAction({ type: "switch", targetMode: nextMode });
        if (pip.isOpen) {
          window.focus();
        }
        return;
      }
      playUiModeSwitch(nextMode);
      timer.switchMode(nextMode);
    },
    [timer, hasActiveSession, pip.isOpen, playUiModeSwitch]
  );

  const requestResetDefaultSettings = useCallback(() => {
    setPendingTimerAction({ type: "resetSettings" });
  }, []);

  const confirmTimerAction = useCallback(() => {
    if (!pendingTimerAction) return;
    if (pendingTimerAction.type === "switch") {
      playUiModeSwitch(pendingTimerAction.targetMode);
      timer.switchMode(pendingTimerAction.targetMode);
    } else if (pendingTimerAction.type === "reset") {
      playUiClick();
      timer.reset();
    } else if (pendingTimerAction.type === "skip") {
      playUiClick();
      timer.skip();
    } else {
      playUiClick();
      resetDefaultSettings();
    }
    setPendingTimerAction(null);
  }, [
    pendingTimerAction,
    playUiClick,
    playUiModeSwitch,
    resetDefaultSettings,
    timer,
  ]);

  const cancelTimerAction = useCallback(() => {
    setPendingTimerAction(null);
  }, []);

  // Dismiss stale session confirmation alert if the session completes or resets to idle
  useEffect(() => {
    if (
      !hasActiveSession &&
      pendingTimerAction !== null &&
      pendingTimerAction.type !== "resetSettings"
    ) {
      setPendingTimerAction(null);
    }
  }, [hasActiveSession, pendingTimerAction]);

  // Warn before closing/reloading the window when a timer session is active or paused mid-session
  useEffect(() => {
    if (!hasActiveSession) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasActiveSession]);

  // Global keyboard shortcuts (Space, R, 1, 2, 3)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }

      if (pendingTimerAction !== null) return;

      if (e.key === "t" || e.key === "T") {
        if (activeDrawer === "none" || activeDrawer === "tasks") {
          e.preventDefault();
          setActiveDrawer((prev) => (prev === "tasks" ? "none" : "tasks"));
        }
        return;
      }

      if (activeDrawer !== "none") return;

      if (e.code === "Space") {
        e.preventDefault();
        handleToggleTimer();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        handleResetTimer();
      } else if (e.key === "1") {
        e.preventDefault();
        requestModeSwitch("focus");
      } else if (e.key === "2") {
        e.preventDefault();
        requestModeSwitch("shortBreak");
      } else if (e.key === "3") {
        e.preventDefault();
        requestModeSwitch("longBreak");
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        handleToggleZen();
      } else if ((e.key === "m" || e.key === "M") && pip.isSupported) {
        e.preventDefault();
        pip.toggle();
      } else if (e.key === "Escape" && zen.isZenMode) {
        e.preventDefault();
        zen.exit();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    activeDrawer,
    pendingTimerAction,
    handleToggleTimer,
    handleResetTimer,
    requestModeSwitch,
    handleToggleZen,
    pip,
    zen,
  ]);

  const openTasksCount = useMemo(
    () => tasks.filter((t) => !t.completed).length,
    [tasks]
  );

  const handleToggleNotifications = useCallback(async () => {
    if (settings.notificationsEnabled) {
      updateSettings({ notificationsEnabled: false });
      return;
    }

    const current = getNotificationPermission();
    setNotificationPermission(current);
    if (current === "unsupported" || current === "denied") {
      return;
    }

    if (current === "granted") {
      updateSettings({ notificationsEnabled: true });
      return;
    }

    const nextPermission = await requestNotificationPermission();
    setNotificationPermission(nextPermission);
    if (nextPermission === "granted") {
      updateSettings({ notificationsEnabled: true });
    }
  }, [settings.notificationsEnabled, updateSettings]);

  const handleTestNotification = useCallback(() => {
    const payload: LocalNotificationPayload = {
      title: "Pomodoro notifications active",
      body: "You will be notified locally when sessions finish — even offline.",
      tag: "pomodoro-test",
    };
    triggerInAppBanner(payload);
    void showLocalNotification(payload);
  }, [triggerInAppBanner]);

  const cycleAppearance = () => {
    const order = ["dark", "auto", "light"] as const;
    const nextIndex = (order.indexOf(settings.appearance) + 1) % order.length;
    updateSettings({ appearance: order[nextIndex] });
  };

  return (
    <div className="relative flex min-h-dvh flex-col justify-between px-4 py-5 sm:px-8 sm:py-7">
      <LiquidGlassFilter />
      <AmbientBackdrop
        backdrop={settings.backdrop}
        appearance={resolvedAppearance}
        mode={timer.mode}
      />

      {/* In-app Liquid Glass Notification Banner */}
      {toastBanner && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-5 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
        >
          <div className="liquid-glass-drawer flex items-start gap-3 rounded-2xl px-4 py-3">
            <div
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
              style={{
                background: "var(--glass-pill-bg)",
                border: "1px solid var(--glass-border-subtle)",
                color: "var(--accent-focus)",
              }}
            >
              <Bell className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div
                className="text-xs font-semibold"
                style={{ color: "var(--fg-primary)" }}
              >
                {toastBanner.title}
              </div>
              <div
                className="mt-0.5 text-xs leading-snug"
                style={{ color: "var(--fg-secondary)" }}
              >
                {toastBanner.body}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setToastBanner(null)}
              aria-label="Dismiss notification"
              className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-70 hover:opacity-100"
              style={{ color: "var(--fg-secondary)" }}
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Top Glass Header (hidden in Zen Mode) */}
      {!zen.isZenMode && (
      <header className="mx-auto flex w-full max-w-2xl items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="liquid-glass-pill flex items-center gap-2 rounded-full px-4 py-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{
                background:
                  timer.mode === "focus"
                    ? "var(--accent-focus)"
                    : timer.mode === "shortBreak"
                      ? "var(--accent-short)"
                      : "var(--accent-long)",
                boxShadow: "0 0 12px currentColor",
              }}
            />
            <span
              className="text-sm font-semibold tracking-tight"
              style={{ color: "var(--fg-primary)" }}
            >
              Pomodoro
            </span>
          </div>

          {isOffline && (
            <div
              className="liquid-glass-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
              style={{ color: "var(--fg-secondary)" }}
              title="Working fully offline"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Offline</span>
            </div>
          )}
        </div>

        {/* Utility Glass Pills */}
        <nav aria-label="Workspace controls" className="flex items-center gap-2">
          <button
            type="button"
            onClick={cycleAppearance}
            aria-label={`Theme: ${settings.appearance}. Click to switch theme mode`}
            title={
              settings.appearance === "auto"
                ? `Theme: Auto (${resolvedAppearance === "dark" ? "Dark" : "Light"})`
                : `Theme: ${settings.appearance === "dark" ? "Dark" : "Light"}`
            }
            className="liquid-glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            {settings.appearance === "auto" ? (
              <Monitor className="h-4 w-4" />
            ) : settings.appearance === "dark" ? (
              <Moon className="h-4 w-4" />
            ) : (
              <Sun className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              audioEngine.unlock();
              setActiveDrawer("audio");
            }}
            aria-label="Open soundscapes and chimes"
            className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
              settings.audio.ambientId !== "none"
                ? "liquid-glass-pill-active"
                : "liquid-glass-pill"
            }`}
            style={{ color: "var(--fg-primary)" }}
          >
            <Volume2 className="h-4 w-4" />
            {settings.audio.ambientId !== "none" && (
              <span
                className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
                style={{ background: "var(--accent-focus)" }}
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer("tasks")}
            aria-label="Open focus tasks"
            title="Tasks (T)"
            className="liquid-glass-pill relative flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-medium"
            style={{ color: "var(--fg-primary)" }}
          >
            <ListTodo className="h-4 w-4" />
            <span className="hidden sm:inline">Tasks</span>
            {openTasksCount > 0 && (
              <span
                className="tabular-nums flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-semibold"
                style={{
                  background: "var(--glass-pill-active)",
                  color: "var(--fg-primary)",
                }}
              >
                {openTasksCount}
              </span>
            )}
          </button>

          {pip.isSupported && (
            <button
              type="button"
              onClick={pip.toggle}
              aria-label={
                pip.isOpen
                  ? "Close Picture-in-Picture mini timer"
                  : "Open Picture-in-Picture mini timer"
              }
              title={
                pip.isOpen
                  ? "Close mini timer (M)"
                  : "Pop out mini timer (M)"
              }
              className={`relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-full ${
                pip.isOpen ? "liquid-glass-pill-active" : "liquid-glass-pill"
              }`}
              style={{ color: "var(--fg-primary)" }}
            >
              <PictureInPicture2 className="h-4 w-4" />
              {pip.isOpen && (
                <span
                  className="absolute top-2 right-2 h-1.5 w-1.5 rounded-full"
                  style={{ background: "var(--accent-focus)" }}
                />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleToggleZen}
            aria-label="Enter Fullscreen Zen Mode"
            title="Zen Mode (F)"
            className="liquid-glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            <Maximize2 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => setActiveDrawer("settings")}
            aria-label="Open settings"
            className="liquid-glass-pill flex h-10 w-10 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            <Settings className="h-4 w-4" />
          </button>
        </nav>
      </header>
      )}

      {/* Zen Mode Floating Exit Pill */}
      {zen.isZenMode && (
        <div
          className={`fixed top-5 right-5 z-30 transition-all duration-300 motion-reduce:transition-none sm:top-7 sm:right-7 ${
            zen.controlsVisible
              ? "translate-y-0 opacity-100"
              : "pointer-events-none -translate-y-1 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={zen.exit}
            aria-label="Exit Zen Mode"
            title="Exit Zen Mode (Esc or F)"
            className="liquid-glass-pill inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium"
            style={{ color: "var(--fg-primary)" }}
          >
            <Minimize2 className="h-3.5 w-3.5" />
            <span>Exit Zen</span>
          </button>
        </div>
      )}

      {/* Main Centered Timer Stage */}
      {zen.isZenMode ? (
        <main
          aria-label="Zen Mode Pomodoro timer"
          className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center py-6"
        >
          {activeTask && (
            <div
              className="liquid-glass-pill mb-6 inline-flex max-w-[90%] items-center gap-2 rounded-full px-4 py-1.5"
              title={activeTask.title}
            >
              <Target
                className="h-3.5 w-3.5 shrink-0"
                style={{ color: "var(--accent-focus)" }}
              />
              <span
                className={`truncate text-xs font-medium sm:text-sm ${
                  activeTask.completed ? "line-through opacity-60" : ""
                }`}
                style={{ color: "var(--fg-primary)" }}
              >
                {activeTask.title}
              </span>
            </div>
          )}

          <TimerRing
            progress={timer.progress}
            formattedTime={timer.formattedTime}
            mode={timer.mode}
            isRunning={timer.isRunning}
            cycleCount={timer.cycleCount}
            longBreakInterval={settings.longBreakInterval}
            zen
          />

          {/* Auto-hiding Minimal Floating Playback Controls */}
          <div
            className={`mt-9 flex items-center justify-center gap-3.5 transition-all duration-300 motion-reduce:transition-none ${
              zen.controlsVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            <button
              type="button"
              onClick={handleResetTimer}
              aria-label="Reset timer"
              title="Reset (R)"
              className="liquid-glass-pill flex h-12 w-12 cursor-pointer items-center justify-center rounded-full"
              style={{ color: "var(--fg-primary)" }}
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleTimer}
              aria-label={timer.isRunning ? "Pause timer" : "Start timer"}
              className="liquid-glass-cta flex h-14 min-w-[148px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 text-[15px] font-semibold tracking-tight"
              style={{ color: "var(--fg-primary)" }}
            >
              {timer.isRunning ? (
                <>
                  <Pause className="h-4 w-4 fill-current" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="ml-0.5 h-4 w-4 fill-current" />
                  Start
                </>
              )}
            </button>

            <button
              type="button"
              onClick={zen.exit}
              aria-label="Exit Zen Mode"
              title="Exit Zen Mode (Esc)"
              className="liquid-glass-pill flex h-12 w-12 cursor-pointer items-center justify-center rounded-full"
              style={{ color: "var(--fg-primary)" }}
            >
              <Minimize2 className="h-4 w-4" />
            </button>
          </div>
        </main>
      ) : (
      <main className="mx-auto my-6 flex w-full max-w-[440px] flex-1 flex-col items-center justify-center">
        <section
          aria-label="Pomodoro timer"
          className="liquid-glass-card w-full rounded-[38px] px-6 py-7 sm:px-9 sm:py-9"
        >
          <div className="relative z-10 flex flex-col items-center">
            {/* Mode Switcher Segmented Glass Pill */}
            <div
              role="tablist"
              aria-label="Timer mode"
              className="mb-6 grid w-full grid-cols-3 gap-1 rounded-full p-1"
              style={{
                background: "var(--glass-input-bg)",
                border: "1px solid var(--glass-border-subtle)",
              }}
            >
              {TIMER_MODES.map((item) => {
                const selected = timer.mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => requestModeSwitch(item.id)}
                    className={`cursor-pointer rounded-full px-2 py-2 text-xs font-semibold transition-all sm:text-[13px] ${
                      selected ? "liquid-glass-pill-active" : "hover:opacity-90"
                    }`}
                    style={{
                      color: selected
                        ? "var(--fg-primary)"
                        : "var(--fg-secondary)",
                    }}
                  >
                    <span className="sm:hidden">{item.shortLabel}</span>
                    <span className="hidden sm:inline">{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Focus Task Pill */}
            <div className="mb-5 flex w-full justify-center">
              {activeTask ? (
                <div className="liquid-glass-pill inline-flex max-w-full items-center gap-2 rounded-full py-1.5 pr-2 pl-3.5">
                  <Target
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: "var(--accent-focus)" }}
                  />
                  <button
                    type="button"
                    onClick={() => setActiveDrawer("tasks")}
                    className={`max-w-[220px] cursor-pointer truncate text-xs font-medium ${
                      activeTask.completed ? "line-through opacity-60" : ""
                    }`}
                    style={{ color: "var(--fg-primary)" }}
                    title={activeTask.title}
                  >
                    {activeTask.title}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTask(activeTask.id)}
                    aria-label="Toggle active task complete"
                    className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-100"
                    style={{
                      color: activeTask.completed
                        ? "var(--accent-short)"
                        : "var(--fg-secondary)",
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveDrawer("tasks")}
                  className="liquid-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  <Target className="h-3.5 w-3.5" />
                  Set a focus task
                </button>
              )}
            </div>

            {/* Circular Progress Gauge & Readout */}
            <TimerRing
              progress={timer.progress}
              formattedTime={timer.formattedTime}
              mode={timer.mode}
              isRunning={timer.isRunning}
              cycleCount={timer.cycleCount}
              longBreakInterval={settings.longBreakInterval}
            />

            {/* Primary Tactile Playback Bar */}
            <div className="mt-7 flex items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={handleResetTimer}
                aria-label="Reset timer"
                title="Reset (R)"
                className="liquid-glass-pill flex h-12 w-12 cursor-pointer items-center justify-center rounded-full"
                style={{ color: "var(--fg-primary)" }}
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleTimer}
                aria-label={timer.isRunning ? "Pause timer" : "Start timer"}
                className="liquid-glass-cta flex h-14 min-w-[148px] cursor-pointer items-center justify-center gap-2.5 rounded-full px-7 text-[15px] font-semibold tracking-tight"
                style={{ color: "var(--fg-primary)" }}
              >
                {timer.isRunning ? (
                  <>
                    <Pause className="h-4 w-4 fill-current" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="ml-0.5 h-4 w-4 fill-current" />
                    Start
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSkipTimer}
                aria-label="Skip to next session"
                title="Skip to next session"
                className="liquid-glass-pill flex h-12 w-12 cursor-pointer items-center justify-center rounded-full"
                style={{ color: "var(--fg-primary)" }}
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </main>
      )}

      {/* Subtle Bottom Status & Shortcuts Bar (hidden in Zen Mode) */}
      {!zen.isZenMode && (
      <footer className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px]">
        <span
          className="hidden sm:inline"
          style={{ color: "var(--fg-muted)" }}
        >
          Space Start/Pause · R Reset · 1–3 Mode · T Tasks · F Zen
          {pip.isSupported ? " · M Mini" : ""}
        </span>
        {wakeLock.isLocked && (
          <span
            className="inline-flex items-center gap-1"
            style={{ color: "var(--fg-secondary)" }}
          >
            <Sparkles className="h-3 w-3" /> Screen awake
          </span>
        )}
        {pip.isOpen && (
          <button
            type="button"
            onClick={handleReturnFromPip}
            className="inline-flex cursor-pointer items-center gap-1 underline-offset-2 hover:underline"
            style={{ color: "var(--fg-secondary)" }}
          >
            <PictureInPicture2 className="h-3 w-3" /> Floating in PiP · Return
          </button>
        )}
      </footer>
      )}

      {/* Frosted Liquid Glass Drawers */}
      <TasksDrawer
        open={activeDrawer === "tasks"}
        tasks={tasks}
        activeTaskId={activeTaskId}
        onClose={() => setActiveDrawer("none")}
        onAddTask={addTask}
        onToggleTask={toggleTask}
        onSelectActiveTask={selectActiveTask}
        onDeleteTask={deleteTask}
        onClearCompleted={clearCompletedTasks}
      />

      <AudioDrawer
        open={activeDrawer === "audio"}
        audio={settings.audio}
        onClose={() => setActiveDrawer("none")}
        onUpdateAudio={updateAudio}
        onPreviewChime={previewChime}
        onPreviewTick={previewTick}
        onPreviewUiSound={previewUiSound}
      />

      <SettingsDrawer
        open={activeDrawer === "settings"}
        settings={settings}
        resolvedAppearance={resolvedAppearance}
        wakeLockSupported={wakeLock.isSupported}
        pipSupported={pip.isSupported}
        notificationPermission={notificationPermission}
        onClose={() => setActiveDrawer("none")}
        onUpdateSettings={updateSettings}
        onUpdateDurations={updateDurations}
        onToggleNotifications={handleToggleNotifications}
        onTestNotification={handleTestNotification}
        onResetDefaults={requestResetDefaultSettings}
      />

      {/* Active-Session Confirmation Alert (Switch Mode / Reset / Skip) */}
      <ModeSwitchDialog
        action={pendingTimerAction}
        currentMode={timer.mode}
        formattedTime={timer.formattedTime}
        isRunning={timer.isRunning}
        onCancel={cancelTimerAction}
        onConfirm={confirmTimerAction}
      />

      {/* Document Picture-in-Picture Floating Mini Timer Portal */}
      {pip.isOpen &&
        pip.pipWindow &&
        pip.container &&
        createPortal(
          <PipTimerView
            pipWindow={pip.pipWindow}
            mode={timer.mode}
            formattedTime={timer.formattedTime}
            progress={timer.progress}
            isRunning={timer.isRunning}
            cycleCount={timer.cycleCount}
            longBreakInterval={settings.longBreakInterval}
            activeTask={activeTask}
            backdrop={settings.backdrop}
            appearance={resolvedAppearance}
            onTogglePlay={handleToggleTimer}
            onReset={handleResetTimer}
            onSkip={handleSkipTimer}
            onSwitchMode={requestModeSwitch}
            onReturnToTab={handleReturnFromPip}
          />,
          pip.container
        )}
    </div>
  );
}

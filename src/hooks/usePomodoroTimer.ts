"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TimerDurations, TimerMode } from "@/types/pomodoro";

interface UsePomodoroTimerOptions {
  durations: TimerDurations;
  longBreakInterval: number;
  autoStartNext: boolean;
  onSessionComplete?: (completedMode: TimerMode, nextMode: TimerMode) => void;
}

export function formatTimerMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function usePomodoroTimer({
  durations,
  longBreakInterval,
  autoStartNext,
  onSessionComplete,
}: UsePomodoroTimerOptions) {
  const [mode, setMode] = useState<TimerMode>("focus");
  const [isRunning, setIsRunning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0); // completed focus sessions in current cycle

  const durationMsForMode = useCallback(
    (targetMode: TimerMode) => Math.max(1, durations[targetMode]) * 60 * 1000,
    [durations]
  );

  const [remainingMs, setRemainingMs] = useState<number>(
    () => durations.focus * 60 * 1000
  );
  const [sessionTotalMs, setSessionTotalMs] = useState<number>(
    () => durations.focus * 60 * 1000
  );

  const endTimestampRef = useRef<number | null>(null);
  const isFreshSessionRef = useRef(true);
  const [isFresh, setIsFresh] = useState(true);
  const onCompleteRef = useRef(onSessionComplete);
  onCompleteRef.current = onSessionComplete;

  // Keep fresh (unstarted) timer synchronized when user edits durations in Settings
  useEffect(() => {
    const nextTotal = durationMsForMode(mode);
    if (!isRunning && isFreshSessionRef.current) {
      setRemainingMs(nextTotal);
      setSessionTotalMs(nextTotal);
    }
  }, [durations, mode, isRunning, durationMsForMode]);

  const computeNextMode = useCallback(
    (currentMode: TimerMode, currentCycleCount: number): {
      nextMode: TimerMode;
      nextCycleCount: number;
    } => {
      if (currentMode === "focus") {
        const incremented = currentCycleCount + 1;
        if (incremented >= longBreakInterval) {
          return { nextMode: "longBreak", nextCycleCount: 0 };
        }
        return { nextMode: "shortBreak", nextCycleCount: incremented };
      }
      return { nextMode: "focus", nextCycleCount: currentCycleCount };
    },
    [longBreakInterval]
  );

  const switchMode = useCallback(
    (nextMode: TimerMode) => {
      if (nextMode === mode) return;
      const nextTotal = durationMsForMode(nextMode);
      endTimestampRef.current = null;
      isFreshSessionRef.current = true;
      setIsFresh(true);
      setIsRunning(false);
      setMode(nextMode);
      setRemainingMs(nextTotal);
      setSessionTotalMs(nextTotal);
    },
    [durationMsForMode, mode]
  );

  const start = useCallback(() => {
    if (isRunning) return;
    const baseRemaining =
      remainingMs <= 0 ? durationMsForMode(mode) : remainingMs;
    if (remainingMs <= 0) {
      setSessionTotalMs(baseRemaining);
    }
    endTimestampRef.current = Date.now() + baseRemaining;
    isFreshSessionRef.current = false;
    setIsFresh(false);
    setRemainingMs(baseRemaining);
    setIsRunning(true);
  }, [isRunning, remainingMs, durationMsForMode, mode]);

  const pause = useCallback(() => {
    if (!isRunning) return;
    if (endTimestampRef.current !== null) {
      setRemainingMs(Math.max(0, endTimestampRef.current - Date.now()));
    }
    endTimestampRef.current = null;
    setIsRunning(false);
  }, [isRunning]);

  const toggle = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    const full = durationMsForMode(mode);
    endTimestampRef.current = null;
    isFreshSessionRef.current = true;
    setIsFresh(true);
    setIsRunning(false);
    setRemainingMs(full);
    setSessionTotalMs(full);
  }, [durationMsForMode, mode]);

  const skip = useCallback(() => {
    const { nextMode, nextCycleCount } = computeNextMode(mode, cycleCount);
    const nextTotal = durationMsForMode(nextMode);
    endTimestampRef.current = null;
    isFreshSessionRef.current = true;
    setIsFresh(true);
    setIsRunning(false);
    setCycleCount(nextCycleCount);
    setMode(nextMode);
    setRemainingMs(nextTotal);
    setSessionTotalMs(nextTotal);
  }, [computeNextMode, mode, cycleCount, durationMsForMode]);

  // Drift-free timestamp tick loop
  useEffect(() => {
    if (!isRunning) return;

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const left = endTimestampRef.current - Date.now();

      if (left <= 0) {
        const finishedMode = mode;
        const { nextMode, nextCycleCount } = computeNextMode(
          finishedMode,
          cycleCount
        );
        const nextTotal = durationMsForMode(nextMode);

        setCycleCount(nextCycleCount);
        setMode(nextMode);
        setSessionTotalMs(nextTotal);
        onCompleteRef.current?.(finishedMode, nextMode);

        if (autoStartNext) {
          endTimestampRef.current = Date.now() + nextTotal;
          isFreshSessionRef.current = false;
          setIsFresh(false);
          setRemainingMs(nextTotal);
          setIsRunning(true);
        } else {
          endTimestampRef.current = null;
          isFreshSessionRef.current = true;
          setIsFresh(true);
          setRemainingMs(nextTotal);
          setIsRunning(false);
        }
        return;
      }

      setRemainingMs(left);
    };

    const intervalId = window.setInterval(tick, 200);
    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        tick();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isRunning, mode, cycleCount, computeNextMode, durationMsForMode, autoStartNext]);

  const progress =
    sessionTotalMs > 0
      ? Math.min(1, Math.max(0, 1 - remainingMs / sessionTotalMs))
      : 0;

  return {
    mode,
    isRunning,
    isFresh,
    remainingMs,
    sessionTotalMs,
    progress,
    cycleCount,
    formattedTime: formatTimerMs(remainingMs),
    start,
    pause,
    toggle,
    reset,
    skip,
    switchMode,
  };
}

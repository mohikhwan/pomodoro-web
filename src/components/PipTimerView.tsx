"use client";

import React, { useEffect } from "react";
import {
  ArrowUpLeft,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Target,
} from "lucide-react";
import { AmbientBackdrop } from "@/components/AmbientBackdrop";
import type {
  BackdropId,
  ResolvedAppearance,
  TaskItem,
  TimerMode,
} from "@/types/pomodoro";

interface PipTimerViewProps {
  pipWindow: Window;
  mode: TimerMode;
  formattedTime: string;
  progress: number;
  isRunning: boolean;
  cycleCount: number;
  longBreakInterval: number;
  activeTask: TaskItem | null;
  backdrop: BackdropId;
  appearance: ResolvedAppearance;
  onTogglePlay: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSwitchMode: (mode: TimerMode) => void;
  onReturnToTab: () => void;
}

const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

const MODE_GRADIENT: Record<TimerMode, string> = {
  focus: "linear-gradient(90deg, #38bdf8 0%, #818cf8 100%)",
  shortBreak: "linear-gradient(90deg, #34d399 0%, #2dd4bf 100%)",
  longBreak: "linear-gradient(90deg, #c084fc 0%, #f472b6 100%)",
};

const MODE_ACCENT: Record<TimerMode, string> = {
  focus: "var(--accent-focus)",
  shortBreak: "var(--accent-short)",
  longBreak: "var(--accent-long)",
};

export function PipTimerView({
  pipWindow,
  mode,
  formattedTime,
  progress,
  isRunning,
  cycleCount,
  longBreakInterval,
  activeTask,
  backdrop,
  appearance,
  onTogglePlay,
  onReset,
  onSkip,
  onSwitchMode,
  onReturnToTab,
}: PipTimerViewProps) {
  // Keep PiP window title live-synced and support keyboard shortcuts inside PiP
  useEffect(() => {
    if (pipWindow.closed) return;
    pipWindow.document.title = `${formattedTime} · ${MODE_LABEL[mode]} — Pomodoro`;
  }, [pipWindow, formattedTime, mode]);

  useEffect(() => {
    if (pipWindow.closed) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.code === "Space") {
        e.preventDefault();
        onTogglePlay();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        onReset();
      } else if (e.key === "1") {
        e.preventDefault();
        onSwitchMode("focus");
      } else if (e.key === "2") {
        e.preventDefault();
        onSwitchMode("shortBreak");
      } else if (e.key === "3") {
        e.preventDefault();
        onSwitchMode("longBreak");
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        onReturnToTab();
      }
    };
    pipWindow.addEventListener("keydown", handleKeyDown);
    return () => pipWindow.removeEventListener("keydown", handleKeyDown);
  }, [pipWindow, onTogglePlay, onReset, onSwitchMode, onReturnToTab]);

  const clampedProgress = Math.min(1, Math.max(0, progress));

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden p-3">
      <AmbientBackdrop
        backdrop={backdrop}
        appearance={appearance}
        mode={mode}
      />

      <section
        aria-label="Floating Pomodoro timer"
        className="liquid-glass-card flex h-full w-full flex-col justify-between rounded-[26px] px-4 py-3.5"
      >
        {/* Top Row: Mode badge, cycle dots & Return button */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="h-2 w-2 rounded-full"
              style={{
                background: MODE_ACCENT[mode],
                boxShadow: "0 0 10px currentColor",
              }}
            />
            <span
              className="text-[11px] font-semibold tracking-[0.14em] uppercase"
              style={{ color: "var(--fg-secondary)" }}
            >
              {MODE_LABEL[mode]}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <div
              className="flex items-center gap-1"
              aria-label={`Round ${cycleCount} of ${longBreakInterval}`}
            >
              {Array.from({ length: longBreakInterval }).map((_, idx) => {
                const filled = idx < cycleCount;
                const current =
                  mode === "focus" && idx === cycleCount && isRunning;
                return (
                  <span
                    key={idx}
                    className="h-1.5 w-1.5 rounded-full transition-all duration-300"
                    style={{
                      background: filled
                        ? MODE_ACCENT[mode]
                        : current
                          ? "var(--fg-primary)"
                          : "var(--ring-track)",
                    }}
                  />
                );
              })}
            </div>

            <button
              type="button"
              onClick={onReturnToTab}
              aria-label="Return to main Pomodoro window"
              title="Return to tab"
              className="liquid-glass-pill flex h-7 w-7 cursor-pointer items-center justify-center rounded-full"
              style={{ color: "var(--fg-primary)" }}
            >
              <ArrowUpLeft className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Center Readout + Active Task + Progress Bar */}
        <div className="relative z-10 my-auto flex flex-col items-center py-1 text-center">
          <div
            className="tabular-nums text-[46px] leading-none font-light tracking-[-0.04em]"
            style={{
              color: "var(--fg-primary)",
              textShadow: "0 4px 18px rgba(0, 0, 0, 0.16)",
            }}
          >
            {formattedTime}
          </div>

          {activeTask && (
            <div
              className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-full px-2.5 py-0.5"
              style={{
                background: "var(--glass-pill-bg)",
                border: "1px solid var(--glass-border-subtle)",
              }}
              title={activeTask.title}
            >
              <Target
                className="h-3 w-3 shrink-0"
                style={{ color: "var(--accent-focus)" }}
              />
              <span
                className={`max-w-[200px] truncate text-[11px] font-medium ${
                  activeTask.completed ? "line-through opacity-60" : ""
                }`}
                style={{ color: "var(--fg-primary)" }}
              >
                {activeTask.title}
              </span>
            </div>
          )}

          {/* Sleek horizontal progress track */}
          <div
            className="mt-3 h-1.5 w-full overflow-hidden rounded-full"
            style={{ background: "var(--ring-track)" }}
            role="progressbar"
            aria-valuenow={Math.round(clampedProgress * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${clampedProgress * 100}%`,
                background: MODE_GRADIENT[mode],
              }}
            />
          </div>
        </div>

        {/* Bottom Compact Controls */}
        <div className="relative z-10 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset timer"
            title="Reset (R)"
            className="liquid-glass-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={onTogglePlay}
            aria-label={isRunning ? "Pause timer" : "Start timer"}
            className="liquid-glass-cta flex h-10 min-w-[116px] cursor-pointer items-center justify-center gap-2 rounded-full px-5 text-xs font-semibold"
            style={{ color: "var(--fg-primary)" }}
          >
            {isRunning ? (
              <>
                <Pause className="h-3.5 w-3.5 fill-current" />
                Pause
              </>
            ) : (
              <>
                <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                Start
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip to next session"
            title="Skip to next session"
            className="liquid-glass-pill flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import type { TimerMode } from "@/types/pomodoro";

export type PendingTimerAction =
  | { type: "switch"; targetMode: TimerMode }
  | { type: "reset" }
  | { type: "skip" }
  | { type: "resetSettings" };

interface ModeSwitchDialogProps {
  action: PendingTimerAction | null;
  currentMode: TimerMode;
  formattedTime: string;
  isRunning: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

export function ModeSwitchDialog({
  action,
  currentMode,
  formattedTime,
  isRunning,
  onCancel,
  onConfirm,
}: ModeSwitchDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);
  const open = action !== null;

  useEffect(() => {
    if (!open) return;

    // Focus the safe Cancel action by default so accidental keypresses never discard a session
    cancelBtnRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [open, onCancel]);

  if (!action) return null;

  const currentLabel = MODE_LABEL[currentMode];
  const isSettingsReset = action.type === "resetSettings";

  let badgeLabel = isRunning ? "Session Running" : "Session Paused";
  let heading = "";
  let actionImpact = "";
  let confirmLabel = "";
  let cancelLabel = "Stay";

  if (action.type === "switch") {
    const targetLabel = MODE_LABEL[action.targetMode];
    heading = `Switch to ${targetLabel}?`;
    actionImpact = `Switching modes will ${isRunning ? "stop and reset" : "reset"} the timer.`;
    confirmLabel = "Switch Mode";
  } else if (action.type === "reset") {
    heading = `Reset ${currentLabel}?`;
    actionImpact = "Resetting will discard your current session progress.";
    confirmLabel = "Reset Timer";
  } else if (action.type === "skip") {
    heading = `Skip ${currentLabel}?`;
    actionImpact =
      "Skipping will end this session early and move to the next one.";
    confirmLabel = "Skip Session";
  } else {
    badgeLabel = "Reset Settings";
    heading = "Reset all settings?";
    confirmLabel = "Reset Defaults";
    cancelLabel = "Cancel";
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="session-action-title"
      aria-describedby="session-action-desc"
    >
      {/* Frosted Scrim */}
      <div
        className="fixed inset-0 transition-opacity duration-200"
        style={{
          background: "var(--surface-scrim)",
          backdropFilter: "blur(8px)",
          WebkitBackdropFilter: "blur(8px)",
        }}
        onClick={onCancel}
      />

      {/* Liquid Glass Subtle Red Alert Card */}
      <div className="liquid-glass-alert-danger relative z-10 w-full max-w-[368px] rounded-[30px] p-6 text-center">
        <div
          className="mx-auto mb-3.5 flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{
            background: "var(--alert-danger-badge-bg)",
            border: "1px solid var(--alert-danger-border)",
            color: "var(--alert-danger-accent)",
          }}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>

        <span
          className="mb-2 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase"
          style={{
            background: "var(--alert-danger-badge-bg)",
            border: "1px solid var(--alert-danger-border)",
            color: "var(--alert-danger-accent)",
          }}
        >
          {badgeLabel}
        </span>

        <h2
          id="session-action-title"
          className="text-base font-semibold tracking-tight"
          style={{ color: "var(--fg-primary)" }}
        >
          {heading}
        </h2>

        <p
          id="session-action-desc"
          className="mt-2 text-sm leading-relaxed"
          style={{ color: "var(--fg-secondary)" }}
        >
          {isSettingsReset ? (
            <>
              This will restore timer durations, theme, backdrop, notifications,
              and audio preferences to their defaults. Your saved tasks will not
              be affected.
            </>
          ) : (
            <>
              Your current{" "}
              <strong style={{ color: "var(--fg-primary)" }}>
                {currentLabel}
              </strong>{" "}
              session {isRunning ? "still has" : "is paused with"}{" "}
              <span
                className="tabular-nums inline-block rounded-md px-1.5 py-0.5 font-semibold"
                style={{
                  background: "var(--alert-danger-badge-bg)",
                  color: "var(--alert-danger-accent)",
                }}
              >
                {formattedTime}
              </span>{" "}
              left. {actionImpact}
            </>
          )}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="liquid-glass-pill cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-medium"
            style={{ color: "var(--fg-primary)" }}
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="liquid-glass-cta-danger cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-semibold"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

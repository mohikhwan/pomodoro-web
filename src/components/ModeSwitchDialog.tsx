"use client";

import React, { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import type { TimerMode } from "@/types/pomodoro";

interface ModeSwitchDialogProps {
  open: boolean;
  currentMode: TimerMode;
  targetMode: TimerMode | null;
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
  open,
  currentMode,
  targetMode,
  formattedTime,
  isRunning,
  onCancel,
  onConfirm,
}: ModeSwitchDialogProps) {
  const cancelBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    // Focus the safe Cancel action by default so accidental keypresses never reset a running session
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

  if (!open || !targetMode) return null;

  const currentLabel = MODE_LABEL[currentMode];
  const targetLabel = MODE_LABEL[targetMode];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="mode-switch-title"
      aria-describedby="mode-switch-desc"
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
          {isRunning ? "Session Running" : "Session Paused"}
        </span>

        <h2
          id="mode-switch-title"
          className="text-base font-semibold tracking-tight"
          style={{ color: "var(--fg-primary)" }}
        >
          Switch to {targetLabel}?
        </h2>

        <p
          id="mode-switch-desc"
          className="mt-2 text-sm leading-relaxed"
          style={{ color: "var(--fg-secondary)" }}
        >
          Your current <strong style={{ color: "var(--fg-primary)" }}>{currentLabel}</strong>{" "}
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
          left. Switching modes will {isRunning ? "stop and reset" : "reset"} the timer.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            ref={cancelBtnRef}
            type="button"
            onClick={onCancel}
            className="liquid-glass-pill cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-medium"
            style={{ color: "var(--fg-primary)" }}
          >
            Stay
          </button>

          <button
            type="button"
            onClick={onConfirm}
            className="liquid-glass-cta-danger cursor-pointer rounded-2xl px-4 py-2.5 text-sm font-semibold"
          >
            Switch Mode
          </button>
        </div>
      </div>
    </div>
  );
}

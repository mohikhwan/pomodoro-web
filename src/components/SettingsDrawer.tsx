"use client";

import React from "react";
import { Bell, Keyboard, Moon, RotateCcw, Sun } from "lucide-react";
import { GlassDrawer } from "@/components/GlassDrawer";
import { BACKDROP_OPTIONS } from "@/lib/defaults";
import type { NotificationPermissionState } from "@/lib/notifications";
import type {
  BackdropId,
  PomodoroSettings,
  ThemeAppearance,
  TimerDurations,
} from "@/types/pomodoro";

interface SettingsDrawerProps {
  open: boolean;
  settings: PomodoroSettings;
  wakeLockSupported: boolean;
  notificationPermission: NotificationPermissionState;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<PomodoroSettings>) => void;
  onUpdateDurations: (patch: Partial<TimerDurations>) => void;
  onToggleNotifications: () => void;
  onTestNotification: () => void;
  onResetDefaults: () => void;
}

export function SettingsDrawer({
  open,
  settings,
  wakeLockSupported,
  notificationPermission,
  onClose,
  onUpdateSettings,
  onUpdateDurations,
  onToggleNotifications,
  onTestNotification,
  onResetDefaults,
}: SettingsDrawerProps) {
  const handleDurationChange = (
    key: keyof TimerDurations,
    raw: string,
    min: number,
    max: number
  ) => {
    const parsed = parseInt(raw, 10);
    if (Number.isNaN(parsed)) return;
    onUpdateDurations({ [key]: Math.min(max, Math.max(min, parsed)) });
  };

  return (
    <GlassDrawer
      open={open}
      title="Settings"
      subtitle="Preferences stay offline in your browser"
      onClose={onClose}
    >
      {/* Durations */}
      <section className="mb-6">
        <h3
          className="mb-3 text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--fg-secondary)" }}
        >
          Timer Durations (minutes)
        </h3>

        <div className="grid grid-cols-3 gap-2.5">
          {(
            [
              { key: "focus", label: "Focus", min: 1, max: 120 },
              { key: "shortBreak", label: "Short", min: 1, max: 60 },
              { key: "longBreak", label: "Long", min: 1, max: 90 },
            ] as const
          ).map((item) => (
            <label key={item.key} className="block">
              <span
                className="mb-1.5 block text-xs font-medium"
                style={{ color: "var(--fg-secondary)" }}
              >
                {item.label}
              </span>
              <input
                type="number"
                min={item.min}
                max={item.max}
                value={settings.durations[item.key]}
                onChange={(e) =>
                  handleDurationChange(
                    item.key,
                    e.target.value,
                    item.min,
                    item.max
                  )
                }
                className="liquid-glass-input tabular-nums w-full rounded-2xl px-3 py-2.5 text-center text-sm font-semibold"
              />
            </label>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium" style={{ color: "var(--fg-primary)" }}>
              Long break interval
            </div>
            <div className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              Focus rounds before a long break
            </div>
          </div>
          <input
            type="number"
            min={2}
            max={8}
            value={settings.longBreakInterval}
            onChange={(e) => {
              const parsed = parseInt(e.target.value, 10);
              if (Number.isNaN(parsed)) return;
              onUpdateSettings({
                longBreakInterval: Math.min(8, Math.max(2, parsed)),
              });
            }}
            aria-label="Long break interval"
            className="liquid-glass-input tabular-nums w-16 rounded-2xl px-2 py-2 text-center text-sm font-semibold"
          />
        </div>
      </section>

      {/* Behavior */}
      <section
        className="mb-6 space-y-4 pt-5"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <h3
          className="text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--fg-secondary)" }}
        >
          Session Behavior
        </h3>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium" style={{ color: "var(--fg-primary)" }}>
              Auto-start next session
            </div>
            <div className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              Seamlessly begin breaks & focus rounds
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.autoStartNext}
            onClick={() =>
              onUpdateSettings({ autoStartNext: !settings.autoStartNext })
            }
            className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full border transition-colors ${
              settings.autoStartNext
                ? "liquid-glass-pill-active"
                : "liquid-glass-pill"
            }`}
          >
            <span
              className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform: settings.autoStartNext
                  ? "translateX(22px)"
                  : "translateX(3px)",
              }}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-sm font-medium" style={{ color: "var(--fg-primary)" }}>
              Keep screen awake
            </div>
            <div className="text-xs" style={{ color: "var(--fg-secondary)" }}>
              {wakeLockSupported
                ? "Prevents sleep while timer is running"
                : "Not supported in this browser"}
            </div>
          </div>
          <button
            type="button"
            role="switch"
            disabled={!wakeLockSupported}
            aria-checked={settings.keepScreenAwake && wakeLockSupported}
            onClick={() =>
              onUpdateSettings({ keepScreenAwake: !settings.keepScreenAwake })
            }
            className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
              !wakeLockSupported
                ? "cursor-not-allowed opacity-40"
                : "cursor-pointer"
            } ${
              settings.keepScreenAwake && wakeLockSupported
                ? "liquid-glass-pill-active"
                : "liquid-glass-pill"
            }`}
          >
            <span
              className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform:
                  settings.keepScreenAwake && wakeLockSupported
                    ? "translateX(22px)"
                    : "translateX(3px)",
              }}
            />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div
                className="text-sm font-medium"
                style={{ color: "var(--fg-primary)" }}
              >
                Browser notifications
              </div>
              <div className="text-xs" style={{ color: "var(--fg-secondary)" }}>
                {notificationPermission === "unsupported"
                  ? "Not supported in this browser"
                  : notificationPermission === "denied"
                    ? "Blocked in browser settings"
                    : "Alert when a session finishes"}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              disabled={
                notificationPermission === "unsupported" ||
                notificationPermission === "denied"
              }
              aria-checked={
                settings.notificationsEnabled &&
                notificationPermission === "granted"
              }
              onClick={onToggleNotifications}
              className={`relative h-7 w-12 shrink-0 rounded-full border transition-colors ${
                notificationPermission === "unsupported" ||
                notificationPermission === "denied"
                  ? "cursor-not-allowed opacity-40"
                  : "cursor-pointer"
              } ${
                settings.notificationsEnabled &&
                notificationPermission === "granted"
                  ? "liquid-glass-pill-active"
                  : "liquid-glass-pill"
              }`}
            >
              <span
                className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
                style={{
                  transform:
                    settings.notificationsEnabled &&
                    notificationPermission === "granted"
                      ? "translateX(22px)"
                      : "translateX(3px)",
                }}
              />
            </button>
          </div>

          {settings.notificationsEnabled &&
            notificationPermission === "granted" && (
              <button
                type="button"
                onClick={onTestNotification}
                className="liquid-glass-pill inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium"
                style={{ color: "var(--fg-secondary)" }}
              >
                <Bell className="h-3.5 w-3.5" />
                Send test notification
              </button>
            )}
        </div>
      </section>

      {/* Appearance & Backdrops */}
      <section
        className="mb-6 pt-5"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <h3
          className="mb-3 text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--fg-secondary)" }}
        >
          Liquid Glass Theme
        </h3>

        <div className="mb-4 grid grid-cols-2 gap-2.5">
          {(
            [
              { id: "dark", label: "Dark Glass", icon: Moon },
              { id: "light", label: "Light Glass", icon: Sun },
            ] as Array<{
              id: ThemeAppearance;
              label: string;
              icon: typeof Moon;
            }>
          ).map(({ id, label, icon: Icon }) => {
            const active = settings.appearance === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onUpdateSettings({ appearance: id })}
                className={`flex cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 text-sm font-medium ${
                  active ? "liquid-glass-pill-active" : "liquid-glass-pill"
                }`}
                style={{ color: "var(--fg-primary)" }}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {BACKDROP_OPTIONS.map((option) => {
            const selected = settings.backdrop === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  onUpdateSettings({ backdrop: option.id as BackdropId })
                }
                className={`flex cursor-pointer items-center gap-3 rounded-2xl p-3 text-left ${
                  selected ? "liquid-glass-pill-active" : "liquid-glass-pill"
                }`}
              >
                <span
                  className="h-7 w-7 shrink-0 rounded-full border border-white/50 shadow-inner"
                  style={{ background: option.swatch }}
                />
                <span
                  className="text-sm font-medium"
                  style={{ color: "var(--fg-primary)" }}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Keyboard Shortcuts Reference */}
      <section
        className="mb-6 pt-5"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <h3
          className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--fg-secondary)" }}
        >
          <Keyboard className="h-3.5 w-3.5" /> Keyboard Shortcuts
        </h3>
        <div className="space-y-2 text-xs">
          {[
            ["Space", "Start or pause timer"],
            ["R", "Reset current session"],
            ["1 / 2 / 3", "Switch Focus / Short / Long"],
            ["F", "Toggle Fullscreen Zen Mode"],
            ["Esc", "Close drawer or exit Zen Mode"],
          ].map(([keys, desc]) => (
            <div key={keys} className="flex items-center justify-between">
              <span style={{ color: "var(--fg-secondary)" }}>{desc}</span>
              <kbd
                className="rounded-lg px-2 py-0.5 font-mono text-[11px] font-semibold"
                style={{
                  background: "var(--glass-pill-bg)",
                  border: "1px solid var(--glass-border-subtle)",
                  color: "var(--fg-primary)",
                }}
              >
                {keys}
              </kbd>
            </div>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={onResetDefaults}
        className="liquid-glass-pill flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-medium"
        style={{ color: "var(--fg-secondary)" }}
      >
        <RotateCcw className="h-3.5 w-3.5" />
        Reset settings to defaults
      </button>
    </GlassDrawer>
  );
}

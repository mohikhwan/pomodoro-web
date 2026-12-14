"use client";

import React from "react";
import { Check, Clock, MousePointerClick, Play, Volume2, VolumeX, Waves } from "lucide-react";
import { GlassDrawer } from "@/components/GlassDrawer";
import { AMBIENT_OPTIONS, CHIME_OPTIONS } from "@/lib/defaults";
import type { AmbientSoundId, AudioSettings, ChimeId } from "@/types/pomodoro";

interface AudioDrawerProps {
  open: boolean;
  audio: AudioSettings;
  onClose: () => void;
  onUpdateAudio: (patch: Partial<AudioSettings>) => void;
  onPreviewChime: (chimeId: ChimeId) => void;
  onPreviewTick: () => void;
  onPreviewUiSound: () => void;
}

export function AudioDrawer({
  open,
  audio,
  onClose,
  onUpdateAudio,
  onPreviewChime,
  onPreviewTick,
  onPreviewUiSound,
}: AudioDrawerProps) {
  return (
    <GlassDrawer
      open={open}
      title="Soundscapes & Chimes"
      subtitle="100% synthesized offline via Web Audio"
      onClose={onClose}
    >
      {/* Ambient Noise Section */}
      <section className="mb-7">
        <div className="mb-3 flex items-center justify-between">
          <h3
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
            style={{ color: "var(--fg-secondary)" }}
          >
            <Waves className="h-3.5 w-3.5" /> Ambient Focus Noise
          </h3>
          {audio.ambientId !== "none" && (
            <span
              className="text-xs font-medium"
              style={{ color: "var(--accent-focus)" }}
            >
              Playing
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {AMBIENT_OPTIONS.map((option) => {
            const selected = audio.ambientId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdateAudio({ ambientId: option.id as AmbientSoundId })
                }
                className={`relative cursor-pointer rounded-2xl p-3.5 text-left transition-all ${
                  selected
                    ? "liquid-glass-option-selected"
                    : "liquid-glass-pill"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className="text-sm font-semibold"
                    style={{
                      color: selected
                        ? "var(--fg-primary)"
                        : "var(--fg-secondary)",
                    }}
                  >
                    {option.label}
                  </div>
                  {selected && (
                    <span
                      className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: "var(--option-badge-bg)",
                        color: "var(--option-badge-fg)",
                      }}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <div
                  className="mt-0.5 text-[11px] leading-snug"
                  style={{ color: "var(--fg-secondary)" }}
                >
                  {option.description}
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span style={{ color: "var(--fg-secondary)" }}>Ambient volume</span>
            <span
              className="tabular-nums font-medium"
              style={{ color: "var(--fg-primary)" }}
            >
              {Math.round(audio.ambientVolume * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={audio.ambientVolume}
            onChange={(e) =>
              onUpdateAudio({ ambientVolume: Number(e.target.value) })
            }
            aria-label="Ambient noise volume"
            className="glass-slider"
          />
        </div>
      </section>

      {/* Completion Chime Section */}
      <section
        className="pt-6"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
            style={{ color: "var(--fg-secondary)" }}
          >
            {audio.chimeEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" />
            )}
            Completion Chime
          </h3>

          <button
            type="button"
            role="switch"
            aria-checked={audio.chimeEnabled}
            onClick={() => onUpdateAudio({ chimeEnabled: !audio.chimeEnabled })}
            className={`relative h-7 w-12 cursor-pointer rounded-full border transition-colors ${
              audio.chimeEnabled ? "liquid-glass-switch-on" : "liquid-glass-pill"
            }`}
          >
            <span
              className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform: audio.chimeEnabled
                  ? "translateX(22px)"
                  : "translateX(3px)",
              }}
            />
          </button>
        </div>

        <div
          className={`space-y-2 transition-opacity ${
            audio.chimeEnabled ? "opacity-100" : "pointer-events-none opacity-45"
          }`}
        >
          {CHIME_OPTIONS.map((chime) => {
            const selected = audio.chimeId === chime.id;
            return (
              <div
                key={chime.id}
                className={`flex items-center justify-between gap-2 rounded-2xl px-3.5 py-2.5 ${
                  selected
                    ? "liquid-glass-option-selected"
                    : "liquid-glass-pill"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    onUpdateAudio({ chimeId: chime.id });
                    onPreviewChime(chime.id);
                  }}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 text-left"
                >
                  {selected && (
                    <span
                      className="flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full"
                      style={{
                        background: "var(--option-badge-bg)",
                        color: "var(--option-badge-fg)",
                      }}
                    >
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                  <div className="min-w-0">
                    <div
                      className="text-sm font-semibold"
                      style={{
                        color: selected
                          ? "var(--fg-primary)"
                          : "var(--fg-secondary)",
                      }}
                    >
                      {chime.label}
                    </div>
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--fg-secondary)" }}
                    >
                      {chime.description}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onPreviewChime(chime.id)}
                  aria-label={`Preview ${chime.label}`}
                  className="liquid-glass-pill flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
                  style={{ color: "var(--fg-primary)" }}
                >
                  <Play className="ml-0.5 h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}

          <div className="pt-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span style={{ color: "var(--fg-secondary)" }}>Chime volume</span>
              <span
                className="tabular-nums font-medium"
                style={{ color: "var(--fg-primary)" }}
              >
                {Math.round(audio.chimeVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={audio.chimeVolume}
              onChange={(e) =>
                onUpdateAudio({ chimeVolume: Number(e.target.value) })
              }
              aria-label="Completion chime volume"
              className="glass-slider"
            />
          </div>
        </div>
      </section>

      {/* Timer Ticking Section */}
      <section
        className="mt-7 pt-6"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
            style={{ color: "var(--fg-secondary)" }}
          >
            <Clock className="h-3.5 w-3.5" /> Timer Ticking
          </h3>

          <button
            type="button"
            role="switch"
            aria-checked={audio.tickEnabled}
            onClick={() => {
              const next = !audio.tickEnabled;
              onUpdateAudio({ tickEnabled: next });
              if (next) onPreviewTick();
            }}
            className={`relative h-7 w-12 cursor-pointer rounded-full border transition-colors ${
              audio.tickEnabled ? "liquid-glass-switch-on" : "liquid-glass-pill"
            }`}
          >
            <span
              className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform: audio.tickEnabled
                  ? "translateX(22px)"
                  : "translateX(3px)",
              }}
            />
          </button>
        </div>

        <div
          className={`space-y-3.5 transition-opacity ${
            audio.tickEnabled ? "opacity-100" : "pointer-events-none opacity-45"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div
              className="grid flex-1 grid-cols-2 gap-1 rounded-full p-1"
              style={{
                background: "var(--glass-input-bg)",
                border: "1px solid var(--glass-border-subtle)",
              }}
            >
              {[
                { focusOnly: true, label: "Focus only" },
                { focusOnly: false, label: "All sessions" },
              ].map((opt) => {
                const selected = audio.tickFocusOnly === opt.focusOnly;
                return (
                  <button
                    key={opt.label}
                    type="button"
                    aria-pressed={selected}
                    onClick={() =>
                      onUpdateAudio({ tickFocusOnly: opt.focusOnly })
                    }
                    className={`cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-semibold transition-all ${
                      selected
                        ? "liquid-glass-option-selected"
                        : "hover:opacity-90"
                    }`}
                    style={{
                      color: selected
                        ? "var(--fg-primary)"
                        : "var(--fg-secondary)",
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onPreviewTick}
              aria-label="Preview timer tick"
              title="Preview tick"
              className="liquid-glass-pill flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
              style={{ color: "var(--fg-primary)" }}
            >
              <Play className="ml-0.5 h-3.5 w-3.5" />
            </button>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span style={{ color: "var(--fg-secondary)" }}>Tick volume</span>
              <span
                className="tabular-nums font-medium"
                style={{ color: "var(--fg-primary)" }}
              >
                {Math.round(audio.tickVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={audio.tickVolume}
              onChange={(e) =>
                onUpdateAudio({ tickVolume: Number(e.target.value) })
              }
              aria-label="Timer tick volume"
              className="glass-slider"
            />
          </div>
        </div>
      </section>

      {/* Button & Mode Sounds Section */}
      <section
        className="mt-7 pt-6"
        style={{ borderTop: "1px solid var(--glass-border-subtle)" }}
      >
        <div className="mb-3 flex items-center justify-between">
          <h3
            className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase"
            style={{ color: "var(--fg-secondary)" }}
          >
            <MousePointerClick className="h-3.5 w-3.5" /> Button &amp; Mode Sounds
          </h3>

          <button
            type="button"
            role="switch"
            aria-checked={audio.uiSoundsEnabled}
            onClick={() => {
              const next = !audio.uiSoundsEnabled;
              onUpdateAudio({ uiSoundsEnabled: next });
              if (next) onPreviewUiSound();
            }}
            className={`relative h-7 w-12 cursor-pointer rounded-full border transition-colors ${
              audio.uiSoundsEnabled
                ? "liquid-glass-switch-on"
                : "liquid-glass-pill"
            }`}
          >
            <span
              className="block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200"
              style={{
                transform: audio.uiSoundsEnabled
                  ? "translateX(22px)"
                  : "translateX(3px)",
              }}
            />
          </button>
        </div>

        <div
          className={`space-y-3 transition-opacity ${
            audio.uiSoundsEnabled
              ? "opacity-100"
              : "pointer-events-none opacity-45"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs leading-relaxed" style={{ color: "var(--fg-secondary)" }}>
              Subtle tactile feedback for timer controls and mode switches
            </p>
            <button
              type="button"
              onClick={onPreviewUiSound}
              aria-label="Preview button and mode sound"
              title="Preview sound"
              className="liquid-glass-pill flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full"
              style={{ color: "var(--fg-primary)" }}
            >
              <Play className="ml-0.5 h-3.5 w-3.5" />
            </button>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between text-xs">
              <span style={{ color: "var(--fg-secondary)" }}>
                Interaction volume
              </span>
              <span
                className="tabular-nums font-medium"
                style={{ color: "var(--fg-primary)" }}
              >
                {Math.round(audio.uiSoundsVolume * 100)}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={audio.uiSoundsVolume}
              onChange={(e) =>
                onUpdateAudio({ uiSoundsVolume: Number(e.target.value) })
              }
              aria-label="Button and mode sounds volume"
              className="glass-slider"
            />
          </div>
        </div>
      </section>
    </GlassDrawer>
  );
}

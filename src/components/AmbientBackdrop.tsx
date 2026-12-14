"use client";

import React from "react";
import type { BackdropId, ResolvedAppearance, TimerMode } from "@/types/pomodoro";

interface AmbientBackdropProps {
  backdrop: BackdropId;
  appearance: ResolvedAppearance;
  mode: TimerMode;
}

interface BackdropPalette {
  base: string;
  orb1: string;
  orb2: string;
  orb3: string;
  orb4: string;
}

const PALETTES: Record<ResolvedAppearance, Record<BackdropId, BackdropPalette>> = {
  dark: {
    aurora: {
      base: "radial-gradient(120% 100% at 50% 0%, #0d1f2d 0%, #070b14 68%, #04060b 100%)",
      orb1: "radial-gradient(circle, rgba(45, 212, 191, 0.56) 0%, rgba(14, 165, 233, 0.2) 48%, transparent 72%)",
      orb2: "radial-gradient(circle, rgba(139, 92, 246, 0.52) 0%, rgba(59, 130, 246, 0.2) 52%, transparent 72%)",
      orb3: "radial-gradient(circle, rgba(16, 185, 129, 0.44) 0%, rgba(6, 182, 212, 0.14) 55%, transparent 75%)",
      orb4: "radial-gradient(circle, rgba(244, 114, 182, 0.28) 0%, transparent 70%)",
    },
    ocean: {
      base: "radial-gradient(120% 100% at 50% 0%, #08203e 0%, #051021 65%, #020812 100%)",
      orb1: "radial-gradient(circle, rgba(56, 189, 248, 0.58) 0%, rgba(2, 132, 199, 0.22) 50%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(29, 78, 216, 0.58) 0%, rgba(30, 58, 138, 0.2) 54%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(34, 211, 238, 0.44) 0%, rgba(14, 116, 144, 0.16) 55%, transparent 75%)",
      orb4: "radial-gradient(circle, rgba(99, 102, 241, 0.34) 0%, transparent 70%)",
    },
    dusk: {
      base: "radial-gradient(120% 100% at 50% 0%, #26132d 0%, #12091b 64%, #08050d 100%)",
      orb1: "radial-gradient(circle, rgba(251, 146, 60, 0.54) 0%, rgba(244, 63, 94, 0.22) 50%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(192, 132, 252, 0.5) 0%, rgba(126, 34, 206, 0.18) 54%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(244, 114, 182, 0.44) 0%, rgba(190, 24, 93, 0.16) 55%, transparent 74%)",
      orb4: "radial-gradient(circle, rgba(253, 224, 71, 0.22) 0%, transparent 68%)",
    },
    minimal: {
      base: "radial-gradient(120% 100% at 50% 0%, #1e2430 0%, #0e1117 64%, #07090d 100%)",
      orb1: "radial-gradient(circle, rgba(148, 163, 184, 0.36) 0%, rgba(71, 85, 105, 0.14) 52%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(226, 232, 240, 0.22) 0%, rgba(100, 116, 139, 0.1) 52%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(100, 116, 139, 0.32) 0%, transparent 72%)",
      orb4: "radial-gradient(circle, rgba(255, 255, 255, 0.14) 0%, transparent 68%)",
    },
  },
  light: {
    aurora: {
      base: "linear-gradient(160deg, #e0f2fe 0%, #ecfdf5 48%, #ede9fe 100%)",
      orb1: "radial-gradient(circle, rgba(45, 212, 191, 0.55) 0%, rgba(56, 189, 248, 0.22) 52%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(167, 139, 250, 0.52) 0%, rgba(129, 140, 248, 0.18) 52%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(52, 211, 153, 0.48) 0%, rgba(16, 185, 129, 0.14) 55%, transparent 74%)",
      orb4: "radial-gradient(circle, rgba(244, 114, 182, 0.3) 0%, transparent 70%)",
    },
    ocean: {
      base: "linear-gradient(160deg, #dbeafe 0%, #cffafe 52%, #e0e7ff 100%)",
      orb1: "radial-gradient(circle, rgba(14, 165, 233, 0.5) 0%, rgba(56, 189, 248, 0.2) 52%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(59, 130, 246, 0.44) 0%, rgba(99, 102, 241, 0.18) 52%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(6, 182, 212, 0.44) 0%, transparent 72%)",
      orb4: "radial-gradient(circle, rgba(147, 197, 253, 0.55) 0%, transparent 70%)",
    },
    dusk: {
      base: "linear-gradient(160deg, #ffedd5 0%, #fce7f3 50%, #ede9fe 100%)",
      orb1: "radial-gradient(circle, rgba(251, 146, 60, 0.52) 0%, rgba(251, 113, 133, 0.22) 52%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(192, 132, 252, 0.48) 0%, rgba(244, 114, 182, 0.18) 52%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(251, 191, 36, 0.38) 0%, transparent 72%)",
      orb4: "radial-gradient(circle, rgba(244, 114, 182, 0.38) 0%, transparent 70%)",
    },
    minimal: {
      base: "linear-gradient(160deg, #f8fafc 0%, #e2e8f0 52%, #f1f5f9 100%)",
      orb1: "radial-gradient(circle, rgba(148, 163, 184, 0.42) 0%, rgba(203, 213, 225, 0.18) 52%, transparent 74%)",
      orb2: "radial-gradient(circle, rgba(255, 255, 255, 0.9) 0%, rgba(226, 232, 240, 0.3) 55%, transparent 74%)",
      orb3: "radial-gradient(circle, rgba(100, 116, 139, 0.24) 0%, transparent 72%)",
      orb4: "radial-gradient(circle, rgba(203, 213, 225, 0.45) 0%, transparent 70%)",
    },
  },
};

const MODE_GLOW: Record<TimerMode, string> = {
  focus: "rgba(56, 189, 248, 0.16)",
  shortBreak: "rgba(52, 211, 153, 0.18)",
  longBreak: "rgba(167, 139, 250, 0.18)",
};

export function AmbientBackdrop({
  backdrop,
  appearance,
  mode,
}: AmbientBackdropProps) {
  const palette = PALETTES[appearance][backdrop];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden transition-all duration-700"
      style={{ background: palette.base }}
    >
      {/* Drifting Liquid Orbs */}
      <div
        className="orb-a absolute -top-[22%] -left-[12%] h-[68vmax] w-[68vmax] rounded-full blur-3xl transition-all duration-700"
        style={{ background: palette.orb1 }}
      />
      <div
        className="orb-b absolute -right-[16%] -bottom-[24%] h-[72vmax] w-[72vmax] rounded-full blur-3xl transition-all duration-700"
        style={{ background: palette.orb2 }}
      />
      <div
        className="orb-c absolute top-[28%] left-[44%] h-[52vmax] w-[52vmax] -translate-x-1/2 rounded-full blur-3xl transition-all duration-700"
        style={{ background: palette.orb3 }}
      />
      <div
        className="orb-a absolute top-[8%] right-[12%] h-[40vmax] w-[40vmax] rounded-full blur-3xl transition-all duration-700"
        style={{ background: palette.orb4 }}
      />

      {/* Subtle centered mode glow behind the Liquid Glass card */}
      <div
        className="absolute top-1/2 left-1/2 h-[65vmin] w-[65vmin] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-700"
        style={{
          background: `radial-gradient(circle, ${MODE_GLOW[mode]} 0%, transparent 70%)`,
        }}
      />

      {/* Ultra-fine inline grain overlay to prevent gradient banding */}
      <div
        className="absolute inset-0 opacity-[0.035] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}

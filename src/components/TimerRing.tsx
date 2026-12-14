"use client";

import React from "react";
import type { TimerMode } from "@/types/pomodoro";

interface TimerRingProps {
  progress: number; // 0..1
  formattedTime: string;
  mode: TimerMode;
  isRunning: boolean;
  cycleCount: number;
  longBreakInterval: number;
  zen?: boolean;
}

const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Focus Session",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

const MODE_GRADIENT: Record<TimerMode, [string, string]> = {
  focus: ["#38bdf8", "#818cf8"],
  shortBreak: ["#34d399", "#2dd4bf"],
  longBreak: ["#c084fc", "#f472b6"],
};

export function TimerRing({
  progress,
  formattedTime,
  mode,
  isRunning,
  cycleCount,
  longBreakInterval,
  zen = false,
}: TimerRingProps) {
  const size = 280;
  const strokeWidth = 8;
  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(1, Math.max(0, progress));
  const dashOffset = circumference * (1 - clamped);
  const [gradStart, gradEnd] = MODE_GRADIENT[mode];

  const angleRad = clamped * 2 * Math.PI - Math.PI / 2;
  const dotX = size / 2 + radius * Math.cos(angleRad);
  const dotY = size / 2 + radius * Math.sin(angleRad);

  return (
    <div
      className={`relative mx-auto flex items-center justify-center transition-all duration-300 motion-reduce:transition-none ${
        zen
          ? "h-[300px] w-[300px] sm:h-[384px] sm:w-[384px]"
          : "h-[264px] w-[264px] sm:h-[296px] sm:w-[296px]"
      }`}
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="h-full w-full overflow-visible"
        role="img"
        aria-label={`${MODE_LABEL[mode]} ${formattedTime} remaining`}
      >
        <defs>
          <linearGradient id={`ring-grad-${mode}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={gradStart} />
            <stop offset="100%" stopColor={gradEnd} />
          </linearGradient>
          <filter id="ring-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Subtle frosted inner halo */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius - 12}
          fill="none"
          stroke="var(--glass-border-subtle)"
          strokeWidth={1}
          opacity={0.7}
        />

        {/* Track circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--ring-track)"
          strokeWidth={strokeWidth}
        />

        {/* Active progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#ring-grad-${mode})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          filter="url(#ring-glow)"
          style={{ transition: "stroke-dashoffset 220ms linear" }}
        />

        {/* Luminous leading droplet dot */}
        {clamped > 0.005 && (
          <circle
            cx={dotX}
            cy={dotY}
            r={5}
            fill="#ffffff"
            filter="url(#ring-glow)"
          />
        )}
      </svg>

      {/* Centered readout */}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
        <span
          className="mb-1 text-[11px] font-semibold tracking-[0.22em] uppercase"
          style={{ color: "var(--fg-secondary)" }}
        >
          {MODE_LABEL[mode]}
        </span>

        <div
          className={`tabular-nums leading-none font-light tracking-[-0.04em] ${
            zen
              ? "text-[72px] sm:text-[92px]"
              : "text-[62px] sm:text-[72px]"
          }`}
          style={{
            color: "var(--fg-primary)",
            textShadow: "0 6px 24px rgba(0, 0, 0, 0.14)",
          }}
        >
          {formattedTime}
        </div>

        {/* Cycle progress indicator dots */}
        <div
          className="mt-4 flex items-center gap-2"
          aria-label={`Round ${cycleCount} of ${longBreakInterval}`}
        >
          {Array.from({ length: longBreakInterval }).map((_, idx) => {
            const filled = idx < cycleCount;
            const current =
              mode === "focus" && idx === cycleCount && isRunning;
            return (
              <span
                key={idx}
                className="h-2 w-2 rounded-full transition-all duration-300"
                style={{
                  background: filled
                    ? gradStart
                    : current
                      ? "var(--fg-primary)"
                      : "var(--ring-track)",
                  boxShadow: filled
                    ? `0 0 10px ${gradStart}`
                    : current
                      ? "0 0 8px var(--fg-secondary)"
                      : "none",
                  transform: current ? "scale(1.2)" : "scale(1)",
                }}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}

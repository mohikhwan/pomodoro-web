"use client";

import { useEffect, useRef } from "react";
import type { TimerMode } from "@/types/pomodoro";

interface UseTabIndicatorOptions {
  formattedTime: string;
  mode: TimerMode;
  isRunning: boolean;
  isFresh: boolean;
  progress: number; // 0..1
}

const DEFAULT_TITLE = "Pomodoro";

const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

const MODE_COLORS: Record<TimerMode, [string, string]> = {
  focus: ["#38bdf8", "#818cf8"],
  shortBreak: ["#34d399", "#2dd4bf"],
  longBreak: ["#c084fc", "#f472b6"],
};

function renderProgressFaviconDataUrl(
  canvas: HTMLCanvasElement,
  mode: TimerMode,
  progress: number,
  isRunning: boolean
): string | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const size = canvas.width;
  const center = size / 2;
  const clamped = Math.min(1, Math.max(0, progress));
  const [startColor, endColor] = MODE_COLORS[mode];

  ctx.clearRect(0, 0, size, size);

  // High-contrast dark glass disc (legible in both light & dark tab bars)
  const bg = ctx.createRadialGradient(
    size * 0.3,
    size * 0.25,
    size * 0.05,
    center,
    center,
    size * 0.52
  );
  bg.addColorStop(0, "#17253d");
  bg.addColorStop(1, "#070c17");

  ctx.beginPath();
  ctx.arc(center, center, size * 0.47, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();

  // Subtle specular glass rim
  ctx.lineWidth = size * 0.03;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.26)";
  ctx.stroke();

  // Circular progress track
  const ringRadius = size * 0.33;
  const ringWidth = size * 0.11;
  ctx.beginPath();
  ctx.arc(center, center, ringRadius, 0, Math.PI * 2);
  ctx.lineWidth = ringWidth;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
  ctx.stroke();

  // Mode-colored progress arc (starts at 12 o'clock clockwise)
  const startAngle = -Math.PI / 2;
  const sweep = Math.max(0.06, clamped) * Math.PI * 2;
  const endAngle = startAngle + sweep;

  const arcGrad = ctx.createLinearGradient(0, 0, size, size);
  arcGrad.addColorStop(0, startColor);
  arcGrad.addColorStop(1, endColor);

  ctx.beginPath();
  ctx.arc(center, center, ringRadius, startAngle, endAngle);
  ctx.lineWidth = ringWidth;
  ctx.lineCap = "round";
  ctx.strokeStyle = arcGrad;
  ctx.stroke();

  // Center indicator: subtle pause bars when paused, luminous dot when running
  if (!isRunning) {
    const barW = size * 0.07;
    const barH = size * 0.22;
    const gap = size * 0.06;
    ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
    ctx.fillRect(center - gap / 2 - barW, center - barH / 2, barW, barH);
    ctx.fillRect(center + gap / 2, center - barH / 2, barW, barH);
  } else {
    const tipX = center + ringRadius * Math.cos(endAngle);
    const tipY = center + ringRadius * Math.sin(endAngle);
    ctx.beginPath();
    ctx.arc(tipX, tipY, size * 0.055, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
  }

  return canvas.toDataURL("image/png");
}

/**
 * Updates the browser tab title with the live countdown and renders a
 * throttled, offline-generated progress ring favicon while a session is active.
 */
export function useTabIndicator({
  formattedTime,
  mode,
  isRunning,
  isFresh,
  progress,
}: UseTabIndicatorOptions) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dynamicLinkRef = useRef<HTMLLinkElement | null>(null);
  const savedIconLinksRef = useRef<HTMLLinkElement[]>([]);

  const isIdle = !isRunning && isFresh;

  // Quantize progress to 2% increments (50 steps) to keep favicon repaints minimal
  const progressStep = Math.round(Math.min(1, Math.max(0, progress)) * 50);

  // Sync browser tab title
  useEffect(() => {
    if (typeof document === "undefined") return;

    if (isIdle) {
      document.title = DEFAULT_TITLE;
      return;
    }

    const prefix = isRunning ? "" : "⏸ ";
    document.title = `${prefix}${formattedTime} • ${MODE_LABEL[mode]} — ${DEFAULT_TITLE}`;
  }, [formattedTime, mode, isRunning, isIdle]);

  // Restore default title on unmount
  useEffect(() => {
    return () => {
      if (typeof document !== "undefined") {
        document.title = DEFAULT_TITLE;
      }
    };
  }, []);

  // Sync dynamic progress favicon (throttled via progressStep)
  useEffect(() => {
    if (typeof document === "undefined") return;

    const restoreStaticFavicons = () => {
      if (dynamicLinkRef.current) {
        dynamicLinkRef.current.remove();
        dynamicLinkRef.current = null;
      }
      if (savedIconLinksRef.current.length > 0) {
        savedIconLinksRef.current.forEach((link) => {
          document.head.appendChild(link);
        });
        savedIconLinksRef.current = [];
      }
    };

    if (isIdle) {
      restoreStaticFavicons();
      return;
    }

    if (!canvasRef.current) {
      const canvas = document.createElement("canvas");
      canvas.width = 64;
      canvas.height = 64;
      canvasRef.current = canvas;
    }

    const dataUrl = renderProgressFaviconDataUrl(
      canvasRef.current,
      mode,
      progressStep / 50,
      isRunning
    );
    if (!dataUrl) return;

    // Detach static rel="icon" tags once (preserving apple-touch-icon & manifest)
    if (savedIconLinksRef.current.length === 0) {
      const staticIcons = Array.from(
        document.head.querySelectorAll<HTMLLinkElement>(
          'link[rel="icon"]:not([data-dynamic-favicon]), link[rel="shortcut icon"]:not([data-dynamic-favicon])'
        )
      );
      staticIcons.forEach((link) => link.remove());
      savedIconLinksRef.current = staticIcons;
    }

    if (!dynamicLinkRef.current) {
      const link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      link.setAttribute("data-dynamic-favicon", "true");
      document.head.appendChild(link);
      dynamicLinkRef.current = link;
    }

    dynamicLinkRef.current.href = dataUrl;
  }, [isIdle, mode, progressStep, isRunning]);

  // Restore original static favicon links on unmount
  useEffect(() => {
    return () => {
      if (typeof document === "undefined") return;
      if (dynamicLinkRef.current) {
        dynamicLinkRef.current.remove();
        dynamicLinkRef.current = null;
      }
      if (savedIconLinksRef.current.length > 0) {
        savedIconLinksRef.current.forEach((link) => {
          document.head.appendChild(link);
        });
        savedIconLinksRef.current = [];
      }
    };
  }, []);
}

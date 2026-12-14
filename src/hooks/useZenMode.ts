"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface DocumentWithWebkitFullscreen extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

interface ElementWithWebkitFullscreen extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

function getFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as DocumentWithWebkitFullscreen;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

/**
 * Manages Fullscreen Zen Mode with browser Fullscreen API synchronization,
 * graceful in-page fallback (e.g., iOS Safari), and pointer-idle auto-hide
 * for minimal floating controls.
 */
export function useZenMode(idleTimeoutMs = 2800) {
  const [isZenMode, setIsZenMode] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const enteredFullscreenRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const scheduleHideControls = useCallback(() => {
    clearIdleTimer();
    idleTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, idleTimeoutMs);
  }, [clearIdleTimer, idleTimeoutMs]);

  const revealControls = useCallback(() => {
    setControlsVisible(true);
    scheduleHideControls();
  }, [scheduleHideControls]);

  const enter = useCallback(async () => {
    setIsZenMode(true);
    setControlsVisible(true);
    scheduleHideControls();

    if (typeof document === "undefined") return;
    if (getFullscreenElement()) {
      enteredFullscreenRef.current = true;
      return;
    }

    const root = document.documentElement as ElementWithWebkitFullscreen;
    try {
      if (typeof root.requestFullscreen === "function") {
        await root.requestFullscreen();
        enteredFullscreenRef.current = true;
      } else if (typeof root.webkitRequestFullscreen === "function") {
        await root.webkitRequestFullscreen();
        enteredFullscreenRef.current = true;
      }
    } catch {
      // Gracefully remain in viewport-filling in-page Zen Mode
      enteredFullscreenRef.current = false;
    }
  }, [scheduleHideControls]);

  const exit = useCallback(() => {
    clearIdleTimer();
    setIsZenMode(false);
    setControlsVisible(true);

    if (typeof document === "undefined") return;
    const doc = document as DocumentWithWebkitFullscreen;
    const activeFs = getFullscreenElement();
    enteredFullscreenRef.current = false;

    if (activeFs) {
      try {
        if (typeof doc.exitFullscreen === "function") {
          void doc.exitFullscreen().catch(() => {});
        } else if (typeof doc.webkitExitFullscreen === "function") {
          void doc.webkitExitFullscreen();
        }
      } catch {
        // Ignore exit errors
      }
    }
  }, [clearIdleTimer]);

  const toggle = useCallback(() => {
    if (isZenMode) {
      exit();
    } else {
      void enter();
    }
  }, [isZenMode, enter, exit]);

  // Keep Zen Mode synchronized if user exits native browser fullscreen externally
  useEffect(() => {
    if (!isZenMode) return;

    const handleFullscreenChange = () => {
      const activeFs = getFullscreenElement();
      if (!activeFs && enteredFullscreenRef.current) {
        enteredFullscreenRef.current = false;
        clearIdleTimer();
        setIsZenMode(false);
        setControlsVisible(true);
      }
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    document.addEventListener("webkitfullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
      document.removeEventListener(
        "webkitfullscreenchange",
        handleFullscreenChange
      );
    };
  }, [isZenMode, clearIdleTimer]);

  // Reveal floating Zen controls on pointer/touch/keyboard activity, then auto-hide when idle
  useEffect(() => {
    if (!isZenMode) {
      clearIdleTimer();
      return;
    }

    scheduleHideControls();

    const handleActivity = () => {
      revealControls();
    };

    window.addEventListener("pointermove", handleActivity, { passive: true });
    window.addEventListener("pointerdown", handleActivity, { passive: true });
    window.addEventListener("touchstart", handleActivity, { passive: true });
    window.addEventListener("keydown", handleActivity);

    return () => {
      clearIdleTimer();
      window.removeEventListener("pointermove", handleActivity);
      window.removeEventListener("pointerdown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("keydown", handleActivity);
    };
  }, [isZenMode, clearIdleTimer, scheduleHideControls, revealControls]);

  return {
    isZenMode,
    controlsVisible,
    enter,
    exit,
    toggle,
    revealControls,
  };
}

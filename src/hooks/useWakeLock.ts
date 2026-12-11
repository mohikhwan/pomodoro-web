"use client";

import { useEffect, useRef, useState } from "react";

export function useWakeLock(shouldLock: boolean) {
  const [isSupported, setIsSupported] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const sentinelRef = useRef<WakeLockSentinel | null>(null);

  useEffect(() => {
    setIsSupported(
      typeof navigator !== "undefined" &&
        "wakeLock" in navigator &&
        typeof navigator.wakeLock?.request === "function"
    );
  }, []);

  useEffect(() => {
    if (!isSupported) return;
    let cancelled = false;

    const releaseLock = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
          // Ignore release failures
        }
      }
      if (!cancelled) setIsLocked(false);
    };

    const acquireLock = async () => {
      if (!shouldLock || document.visibilityState !== "visible") return;
      if (sentinelRef.current && !sentinelRef.current.released) return;

      try {
        const sentinel = await navigator.wakeLock.request("screen");
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setIsLocked(true);
        sentinel.addEventListener("release", () => {
          if (!cancelled) setIsLocked(false);
        });
      } catch {
        if (!cancelled) setIsLocked(false);
      }
    };

    if (shouldLock) {
      void acquireLock();
    } else {
      void releaseLock();
    }

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && shouldLock) {
        void acquireLock();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      void releaseLock();
    };
  }, [isSupported, shouldLock]);

  return { isSupported, isLocked };
}

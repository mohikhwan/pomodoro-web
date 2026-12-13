"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ThemeAppearance } from "@/types/pomodoro";

interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
  disallowReturnToOpener?: boolean;
}

interface DocumentPictureInPictureAPI {
  requestWindow: (
    options?: DocumentPictureInPictureOptions
  ) => Promise<Window>;
  readonly window: Window | null;
}

interface WindowWithDocumentPiP extends Window {
  documentPictureInPicture?: DocumentPictureInPictureAPI;
}

interface UsePictureInPictureOptions {
  appearance: ThemeAppearance;
  width?: number;
  height?: number;
}

/**
 * Copies all active CSS rules from the main document into the Document PiP
 * window inline so styling works synchronously and 100% offline with zero
 * additional stylesheet fetches.
 */
function syncStylesToPipWindow(pipWin: Window): void {
  const targetHead = pipWin.document.head;
  targetHead.querySelectorAll("[data-pip-copied-style]").forEach((el) => {
    el.remove();
  });

  for (const sheet of Array.from(document.styleSheets)) {
    try {
      const rules = Array.from(sheet.cssRules)
        .map((rule) => rule.cssText)
        .join("\n");
      const style = pipWin.document.createElement("style");
      style.setAttribute("data-pip-copied-style", "true");
      style.textContent = rules;
      targetHead.appendChild(style);
    } catch {
      if (sheet.href) {
        const link = pipWin.document.createElement("link");
        link.setAttribute("data-pip-copied-style", "true");
        link.rel = "stylesheet";
        link.href = sheet.href;
        targetHead.appendChild(link);
      }
    }
  }
}

/**
 * Manages a Document Picture-in-Picture floating window with automatic
 * stylesheet & theme synchronization, graceful feature detection, and cleanup.
 */
export function usePictureInPicture({
  appearance,
  width = 320,
  height = 248,
}: UsePictureInPictureOptions) {
  const [isSupported, setIsSupported] = useState(false);
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [container, setContainer] = useState<HTMLElement | null>(null);
  const pipWindowRef = useRef<Window | null>(null);

  useEffect(() => {
    const supported =
      typeof window !== "undefined" &&
      "documentPictureInPicture" in window &&
      typeof (window as WindowWithDocumentPiP).documentPictureInPicture
        ?.requestWindow === "function";
    setIsSupported(supported);
  }, []);

  // Keep Light / Dark Liquid Glass appearance synced inside the PiP document
  useEffect(() => {
    if (!pipWindow || pipWindow.closed) return;
    pipWindow.document.documentElement.dataset.appearance = appearance;
  }, [pipWindow, appearance]);

  const close = useCallback(() => {
    const active = pipWindowRef.current;
    pipWindowRef.current = null;
    setPipWindow(null);
    setContainer(null);
    if (active && !active.closed) {
      active.close();
    }
  }, []);

  const open = useCallback(async () => {
    if (!isSupported) return;
    const api = (window as WindowWithDocumentPiP).documentPictureInPicture;
    if (!api) return;

    // If already open, bring the existing PiP window to focus
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      pipWindowRef.current.focus();
      return;
    }

    try {
      const win = await api.requestWindow({ width, height });
      win.document.title = "Pomodoro";
      win.document.documentElement.lang = document.documentElement.lang || "en";
      win.document.documentElement.dataset.appearance = appearance;

      syncStylesToPipWindow(win);

      win.document.body.style.margin = "0";
      win.document.body.style.height = "100%";
      win.document.body.style.overflow = "hidden";

      const mount = win.document.createElement("div");
      mount.id = "pip-root";
      mount.style.height = "100%";
      mount.style.width = "100%";
      win.document.body.replaceChildren(mount);

      const handlePageHide = () => {
        if (pipWindowRef.current === win) {
          pipWindowRef.current = null;
          setPipWindow(null);
          setContainer(null);
        }
      };
      win.addEventListener("pagehide", handlePageHide, { once: true });

      pipWindowRef.current = win;
      setPipWindow(win);
      setContainer(mount);
    } catch {
      // User dismissed or browser disallowed PiP request
    }
  }, [isSupported, width, height, appearance]);

  const toggle = useCallback(() => {
    if (pipWindowRef.current && !pipWindowRef.current.closed) {
      close();
    } else {
      void open();
    }
  }, [close, open]);

  // Clean up PiP window if the host page unloads or component unmounts
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (pipWindowRef.current && !pipWindowRef.current.closed) {
        pipWindowRef.current.close();
      }
    };
  }, []);

  return {
    isSupported,
    isOpen: Boolean(pipWindow && container),
    pipWindow,
    container,
    open,
    close,
    toggle,
  };
}

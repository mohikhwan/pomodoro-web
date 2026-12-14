"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

interface GlassDrawerProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const EXIT_DURATION_MS = 340;

export function GlassDrawer({
  open,
  title,
  subtitle,
  onClose,
  children,
}: GlassDrawerProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setRendered(true);
      let frame2 = 0;
      const frame1 = window.requestAnimationFrame(() => {
        frame2 = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(frame1);
        window.cancelAnimationFrame(frame2);
      };
    }

    setVisible(false);
    const timer = window.setTimeout(() => {
      setRendered(false);
    }, EXIT_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  if (!rendered) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center overflow-hidden sm:items-center sm:justify-end sm:p-5 ${
        visible ? "" : "pointer-events-none"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      {/* Frosted Scrim */}
      <div
        className={`fixed inset-0 transition-opacity duration-300 motion-reduce:transition-none ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background: "var(--surface-scrim)",
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
        onClick={onClose}
      />

      {/* Drawer Surface — slides from bottom on mobile, from right on desktop */}
      <aside
        data-state={visible ? "open" : "closed"}
        className="liquid-glass-drawer glass-drawer-panel relative z-10 flex max-h-[85dvh] w-full flex-col overflow-hidden rounded-t-[30px] sm:h-full sm:max-h-[calc(100dvh-2.5rem)] sm:w-[390px] sm:rounded-[30px]"
      >
        {/* Mobile grab handle */}
        <div className="flex justify-center pt-3 sm:hidden">
          <div
            className="h-1 w-10 rounded-full"
            style={{ background: "var(--glass-border)" }}
          />
        </div>

        {/* Header */}
        <div
          className="flex items-start justify-between gap-3 px-6 pt-4 pb-4 sm:pt-6"
          style={{ borderBottom: "1px solid var(--glass-border-subtle)" }}
        >
          <div>
            <h2
              className="text-lg font-semibold tracking-tight"
              style={{ color: "var(--fg-primary)" }}
            >
              {title}
            </h2>
            {subtitle && (
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--fg-secondary)" }}
              >
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="liquid-glass-pill flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full"
            style={{ color: "var(--fg-primary)" }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="glass-scroll flex-1 overflow-y-auto px-6 py-5">
          {children}
        </div>
      </aside>
    </div>
  );
}

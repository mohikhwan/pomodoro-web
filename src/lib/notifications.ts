import type { TimerMode } from "@/types/pomodoro";

export type NotificationPermissionState = NotificationPermission | "unsupported";

export interface LocalNotificationPayload {
  title: string;
  body: string;
  tag?: string;
}

const MODE_LABEL: Record<TimerMode, string> = {
  focus: "Focus",
  shortBreak: "Short Break",
  longBreak: "Long Break",
};

export function getNotificationPermission(): NotificationPermissionState {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !window.isSecureContext
  ) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (
    typeof window === "undefined" ||
    !("Notification" in window) ||
    !window.isSecureContext
  ) {
    return "unsupported";
  }

  try {
    // Support both Promise-based and legacy callback-based requestPermission APIs
    const result = await new Promise<NotificationPermission>((resolve) => {
      const maybePromise = Notification.requestPermission((permission) => {
        resolve(permission);
      });
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(resolve, () => resolve(Notification.permission));
      }
    });
    return result;
  } catch {
    return Notification.permission;
  }
}

export function buildSessionCompleteNotification(
  completedMode: TimerMode,
  nextMode: TimerMode,
  nextDurationMinutes: number,
  activeTaskTitle: string | null
): LocalNotificationPayload {
  const taskSuffix = activeTaskTitle ? ` · ${activeTaskTitle}` : "";
  const nextLabel = MODE_LABEL[nextMode];

  if (completedMode === "focus") {
    return {
      title: "Focus complete",
      body: `Time for a ${nextDurationMinutes}m ${nextLabel}.${taskSuffix}`,
      tag: "pomodoro-session",
    };
  }

  return {
    title: `${MODE_LABEL[completedMode]} finished`,
    body: `Ready for a ${nextDurationMinutes}m ${nextLabel} session.${taskSuffix}`,
    tag: "pomodoro-session",
  };
}

/**
 * Fires a 100% client-side local notification (zero push servers / network).
 *
 * Uses the direct Window Notification constructor first (most reliable on desktop
 * browsers including macOS Chrome/Safari/Firefox, where Service Worker
 * showNotification is frequently suppressed by OS helper daemons), and falls
 * back to an active ServiceWorkerRegistration.showNotification() on platforms
 * such as Android Chrome where direct Notification construction is disallowed.
 *
 * Uses a unique per-dispatch tag so consecutive alerts always surface a visible
 * banner instead of being silently replaced without re-notifying.
 */
export async function showLocalNotification({
  title,
  body,
  tag,
}: LocalNotificationPayload): Promise<boolean> {
  if (getNotificationPermission() !== "granted") {
    return false;
  }

  const uniqueTag = tag ? `${tag}-${Date.now()}` : undefined;

  // 1. Direct Window Notification API (reliable on desktop Chrome, Safari, Edge, Firefox)
  try {
    const notification = new Notification(title, {
      body,
      icon: "/icon-192.png",
      tag: uniqueTag,
      silent: false,
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch {
    // Expected on Android Chrome / mobile browsers where direct constructor throws TypeError
  }

  // 2. Fallback to active Service Worker registration (required on Android Chrome / mobile PWAs)
  if ("serviceWorker" in navigator) {
    try {
      const registration =
        (await navigator.serviceWorker.getRegistration()) ??
        (await Promise.race([
          navigator.serviceWorker.ready,
          new Promise<undefined>((resolve) =>
            window.setTimeout(() => resolve(undefined), 1500)
          ),
        ]));

      if (
        registration?.active &&
        typeof registration.showNotification === "function"
      ) {
        await registration.showNotification(title, {
          body,
          icon: "/icon-192.png",
          badge: "/icon-192.png",
          tag: uniqueTag,
        });
        return true;
      }
    } catch {
      // Unable to dispatch via Service Worker
    }
  }

  return false;
}

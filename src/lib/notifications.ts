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
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermissionState> {
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  try {
    return await Notification.requestPermission();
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
 * Prefers ServiceWorkerRegistration.showNotification when available for better
 * installed-PWA support, falling back cleanly to the Notification constructor.
 */
export async function showLocalNotification({
  title,
  body,
  tag = "pomodoro-session",
}: LocalNotificationPayload): Promise<boolean> {
  if (getNotificationPermission() !== "granted") {
    return false;
  }

  const options: NotificationOptions = {
    body,
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    tag,
  };

  if ("serviceWorker" in navigator) {
    try {
      const registration = await navigator.serviceWorker.getRegistration();
      if (registration && typeof registration.showNotification === "function") {
        await registration.showNotification(title, options);
        return true;
      }
    } catch {
      // Fall through to Window Notification constructor
    }
  }

  try {
    const notification = new Notification(title, options);
    notification.onclick = () => {
      window.focus();
      notification.close();
    };
    return true;
  } catch {
    return false;
  }
}

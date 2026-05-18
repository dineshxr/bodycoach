// Local notification scheduling for Body Factor.
// Uses expo-notifications. Two scheduled daily notifications:
//   - "logging nudge": evening prompt to log anything missed
//   - "end-of-day": reflection check-in with the coach
// Permission is requested via requestPermissions(); call ensureHandler()
// once at app start so foreground notifications surface visibly.

import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

export type NotifKind = 'nudge' | 'endOfDay';

// Stable identifiers so we can cancel/re-schedule without leaking duplicates.
const IDS: Record<NotifKind, string> = {
  nudge: 'bf.notif.nudge.v1',
  endOfDay: 'bf.notif.eod.v1',
};

// Default fire times — local clock. Daily-repeating.
const DEFAULTS: Record<NotifKind, { hour: number; minute: number }> = {
  nudge: { hour: 19, minute: 30 }, // 7:30 PM — "still time to log dinner"
  endOfDay: { hour: 21, minute: 0 }, // 9:00 PM — reflection
};

const COPY: Record<NotifKind, { title: string; body: string }> = {
  nudge: {
    title: 'Quick nudge from your coach',
    body: "Didn't see much logged today — want to capture dinner or a snack?",
  },
  endOfDay: {
    title: 'How did today feel?',
    body: 'Tap to reflect on your day with your coach — wins, lessons, all of it.',
  },
};

let handlerSet = false;

export function ensureHandler() {
  if (handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export async function requestPermissions(): Promise<boolean> {
  const settings = await Notifications.getPermissionsAsync();
  if (
    settings.granted ||
    settings.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  ) {
    return true;
  }
  const req = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: false,
      allowSound: true,
    },
  });
  return (
    req.granted ||
    req.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function permissionsGranted(): Promise<boolean> {
  const s = await Notifications.getPermissionsAsync();
  return (
    s.granted ||
    s.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL
  );
}

export async function schedule(kind: NotifKind) {
  // Cancel any existing instance so we don't stack duplicates.
  await cancel(kind);
  const t = DEFAULTS[kind];
  const copy = COPY[kind];
  try {
    await Notifications.scheduleNotificationAsync({
      identifier: IDS[kind],
      content: {
        title: copy.title,
        body: copy.body,
        sound: 'default',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: t.hour,
        minute: t.minute,
      },
    });
  } catch (e) {
    // Expo Go on Android dropped support for scheduled notifications; swallow.
    if (__DEV__) console.warn('notifications.schedule failed', kind, e);
  }
}

export async function cancel(kind: NotifKind) {
  try {
    await Notifications.cancelScheduledNotificationAsync(IDS[kind]);
  } catch {}
}

export async function cancelAll() {
  await Promise.all([cancel('nudge'), cancel('endOfDay')]);
}

// Useful in development to verify the channel works without waiting until 9pm.
export async function fireTestSoon(kind: NotifKind) {
  const copy = COPY[kind];
  await Notifications.scheduleNotificationAsync({
    content: { title: copy.title, body: copy.body },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
    },
  });
}

// Default time labels for the settings screen.
export const NOTIF_TIME_LABELS: Record<NotifKind, string> = {
  nudge: '7:30 PM',
  endOfDay: '9:00 PM',
};

// Per-platform note for the settings screen / permission gate.
export const PLATFORM_NOTE =
  Platform.OS === 'android'
    ? 'Heads up: Android Expo Go does not deliver scheduled local notifications. Use a dev build to test on Android.'
    : '';

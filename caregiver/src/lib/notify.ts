// Local notifications for reminders. Works on Android/iOS (incl. Expo Go for local notifications); no-op on web.
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import type { Reminder } from '../data/reminders';

const supported = Platform.OS === 'android' || Platform.OS === 'ios';

export function initNotifications() {
  if (!supported) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  });
  if (Platform.OS === 'android') {
    Notifications.setNotificationChannelAsync('reminders', {
      name: 'Reminders',
      importance: Notifications.AndroidImportance.HIGH,
    }).catch(() => {});
  }
}

export async function notificationsAllowed(ask = false) {
  if (!supported) return false;
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted || !ask) return cur.granted;
  const res = await Notifications.requestPermissionsAsync();
  return res.granted;
}

export const notificationsSupported = supported;

function content(r: Reminder, before?: number) {
  switch (r.kind) {
    case 'medication':
      return { title: `Time for Lina's ${r.title}`, body: `${r.detail ? r.detail + ' · ' : ''}Tap to mark it as taken.` };
    case 'appointment': {
      const when = before === 1440 ? 'Tomorrow' : before ? `In ${before >= 60 ? `${before / 60} hour${before > 60 ? 's' : ''}` : `${before} min`}` : 'Now';
      return { title: `${when}: appointment with ${r.title}`, body: r.detail || 'Bring the seizure diary and medicine list.' };
    }
    case 'refill':
      return { title: `Refill reminder: ${r.title}`, body: r.detail || 'Ask the doctor or pharmacy for a refill.' };
    default:
      return { title: r.title, body: r.detail || 'Rafeeq reminder' };
  }
}

export async function scheduleReminder(r: Reminder): Promise<string[]> {
  if (!(await notificationsAllowed(true))) return [];
  const ids: string[] = [];
  const channelId = 'reminders';
  const add = async (c: { title: string; body: string }, trigger: Notifications.NotificationTriggerInput) => {
    try { ids.push(await Notifications.scheduleNotificationAsync({ content: { ...c, data: { reminderId: r.id } }, trigger })); } catch { /* ignore */ }
  };

  if (r.repeat === 'daily') {
    for (const t of r.times) await add(content(r), { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: t.h, minute: t.m, channelId });
  } else if (r.repeat === 'days') {
    for (const day of r.days) for (const t of r.times) {
      await add(content(r), { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: day + 1, hour: t.h, minute: t.m, channelId });
    }
  } else if (r.date) {
    const at = new Date(r.date).getTime();
    const befores = r.kind === 'appointment' && r.remindBefore.length ? r.remindBefore : [0];
    for (const b of befores) {
      const when = new Date(at - b * 60000);
      if (when.getTime() > Date.now()) await add(content(r, b), { type: Notifications.SchedulableTriggerInputTypes.DATE, date: when, channelId });
    }
  }
  return ids;
}

export async function cancelReminder(ids: string[]) {
  if (!supported) return;
  await Promise.all(ids.map((id) => Notifications.cancelScheduledNotificationAsync(id).catch(() => {})));
}

export async function cancelAll() {
  if (!supported) return;
  await Notifications.cancelAllScheduledNotificationsAsync().catch(() => {});
}

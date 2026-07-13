import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';

const DAILY_NOTIFICATION_ID = 1;

export async function setupDailyReminder(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') {
    const req = await LocalNotifications.requestPermissions();
    if (req.display !== 'granted') return;
  }

  await LocalNotifications.cancel({ notifications: [{ id: DAILY_NOTIFICATION_ID }] });

  await LocalNotifications.schedule({
    notifications: [
      {
        id: DAILY_NOTIFICATION_ID,
        title: 'SueurVivor 💦',
        body: 'Ta séance du jour t\'attend, 15-20 min suffisent !',
        schedule: {
          on: { hour: 10, minute: 30 },
          repeats: true,
          allowWhileIdle: true,
        },
      },
    ],
  });
}

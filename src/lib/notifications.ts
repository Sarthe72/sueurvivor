import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { todayIso } from './date';
import { resolveStatus } from './stats';
import type { DayLog, DayPlan } from '../types';

const MORNING_NOTIFICATION_ID = 1;
const EVENING_REMINDER_ID = 2;

export async function setupDailyReminder(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') {
    const req = await LocalNotifications.requestPermissions();
    if (req.display !== 'granted') return;
  }

  await LocalNotifications.cancel({ notifications: [{ id: MORNING_NOTIFICATION_ID }] });

  await LocalNotifications.schedule({
    notifications: [
      {
        id: MORNING_NOTIFICATION_ID,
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

// Called on app open and after every validate/undo: fires once at 17h00 only if
// today's session is still outstanding. Re-evaluated each time since a plain
// repeating schedule can't be conditioned on app state.
export async function refreshEveningReminder(program: DayPlan[], log: DayLog): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await LocalNotifications.cancel({ notifications: [{ id: EVENING_REMINDER_ID }] });

  const iso = todayIso();
  const day = program.find((d) => d.date === iso);
  if (!day || day.type !== 'seance') return;

  const status = resolveStatus(day, log, iso);
  if (status === 'done' || status === 'foot') return;

  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') return;

  const target = new Date();
  target.setHours(17, 0, 0, 0);
  if (target.getTime() <= Date.now()) return;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: EVENING_REMINDER_ID,
        title: 'SueurVivor 💦',
        body: "Ta séance du jour n'est pas encore faite, il reste un peu de temps !",
        schedule: { at: target, allowWhileIdle: true },
      },
    ],
  });
}

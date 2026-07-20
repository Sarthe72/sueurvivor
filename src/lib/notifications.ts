import { LocalNotifications } from '@capacitor/local-notifications';
import { Capacitor } from '@capacitor/core';
import { todayIso } from './date';
import { resolveStatus } from './stats';
import type { DayLog, DayPlan } from '../types';

const MORNING_NOTIFICATION_ID = 1;
const EVENING_REMINDER_ID = 2;
const WEEKLY_RECAP_ID = 3;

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

// Called on app open and after every validate/undo: (re)schedules the recap
// for this week's Sunday 19h00 with the current tally. Since the content is
// fixed at schedule time, opening the app during the week keeps it accurate;
// it won't reflect a session done between the last open and Sunday evening.
export async function refreshWeeklyRecap(program: DayPlan[], log: DayLog): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;

  await LocalNotifications.cancel({ notifications: [{ id: WEEKLY_RECAP_ID }] });

  const iso = todayIso();
  const today = program.find((d) => d.date === iso);
  if (!today) return;

  const weekSessions = program.filter((d) => d.week === today.week && d.type === 'seance');
  const total = weekSessions.length;
  if (total === 0) return;

  const validated = weekSessions.filter((d) => {
    const s = resolveStatus(d, log, iso);
    return s === 'done' || s === 'foot';
  }).length;

  const perm = await LocalNotifications.checkPermissions();
  if (perm.display !== 'granted') return;

  const now = new Date();
  const target = new Date();
  const daysUntilSunday = (7 - now.getDay()) % 7;
  target.setDate(now.getDate() + daysUntilSunday);
  target.setHours(19, 0, 0, 0);
  if (target.getTime() <= now.getTime()) return;

  const body = validated >= total
    ? `Semaine parfaite : ${validated}/${total} séances faites ! 🏆`
    : `Cette semaine : ${validated}/${total} séances faites 💪`;

  await LocalNotifications.schedule({
    notifications: [
      {
        id: WEEKLY_RECAP_ID,
        title: 'SueurVivor 💦',
        body,
        schedule: { at: target, allowWhileIdle: true },
      },
    ],
  });
}

import type { DayLog, DayPlan, DayStatus } from '../types';

export function resolveStatus(day: DayPlan, log: DayLog, todayIso: string): DayStatus {
  const entry = log[day.date];
  if (entry) return entry.status;
  if (day.type === 'repos') return 'rest';
  if (day.date > todayIso) return 'upcoming';
  if (day.date < todayIso) return 'missed';
  return 'upcoming';
}

export interface ProgramStats {
  currentStreak: number;
  bestStreak: number;
  totalValidated: number;
  totalSessions: number;
}

export function computeStats(program: DayPlan[], log: DayLog, todayIso: string): ProgramStats {
  let currentStreak = 0;
  let bestStreak = 0;
  let running = 0;
  let totalValidated = 0;
  let totalSessions = 0;

  for (const day of program) {
    if (day.type === 'seance') totalSessions++;

    const status = resolveStatus(day, log, todayIso);
    const validated = status === 'done' || status === 'foot';
    const isRest = status === 'rest';

    if (validated) {
      totalValidated++;
      running++;
      bestStreak = Math.max(bestStreak, running);
    } else if (!isRest && day.date < todayIso) {
      running = 0;
    }
    // rest days and future days don't break the streak
  }

  // current streak = trailing run of validated/rest days up to today, walking backwards
  for (let i = program.length - 1; i >= 0; i--) {
    const day = program[i];
    if (day.date > todayIso) continue;
    const status = resolveStatus(day, log, todayIso);
    if (status === 'done' || status === 'foot' || status === 'rest') {
      if (status !== 'rest') currentStreak++;
      continue;
    }
    break;
  }

  return { currentStreak, bestStreak, totalValidated, totalSessions };
}

export const BADGES = [
  { threshold: 3, label: '3 jours d\'affilée', emoji: '🔥' },
  { threshold: 7, label: '1 semaine tenue', emoji: '🥇' },
  { threshold: 14, label: '2 semaines tenues', emoji: '⚡' },
  { threshold: 21, label: '3 semaines tenues', emoji: '🏆' },
] as const;

export function earnedBadges(bestStreak: number) {
  return BADGES.filter((b) => bestStreak >= b.threshold);
}

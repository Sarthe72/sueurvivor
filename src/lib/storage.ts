import { Preferences } from '@capacitor/preferences';
import type { DayLog, DayLogEntry, DayStatus } from '../types';

const LOG_KEY = 'sueurvivor.log';

export async function loadLog(): Promise<DayLog> {
  const { value } = await Preferences.get({ key: LOG_KEY });
  if (!value) return {};
  try {
    return JSON.parse(value) as DayLog;
  } catch {
    return {};
  }
}

export async function saveDayStatus(date: string, status: Extract<DayStatus, 'done' | 'foot'>): Promise<DayLog> {
  const log = await loadLog();
  const entry: DayLogEntry = { status, loggedAt: new Date().toISOString() };
  const next: DayLog = { ...log, [date]: entry };
  await Preferences.set({ key: LOG_KEY, value: JSON.stringify(next) });
  return next;
}

export async function clearDayStatus(date: string): Promise<DayLog> {
  const log = await loadLog();
  const next = { ...log };
  delete next[date];
  await Preferences.set({ key: LOG_KEY, value: JSON.stringify(next) });
  return next;
}

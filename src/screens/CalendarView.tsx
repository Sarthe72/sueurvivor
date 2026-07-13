import { useState } from 'react';
import { formatDayLabel, todayIso } from '../lib/date';
import { resolveStatus } from '../lib/stats';
import type { DayLog, DayPlan } from '../types';

interface CalendarViewProps {
  program: DayPlan[];
  log: DayLog;
}

const STATUS_LABEL: Record<string, string> = {
  done: 'Séance faite',
  foot: 'Foot',
  rest: 'Repos',
  missed: 'Manqué',
  upcoming: 'À venir',
};

export default function CalendarView({ program, log }: CalendarViewProps) {
  const iso = todayIso();
  const [selected, setSelected] = useState<string | null>(iso);

  const weeks: DayPlan[][] = [];
  for (let w = 0; w < program.length / 7; w++) {
    weeks.push(program.slice(w * 7, w * 7 + 7));
  }

  const selectedDay = program.find((d) => d.date === selected);

  return (
    <div className="screen calendar-screen">
      <div className="card">
        <h1>Calendrier</h1>
        <div className="legend">
          <span><i className="dot dot-done" /> Fait</span>
          <span><i className="dot dot-foot" /> Foot</span>
          <span><i className="dot dot-rest" /> Repos</span>
          <span><i className="dot dot-missed" /> Manqué</span>
        </div>

        <div className="heatmap">
          {weeks.map((week, wi) => (
            <div className="heatmap-row" key={wi}>
              <span className="week-label">S{wi + 1}</span>
              {week.map((day) => {
                const status = resolveStatus(day, log, iso);
                const isToday = day.date === iso;
                return (
                  <button
                    key={day.date}
                    className={`heatmap-cell status-${status} ${isToday ? 'is-today' : ''}`}
                    onClick={() => setSelected(day.date)}
                    aria-label={day.date}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {selectedDay && (
          <div className="day-detail">
            <strong>{formatDayLabel(selectedDay.date)}</strong>
            <span>Semaine {selectedDay.week} · {selectedDay.phase}</span>
            <span>{STATUS_LABEL[resolveStatus(selectedDay, log, iso)]}</span>
          </div>
        )}
      </div>
    </div>
  );
}

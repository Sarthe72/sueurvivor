import { useEffect, useMemo, useState } from 'react';
import './App.css';
import Today from './screens/Today';
import CalendarView from './screens/CalendarView';
import Progress from './screens/Progress';
import { generateProgram } from './program/generateProgram';
import { loadLog, saveDayStatus, clearDayStatus } from './lib/storage';
import { setupDailyReminder, refreshEveningReminder, refreshWeeklyRecap } from './lib/notifications';
import { celebrateSessionDone } from './lib/feedback';
import type { DayLog } from './types';

type Tab = 'today' | 'calendar' | 'progress';

function App() {
  const program = useMemo(() => generateProgram(), []);
  const [log, setLog] = useState<DayLog>({});
  const [tab, setTab] = useState<Tab>('today');

  useEffect(() => {
    loadLog().then(setLog);
    setupDailyReminder();
  }, []);

  // Re-evaluated on load and after every validate/undo: cancels the 17h nag
  // as soon as today's session is marked done (or reschedules it if undone),
  // and keeps the Sunday recap's tally current.
  useEffect(() => {
    refreshEveningReminder(program, log);
    refreshWeeklyRecap(program, log);
  }, [program, log]);

  const handleValidate = async (date: string, status: 'done' | 'foot') => {
    const next = await saveDayStatus(date, status);
    setLog(next);
    celebrateSessionDone();
  };

  const handleUndo = async (date: string) => {
    const next = await clearDayStatus(date);
    setLog(next);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <span className="app-title">SueurVivor</span>
      </header>

      <main className="app-main">
        {tab === 'today' && <Today program={program} log={log} onValidate={handleValidate} onUndo={handleUndo} />}
        {tab === 'calendar' && <CalendarView program={program} log={log} />}
        {tab === 'progress' && <Progress program={program} log={log} />}
      </main>

      <nav className="bottom-nav">
        <button className={tab === 'today' ? 'active' : ''} onClick={() => setTab('today')}>
          <span>💦</span>Aujourd'hui
        </button>
        <button className={tab === 'calendar' ? 'active' : ''} onClick={() => setTab('calendar')}>
          <span>📅</span>Calendrier
        </button>
        <button className={tab === 'progress' ? 'active' : ''} onClick={() => setTab('progress')}>
          <span>🏆</span>Progression
        </button>
      </nav>
    </div>
  );
}

export default App;

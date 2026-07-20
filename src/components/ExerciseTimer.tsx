import { useEffect, useState } from 'react';
import { pingTimerDone } from '../lib/feedback';

interface ExerciseTimerProps {
  seconds: number;
  label: string;
}

export default function ExerciseTimer({ seconds, label }: ExerciseTimerProps) {
  const [remaining, setRemaining] = useState(seconds);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;

    if (remaining <= 0) {
      setRunning(false);
      pingTimerDone();
      const resetTimer = window.setTimeout(() => setRemaining(seconds), 1200);
      return () => window.clearTimeout(resetTimer);
    }

    const id = window.setInterval(() => setRemaining((r) => r - 1), 1000);
    return () => window.clearInterval(id);
  }, [running, remaining, seconds]);

  const finished = remaining <= 0;

  const toggle = () => {
    if (finished) {
      setRemaining(seconds);
      return;
    }
    setRunning((r) => !r);
  };

  const reset = (e: React.MouseEvent) => {
    e.stopPropagation();
    setRunning(false);
    setRemaining(seconds);
  };

  const showReset = !running && !finished && remaining !== seconds;

  return (
    <div className="timer-row">
      <span className="exercise-qty">{label}</span>
      <button
        type="button"
        className={`timer-btn${running ? ' running' : ''}${finished ? ' finished' : ''}`}
        onClick={toggle}
      >
        {finished ? '✅' : running ? `⏸ ${remaining}s` : `⏱ ${remaining}s`}
      </button>
      {showReset && (
        <button type="button" className="timer-reset" onClick={reset} aria-label="Réinitialiser le chrono">
          ↺
        </button>
      )}
    </div>
  );
}

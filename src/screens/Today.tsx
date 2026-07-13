import { EXERCISES } from '../data/exercises';
import { formatDayLabel, todayIso } from '../lib/date';
import { resolveStatus } from '../lib/stats';
import type { DayLog, DayPlan, ExerciseSpec } from '../types';

interface TodayProps {
  program: DayPlan[];
  log: DayLog;
  onValidate: (date: string, status: 'done' | 'foot') => void;
  onUndo: (date: string) => void;
}

function ExerciseRow({ spec }: { spec: ExerciseSpec }) {
  const ex = EXERCISES[spec.id];
  const qty = spec.durationSec
    ? `${spec.durationSec}s${spec.perSide ? ' / côté' : ''}`
    : `${spec.reps}${spec.perSide ? ' / côté' : ' reps'}`;

  return (
    <div className="exercise-row">
      <div className="exercise-info">
        <span className="exercise-name">{ex.name}</span>
        <span className="exercise-qty">{qty}</span>
      </div>
      <a className="video-link" href={ex.youtubeUrl} target="_blank" rel="noopener noreferrer">
        ▶ Vidéo
      </a>
    </div>
  );
}

export default function Today({ program, log, onValidate, onUndo }: TodayProps) {
  const iso = todayIso();
  const day = program.find((d) => d.date === iso);

  if (!day) {
    const isBefore = program.length > 0 && iso < program[0].date;
    return (
      <div className="screen today-screen">
        <div className="card">
          <p>{isBefore ? "Le programme démarre bientôt 💪" : 'Programme terminé, bravo pour ces 9 semaines ! 🎉'}</p>
        </div>
      </div>
    );
  }

  const status = resolveStatus(day, log, iso);
  const validated = status === 'done' || status === 'foot';

  if (day.type === 'repos') {
    return (
      <div className="screen today-screen">
        <div className="card rest-card">
          <span className="badge phase-badge">Semaine {day.week} · {day.phase}</span>
          <h1>{formatDayLabel(day.date)}</h1>
          <p className="rest-label">😌 Jour de repos</p>
          <p>Profite-en pour récupérer. Un peu de mobilité si tu en as envie, sinon rien à faire aujourd'hui.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="screen today-screen">
      <div className="card">
        <span className="badge phase-badge">Semaine {day.week} · {day.phase}</span>
        <h1>{formatDayLabel(day.date)}</h1>
        <p className="rounds-label">{day.rounds} tours</p>

        <div className="exercise-block">
          <h2>Circuit</h2>
          {day.circuit?.map((spec, i) => (
            <ExerciseRow key={i} spec={spec} />
          ))}
        </div>

        {day.bonusAbs && (
          <div className="exercise-block">
            <h2>Bonus abdos 🔥</h2>
            {day.bonusAbs.map((spec, i) => (
              <ExerciseRow key={i} spec={spec} />
            ))}
          </div>
        )}

        {day.finisher && (
          <div className="exercise-block">
            <h2>Finisher</h2>
            {day.finisher.map((spec, i) => (
              <ExerciseRow key={i} spec={spec} />
            ))}
          </div>
        )}

        {validated ? (
          <div className="validated-banner">
            <span>{status === 'foot' ? '⚽ Foot validé' : '✅ Séance faite'}</span>
            <button className="link-btn" onClick={() => onUndo(day.date)}>Annuler</button>
          </div>
        ) : (
          <div className="action-row">
            <button className="btn btn-primary" onClick={() => onValidate(day.date, 'done')}>
              ✅ Séance faite
            </button>
            <button className="btn btn-secondary" onClick={() => onValidate(day.date, 'foot')}>
              ⚽ Foot aujourd'hui
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

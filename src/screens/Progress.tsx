import { computeStats, earnedBadges, BADGES } from '../lib/stats';
import { todayIso } from '../lib/date';
import type { DayLog, DayPlan } from '../types';

interface ProgressProps {
  program: DayPlan[];
  log: DayLog;
}

export default function Progress({ program, log }: ProgressProps) {
  const stats = computeStats(program, log, todayIso());
  const badges = earnedBadges(stats.bestStreak);

  return (
    <div className="screen progress-screen">
      <div className="card">
        <h1>Progression</h1>

        <div className="stats-grid">
          <div className="stat-tile">
            <span className="stat-value">🔥 {stats.currentStreak}</span>
            <span className="stat-label">Streak actuel</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">🏆 {stats.bestStreak}</span>
            <span className="stat-label">Meilleur streak</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.totalValidated}</span>
            <span className="stat-label">Jours validés</span>
          </div>
          <div className="stat-tile">
            <span className="stat-value">{stats.totalSessions}</span>
            <span className="stat-label">Séances au programme</span>
          </div>
        </div>

        <h2>Badges</h2>
        <div className="badge-list">
          {BADGES.map((b) => {
            const earned = badges.some((eb) => eb.threshold === b.threshold);
            return (
              <div key={b.threshold} className={`badge-tile ${earned ? 'earned' : 'locked'}`}>
                <span className="badge-emoji">{b.emoji}</span>
                <span>{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import type { DayPlan, ExerciseSpec, Phase } from '../types';

export const PROGRAM_START = '2026-07-13';
export const PROGRAM_WEEKS = 9;

interface WeekConfig {
  week: number;
  phase: Phase;
  sessionsPerWeek: 2 | 3 | 4;
  rounds: number;
  squatReps: number;
  pompesReps: number;
  gainageSec: number;
  abdoReps: number;
  footPerf: boolean;
  addUnilateral: boolean;
}

const WEEK_CONFIGS: WeekConfig[] = [
  { week: 1, phase: 'Base', sessionsPerWeek: 3, rounds: 3, squatReps: 12, pompesReps: 7, gainageSec: 35, abdoReps: 15, footPerf: false, addUnilateral: false },
  { week: 2, phase: 'Base', sessionsPerWeek: 3, rounds: 3, squatReps: 14, pompesReps: 8, gainageSec: 40, abdoReps: 17, footPerf: false, addUnilateral: false },
  { week: 3, phase: 'Base', sessionsPerWeek: 4, rounds: 3, squatReps: 15, pompesReps: 9, gainageSec: 40, abdoReps: 18, footPerf: false, addUnilateral: false },
  { week: 4, phase: 'Deload', sessionsPerWeek: 2, rounds: 2, squatReps: 10, pompesReps: 6, gainageSec: 30, abdoReps: 12, footPerf: false, addUnilateral: false },
  { week: 5, phase: 'Base+', sessionsPerWeek: 4, rounds: 3, squatReps: 16, pompesReps: 10, gainageSec: 45, abdoReps: 20, footPerf: false, addUnilateral: true },
  { week: 6, phase: 'Foot perf', sessionsPerWeek: 4, rounds: 4, squatReps: 18, pompesReps: 11, gainageSec: 45, abdoReps: 20, footPerf: true, addUnilateral: true },
  { week: 7, phase: 'Foot perf', sessionsPerWeek: 4, rounds: 4, squatReps: 19, pompesReps: 12, gainageSec: 50, abdoReps: 22, footPerf: true, addUnilateral: true },
  { week: 8, phase: 'Foot perf pic', sessionsPerWeek: 4, rounds: 4, squatReps: 20, pompesReps: 13, gainageSec: 50, abdoReps: 24, footPerf: true, addUnilateral: true },
  { week: 9, phase: 'Consolidation', sessionsPerWeek: 3, rounds: 3, squatReps: 16, pompesReps: 10, gainageSec: 40, abdoReps: 18, footPerf: false, addUnilateral: false },
];

const SESSION_DAY_OFFSETS: Record<number, number[]> = {
  2: [0, 3],
  3: [0, 2, 4],
  4: [0, 2, 4, 6],
};

// Rotation of bonus abs pairs so sessions don't repeat the same combo every time
const BONUS_ABS_ROTATION: ExerciseSpec[][] = [
  [{ id: 'releves_jambes' }, { id: 'bicycle_crunch' }],
  [{ id: 'russian_twist' }, { id: 'dead_bug' }],
  [{ id: 'crunch' }, { id: 'releves_jambes' }],
  [{ id: 'bicycle_crunch' }, { id: 'russian_twist' }],
];

const MAIN_ABDO_ROTATION = ['crunch', 'dead_bug', 'releves_jambes'] as const;
const UNILATERAL_ROTATION = ['fentes', 'pont_fessier', 'fentes_bulgares'] as const;

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function buildSession(cfg: WeekConfig, sessionIndexInWeek: number, globalSessionIndex: number): Pick<DayPlan, 'circuit' | 'bonusAbs' | 'finisher' | 'rounds'> {
  const mainAbdo = MAIN_ABDO_ROTATION[globalSessionIndex % MAIN_ABDO_ROTATION.length];
  const gainageId = cfg.footPerf && sessionIndexInWeek % 2 === 1 ? 'gainage_dynamique' : 'gainage';

  const circuit: ExerciseSpec[] = [
    { id: 'squat', reps: cfg.squatReps },
    { id: 'pompes', reps: cfg.pompesReps },
    { id: gainageId, durationSec: cfg.gainageSec },
    mainAbdo === 'dead_bug' ? { id: mainAbdo, reps: 10, perSide: true } : { id: mainAbdo, reps: cfg.abdoReps },
  ];

  if (cfg.addUnilateral) {
    const move = cfg.footPerf
      ? 'fentes_bulgares'
      : UNILATERAL_ROTATION[globalSessionIndex % 2];
    circuit.push({ id: move, reps: 10, perSide: true });
  }

  const bonusAbs = BONUS_ABS_ROTATION[globalSessionIndex % BONUS_ABS_ROTATION.length].map((spec) =>
    spec.id === 'dead_bug' ? { ...spec, reps: 10, perSide: true } : { ...spec, reps: cfg.abdoReps }
  );

  const finisher: ExerciseSpec[] | undefined = cfg.footPerf
    ? [{ id: 'gainage_lateral', durationSec: Math.round(cfg.gainageSec * 0.6), perSide: true }]
    : undefined;

  return { circuit, bonusAbs, finisher, rounds: cfg.rounds };
}

export function generateProgram(): DayPlan[] {
  const days: DayPlan[] = [];
  let globalSessionIndex = 0;

  WEEK_CONFIGS.forEach((cfg) => {
    const sessionOffsets = new Set(SESSION_DAY_OFFSETS[cfg.sessionsPerWeek]);
    const weekStartDay = (cfg.week - 1) * 7;

    for (let dow = 0; dow < 7; dow++) {
      const date = addDays(PROGRAM_START, weekStartDay + dow);

      if (sessionOffsets.has(dow)) {
        const sessionIndexInWeek = [...sessionOffsets].indexOf(dow);
        const session = buildSession(cfg, sessionIndexInWeek, globalSessionIndex);
        days.push({
          date,
          week: cfg.week,
          dayOfWeek: dow,
          type: 'seance',
          phase: cfg.phase,
          ...session,
        });
        globalSessionIndex++;
      } else {
        days.push({
          date,
          week: cfg.week,
          dayOfWeek: dow,
          type: 'repos',
          phase: cfg.phase,
        });
      }
    }
  });

  return days;
}

export function getProgramEnd(): string {
  return addDays(PROGRAM_START, PROGRAM_WEEKS * 7 - 1);
}

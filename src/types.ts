export type ExerciseId =
  | 'squat'
  | 'pompes'
  | 'pompes_genoux'
  | 'gainage'
  | 'gainage_lateral'
  | 'gainage_dynamique'
  | 'pont_fessier'
  | 'fentes'
  | 'fentes_bulgares'
  | 'releves_jambes'
  | 'bicycle_crunch'
  | 'russian_twist'
  | 'dead_bug'
  | 'crunch'
  | 'mobilite';

export type ExerciseCategory = 'jambes' | 'haut_du_corps' | 'gainage' | 'abdos' | 'mobilite';

export interface Exercise {
  id: ExerciseId;
  name: string;
  category: ExerciseCategory;
  description: string;
  youtubeUrl: string;
}

export interface ExerciseSpec {
  id: ExerciseId;
  reps?: number;
  durationSec?: number;
  perSide?: boolean;
}

export type Phase = 'Base' | 'Deload' | 'Base+' | 'Foot perf' | 'Foot perf pic' | 'Consolidation';

export type DayStatus = 'done' | 'foot' | 'missed' | 'rest' | 'upcoming';

export interface DayPlan {
  date: string; // ISO yyyy-mm-dd
  week: number; // 1-9
  dayOfWeek: number; // 0-6, offset within the 9-week program
  type: 'seance' | 'repos';
  phase: Phase;
  rounds?: number;
  circuit?: ExerciseSpec[];
  bonusAbs?: ExerciseSpec[];
  finisher?: ExerciseSpec[];
}

export interface DayLogEntry {
  status: DayStatus;
  loggedAt: string;
}

export type DayLog = Record<string, DayLogEntry>;

/**
 * Supabase row shapes for Ironman / training tables (subset).
 * Regenerate when schema changes.
 */

export type SportType =
  | "swim"
  | "bike"
  | "run"
  | "strength"
  | "mobility"
  | "rest";

export type WorkoutStatus = "planned" | "completed" | "skipped";

export type TrainingPhase = "base" | "build" | "peak" | "taper" | "recovery";

export type CheckinStatus =
  | "feeling_great"
  | "tired"
  | "sore"
  | "stressed"
  | "sick"
  | "minor_pain"
  | "need_rest"
  | "motivated"
  | "low_motivation";

export interface Profile {
  id: string;
  display_name: string | null;
  timezone: string | null;
  unit_system: string | null;
  current_training_phase: string | null;
  active_race_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Race {
  id: string;
  user_id: string;
  name: string;
  race_date: string;
  location: string | null;
  travel_start: string | null;
  travel_end: string | null;
  taper_start: string | null;
  current_phase: string | null;
  milestones: unknown;
  long_workout_goals: string | null;
  gear_deadlines: string | null;
  travel_notes: string | null;
  morning_of_notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workout {
  id: string;
  user_id: string;
  training_week_id: string | null;
  sport_type: SportType;
  scheduled_date: string;
  start_time: string | null;
  status: WorkoutStatus;
  planned_duration_minutes: number | null;
  planned_distance_km: number | null;
  planned_intensity: string | null;
  planned_rpe: number | null;
  actual_duration_minutes: number | null;
  actual_distance_km: number | null;
  actual_intensity: string | null;
  actual_rpe: number | null;
  avg_heart_rate: number | null;
  avg_pace_sec_per_km: number | null;
  avg_speed_kmh: number | null;
  avg_power_watts: number | null;
  how_felt: string | null;
  pain_injury_notes: string | null;
  lessons_learned: string | null;
  notes: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

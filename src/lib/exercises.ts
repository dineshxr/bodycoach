// Built-in exercise library — a curated subset of the 30 most-used lifts.
// Tagged with primary muscle group + category for filtering. IDs are stable
// slugs so workouts can reference them across sessions.

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'arms'
  | 'legs'
  | 'core'
  | 'fullbody';

export type ExerciseCategory = 'barbell' | 'dumbbell' | 'machine' | 'bodyweight' | 'cable';

export type Exercise = {
  id: string;
  name: string;
  muscle: MuscleGroup;
  category: ExerciseCategory;
};

export const EXERCISES: Exercise[] = [
  // Chest
  { id: 'bench-press',         name: 'Bench Press',          muscle: 'chest',     category: 'barbell' },
  { id: 'incline-bench',       name: 'Incline Bench Press',  muscle: 'chest',     category: 'barbell' },
  { id: 'db-bench',            name: 'Dumbbell Bench Press', muscle: 'chest',     category: 'dumbbell' },
  { id: 'pushup',              name: 'Push-up',              muscle: 'chest',     category: 'bodyweight' },
  { id: 'cable-fly',           name: 'Cable Fly',            muscle: 'chest',     category: 'cable' },

  // Back
  { id: 'deadlift',            name: 'Deadlift',             muscle: 'back',      category: 'barbell' },
  { id: 'barbell-row',         name: 'Barbell Row',          muscle: 'back',      category: 'barbell' },
  { id: 'pullup',              name: 'Pull-up',              muscle: 'back',      category: 'bodyweight' },
  { id: 'lat-pulldown',        name: 'Lat Pulldown',         muscle: 'back',      category: 'machine' },
  { id: 'seated-row',          name: 'Seated Cable Row',     muscle: 'back',      category: 'cable' },

  // Shoulders
  { id: 'overhead-press',      name: 'Overhead Press',       muscle: 'shoulders', category: 'barbell' },
  { id: 'db-shoulder-press',   name: 'Dumbbell Shoulder Press', muscle: 'shoulders', category: 'dumbbell' },
  { id: 'lateral-raise',       name: 'Lateral Raise',        muscle: 'shoulders', category: 'dumbbell' },
  { id: 'face-pull',           name: 'Face Pull',            muscle: 'shoulders', category: 'cable' },

  // Arms
  { id: 'barbell-curl',        name: 'Barbell Curl',         muscle: 'arms',      category: 'barbell' },
  { id: 'db-curl',             name: 'Dumbbell Curl',        muscle: 'arms',      category: 'dumbbell' },
  { id: 'tricep-pushdown',     name: 'Tricep Pushdown',      muscle: 'arms',      category: 'cable' },
  { id: 'skull-crusher',       name: 'Skull Crusher',        muscle: 'arms',      category: 'barbell' },
  { id: 'hammer-curl',         name: 'Hammer Curl',          muscle: 'arms',      category: 'dumbbell' },

  // Legs
  { id: 'squat',               name: 'Back Squat',           muscle: 'legs',      category: 'barbell' },
  { id: 'front-squat',         name: 'Front Squat',          muscle: 'legs',      category: 'barbell' },
  { id: 'leg-press',           name: 'Leg Press',            muscle: 'legs',      category: 'machine' },
  { id: 'romanian-deadlift',   name: 'Romanian Deadlift',    muscle: 'legs',      category: 'barbell' },
  { id: 'lunge',               name: 'Walking Lunge',        muscle: 'legs',      category: 'dumbbell' },
  { id: 'leg-curl',            name: 'Hamstring Curl',       muscle: 'legs',      category: 'machine' },
  { id: 'calf-raise',          name: 'Calf Raise',           muscle: 'legs',      category: 'machine' },

  // Core
  { id: 'plank',               name: 'Plank',                muscle: 'core',      category: 'bodyweight' },
  { id: 'hanging-leg-raise',   name: 'Hanging Leg Raise',    muscle: 'core',      category: 'bodyweight' },
  { id: 'cable-crunch',        name: 'Cable Crunch',         muscle: 'core',      category: 'cable' },

  // Full body
  { id: 'clean',               name: 'Power Clean',          muscle: 'fullbody',  category: 'barbell' },
];

export const EXERCISES_BY_ID: Record<string, Exercise> = Object.fromEntries(
  EXERCISES.map((e) => [e.id, e])
);

export const MUSCLE_LABELS: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  shoulders: 'Shoulders',
  arms: 'Arms',
  legs: 'Legs',
  core: 'Core',
  fullbody: 'Full Body',
};

export const MUSCLE_TINTS: Record<MuscleGroup, { bg: string; ink: string }> = {
  chest:     { bg: '#F6DCCC', ink: '#7A4423' },
  back:      { bg: '#D4E5ED', ink: '#264E66' },
  shoulders: { bg: '#EBE1F4', ink: '#4B2E78' },
  arms:      { bg: '#F3DBDA', ink: '#7E2C2C' },
  legs:      { bg: '#D9EEE7', ink: '#1F5A47' },
  core:      { bg: '#F6F1B8', ink: '#5F5300' },
  fullbody:  { bg: '#F0E7D8', ink: '#5F4B25' },
};

export const exerciseDatabase = [
  // Chest
  { name: 'Bench Press', muscle_group: 'chest', equipment: 'barbell', emoji: '🏋️', sets: 4, reps: 10 },
  { name: 'Incline Dumbbell Press', muscle_group: 'chest', equipment: 'dumbbells', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Push-ups', muscle_group: 'chest', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 15 },
  { name: 'Cable Flyes', muscle_group: 'chest', equipment: 'cable', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Dumbbell Flyes', muscle_group: 'chest', equipment: 'dumbbells', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Decline Bench Press', muscle_group: 'chest', equipment: 'barbell', emoji: '🏋️', sets: 3, reps: 10 },
  // Back
  { name: 'Pull-ups', muscle_group: 'back', equipment: 'bodyweight', emoji: '🧗', sets: 4, reps: 8 },
  { name: 'Barbell Rows', muscle_group: 'back', equipment: 'barbell', emoji: '🏋️', sets: 4, reps: 10 },
  { name: 'Lat Pulldown', muscle_group: 'back', equipment: 'cable', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Seated Cable Row', muscle_group: 'back', equipment: 'cable', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Deadlift', muscle_group: 'back', equipment: 'barbell', emoji: '🏋️', sets: 4, reps: 6 },
  { name: 'T-Bar Row', muscle_group: 'back', equipment: 'barbell', emoji: '🏋️', sets: 3, reps: 10 },
  // Legs
  { name: 'Barbell Squat', muscle_group: 'legs', equipment: 'barbell', emoji: '🦵', sets: 4, reps: 10 },
  { name: 'Leg Press', muscle_group: 'legs', equipment: 'machine', emoji: '🦵', sets: 4, reps: 12 },
  { name: 'Lunges', muscle_group: 'legs', equipment: 'dumbbells', emoji: '🦵', sets: 3, reps: 12 },
  { name: 'Leg Curl', muscle_group: 'legs', equipment: 'machine', emoji: '🦵', sets: 3, reps: 12 },
  { name: 'Leg Extension', muscle_group: 'legs', equipment: 'machine', emoji: '🦵', sets: 3, reps: 12 },
  { name: 'Calf Raises', muscle_group: 'legs', equipment: 'machine', emoji: '🦵', sets: 4, reps: 15 },
  // Shoulders
  { name: 'Overhead Press', muscle_group: 'shoulders', equipment: 'barbell', emoji: '🏋️', sets: 4, reps: 10 },
  { name: 'Lateral Raises', muscle_group: 'shoulders', equipment: 'dumbbells', emoji: '🏋️', sets: 3, reps: 15 },
  { name: 'Front Raises', muscle_group: 'shoulders', equipment: 'dumbbells', emoji: '🏋️', sets: 3, reps: 12 },
  { name: 'Face Pulls', muscle_group: 'shoulders', equipment: 'cable', emoji: '🏋️', sets: 3, reps: 15 },
  { name: 'Arnold Press', muscle_group: 'shoulders', equipment: 'dumbbells', emoji: '🏋️', sets: 3, reps: 10 },
  // Biceps
  { name: 'Barbell Curls', muscle_group: 'biceps', equipment: 'barbell', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Dumbbell Curls', muscle_group: 'biceps', equipment: 'dumbbells', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Hammer Curls', muscle_group: 'biceps', equipment: 'dumbbells', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Preacher Curls', muscle_group: 'biceps', equipment: 'barbell', emoji: '💪', sets: 3, reps: 10 },
  // Triceps
  { name: 'Tricep Pushdown', muscle_group: 'triceps', equipment: 'cable', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Skull Crushers', muscle_group: 'triceps', equipment: 'barbell', emoji: '💪', sets: 3, reps: 10 },
  { name: 'Dips', muscle_group: 'triceps', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Overhead Tricep Extension', muscle_group: 'triceps', equipment: 'dumbbells', emoji: '💪', sets: 3, reps: 12 },
  // Core
  { name: 'Plank', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 60 },
  { name: 'Crunches', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 20 },
  { name: 'Russian Twists', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 20 },
  { name: 'Leg Raises', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 15 },
  { name: 'Mountain Climbers', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 20 },
  // Glutes
  { name: 'Hip Thrusts', muscle_group: 'glutes', equipment: 'barbell', emoji: '🍑', sets: 4, reps: 12 },
  { name: 'Glute Bridges', muscle_group: 'glutes', equipment: 'bodyweight', emoji: '🍑', sets: 3, reps: 15 },
  { name: 'Cable Kickbacks', muscle_group: 'glutes', equipment: 'cable', emoji: '🍑', sets: 3, reps: 12 },
  { name: 'Bulgarian Split Squats', muscle_group: 'glutes', equipment: 'dumbbells', emoji: '🍑', sets: 3, reps: 10 },
];

// Additional bodyweight-only exercises for home workouts
export const homeExercises = [
  { name: 'Pike Push-ups', muscle_group: 'shoulders', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 12 },
  { name: 'Diamond Push-ups', muscle_group: 'triceps', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 10 },
  { name: 'Wide Push-ups', muscle_group: 'chest', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 15 },
  { name: 'Inverted Rows', muscle_group: 'back', equipment: 'bodyweight', emoji: '🧗', sets: 3, reps: 12 },
  { name: 'Bodyweight Squats', muscle_group: 'legs', equipment: 'bodyweight', emoji: '🦵', sets: 4, reps: 20 },
  { name: 'Jump Squats', muscle_group: 'legs', equipment: 'bodyweight', emoji: '🦵', sets: 3, reps: 15 },
  { name: 'Reverse Lunges', muscle_group: 'legs', equipment: 'bodyweight', emoji: '🦵', sets: 3, reps: 12 },
  { name: 'Single Leg Glute Bridge', muscle_group: 'glutes', equipment: 'bodyweight', emoji: '🍑', sets: 3, reps: 15 },
  { name: 'Donkey Kicks', muscle_group: 'glutes', equipment: 'bodyweight', emoji: '🍑', sets: 3, reps: 15 },
  { name: 'Isometric Bicep Hold', muscle_group: 'biceps', equipment: 'bodyweight', emoji: '💪', sets: 3, reps: 30 },
  { name: 'Bear Crawl', muscle_group: 'core', equipment: 'bodyweight', emoji: '🧘', sets: 3, reps: 20 },
  { name: 'Superman Hold', muscle_group: 'back', equipment: 'bodyweight', emoji: '🧗', sets: 3, reps: 15 },
];

export const muscleGroups = ['chest', 'back', 'legs', 'shoulders', 'biceps', 'triceps', 'core', 'glutes'];

export const workoutTemplates = [
  {
    name: 'Push Day',
    type: 'Push/Pull/Legs',
    muscles: ['chest', 'shoulders', 'triceps'],
    exercises: ['Bench Press', 'Incline Dumbbell Press', 'Overhead Press', 'Lateral Raises', 'Tricep Pushdown', 'Skull Crushers'],
  },
  {
    name: 'Pull Day',
    type: 'Push/Pull/Legs',
    muscles: ['back', 'biceps'],
    exercises: ['Pull-ups', 'Barbell Rows', 'Lat Pulldown', 'Seated Cable Row', 'Barbell Curls', 'Hammer Curls'],
  },
  {
    name: 'Leg Day',
    type: 'Push/Pull/Legs',
    muscles: ['legs', 'glutes'],
    exercises: ['Barbell Squat', 'Leg Press', 'Lunges', 'Leg Curl', 'Hip Thrusts', 'Calf Raises'],
  },
  {
    name: 'Upper Body',
    type: 'Upper/Lower',
    muscles: ['chest', 'back', 'shoulders'],
    exercises: ['Bench Press', 'Barbell Rows', 'Overhead Press', 'Pull-ups', 'Dumbbell Curls', 'Tricep Pushdown'],
  },
  {
    name: 'Lower Body',
    type: 'Upper/Lower',
    muscles: ['legs', 'glutes', 'core'],
    exercises: ['Barbell Squat', 'Deadlift', 'Leg Press', 'Hip Thrusts', 'Calf Raises', 'Plank'],
  },
  {
    name: 'Full Body',
    type: 'Full Body',
    muscles: ['chest', 'back', 'legs', 'shoulders'],
    exercises: ['Bench Press', 'Pull-ups', 'Barbell Squat', 'Overhead Press', 'Barbell Rows', 'Plank'],
  },
  // Home workout templates (bodyweight only)
  {
    name: 'Push Day (Home)',
    type: 'Push/Pull/Legs',
    muscles: ['chest', 'shoulders', 'triceps'],
    location: 'Home',
    exercises: ['Push-ups', 'Wide Push-ups', 'Pike Push-ups', 'Diamond Push-ups', 'Dips', 'Mountain Climbers'],
  },
  {
    name: 'Pull Day (Home)',
    type: 'Push/Pull/Legs',
    muscles: ['back', 'biceps'],
    location: 'Home',
    exercises: ['Pull-ups', 'Inverted Rows', 'Superman Hold', 'Isometric Bicep Hold', 'Hammer Curls', 'Russian Twists'],
  },
  {
    name: 'Leg Day (Home)',
    type: 'Push/Pull/Legs',
    muscles: ['legs', 'glutes'],
    location: 'Home',
    exercises: ['Bodyweight Squats', 'Jump Squats', 'Reverse Lunges', 'Single Leg Glute Bridge', 'Glute Bridges', 'Donkey Kicks'],
  },
  {
    name: 'Upper Body (Home)',
    type: 'Upper/Lower',
    muscles: ['chest', 'back', 'shoulders'],
    location: 'Home',
    exercises: ['Push-ups', 'Pull-ups', 'Pike Push-ups', 'Inverted Rows', 'Diamond Push-ups', 'Superman Hold'],
  },
  {
    name: 'Lower Body (Home)',
    type: 'Upper/Lower',
    muscles: ['legs', 'glutes', 'core'],
    location: 'Home',
    exercises: ['Bodyweight Squats', 'Jump Squats', 'Reverse Lunges', 'Glute Bridges', 'Donkey Kicks', 'Plank'],
  },
  {
    name: 'Full Body (Home)',
    type: 'Full Body',
    muscles: ['chest', 'back', 'legs', 'shoulders'],
    location: 'Home',
    exercises: ['Push-ups', 'Pull-ups', 'Bodyweight Squats', 'Pike Push-ups', 'Glute Bridges', 'Plank'],
  },
];

export const sports = [
  { name: 'Basketball', emoji: '🏀', caloriesPerMinute: { low: 5, moderate: 8, high: 12 } },
  { name: 'Football', emoji: '⚽', caloriesPerMinute: { low: 5, moderate: 7, high: 10 } },
  { name: 'Handball', emoji: '🤾', caloriesPerMinute: { low: 5, moderate: 8, high: 12 } },
  { name: 'Volleyball', emoji: '🏐', caloriesPerMinute: { low: 3, moderate: 5, high: 8 } },
  { name: 'Swimming', emoji: '🏊', caloriesPerMinute: { low: 5, moderate: 8, high: 11 } },
  { name: 'Water Polo', emoji: '🤽', caloriesPerMinute: { low: 6, moderate: 9, high: 13 } },
  { name: 'Pilates', emoji: '🧘', caloriesPerMinute: { low: 3, moderate: 5, high: 7 } },
  { name: 'Running', emoji: '🏃', caloriesPerMinute: { low: 6, moderate: 9, high: 13 } },
  { name: 'Cycling', emoji: '🚴', caloriesPerMinute: { low: 4, moderate: 7, high: 10 } },
];
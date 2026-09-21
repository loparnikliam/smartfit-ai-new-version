// ─────────────────────────────────────────────────────────────────────────────
// wger Muscle Data — static, anatomy-accurate muscle definitions
//
// Uses wger's official muscle IDs and SVG image URLs.
// This eliminates API latency and gives 100% accurate rendering.
//
// Muscle IDs from https://wger.de/api/v2/muscle/
// SVG URLs follow pattern: https://wger.de/static/images/muscles/main/muscle-{id}.*.svg
// ─────────────────────────────────────────────────────────────────────────────

// All wger muscles with their SVG URLs
export const MUSCLES = {
  biceps:     { id: 1,  name: 'Biceps',    is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-1.8790f8a0b3b9.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-1.e08c58a194b9.svg' },
  shoulders:  { id: 2,  name: 'Shoulders', is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-2.e1e1205a3202.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-2.74ea636ad97b.svg' },
  serratus:   { id: 3,  name: 'Serratus',  is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-3.356ffc861a30.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-3.4c09bf907827.svg' },
  chest:      { id: 4,  name: 'Chest',     is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-4.c9fa9a228bc8.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-4.955e74ea6083.svg' },
  triceps:    { id: 5,  name: 'Triceps',   is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-5.8a2b934b5486.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-5.68eb84d675a5.svg' },
  abs:        { id: 6,  name: 'Abs',       is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-6.592f938fa8c7.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-6.370f77c2860e.svg' },
  calves:     { id: 7,  name: 'Calves',    is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-7.edbd8c381b0c.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-7.2f836b0cd383.svg' },
  glutes:     { id: 8,  name: 'Glutes',    is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-8.fbdfb46f3bc0.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-8.605e4e1a0277.svg' },
  traps:      { id: 9,  name: 'Traps',     is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-9.b491050a7108.svg',    image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-9.be1b5e41906b.svg' },
  quads:      { id: 10, name: 'Quads',     is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-10.b1445ea1acf6.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-10.55e36d852778.svg' },
  hamstrings: { id: 11, name: 'Hamstrings',is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-11.54ef31755917.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-11.a2bc76fe157a.svg' },
  lats:       { id: 12, name: 'Lats',      is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-12.6a5de7a0e373.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-12.974a8c6def63.svg' },
  brachialis: { id: 13, name: 'Brachialis',is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-13.3fd85231b089.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-13.0a7e5d52821b.svg' },
  obliques:   { id: 14, name: 'Obliques',  is_front: true,  image_url_main: 'https://wger.de/static/images/muscles/main/muscle-14.153978038d0b.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-14.afd582849ae9.svg' },
  soleus:     { id: 15, name: 'Soleus',    is_front: false, image_url_main: 'https://wger.de/static/images/muscles/main/muscle-15.ae8e305fc9e4.svg',   image_url_secondary: 'https://wger.de/static/images/muscles/secondary/muscle-15.9bdd8751b3e7.svg' },
};

const M = MUSCLES; // shorthand

// ─────────────────────────────────────────────────────────────────────────────
// Per-exercise muscle data
// muscles         = primary (highlighted red)
// muscles_secondary = secondary (highlighted orange)
// ─────────────────────────────────────────────────────────────────────────────
export const EXERCISE_MUSCLES = {
  // ── CHEST ─────────────────────────────────────────────────────────────────
  'Bench Press':            { muscles: [M.chest],          muscles_secondary: [M.shoulders, M.triceps] },
  'Incline Dumbbell Press': { muscles: [M.chest],          muscles_secondary: [M.shoulders, M.triceps] },
  'Push-ups':               { muscles: [M.chest],          muscles_secondary: [M.triceps, M.shoulders] },
  'Cable Flyes':            { muscles: [M.chest],          muscles_secondary: [M.shoulders] },
  'Dumbbell Flyes':         { muscles: [M.chest],          muscles_secondary: [M.shoulders] },
  'Decline Bench Press':    { muscles: [M.chest],          muscles_secondary: [M.triceps, M.shoulders] },

  // ── BACK ──────────────────────────────────────────────────────────────────
  'Pull-ups':               { muscles: [M.lats],           muscles_secondary: [M.biceps, M.traps] },
  'Barbell Rows':           { muscles: [M.lats, M.traps],  muscles_secondary: [M.biceps, M.shoulders] },
  'Lat Pulldown':           { muscles: [M.lats],           muscles_secondary: [M.biceps] },
  'Seated Cable Row':       { muscles: [M.lats, M.traps],  muscles_secondary: [M.biceps] },
  'Deadlift':               { muscles: [M.lats, M.traps, M.hamstrings], muscles_secondary: [M.glutes, M.quads, M.abs] },
  'T-Bar Row':              { muscles: [M.lats, M.traps],  muscles_secondary: [M.biceps] },

  // ── LEGS ──────────────────────────────────────────────────────────────────
  'Barbell Squat':          { muscles: [M.quads],          muscles_secondary: [M.glutes, M.hamstrings] },
  'Leg Press':              { muscles: [M.quads],          muscles_secondary: [M.glutes] },
  'Lunges':                 { muscles: [M.quads],          muscles_secondary: [M.glutes, M.hamstrings] },
  'Leg Curl':               { muscles: [M.hamstrings],     muscles_secondary: [M.calves] },
  'Leg Extension':          { muscles: [M.quads],          muscles_secondary: [] },
  'Calf Raises':            { muscles: [M.calves, M.soleus], muscles_secondary: [] },

  // ── SHOULDERS ─────────────────────────────────────────────────────────────
  'Overhead Press':         { muscles: [M.shoulders],      muscles_secondary: [M.triceps, M.traps] },
  'Lateral Raises':         { muscles: [M.shoulders],      muscles_secondary: [] },
  'Front Raises':           { muscles: [M.shoulders],      muscles_secondary: [] },
  'Face Pulls':             { muscles: [M.shoulders, M.traps], muscles_secondary: [] },
  'Arnold Press':           { muscles: [M.shoulders],      muscles_secondary: [M.triceps] },

  // ── BICEPS ────────────────────────────────────────────────────────────────
  'Barbell Curls':          { muscles: [M.biceps],         muscles_secondary: [M.brachialis] },
  'Dumbbell Curls':         { muscles: [M.biceps],         muscles_secondary: [M.brachialis] },
  'Hammer Curls':           { muscles: [M.biceps, M.brachialis], muscles_secondary: [] },
  'Preacher Curls':         { muscles: [M.biceps],         muscles_secondary: [] },

  // ── TRICEPS ───────────────────────────────────────────────────────────────
  'Tricep Pushdown':          { muscles: [M.triceps],      muscles_secondary: [] },
  'Skull Crushers':           { muscles: [M.triceps],      muscles_secondary: [] },
  'Dips':                     { muscles: [M.triceps],      muscles_secondary: [M.chest, M.shoulders] },
  'Overhead Tricep Extension':{ muscles: [M.triceps],      muscles_secondary: [] },

  // ── CORE ──────────────────────────────────────────────────────────────────
  'Plank':              { muscles: [M.abs],                muscles_secondary: [M.shoulders, M.glutes] },
  'Crunches':           { muscles: [M.abs],                muscles_secondary: [] },
  'Russian Twists':     { muscles: [M.obliques, M.abs],    muscles_secondary: [] },
  'Leg Raises':         { muscles: [M.abs],                muscles_secondary: [M.quads] },
  'Mountain Climbers':  { muscles: [M.abs, M.shoulders],   muscles_secondary: [M.quads, M.glutes] },

  // ── GLUTES ────────────────────────────────────────────────────────────────
  'Hip Thrusts':           { muscles: [M.glutes],          muscles_secondary: [M.hamstrings] },
  'Glute Bridges':         { muscles: [M.glutes],          muscles_secondary: [M.abs] },
  'Cable Kickbacks':       { muscles: [M.glutes],          muscles_secondary: [] },
  'Bulgarian Split Squats':{ muscles: [M.glutes, M.quads], muscles_secondary: [M.hamstrings] },
};

// wger official body base SVGs
export const WGER_BODY_FRONT = 'https://wger.de/static/images/muscles/muscular_system_front.svg';
export const WGER_BODY_BACK  = 'https://wger.de/static/images/muscles/muscular_system_back.svg';
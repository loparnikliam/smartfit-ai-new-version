/**
 * useWorkoutPrefs — persist workout setup preferences per workout name.
 * Uses localStorage with key: `workout_prefs_<workoutKey>`
 */

const STORAGE_PREFIX = 'workout_prefs_';

function storageKey(workoutName) {
  return STORAGE_PREFIX + (workoutName || 'default').toLowerCase().replace(/\s+/g, '_');
}

export function getWorkoutPrefs(workoutName) {
  try {
    const raw = localStorage.getItem(storageKey(workoutName));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveWorkoutPrefs(workoutName, prefs) {
  try {
    localStorage.setItem(storageKey(workoutName), JSON.stringify(prefs));
  } catch {}
}

export function clearWorkoutPrefs(workoutName) {
  try {
    localStorage.removeItem(storageKey(workoutName));
  } catch {}
}

export function getAllSavedWorkoutPrefs() {
  const results = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(STORAGE_PREFIX)) {
        const name = key.replace(STORAGE_PREFIX, '').replace(/_/g, ' ');
        const prefs = JSON.parse(localStorage.getItem(key));
        results.push({ name, prefs });
      }
    }
  } catch {}
  return results;
}
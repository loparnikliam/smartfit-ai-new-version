import React, { useState } from 'react';
import { Minus, Plus, Zap, BookmarkCheck } from 'lucide-react';
import { getWorkoutPrefs, saveWorkoutPrefs } from '@/hooks/useWorkoutPrefs';
import { useLanguage } from '@/lib/LanguageContext';

function Stepper({ value, onChange, min = 1, max = 99 }) {
  return (
    <div className="flex items-center gap-3">
      <button
        onClick={() => onChange(Math.max(min, value - 1))}
        className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="text-2xl font-bold w-10 text-center">{value}</span>
      <button
        onClick={() => onChange(Math.min(max, value + 1))}
        className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export default function WorkoutSetupScreen({ exercises, workoutName, onStart, onCancel, userWeight = 75 }) {
  const { t } = useLanguage();
  const saved = getWorkoutPrefs(workoutName);

  const [sets, setSets] = useState(saved?.sets ?? 3);
  const [reps, setReps] = useState(saved?.reps ?? 10);
  const [rest, setRest] = useState(saved?.rest ?? 60);
  const [savePrefs, setSavePrefs] = useState(!!saved); // pre-check if already saved

  const handleStart = () => {
    if (savePrefs) {
      saveWorkoutPrefs(workoutName, { sets, reps, rest });
    }
    onStart({ sets, reps, rest });
  };

  return (
    <div className="fixed inset-0 z-40 bg-background flex flex-col">
      <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-border">
        <div>
          <h2 className="text-xl font-bold">{t.workoutSetup}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {workoutName ? workoutName : `${exercises.length} exercises`}
          </p>
        </div>
        <button onClick={onCancel} className="text-sm text-muted-foreground underline">{t.cancel}</button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">
        {/* Saved prefs badge */}
        {saved && (
          <div className="flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-xl px-4 py-2.5">
            <BookmarkCheck className="h-4 w-4 text-emerald-600 flex-shrink-0" />
            <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">{t.loadedSavedSettings}</p>
          </div>
        )}

        {/* Global defaults */}
        <div className="bg-card border border-border rounded-2xl p-5 space-y-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.defaultValues}</p>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.sets}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t.perExercise}</p>
            </div>
            <Stepper value={sets} onChange={setSets} min={1} max={10} />
          </div>

          <div className="border-t border-border" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.reps}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t.perSet}</p>
            </div>
            <Stepper value={reps} onChange={setReps} min={1} max={50} />
          </div>

          <div className="border-t border-border" />

          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t.restLabel}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{t.betweenSets}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setRest(r => Math.max(15, r - 15))}
                className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-2xl font-bold w-16 text-center">{rest}s</span>
              <button
                onClick={() => setRest(r => Math.min(300, r + 15))}
                className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Save preference checkbox */}
        <button
          onClick={() => setSavePrefs(v => !v)}
          className="flex items-center gap-3 w-full text-left"
        >
          <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-all ${
            savePrefs ? 'bg-foreground border-foreground' : 'border-border'
          }`}>
            {savePrefs && <svg viewBox="0 0 10 8" className="w-3 h-3 text-background fill-none stroke-current stroke-2"><polyline points="1 4 4 7 9 1"/></svg>}
          </div>
          <div>
            <p className="text-sm font-medium">{t.saveSettingsFuture}</p>
            <p className="text-xs text-muted-foreground">{t.autoFillNextTime}</p>
          </div>
        </button>

        {/* Exercise preview */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">{t.exercisesLabel}</p>
          <div className="space-y-2">
            {exercises.map((ex, i) => (
              <div key={i} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3">
                <span className="text-sm font-medium">{ex.name}</span>
                <span className="text-xs text-muted-foreground">{sets} × {reps}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="px-5 pt-4 border-t border-border" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom) + 64px)' }}>
        <button
          onClick={handleStart}
          className="w-full bg-foreground text-background h-14 rounded-2xl font-bold text-base flex items-center justify-center gap-2"
        >
          <Zap className="h-5 w-5" />
          {t.startWorkout}
        </button>
      </div>
    </div>
  );
}
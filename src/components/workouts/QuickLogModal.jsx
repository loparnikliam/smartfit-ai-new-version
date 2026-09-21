import React, { useState } from 'react';
import { X, Zap, Loader2, Minus, Plus } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

// ── Calorie estimation (same formula as WorkoutSummary) ───────────────────────
function estimateCalories(exerciseCount, sets, reps, userWeight, intensityKey) {
  const totalReps = exerciseCount * sets * reps;
  const repFactor = totalReps / 180;
  const weightFactor = (userWeight || 70) / 70;
  const intensityFactor = intensityKey === 'easy' ? 0.85 : intensityKey === 'hard' ? 1.15 : 1.0;
  const raw = 300 * repFactor * weightFactor * intensityFactor;
  return Math.round(Math.min(700, Math.max(0, raw)));
}

// ── Duration estimation ───────────────────────────────────────────────────────
const REST_SECONDS = { easy: 60, normal: 90, hard: 120 };

function estimateDuration(exerciseCount, sets, reps, intensityKey) {
  const restSecs = REST_SECONDS[intensityKey] || 90;
  const workTime = sets * reps * 3;
  const restTime = (sets - 1) * restSecs;
  return Math.max(1, Math.round((exerciseCount * (workTime + restTime)) / 60));
}

const INTENSITIES = [
  { key: 'easy',   label: 'Low',    emoji: '😌', desc: 'Light effort, easy pace' },
  { key: 'normal', label: 'Medium', emoji: '💪', desc: 'Moderate effort, steady pace' },
  { key: 'hard',   label: 'High',   emoji: '🔥', desc: 'Hard effort, pushed limits' },
];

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

export default function QuickLogModal({ workoutName, workoutType, exercises = [], userWeight = 70, isCustom, onConfirm, onClose }) {
  const { t } = useLanguage();
  const isCustomWorkout = isCustom === true || workoutType === 'custom';
  const exerciseCount = exercises.length > 0 ? exercises.length : 6;

  // Step 1: sets/reps (only for custom workouts), Step 2: intensity
  const [step, setStep] = useState(isCustomWorkout ? 'volume' : 'intensity');
  const [sets, setSets] = useState(3);
  const [reps, setReps] = useState(10);
  const [intensity, setIntensity] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [calories, setCalories] = useState(0);
  const [loggedDuration, setLoggedDuration] = useState(0);

  const getCalories = (intensityKey) =>
    isCustomWorkout
      ? estimateCalories(exerciseCount, sets, reps, userWeight, intensityKey)
      : estimateCalories(exerciseCount, 3, 10, userWeight, intensityKey);

  const getDuration = (intensityKey) =>
    isCustomWorkout
      ? estimateDuration(exerciseCount, sets, reps, intensityKey)
      : 45;

  const handleLog = async () => {
    if (!intensity) return;
    const cal = getCalories(intensity);
    const dur = getDuration(intensity);
    setCalories(cal);
    setLoggedDuration(dur);
    setLoading(true);
    await onConfirm({ intensity, calories: cal, duration: dur });
    setLoading(false);
    setDone(true);
  };

  return (
    <div onClick={onClose} className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center">
      <div
        onClick={e => e.stopPropagation()}
        className="bg-card w-full max-w-sm rounded-t-3xl p-6"
        style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 72px)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-amber-500" />
            <span className="font-bold text-base">{t.quickLog || 'Quick Log'}</span>
          </div>
          <button onClick={onClose} className="text-muted-foreground p-1">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="text-sm text-muted-foreground mb-5">{workoutName}</p>

        {done ? (
          <div className="flex flex-col items-center gap-4 py-4 text-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center text-3xl">✅</div>
            <div>
              <p className="text-lg font-bold">{t.workoutLogged || 'Workout Logged!'}</p>
              <p className="text-sm text-muted-foreground mt-1">~{calories} kcal · {loggedDuration} min</p>
            </div>
            <button onClick={onClose} className="w-full bg-foreground text-background py-3 rounded-2xl text-sm font-semibold mt-2">
              {t.done || 'Done'}
            </button>
          </div>

        ) : step === 'volume' ? (
          <>
            <p className="text-sm font-semibold mb-4">{t.howManySetsReps || 'How many sets & reps did you do?'}</p>
            <div className="bg-muted/40 border border-border rounded-2xl p-5 space-y-5 mb-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.defaultValues || 'Default Values'}</p>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{t.sets || 'Sets'}</p>
                  <p className="text-xs text-muted-foreground">{t.perExercise || 'Per exercise'}</p>
                </div>
                <Stepper value={sets} onChange={setSets} min={1} max={10} />
              </div>

              <div className="border-t border-border" />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{t.reps || 'Reps'}</p>
                  <p className="text-xs text-muted-foreground">{t.perSet || 'Per set'}</p>
                </div>
                <Stepper value={reps} onChange={setReps} min={1} max={50} />
              </div>
            </div>

            <button
              onClick={() => setStep('intensity')}
              className="w-full bg-foreground text-background py-3.5 rounded-2xl text-sm font-semibold"
            >
              {t.next || 'Next'} →
            </button>
          </>

        ) : (
          <>
            <p className="text-sm font-semibold mb-3">{t.howIntenseWorkout || 'How intense was your workout?'}</p>

            <div className="space-y-2 mb-5">
              {INTENSITIES.map(({ key, label, emoji, desc }) => (
                <button
                  key={key}
                  onClick={() => setIntensity(key)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl border-2 transition-all text-left ${
                    intensity === key ? 'border-foreground bg-foreground/5' : 'border-border bg-muted/30'
                  }`}
                >
                  <span className="text-xl">{emoji}</span>
                  <div className="flex-1">
                    <p className="font-semibold text-sm">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  {intensity === key && (
                    <div className="w-5 h-5 rounded-full bg-foreground flex items-center justify-center ml-1">
                      <div className="w-2 h-2 rounded-full bg-background" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {intensity && (
              <p className="text-xs text-center text-muted-foreground mb-3">
                Estimated: ~{getCalories(intensity)} kcal · {getDuration(intensity)} min
              </p>
            )}

            <div className="flex gap-2">
              {isCustomWorkout && (
                <button
                  onClick={() => setStep('volume')}
                  className="flex-1 bg-muted py-3.5 rounded-2xl text-sm font-semibold"
                >
                  ← Back
                </button>
              )}
              <button
                onClick={handleLog}
                disabled={!intensity || loading}
                className="flex-1 bg-foreground text-background py-3.5 rounded-2xl text-sm font-semibold disabled:opacity-40 flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                {loading ? (t.loggingDots || 'Logging...') : (t.logWorkout || 'Log Workout')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
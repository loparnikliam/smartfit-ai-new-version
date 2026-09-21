import React, { useRef, useState } from 'react';
import { CheckCircle2, Clock, Dumbbell, Flame } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

function estimateCalories(overrides, userWeight, intensity, skippedIndices = new Set()) {
  const totalReps = overrides.reduce((sum, o, i) => skippedIndices.has(i) ? sum : sum + o.sets * o.reps, 0);
  const repFactor = totalReps / 180;
  const weightFactor = (userWeight || 70) / 70;
  const intensityFactor = intensity === 'easy' ? 0.85 : intensity === 'hard' ? 1.15 : 1.0;
  const raw = 300 * repFactor * weightFactor * intensityFactor;
  return Math.round(Math.min(700, Math.max(0, raw)));
}

const INTENSITY_KEYS = [
  { key: 'easy', labelKey: 'easy', emoji: '😌' },
  { key: 'normal', labelKey: 'moderate', emoji: '💪' },
  { key: 'hard', labelKey: 'hard', emoji: '🔥' },
];

export default function WorkoutSummary({ exercises, overrides, elapsed, userWeight, skippedIndices = new Set(), onDone }) {
  const { t } = useLanguage();
  const frozenElapsed = useRef(elapsed).current;
  const totalSets = overrides.reduce((sum, o, i) => skippedIndices.has(i) ? sum : sum + o.sets, 0);
  const completedExercises = exercises.filter((_, i) => !skippedIndices.has(i));
  const [step, setStep] = useState('intensity'); // 'intensity' | 'results'
  const [intensity, setIntensity] = useState('normal');

  const calories = estimateCalories(overrides, userWeight, intensity, skippedIndices);

  const formatTime = (s) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}m ${sec}s` : `${sec}s`;
  };

  // Step 1: Ask intensity
  if (step === 'intensity') {
    return (
      <div className="fixed inset-0 z-40 bg-background flex flex-col items-center justify-center px-6 text-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 80px)' }}>
        <div className="w-20 h-20 rounded-full bg-foreground flex items-center justify-center mb-6">
          <CheckCircle2 className="h-10 w-10 text-background" />
        </div>
        <h2 className="text-3xl font-black mb-2">{t.workoutDone}</h2>
        <p className="text-muted-foreground text-sm mb-10">{t.howIntenseWorkout}</p>

        <div className="w-full max-w-xs space-y-3 mb-8">
          {INTENSITY_KEYS.map(opt => (
            <button
              key={opt.key}
              onClick={() => setIntensity(opt.key)}
              className={`w-full py-4 rounded-2xl text-base font-semibold border-2 transition-all flex items-center justify-center gap-3 ${
                intensity === opt.key
                  ? 'bg-foreground text-background border-foreground'
                  : 'border-border text-foreground'
              }`}
            >
              <span className="text-xl">{opt.emoji}</span> {t[opt.labelKey]}
            </button>
          ))}
        </div>

        <button
          onClick={() => setStep('results')}
          className="w-full max-w-xs h-14 bg-foreground text-background rounded-2xl font-bold text-base"
        >
          {t.finishWorkout}
        </button>
      </div>
    );
  }

  // Step 2: Calorie reveal
  return (
    <div className="fixed inset-0 z-40 bg-background overflow-y-auto">
      <div className="flex flex-col items-center px-6 pt-12 pb-10 text-center">

        <div className="text-6xl mb-5">{calories === 0 ? '😅' : '🎉'}</div>
        <h2 className="text-3xl font-black mb-2">{calories === 0 ? t.noExercisesDone : `${t.youBurned} ${calories} ${t.caloriesLabel}!`}</h2>
        <p className="text-muted-foreground text-sm mb-8">{calories === 0 ? `${t.betterLuckNextTime} 💪` : `${t.keepUpGoodWork} 💪`}</p>

        {/* Calories highlight */}
        <div className="w-full max-w-xs bg-foreground text-background rounded-2xl px-5 py-5 flex items-center justify-between mb-6">
          <div className="text-left">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-70">{t.caloriesBurned}</p>
            <p className="text-4xl font-black mt-0.5">{calories} <span className="text-lg font-medium opacity-70">kcal</span></p>
          </div>
          <Flame className="h-10 w-10 opacity-60" />
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-xs mb-8">
          <div className="bg-muted rounded-2xl p-4">
            <Clock className="h-5 w-5 text-muted-foreground mb-2" />
            <p className="text-xl font-bold">{formatTime(frozenElapsed)}</p>
            <p className="text-xs text-muted-foreground">{t.duration}</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <Dumbbell className="h-5 w-5 text-muted-foreground mb-2" />
            <p className="text-xl font-bold">{completedExercises.length}</p>
            <p className="text-xs text-muted-foreground">{t.exercisesLabel}</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <div className="text-xl mb-2">🏆</div>
            <p className="text-xl font-bold">{totalSets}</p>
            <p className="text-xs text-muted-foreground">{t.setsLabel}</p>
          </div>
        </div>

        {/* Exercises list */}
        <div className="w-full max-w-xs space-y-1.5 mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3 text-left">{t.exercisesCompleted}</p>
          {completedExercises.map((ex, i) => {
            const origIdx = exercises.indexOf(ex);
            return (
              <div key={i} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-2.5">
                <span className="text-sm font-medium">{ex.name}</span>
                <span className="text-xs text-muted-foreground">{overrides[origIdx].sets} × {overrides[origIdx].reps}</span>
              </div>
            );
          })}
        </div>

        <button
          onClick={() => onDone(exercises, frozenElapsed, { calories, intensity })}
          className="w-full max-w-xs h-14 bg-foreground text-background rounded-2xl font-bold text-base mb-8"
        >
          {t.saveAndFinish}
        </button>
      </div>
    </div>
  );
}
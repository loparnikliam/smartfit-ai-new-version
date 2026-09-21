import React, { useState, useEffect } from 'react';
import { X, Settings2, Lightbulb, SkipForward, RefreshCw, Search } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';
import RestTimer from '@/components/workouts/RestTimer';
import ExerciseSetEditor from '@/components/workouts/ExerciseSetEditor';
import WorkoutSummary from '@/components/workouts/WorkoutSummary';
import MuscleVisualization from '@/components/workouts/MuscleVisualization';
import SavePrefsPrompt from '@/components/workouts/SavePrefsPrompt';
import { EXERCISE_VIDEOS } from '@/lib/exercise-videos';
import { getExerciseInfo } from '@/lib/exercise-info';
import { exerciseDatabase } from '@/lib/exercises-data';
import { getWorkoutPrefs, saveWorkoutPrefs } from '@/hooks/useWorkoutPrefs';

const motivationalPhrases = [
  'You\'ve got this! Stay focused.',
  'Every rep counts. Push through!',
  'Strong mind, strong body.',
  'Feel the burn — that\'s progress.',
  'One set at a time. You\'re crushing it.',
  'Breathe. Focus. Execute.',
  'This is where champions are made.',
];

export default function WorkoutSession({ exercises, globalConfig, workoutName, onComplete, onCancel }) {
  const { t } = useLanguage();
  const [exIdx, setExIdx] = useState(0);
  const [setsDone, setSetsDone] = useState(0);
  const [isResting, setIsResting] = useState(false);
  const [editing, setEditing] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [finished, setFinished] = useState(false);
  const [skippedIndices, setSkippedIndices] = useState(new Set());

  const [overrides, setOverrides] = useState(() =>
    exercises.map(() => ({ sets: globalConfig.sets, reps: globalConfig.reps, rest: globalConfig.rest }))
  );
  const [exerciseList, setExerciseList] = useState(exercises);
  const [swapping, setSwapping] = useState(false);
  const [swapSearch, setSwapSearch] = useState('');
  const [showSavePrefsPrompt, setShowSavePrefsPrompt] = useState(false);
  const [pendingComplete, setPendingComplete] = useState(null); // args for onComplete

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hide: true } }));
    return () => window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hide: false } }));
  }, []);

  const currentEx = exerciseList[exIdx];
  const currentConfig = overrides[exIdx];
  const totalSets = currentConfig.sets;
  const currentSet = setsDone + 1;
  const isLastSet = setsDone === totalSets - 1;
  const isLastExercise = exIdx === exerciseList.length - 1;
  const videoId = EXERCISE_VIDEOS[currentEx?.name];
  const info = getExerciseInfo(currentEx);
  const motivation = motivationalPhrases[exIdx % motivationalPhrases.length];

  const swapCandidates = exerciseDatabase.filter(e => {
    if (exerciseList.find(ex => ex.name === e.name)) return false;
    if (swapSearch.trim()) {
      return e.name.toLowerCase().includes(swapSearch.toLowerCase()) ||
             e.muscle_group.toLowerCase().includes(swapSearch.toLowerCase());
    }
    return e.muscle_group === currentEx?.muscle_group;
  });

  const handleSkip = () => {
    setSkippedIndices(prev => new Set([...prev, exIdx]));
    if (isLastExercise) {
      setFinished(true);
    } else {
      setExIdx(i => i + 1);
      setSetsDone(0);
    }
  };

  const openSwap = () => { setSwapping(true); window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hide: true } })); };
  const closeSwap = () => { setSwapping(false); setSwapSearch(''); window.dispatchEvent(new CustomEvent('fab-visibility', { detail: { hide: false } })); };

  const handleSwap = (newEx) => {
    setExerciseList(prev => prev.map((ex, i) => i === exIdx ? newEx : ex));
    setSetsDone(0);
    closeSwap();
  };

  const handleCompleteSet = () => {
    if (isLastSet) {
      if (isLastExercise) {
        setFinished(true);
      } else {
        setExIdx(i => i + 1);
        setSetsDone(0);
        setIsResting(true);
      }
    } else {
      setIsResting(true);
    }
  };

  const handleRestDone = () => {
    setIsResting(false);
    if (!isLastSet) {
      setSetsDone(s => s + 1);
    }
  };

  const saveOverride = ({ sets, reps, rest }) => {
    setOverrides(prev => prev.map((o, i) => i === exIdx ? { sets, reps, rest } : o));
    if (setsDone >= sets) setSetsDone(sets - 1);
    setEditing(false);
  };

  const formatTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const handleWorkoutDone = (completedExercises, elapsed, result) => {
    const saved = getWorkoutPrefs(workoutName);
    if (!saved) {
      onComplete(completedExercises, elapsed, result);
      return;
    }
    // Check if any override differs from saved prefs
    const changed = overrides.some(o =>
      o.sets !== saved.sets || o.reps !== saved.reps || o.rest !== saved.rest
    );
    if (changed) {
      setPendingComplete([completedExercises, elapsed, result]);
      setShowSavePrefsPrompt(true);
    } else {
      onComplete(completedExercises, elapsed, result);
    }
  };

  if (showSavePrefsPrompt && pendingComplete) {
    return (
      <SavePrefsPrompt
        onYes={() => {
          // Save the most common override (use first non-skipped)
          const firstIdx = overrides.findIndex((_, i) => !skippedIndices.has(i));
          const o = overrides[firstIdx >= 0 ? firstIdx : 0];
          saveWorkoutPrefs(workoutName, { sets: o.sets, reps: o.reps, rest: o.rest });
          setShowSavePrefsPrompt(false);
          onComplete(...pendingComplete);
        }}
        onNo={() => {
          setShowSavePrefsPrompt(false);
          onComplete(...pendingComplete);
        }}
      />
    );
  }

  if (finished) {
    return <WorkoutSummary exercises={exerciseList} overrides={overrides} elapsed={elapsed} userWeight={globalConfig?.userWeight} globalConfig={globalConfig} skippedIndices={skippedIndices} onDone={handleWorkoutDone} />;
  }

  if (isResting) {
    return <RestTimer duration={currentConfig.rest} onDone={handleRestDone} />;
  }

  return (
    <div className="fixed inset-0 z-40 bg-background flex flex-col">

      {/* Top bar */}
      <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-border flex-shrink-0">
        <div className="flex flex-col">
          <span className="text-xs text-muted-foreground font-medium">{t.exerciseOf.replace('{n}', exIdx + 1).replace('{total}', exercises.length)}</span>
          <span className="font-mono text-sm font-bold">{formatTime(elapsed)}</span>
        </div>
        <div className="flex items-center gap-1.5">
          {exercises.map((_, i) => (
            <div key={i} className={`rounded-full transition-all ${
              i < exIdx ? 'w-2 h-2 bg-foreground' :
              i === exIdx ? 'w-3 h-3 bg-foreground' :
              'w-2 h-2 bg-muted-foreground/30'
            }`} />
          ))}
        </div>
        <button onClick={onCancel} className="p-2 rounded-full bg-muted">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-5 pt-5 pb-6 space-y-5">

        {/* 1. Exercise name */}
        <div>
          <h2 className="text-2xl font-bold leading-tight">{currentEx.name}</h2>
          <p className="text-sm text-muted-foreground capitalize mt-0.5">{currentEx.muscle_group}</p>
        </div>

        {/* 2. Current set card */}
        <div className="bg-card border border-border rounded-2xl p-5">
          <div className="flex items-end justify-between mb-4">
            <div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t.currentSet}</p>
              <p className="text-5xl font-black">
                {currentSet}
                <span className="text-2xl text-muted-foreground font-semibold"> / {totalSets}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mb-1">{t.reps}</p>
              <p className="text-5xl font-black">{currentConfig.reps}</p>
            </div>
          </div>
          {/* Progress bars */}
          <div className="flex gap-2 mb-4">
            {Array.from({ length: totalSets }).map((_, i) => (
              <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${
                i < setsDone ? 'bg-foreground' :
                i === setsDone ? 'bg-foreground/40' :
                'bg-muted'
              }`} />
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            {t.recommended}: {totalSets} × {currentConfig.reps} &nbsp;·&nbsp; {currentConfig.rest}s {t.rest}
          </p>
        </div>

        {/* 3. Motivational quote */}
        <div className="bg-foreground text-background rounded-2xl px-5 py-4">
          <p className="text-sm font-semibold italic">"{motivation}"</p>
        </div>

        {/* 4. Description */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.aboutExercise}</p>
          <p className="text-sm text-foreground leading-relaxed">{info.description}</p>
        </div>

        {/* 5. Form tips */}
        <div className="space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" /> {t.formTips}
          </p>
          <div className="space-y-2">
            {info.tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-5 h-5 rounded-full bg-muted text-foreground text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</div>
                <p className="text-sm text-muted-foreground leading-snug">{tip}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 6. YouTube video */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.exerciseDemo}</p>
          {videoId ? (
            <div className="relative w-full rounded-2xl overflow-hidden bg-black" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1`}
                title={`${currentEx.name} demo`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
              />
            </div>
          ) : (
            <div className="w-full rounded-2xl bg-muted flex items-center justify-center" style={{ height: 160 }}>
              <p className="text-sm text-muted-foreground">{t.noVideoAvailable}</p>
            </div>
          )}
        </div>

        {/* 7. Muscle visualization */}
        <div className="space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.musclesWorked}</p>
          <MuscleVisualization
            exerciseName={currentEx.name}
            primaryMuscles={info.primaryMuscles}
            secondaryMuscles={info.secondaryMuscles}
          />
        </div>

      </div>

      {/* Bottom actions */}
      <div className="px-5 pt-3 space-y-2.5 border-t border-border flex-shrink-0" style={{ paddingBottom: 'calc(2rem + env(safe-area-inset-bottom) + 64px)' }}>
        <button
          onClick={handleCompleteSet}
          className="w-full h-14 bg-foreground text-background rounded-2xl font-bold text-base"
        >
          {isLastSet && isLastExercise ? `${t.completeWorkout} 🎉` : isLastSet ? `${t.nextExercise} →` : `${t.completeSet} ${currentSet}`}
        </button>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing(true)}
            className="flex-1 h-11 bg-muted rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-muted-foreground"
          >
            <Settings2 className="h-4 w-4" /> {t.edit}
          </button>
          <button
            onClick={openSwap}
            className="flex-1 h-11 bg-muted rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-muted-foreground"
          >
            <RefreshCw className="h-4 w-4" /> {t.swap}
          </button>
          <button
            onClick={handleSkip}
            className="flex-1 h-11 bg-muted rounded-2xl text-sm font-medium flex items-center justify-center gap-2 text-muted-foreground"
          >
            <SkipForward className="h-4 w-4" /> {t.skip}
          </button>
        </div>
      </div>

      {editing && (
        <ExerciseSetEditor
          config={currentConfig}
          exerciseName={currentEx.name}
          onSave={saveOverride}
          onClose={() => setEditing(false)}
        />
      )}

      {swapping && (
        <div className="fixed inset-0 z-50 flex items-end" style={{ background: 'rgba(0,0,0,0.5)' }} onClick={closeSwap}>
          <div className="bg-background w-full rounded-t-3xl px-5 pt-5" style={{ height: '80vh', display: 'flex', flexDirection: 'column', paddingBottom: 'calc(1rem + env(safe-area-inset-bottom))' }} onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3 flex-shrink-0">
              <h3 className="text-lg font-bold">{t.swapExercise}</h3>
              <button onClick={closeSwap} className="w-8 h-8 flex items-center justify-center rounded-full bg-muted">
                <X className="h-4 w-4" />
              </button>
            </div>
            {/* Search bar */}
            <div className="relative mb-3 flex-shrink-0">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={t.searchExercises || 'Search exercises...'}
                value={swapSearch}
                onChange={e => setSwapSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted text-sm outline-none border border-border"
                autoFocus
              />
            </div>
            <p className="text-xs text-muted-foreground mb-3 flex-shrink-0 capitalize">
              {swapSearch.trim() ? `${t.resultsFor} "${swapSearch}"` : `${t.sameMuscleGroup}: ${currentEx.muscle_group}`}
            </p>
            {swapCandidates.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center flex-shrink-0">{t.noExercisesFound}</p>
            ) : (
              <div className="space-y-2 overflow-y-auto flex-1">
                {swapCandidates.map((ex, i) => (
                  <button key={i} onClick={() => handleSwap(ex)}
                    className="w-full flex items-center justify-between bg-muted/60 rounded-2xl px-4 py-3 text-left">
                    <div>
                      <span className="font-medium text-sm block">{ex.name}</span>
                      <span className="text-xs text-muted-foreground capitalize">{ex.muscle_group}</span>
                    </div>
                    <span className="text-xs text-muted-foreground capitalize">{ex.equipment}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
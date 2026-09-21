import React, { useState, useMemo } from 'react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/lib/LanguageContext';
import { useMuscleImagePreloader } from '@/hooks/useMuscleImagePreloader';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getToday } from '@/lib/fitness-utils';
import { Input } from '@/components/ui/input';
import { Search, Trophy, ChevronRight, Clock, Dumbbell, Plus, Trash2, Crown } from 'lucide-react';
import PaywallModal from '@/components/profile/PaywallModal';
import WorkoutSession from '@/components/workouts/WorkoutSession';
import WorkoutSetupScreen from '@/components/workouts/WorkoutSetupScreen';
import WorkoutHistoryList from '@/components/workouts/WorkoutHistoryList';
import ExerciseDetailModal from '@/components/workouts/ExerciseDetailModal';
import CustomWorkoutBuilder from '@/components/workouts/CustomWorkoutBuilder';
import { exerciseDatabase, homeExercises, muscleGroups, workoutTemplates } from '@/lib/exercises-data';
import SportTracking from '@/pages/SportTracking';
import { useMutation } from '@tanstack/react-query';
import QuickLogModal from '@/components/workouts/QuickLogModal';
import WorkoutPrefsManager from '@/components/workouts/WorkoutPrefsManager';
import { getWorkoutPrefs } from '@/hooks/useWorkoutPrefs';
import PullToRefresh from '@/components/common/PullToRefresh';

// templateCategories are translated inline using t keys

const difficultyColor = {
  Beginner: 'bg-emerald-100 text-emerald-700',
  Intermediate: 'bg-amber-100 text-amber-700',
  Advanced: 'bg-red-100 text-red-700',
};

const exerciseDifficulty = (ex) => {
  if (!ex.equipment || ex.equipment === 'bodyweight') return 'Beginner';
  if (ex.sets >= 4) return 'Intermediate';
  return 'Beginner';
};

export default function Workouts() {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  useMuscleImagePreloader(); // silently pre-generate all muscle images in background

  const muscleGroupLabels = {
    chest: t.chest, back: t.back, shoulders: t.shoulders, biceps: t.biceps,
    triceps: t.triceps, legs: t.legs, glutes: t.glutes, core: t.core,
    calves: t.calves, forearms: t.forearms, cardio: t.cardio, other: t.other,
    'full body': t.fullBody, hamstrings: t.hamstrings, quads: t.quads,
  };
  const getMuscleLabel = (mg) => muscleGroupLabels[mg?.toLowerCase()] || (mg ? mg.charAt(0).toUpperCase() + mg.slice(1) : '');
  const today = getToday();
  const [activeTab, setActiveTab] = useState('workouts');
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('all');
  const [templateFilter, setTemplateFilter] = useState('All');
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [workoutSetup, setWorkoutSetup] = useState(null); // exercises pending setup
  const [globalConfig, setGlobalConfig] = useState(null);
  const [selectedExercise, setSelectedExercise] = useState(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [customWorkoutName, setCustomWorkoutName] = useState(null);
  const [quickLog, setQuickLog] = useState(null); // { name, type }

  const { data: workoutLogs = [] } = useQuery({
    queryKey: ['workoutLogs'],
    queryFn: () => base44.entities.WorkoutLog.list('-created_date', 20),
  });

  const { data: customWorkouts = [], refetch: refetchCustom } = useQuery({
    queryKey: ['customWorkouts'],
    queryFn: () => base44.entities.CustomWorkout.list('-created_date'),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];
  const isPremium = profile?.subscription === 'premium' || profile?.subscription === 'trial';
  const [showPaywall, setShowPaywall] = useState(false);

  const weekWorkouts = workoutLogs.filter(l => {
    const d = new Date(l.date);
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  const trainingLocation = profile?.training_location || 'Gym'; // 'Home', 'Gym', or 'Both'

  // Build the full exercise pool based on location
  const allExercises = useMemo(() => {
    if (trainingLocation === 'Home') {
      // bodyweight only: filter exerciseDatabase + add homeExercises (deduped)
      const bwExercises = exerciseDatabase.filter(ex => ex.equipment === 'bodyweight');
      const homeNames = new Set(bwExercises.map(e => e.name));
      const extra = homeExercises.filter(e => !homeNames.has(e.name));
      return [...bwExercises, ...extra];
    }
    if (trainingLocation === 'Both') {
      const baseNames = new Set(exerciseDatabase.map(e => e.name));
      const extra = homeExercises.filter(e => !baseNames.has(e.name));
      return [...exerciseDatabase, ...extra];
    }
    return exerciseDatabase; // Gym
  }, [trainingLocation]);

  const filteredExercises = useMemo(() => allExercises.filter(ex => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = muscleFilter === 'all' || ex.muscle_group === muscleFilter;
    return matchSearch && matchFilter;
  }), [search, muscleFilter, allExercises]);

  // Build the visible workout templates based on location
  const visibleTemplates = useMemo(() => {
    if (trainingLocation === 'Home') return workoutTemplates.filter(t => t.location === 'Home');
    if (trainingLocation === 'Gym') return workoutTemplates.filter(t => !t.location); // gym templates have no location tag
    return workoutTemplates; // Both — show all
  }, [trainingLocation]);

  const filteredTemplates = useMemo(() => visibleTemplates.filter(tmpl => {
    if (templateFilter === 'All') return true;
    return tmpl.name.toLowerCase().includes(templateFilter.toLowerCase()) || tmpl.type?.toLowerCase().includes(templateFilter.toLowerCase());
  }), [templateFilter, visibleTemplates]);

  const handleSaveCustomWorkout = async ({ name, exercises }) => {
    if (!isPremium && customWorkouts.length >= 2) {
      setShowPaywall(true);
      setShowBuilder(false);
      return;
    }
    await base44.entities.CustomWorkout.create({ name, exercises });
    refetchCustom();
    setShowBuilder(false);
  };

  const handleDeleteCustomWorkout = async (id) => {
    await base44.entities.CustomWorkout.delete(id);
    refetchCustom();
  };

  const launchWorkout = (exercises, name) => {
    const saved = getWorkoutPrefs(name);
    if (saved) {
      // Skip setup screen — use saved prefs directly
      setGlobalConfig({ sets: saved.sets, reps: saved.reps, rest: saved.rest, userWeight: profile?.weight || 75 });
      setActiveWorkout(exercises);
    } else {
      setWorkoutSetup(exercises);
    }
  };

  const startCustomWorkout = (cw) => {
    setCustomWorkoutName(cw.name);
    const exs = [...cw.exercises];
    exs._templateName = cw.name;
    launchWorkout(exs, cw.name);
  };

  const startTemplate = (template) => {
    const pool = [...exerciseDatabase, ...homeExercises];
    const exercises = template.exercises.map(name => {
      const ex = pool.find(e => e.name === name);
      return ex || { name, muscle_group: 'other', sets: 3, reps: 10 };
    });
    exercises._templateName = template.name;
    launchWorkout(exercises, template.name);
  };

  const handleQuickLog = async ({ intensity, calories, duration }) => {
    const workoutType = quickLog?.type || 'custom';
    await base44.entities.WorkoutLog.create({
      date: today,
      workout_name: quickLog?.name || 'Quick Workout',
      workout_type: workoutType,
      duration_minutes: duration,
      calories_burned: calories,
      intensity,
      exercises: [],
      completed: true,
    });
    if (profile) {
      await base44.entities.UserProfile.update(profile.id, { total_workouts: (profile.total_workouts || 0) + 1 });
    }
    queryClient.invalidateQueries({ queryKey: ['workoutLogs'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
  };

  const handleFinishWorkout = async (completedExercises, elapsed, result = {}) => {
    const exercises = completedExercises.map(ex => ({
      name: ex.name, muscle_group: ex.muscle_group,
      sets: ex.sets || 3, reps: ex.reps || 10, completed: true,
    }));
    await base44.entities.WorkoutLog.create({
      date: today, workout_name: customWorkoutName || 'Custom Workout', workout_type: 'strength',
      duration_minutes: 45,
      calories_burned: result.calories || 0,
      intensity: result.intensity || 'normal',
      exercises, completed: true,
    });
    if (profile) {
      await base44.entities.UserProfile.update(profile.id, { total_workouts: (profile.total_workouts || 0) + 1 });
    }
    queryClient.invalidateQueries({ queryKey: ['workoutLogs'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    setActiveWorkout(null);
    setGlobalConfig(null);
    setCustomWorkoutName(null);
  };

  if (workoutSetup && !activeWorkout) {
    return (
      <WorkoutSetupScreen
        exercises={workoutSetup}
        workoutName={customWorkoutName || workoutSetup._templateName || 'Workout'}
        userWeight={profile?.weight || 75}
        onStart={(config) => {
          setGlobalConfig({ ...config, userWeight: profile?.weight || 75 });
          setActiveWorkout(workoutSetup);
          setWorkoutSetup(null);
        }}
        onCancel={() => setWorkoutSetup(null)}
      />
    );
  }

  if (activeWorkout && globalConfig) {
    return (
      <WorkoutSession
        exercises={activeWorkout}
        globalConfig={globalConfig}
        workoutName={customWorkoutName || activeWorkout._templateName || 'Workout'}
        onComplete={handleFinishWorkout}
        onCancel={() => { setActiveWorkout(null); setGlobalConfig(null); }}
      />
    );
  }

  return (
    <PullToRefresh className="pb-24 max-w-lg mx-auto pt-[env(safe-area-inset-top)]">
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
      {quickLog && (
        <QuickLogModal
          workoutName={quickLog.name}
          workoutType={quickLog.type}
          exercises={quickLog.exercises || []}
          isCustom={quickLog.isCustom || false}
          userWeight={profile?.weight || 70}
          onConfirm={handleQuickLog}
          onClose={() => setQuickLog(null)}
        />
      )}
      {selectedExercise && <ExerciseDetailModal exercise={selectedExercise} onClose={() => setSelectedExercise(null)} />}
      {showBuilder && (
        <CustomWorkoutBuilder
          onSave={handleSaveCustomWorkout}
          onClose={() => setShowBuilder(false)}
        />
      )}
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{t.workouts}</h1>
        <div className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-xl text-xs font-medium">
          <Trophy className="h-3.5 w-3.5 text-amber-500" />
          {weekWorkouts} {t.thisWeek}
        </div>
      </div>

      <div className="px-5 space-y-4">
        {/* Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-accent">{workoutLogs.length}</p>
            <p className="text-xs text-muted-foreground">{t.totalLabel}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 text-center">
            <p className="text-2xl font-bold text-accent">{weekWorkouts}</p>
            <p className="text-xs text-muted-foreground">{t.thisWeek}</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-muted rounded-2xl p-1 flex">
          {[
            { key: 'workouts', label: t.workouts },
            { key: 'exercises', label: t.exercises },
            { key: 'history', label: t.historyTab },
            { key: 'sport', label: t.logSportTab },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium transition-all ${activeTab === tab.key ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
              {tab.label}
            </button>
          ))}
        </div>

        {/* Workouts Tab */}
        {activeTab === 'workouts' && (
          <>
            {/* Your Workouts */}
            <div className="bg-card border border-border rounded-2xl p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold">{t.yourWorkouts}</h2>
                <button
                  onClick={() => { if (!isPremium && customWorkouts.length >= 2) { setShowPaywall(true); return; } setShowBuilder(true); }}
                  className="flex items-center gap-1.5 bg-foreground text-background text-xs font-semibold px-3 py-2 rounded-xl"
                >
                  {!isPremium && customWorkouts.length >= 2 ? <Crown className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />} {t.create}
                </button>
              </div>
              {!isPremium && customWorkouts.length >= 2 && (
                <div className="mb-3 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
                  <p className="text-xs text-amber-700 font-medium">Free plan: max 2 custom workouts</p>
                  <button onClick={() => setShowPaywall(true)} className="flex items-center gap-1 text-xs font-semibold text-amber-800 whitespace-nowrap">
                    <Crown className="h-3 w-3" /> Upgrade
                  </button>
                </div>
              )}
              {customWorkouts.length === 0 ? (
                <button
                  onClick={() => setShowBuilder(true)}
                  className="w-full border-2 border-dashed border-border rounded-xl py-6 flex flex-col items-center gap-2 text-muted-foreground"
                >
                  <Plus className="h-6 w-6" />
                  <span className="text-sm font-medium">{t.createFirstWorkout}</span>
                </button>
              ) : (
                <div className="space-y-2">
                  {customWorkouts.map((cw) => (
                    <div key={cw.id} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3">
                      <div>
                        <p className="font-semibold text-sm">{cw.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{cw.exercises?.length || 0} {t.exercisesCountLabel}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDeleteCustomWorkout(cw.id)}
                          className="w-8 h-8 flex items-center justify-center rounded-xl bg-muted"
                        >
                          <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                        </button>
                        <button
                          onClick={() => setQuickLog({ name: cw.name, type: 'custom', exercises: cw.exercises || [], isCustom: true })}
                          className="bg-muted text-foreground text-xs font-semibold px-3 py-2 rounded-xl border border-border"
                        >
                          {t.logWorkoutBtn}
                        </button>
                        <button
                         onClick={() => startCustomWorkout(cw)}
                         className="bg-foreground text-background text-xs font-semibold px-4 py-2 rounded-xl"
                        >
                         {t.startBtn}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Saved workout prefs manager */}
            <WorkoutPrefsManager />

            {/* Category filters */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {[
                { key: 'All', label: t.catAll || 'All' },
                { key: 'Full Body', label: t.fullBody },
                { key: 'Push', label: t.catPush || 'Push' },
                { key: 'Pull', label: t.catPull || 'Pull' },
                { key: 'Legs', label: t.legs },
                { key: 'Upper', label: t.catUpper || 'Upper' },
                { key: 'Lower', label: t.catLower || 'Lower' },
              ].map(({ key, label }) => (
                <button key={key} onClick={() => setTemplateFilter(key)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-all flex-shrink-0 ${
                    templateFilter === key ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
                  }`}>
                  {label}
                </button>
              ))}
            </div>

            {/* Workout Template Cards */}
            <div className="space-y-3">
              {filteredTemplates.map((template, i) => {
                const levelKey = i < 2 ? 'beginner' : i < 4 ? 'intermediate' : 'advanced';
                const levelLabel = t[levelKey];
                return (
                  <div key={i} className="bg-card border border-border rounded-2xl p-5">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center">
                          <Dumbbell className="h-5 w-5 text-foreground" />
                        </div>
                        <div className="flex gap-1.5">
                          <span className="text-xs bg-muted px-2 py-0.5 rounded-full uppercase tracking-wide font-medium text-muted-foreground">
                            {template.type || 'FULL BODY'}
                          </span>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                            levelKey === 'beginner' ? 'bg-emerald-100 text-emerald-700' :
                            levelKey === 'intermediate' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                          }`}>{levelLabel}</span>
                        </div>
                      </div>
                    </div>
                    <h3 className="text-lg font-bold mb-1">{template.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{template.description || t.tmplDescFullBody}</p>
                    <div className="flex gap-4 text-xs text-muted-foreground mb-4">
                      <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />45 {t.mins}</span>
                      <span className="flex items-center gap-1">◉ {template.exercises.length} {t.exercises}</span>

                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => {
                          const pool = [...exerciseDatabase, ...homeExercises];
                          const resolved = template.exercises.map(name => {
                            const ex = pool.find(e => e.name === name);
                            return ex || { name, sets: 3, reps: 10 };
                          });
                          setQuickLog({ name: template.name, type: template.type || 'full body', exercises: resolved });
                        }}
                        className="flex-1 border border-border bg-muted py-3 rounded-xl text-sm font-semibold text-foreground"
                      >
                        {t.logWorkoutBtn}
                      </button>
                      <button onClick={() => startTemplate(template)}
                        className="flex-1 bg-foreground text-background py-3 rounded-xl text-sm font-semibold">
                        {t.startWorkout}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <WorkoutHistoryList logs={workoutLogs} userWeight={profile?.weight || 75} />
        )}

        {/* Log Sport Tab */}
        {activeTab === 'sport' && (
          <SportTracking embedded />
        )}

        {/* Exercises Tab */}
        {activeTab === 'exercises' && (
          <>
            {/* Muscle Group filters */}
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              <button onClick={() => setMuscleFilter('all')}
                className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap flex-shrink-0 ${muscleFilter === 'all' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}>
                {t.allMuscles}
              </button>
              {muscleGroups.map(mg => (
                <button key={mg} onClick={() => setMuscleFilter(mg)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap capitalize flex-shrink-0 transition-all ${muscleFilter === mg ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}>
                  {getMuscleLabel(mg)}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder={t.searchExercises} value={search} onChange={e => setSearch(e.target.value)}
                className="pl-10 h-10 rounded-xl" />
            </div>

            <div>
              <h2 className="font-bold mb-3">{t.exercises}</h2>
              <div className="space-y-0">
                {filteredExercises.map((ex, i) => {
                  const level = exerciseDifficulty(ex);
                  const levelTKey = level === 'Beginner' ? 'beginner' : level === 'Intermediate' ? 'intermediate' : 'advanced';
                  const muscles = [ex.muscle_group, ...(ex.secondary_muscles || [])].filter(Boolean).map(getMuscleLabel).join(', ');
                  return (
                    <button key={i} onClick={() => setSelectedExercise(ex)}
                      className="w-full flex items-center justify-between py-3.5 border-b border-border last:border-0 text-left">
                      <div className="flex-1">
                        <p className="font-medium text-sm">{ex.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">{muscles}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${difficultyColor[level]}`}>{t[levelTKey]}</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </PullToRefresh>
  );
}
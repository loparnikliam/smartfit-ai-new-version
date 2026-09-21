import React, { useState } from 'react';
import PullToRefresh from '@/components/common/PullToRefresh';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, startOfWeek } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Flame, Calendar, BarChart2, Camera, Scale, Dumbbell, Trophy, Target, Zap } from 'lucide-react';
import { calculateBMI, getBMICategory, calculateBMR, calculateTDEE, calculateCalorieTarget, calculateMacros, getToday, displayWeight, displayHeight, kgToLbs, lbsToKg, weightUnit } from '@/lib/fitness-utils';
import WeightProgressChart from '@/components/progress/WeightProgressChart';
import BadgesSection from '@/components/progress/BadgesSection';
import DailyQuote from '@/components/progress/DailyQuote';
import ProgressPictures from '@/components/progress/ProgressPictures';
import ProgressPhotoLibrary from '@/components/progress/ProgressPhotoLibrary';
import { computeEarnedBadges } from '@/lib/badges-config';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// Quotes stay in English as motivational content — universally understood

export default function Progress() {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [newWeight, setNewWeight] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('stats');

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];

  // Bound tracking queries to the last 90 days to keep payloads small while
  // preserving the same stats/badges UI (just sourced from a bounded window).
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const cutoff = ninetyDaysAgo.toISOString().slice(0, 10);

  const { data: weightLogs = [] } = useQuery({
    queryKey: ['weightLogs'],
    queryFn: () => base44.entities.WeightLog.filter({ date: { $gte: cutoff } }, '-date', 500),
  });

  const { data: workoutLogs = [] } = useQuery({
    queryKey: ['workoutLogs'],
    queryFn: () => base44.entities.WorkoutLog.filter({ date: { $gte: cutoff } }, '-date', 500),
  });

  const { data: foodLogs = [] } = useQuery({
    queryKey: ['allFoodLogs'],
    queryFn: () => base44.entities.FoodLog.filter({ date: { $gte: cutoff } }, '-date', 500),
  });

  const isImperial = profile?.units === 'imperial';

  const addWeight = useMutation({
    mutationFn: async () => {
      if (!newWeight) return;
      // Always store in kg internally
      const weightKg = isImperial ? lbsToKg(Number(newWeight)) : Number(newWeight);
      await base44.entities.WeightLog.create({ date: getToday(), weight: weightKg });
      if (profile) {
        // Recalculate calorie target based on new weight
        const newBmr = calculateBMR(weightKg, profile.height, profile.age, profile.gender);
        const newTdee = calculateTDEE(newBmr, profile.activity_level);
        const weeklyLoss = profile.weekly_loss_kg || 0.7;
        const newCalories = calculateCalorieTarget(newTdee, profile.goal, weeklyLoss);
        const newMacros = calculateMacros(newCalories, profile.goal);
        await base44.entities.UserProfile.update(profile.id, {
          weight: weightKg,
          daily_calorie_target: newCalories,
          protein_target: newMacros.protein,
          carbs_target: newMacros.carbs,
          fat_target: newMacros.fat,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weightLogs'] });
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
      setNewWeight('');
      setDialogOpen(false);
    },
  });

  const currentWeight = profile?.weight || weightLogs[0]?.weight;
  const bmi = currentWeight && profile?.height ? calculateBMI(currentWeight, profile.height) : null;
  const bmiCategoryRaw = bmi ? getBMICategory(Number(bmi)) : null;
  const bmiCategoryLabels = { 'Underweight': t.underweight || 'Underweight', 'Normal': t.normal || 'Normal', 'Overweight': t.overweight || 'Overweight', 'Obese': t.obese || 'Obese' };
  const bmiCategoryLabel = bmiCategoryRaw ? (bmiCategoryLabels[bmiCategoryRaw.label] || bmiCategoryRaw.label) : null;
  const bmr = profile ? Math.round(calculateBMR(profile.weight, profile.height, profile.age, profile.gender)) : null;
  const tdee = bmr && profile ? Math.round(calculateTDEE(bmr, profile.activity_level)) : null;

  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(weekStart);
    date.setDate(weekStart.getDate() + i);
    const dateStr = format(date, 'yyyy-MM-dd');
    const hasWorkout = workoutLogs.some(l => l.date === dateStr);
    return { day: DAYS[i], active: hasWorkout, today: format(new Date(), 'yyyy-MM-dd') === dateStr };
  });

  const weekWorkouts = workoutLogs.filter(l => new Date(l.date) >= weekStart).length;
  const weekCals = workoutLogs.filter(l => new Date(l.date) >= weekStart).reduce((s, l) => s + (l.calories_burned || 0), 0);
  const streak = profile?.current_streak || 0;

  const bmiNum = bmi ? Number(bmi) : null;
  const bmiPosition = bmiNum ? Math.min(Math.max(((bmiNum - 15) / (40 - 15)) * 100, 0), 100) : null;

  // Calorie goal hits — days where food logs sum close to target (within 10%)
  const calTarget = profile?.daily_calorie_target || 2000;
  const caloriesByDay = foodLogs.reduce((acc, l) => {
    acc[l.date] = (acc[l.date] || 0) + (l.calories || 0);
    return acc;
  }, {});
  const calorieGoalHits = Object.values(caloriesByDay).filter(v => v >= calTarget * 0.9 && v <= calTarget * 1.1).length;

  // Max protein in a single day
  const proteinByDay = foodLogs.reduce((acc, l) => {
    acc[l.date] = (acc[l.date] || 0) + (l.protein || 0);
    return acc;
  }, {});
  const maxProteinInDay = Math.max(0, ...Object.values(proteinByDay));

  // Meal streak — consecutive days with at least one meal logged
  const mealDaySet = new Set(foodLogs.map(l => l.date));
  let mealStreakDays = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (mealDaySet.has(ds)) mealStreakDays++;
    else break;
  }

  // Workout streak — consecutive days with a workout
  const workoutDaySet = new Set(workoutLogs.map(l => l.date));
  let workoutStreak = 0;
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    if (workoutDaySet.has(ds)) workoutStreak++;
    else break;
  }

  const reachedGoalWeight = profile?.goal_weight && profile?.weight
    ? (profile.goal === 'lose_weight'
        ? profile.weight <= profile.goal_weight
        : profile.weight >= profile.goal_weight)
    : false;

  const earnedKeys = computeEarnedBadges({
    streak,
    totalWorkouts: workoutLogs.length,
    workoutStreak,
    totalMeals: foodLogs.length,
    mealStreakDays,
    calorieGoalHits,
    maxProteinInDay,
    totalWeightLogs: weightLogs.length,
    startingWeight: profile?.starting_weight || 0,
    currentWeight: profile?.weight || 0,
    reachedGoalWeight,
  });

  return (
    <PullToRefresh className="pb-24 max-w-lg mx-auto pt-[env(safe-area-inset-top)]" queryKeys={[['userProfile'], ['weightLogs'], ['workoutLogs'], ['allFoodLogs']]}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{t.progress}</h1>
        <div className="flex items-center gap-2"></div>
      </div>

      {/* Tabs */}
      <div className="px-5 mb-4">
        <div className="flex gap-1 bg-muted rounded-full p-1">
          {[
            { key: 'stats', icon: BarChart2, label: t.stats },
            { key: 'pictures', icon: Camera, label: t.progressPics },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2.5 rounded-full text-sm font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === tab.key
                  ? 'bg-background shadow-sm text-foreground'
                  : 'text-muted-foreground'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'pictures' && (
        <div className="px-5 space-y-6">
          <ProgressPhotoLibrary profile={profile} />
          <div className="border-t border-border pt-2">
            <p className="text-sm text-muted-foreground font-semibold uppercase tracking-wide mb-3 flex items-center gap-1.5"><Camera className="h-3.5 w-3.5 text-accent" /> {t.aiTransformationPreview}</p>
            <ProgressPictures profile={profile} />
          </div>
        </div>
      )}

      {activeTab === 'stats' && (
      <div className="px-5 space-y-4">
        {/* Streak */}
        <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-500/15 rounded-xl flex items-center justify-center">
              <Flame className="h-5 w-5 text-orange-500" />
            </div>
            <div>
              <p className="font-bold text-orange-500">{streak} {t.dayStreak}</p>
              <p className="text-sm text-orange-500/60">{t.longestStreakLabel}: {profile?.longest_streak ?? streak} {t.days}</p>
            </div>
          </div>
          <Flame className="h-6 w-6 text-orange-500" fill="currentColor" />
        </div>

        {/* Quote */}
        <DailyQuote />

        {/* Log Weight Button */}
        {(() => {
          const lastLog = weightLogs[0];
          const lastLogDate = lastLog ? new Date(lastLog.date) : null;
          const createdDate = profile?.created_date ? new Date(profile.created_date) : null;
          let nextLogDaysRemaining = 7;
          if (lastLogDate) {
            const nextLogDate = new Date(lastLogDate);
            nextLogDate.setDate(nextLogDate.getDate() + 7);
            const daysUntilNext = Math.ceil((nextLogDate - new Date()) / (1000 * 60 * 60 * 24));
            nextLogDaysRemaining = Math.max(0, daysUntilNext);
          } else if (createdDate) {
            const nextLogDate = new Date(createdDate);
            nextLogDate.setDate(nextLogDate.getDate() + 7);
            const daysUntilNext = Math.ceil((nextLogDate - new Date()) / (1000 * 60 * 60 * 24));
            nextLogDaysRemaining = Math.max(0, daysUntilNext);
          }

          return (
            <div className="space-y-2">
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <button className="w-full flex items-center justify-center gap-2 bg-accent text-accent-foreground h-12 rounded-2xl font-semibold text-sm">
                    <Scale className="h-5 w-5" /> {t.logWeight}
                  </button>
                </DialogTrigger>
          <DialogContent className="max-w-sm rounded-2xl">
            <DialogHeader><DialogTitle>{t.logWeight}</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <Input type="number" placeholder={`${t.weightLabel} in ${isImperial ? 'lbs' : 'kg'}`} value={newWeight}
                onChange={e => setNewWeight(e.target.value)} className="h-12 rounded-xl text-center text-lg" />
              <Button onClick={() => addWeight.mutate()} disabled={!newWeight}
                className="w-full h-12 rounded-xl bg-foreground text-background">{t.saveChanges}</Button>
            </div>
              </DialogContent>
              </Dialog>
              <p className="text-sm text-muted-foreground text-center">{t.nextWeightLog} {nextLogDaysRemaining} {t.days}</p>
            </div>
          );
        })()}

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-3">
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center mb-2">
            <Scale className="h-5 w-5 text-muted-foreground" />
          </div>
          <p className="text-sm text-muted-foreground">{t.currentWeight}</p>
          <p className="text-2xl font-bold mt-1">{currentWeight ? displayWeight(currentWeight, profile?.units) : '—'}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center mb-2">
            <Flame className="h-5 w-5 text-red-500" />
          </div>
          <p className="text-sm text-muted-foreground">{t.burnedLabel}</p>
          <p className="text-2xl font-bold mt-1">{weekCals}</p>
          <p className="text-sm text-muted-foreground">{t.kcalThisWeek}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center mb-2">
            <Dumbbell className="h-5 w-5 text-blue-500" />
          </div>
          <p className="text-sm text-muted-foreground">{t.workoutsCount}</p>
          <p className="text-2xl font-bold mt-1">{workoutLogs.length}</p>
          <p className="text-sm text-muted-foreground">{weekWorkouts} {t.thisWeek}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="w-10 h-10 bg-orange-500/10 rounded-xl flex items-center justify-center mb-2">
            <Flame className="h-5 w-5 text-orange-500" />
          </div>
          <p className="text-sm text-muted-foreground">{t.currentStreak}</p>
          <p className="text-2xl font-bold mt-1">{streak}</p>
          <p className="text-sm text-muted-foreground">{t.days}</p>
        </div>
        </div>

        {/* Body Metrics */}
        {profile && (
          <div>
            <h2 className="font-bold mb-3">{t.bodyMetrics}</h2>
            <div className="bg-card border border-border rounded-2xl p-4">
              <div className="grid grid-cols-3 gap-3 mb-3 pb-3 border-b border-border">
                <div>
                  <p className="text-sm text-muted-foreground">{t.bmi}</p>
                  <p className="text-xl font-bold mt-0.5">{bmi || '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.bmr}</p>
                  <p className="text-xl font-bold mt-0.5">{bmr || '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.tdee}</p>
                  <p className="text-xl font-bold mt-0.5">{tdee || '—'}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <p className="text-sm text-muted-foreground">{t.heightLabel}</p>
                  <p className="text-sm font-bold mt-0.5">{displayHeight(profile.height, profile.units)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.weightLabel}</p>
                  <p className="text-sm font-bold mt-0.5">{displayWeight(profile.weight, profile.units)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.activityLabel}</p>
                  <p className="text-sm font-bold mt-0.5">
                    {{ sedentary: t.sedentary, lightly_active: t.lightlyActive, moderately_active: t.moderatelyActive, very_active: t.veryActive, extra_active: t.extraActive }[profile.activity_level] || profile.activity_level?.replace(/_/g, ' ') || '—'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Weight Progress Chart */}
        <WeightProgressChart weightLogs={weightLogs} profile={profile} />

        {/* BMI Chart */}
        {bmi && (
          <div>
            <h2 className="font-bold mb-3">{t.bmiChart}</h2>
            <div className="bg-card border border-border rounded-2xl p-5">
              {/* Title row */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-4xl font-bold">{bmi}</span>
                <span className="text-sm text-muted-foreground">{t.yourWeightIs}</span>
                <span className={`text-sm font-semibold px-2.5 py-1 rounded-full ${
                  bmiCategoryRaw?.label === 'Underweight' ? 'bg-blue-100 text-blue-600' :
                  bmiCategoryRaw?.label === 'Normal' ? 'bg-emerald-100 text-emerald-600' :
                  bmiCategoryRaw?.label === 'Overweight' ? 'bg-yellow-100 text-yellow-600' :
                  'bg-red-100 text-red-600'
                }`}>{bmiCategoryLabel}</span>
              </div>

              {/* Colored bar with marker */}
              <div className="relative h-4 rounded-full overflow-visible mb-5">
                <div className="absolute inset-0 flex rounded-full overflow-hidden">
                  {/* Underweight: 15–18.5 = 14.0% of 15–40 range */}
                  <div style={{ width: '14%' }} className="bg-blue-400" />
                  {/* Normal: 18.5–25 = 26% */}
                  <div style={{ width: '26%' }} className="bg-emerald-500" />
                  {/* Overweight: 25–30 = 20% */}
                  <div style={{ width: '20%' }} className="bg-yellow-400" />
                  {/* Obese: 30–40 = 40% */}
                  <div style={{ width: '40%' }} className="bg-red-400" />
                </div>
                {bmiPosition !== null && (
                  <div
                    className="absolute top-1/2 -translate-y-1/2 w-1 h-6 bg-foreground rounded-full shadow-md"
                    style={{ left: `calc(${bmiPosition}% - 2px)` }}
                  />
                )}
              </div>

              {/* Legend with BMI numbers */}
              <div className="flex justify-between">
                {[
                  { dot: 'bg-blue-400', label: t.underweight, range: '<18.5' },
                  { dot: 'bg-emerald-500', label: t.normal, range: '18.5–24.9' },
                  { dot: 'bg-yellow-400', label: t.overweight, range: '25.0–29.9' },
                  { dot: 'bg-red-400', label: t.obese, range: '>30.0' },
                ].map(item => (
                  <div key={item.range} className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${item.dot} flex-shrink-0`} />
                      <span className="font-medium text-sm leading-tight">{item.label}</span>
                    </div>
                    <span className="text-muted-foreground text-sm pl-2.5">{item.range}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Badges */}
        <BadgesSection earnedKeys={earnedKeys} />
      </div>
      )}
    </PullToRefresh>
  );
}
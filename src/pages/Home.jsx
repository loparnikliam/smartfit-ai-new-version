// @ts-ignore
import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
// @ts-ignore
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getToday, calculateBMI } from '@/lib/fitness-utils';
import { Skeleton } from '@/components/ui/skeleton';
// @ts-ignore
import { Dumbbell, UtensilsCrossed, Camera, TrendingUp, MessageCircle, Activity, Trophy, Zap, Flame, ChevronRight, PlusCircle } from 'lucide-react';
import QuickAddCaloriesModal from '@/components/home/QuickAddCaloriesModal';
import MacroBar from '@/components/home/MacroBar';
// @ts-ignore
import { cn } from '@/lib/utils';
import { useLanguage } from '@/lib/LanguageContext';
import { useSubscription } from '@/hooks/useSubscription';
import TrialBanner from '@/components/profile/TrialBanner';
import PaywallModal from '@/components/profile/PaywallModal';
import PullToRefresh from '@/components/common/PullToRefresh';
import { FEATURES } from '@/lib/features';

const STEPS = 7127;

export default function Home() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const today = getToday();

  // @ts-ignore
  const tr = (key, fallback) => (t && t[key]) ? t[key] : fallback;

  const { data: profiles, isLoading: loadingProfile, isFetching: isFetchingProfile } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles?.[0];

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: foodLogs = [] } = useQuery({
    queryKey: ['foodLogs', today],
    queryFn: () => base44.entities.FoodLog.filter({ date: today }),
    enabled: !!profile,
  });

  const { data: workoutLogs = [] } = useQuery({
    queryKey: ['workoutLogs'],
    queryFn: () => base44.entities.WorkoutLog.list('-date', 100),
    enabled: !!profile,
  });

  const totals = useMemo(() => {
    const logs = Array.isArray(foodLogs) ? foodLogs : [];
    return logs.reduce((acc, log) => ({
      calories: acc.calories + (log.calories || 0),
      protein: acc.protein + (log.protein || 0),
      carbs: acc.carbs + (log.carbs || 0),
      fat: acc.fat + (log.fat || 0),
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [foodLogs]);

  const weekWorkouts = (Array.isArray(workoutLogs) ? workoutLogs : []).filter(l => {
    const d = new Date(l.date);
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    return d >= weekAgo;
  }).length;

  const bmi = profile?.weight && profile?.height ? calculateBMI(profile.weight, profile.height) : null;
  const calTarget = profile?.daily_calorie_target || 2000;
  const burned = (Array.isArray(workoutLogs) ? workoutLogs : []).filter(l => l.date === today).reduce((sum, l) => sum + (l.calories_burned || 0), 0);
  const available = Math.max(calTarget - totals.calories + burned, 0);

  const firstName = user?.full_name?.split(' ')[0] || 'Athlete';
  const { trialActive, trialDaysLeft } = useSubscription(profile);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showQuickAdd, setShowQuickAdd] = useState(false);

  useEffect(() => {
    if (!profile?.id) return;

    const today = getToday();
    const lastActive = profile.last_active_date;

    if (lastActive === today) return;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const currentStreak = profile.current_streak || 0;
    const longestStreak = profile.longest_streak || 0;

    let newStreak;
    if (lastActive === yesterdayStr) {
      newStreak = currentStreak + 1;
    } else {
      newStreak = 1;
    }

    const newLongest = Math.max(longestStreak, newStreak);

    base44.entities.UserProfile.update(profile.id, {
      current_streak: newStreak,
      longest_streak: newLongest,
      last_active_date: today,
    }).then(() => {
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    });
  }, [profile?.id]);

  const quickActions = [
    { icon: Dumbbell, label: tr('logWorkout', 'Log Workout'), path: '/workouts' },
    { icon: UtensilsCrossed, label: tr('logMeal', 'Log Meal'), path: '/nutrition?tab=database' },
    { icon: TrendingUp, label: tr('viewProgress', 'View Progress'), path: '/progress' },
    { icon: MessageCircle, label: tr('aiTrainer', 'AI Trainer'), path: '/ai-chat' },
    { icon: Activity, label: tr('logSport', 'Log Sport'), path: '/sport-tracking' },
  ];
  const quickAddAction = { icon: PlusCircle, label: tr('quickAddCalories', 'Quick Add Calories') };

  useEffect(() => {
    if (!loadingProfile && !isFetchingProfile && profiles && profiles.length === 0) {
      const shown = localStorage.getItem('permissions_screen_shown');
      navigate(shown ? '/onboarding' : '/permissions');
    }
  }, [loadingProfile, isFetchingProfile, profiles, navigate]);

  if (loadingProfile || !profile) {
    return (
      <div className="p-6 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
      </div>
    );
  }

  return (
    <PullToRefresh className="pb-24 max-w-lg mx-auto pt-[env(safe-area-inset-top)]" queryKeys={[['userProfile'], ['foodLogs', today], ['workoutLogs'], ['currentUser']]}>
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
      {showQuickAdd && <QuickAddCaloriesModal onClose={() => setShowQuickAdd(false)} />}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <div>
          <p className="text-sm text-muted-foreground">{tr('goodAfternoon', 'Good Afternoon')},</p>
          <h1 className="text-2xl font-bold">{firstName}</h1>
        </div>
      </div>

      <div className="px-5 space-y-4">
        {trialActive && (
          <TrialBanner trialDaysLeft={trialDaysLeft} onUpgrade={() => setShowPaywall(true)} />
        )}

        {profile.current_streak > 0 && (
          <div className="bg-orange-500/10 border border-orange-500/20 rounded-2xl px-4 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-orange-500" fill="currentColor" />
              <span className="font-semibold text-sm text-orange-500">{profile.current_streak} {tr('dayStreak', 'Day Streak')}</span>
            </div>
            <span className="text-sm text-muted-foreground">{tr('dontLoseStreak', "Don't lose your streak!")}</span>
          </div>
        )}

        <div className="bg-card rounded-2xl border border-border p-5">
          <p className="text-sm font-semibold tracking-widest text-muted-foreground mb-3">{tr('calories', 'Calories')}</p>
          <p className="text-5xl font-bold mb-1">{available} <span className="text-lg font-normal text-muted-foreground">{tr('left', 'left')}</span></p>
          <div className="h-1.5 bg-muted rounded-full mb-3">
            <div className="h-full bg-foreground rounded-full transition-all" style={{ width: `${Math.min((totals.calories / calTarget) * 100, 100)}%` }} />
          </div>
          <div className="flex gap-5 text-sm">
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-foreground" />
              <span className="text-muted-foreground font-medium">{totals.calories}</span>
              <span className="text-sm text-muted-foreground">{tr('eaten', 'eaten')}</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-muted-foreground font-medium">{burned}</span>
              <span className="text-sm text-muted-foreground">{tr('burned', 'burned')}</span>
            </div>
            <div className="flex-1 flex flex-col items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-muted-foreground font-medium">{available}</span>
              <span className="text-sm text-muted-foreground">{tr('available', 'available')}</span>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-border">
            <MacroBar
              proteinCurrent={totals.protein} proteinTarget={profile.protein_target || 191}
              carbsCurrent={totals.carbs}     carbsTarget={profile.carbs_target || 255}
              fatCurrent={totals.fat}         fatTarget={profile.fat_target || 85}
            />
          </div>
        </div>

        <div className="bg-card border border-border rounded-2xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/b24c4617c_feeticojnn.png" width="26" height="22" style={{ objectFit: 'contain' }} className="dark:[filter:invert(1)]" />
            <div>
              <p className="font-bold text-lg">{STEPS.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">{tr('steps', 'steps')}</p>
            </div>
          </div>
          <span className="text-sm text-muted-foreground">~285 kcal</span>
        </div>

        <div>
          <h2 className="font-bold mb-3">{tr('quickActions', 'Quick Actions')}</h2>
          <div className="grid grid-cols-3 gap-3">
            {quickActions.map(({ icon: Icon, label, path }) => (
              <Link key={label} to={path}
                className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform">
                <Icon className="h-6 w-6 text-foreground" />
                <span className="text-sm font-medium text-center leading-tight">{label}</span>
              </Link>
            ))}
            <button
              onClick={() => setShowQuickAdd(true)}
              className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center gap-2 active:scale-95 transition-transform">
              <quickAddAction.icon className="h-6 w-6 text-foreground" />
              <span className="text-sm font-medium text-center leading-tight">{quickAddAction.label}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center">
            <Trophy className="h-6 w-6 text-muted-foreground mb-1" />
            <p className="text-2xl font-bold">{profile.total_workouts || 0}</p>
            <p className="text-sm text-muted-foreground">{tr('workoutsCount', 'Workouts')}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center">
            <svg className="h-6 w-6 mb-1" viewBox="0 0 100 100" fill="#ef4444">
              <rect x="22" y="10" width="6" height="80" rx="3"/>
              <rect x="12" y="86" width="26" height="8" rx="4"/>
              <circle cx="25" cy="13" r="6"/>
              <path d="M28 18 C28 18 55 14 75 22 C75 22 68 30 75 42 C75 42 50 36 28 44 Z"/>
            </svg>
            <p className="text-2xl font-bold">{weekWorkouts}</p>
            <p className="text-sm text-muted-foreground">{tr('thisWeek', 'This Week')}</p>
          </div>
          <div className="bg-card border border-border rounded-2xl p-4 flex flex-col items-center">
            <Zap className="h-6 w-6 text-accent mb-1" />
            <p className="text-2xl font-bold">{bmi || '—'}</p>
            <p className="text-sm text-muted-foreground">{tr('bmi', 'BMI')}</p>
          </div>
        </div>

        {FEATURES.supplements && (
          <Link to="/profile" className="bg-card border border-border rounded-2xl p-4 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">{tr('supplements', 'Supplements')}</p>
              <p className="text-sm text-muted-foreground mt-0.5">{tr('trackSupplements', 'Track your supplements')}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        )}
      </div>
    </PullToRefresh>
  );
}
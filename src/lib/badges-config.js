import {
  Flame, Trophy, Medal, Star, Diamond, Snowflake, Crown, Rocket, Zap,
  Dumbbell, Target, Activity, Award, Salad, UtensilsCrossed, ChefHat,
  Scale, BarChart2, Calendar, Heart,
} from 'lucide-react';

// Badge icon: { icon: LucideComponent, color: string, bg: string }
export const ALL_BADGES = [
  // ── STREAK badges ──
  { key: 'streak_3',    icon: Flame,           iconColor: '#f97316', iconBg: '#fff7ed', label: '3-Day Streak',      desc: 'Log activity 3 days in a row',        category: 'streak' },
  { key: 'streak_7',    icon: Flame,           iconColor: '#f97316', iconBg: '#fff7ed', label: 'Week Warrior',       desc: '7-day streak',                        category: 'streak' },
  { key: 'streak_10',   icon: Flame,           iconColor: '#ef4444', iconBg: '#fef2f2', label: '10-Day Blaze',       desc: '10-day streak',                       category: 'streak' },
  { key: 'streak_14',   icon: Flame,           iconColor: '#dc2626', iconBg: '#fef2f2', label: 'Two Weeks Hot',      desc: '14-day streak',                       category: 'streak' },
  { key: 'streak_21',   icon: Zap,             iconColor: '#7c3aed', iconBg: '#f5f3ff', label: 'Habit Formed',       desc: '21-day streak — a habit is born',     category: 'streak' },
  { key: 'streak_30',   icon: Medal,           iconColor: '#d97706', iconBg: '#fffbeb', label: 'Monthly Master',     desc: '30-day streak',                       category: 'streak' },
  { key: 'streak_50',   icon: Diamond,         iconColor: '#0ea5e9', iconBg: '#f0f9ff', label: '50-Day Diamond',     desc: '50-day streak',                       category: 'streak' },
  { key: 'streak_100',  icon: Snowflake,       iconColor: '#0284c7', iconBg: '#f0f9ff', label: 'Century Streak',     desc: '100-day streak',                      category: 'streak' },
  { key: 'streak_365',  icon: Crown,           iconColor: '#b45309', iconBg: '#fffbeb', label: 'Year of Fire',       desc: '365-day streak — a full year!',       category: 'streak' },
  { key: 'streak_500',  icon: Rocket,          iconColor: '#7c3aed', iconBg: '#f5f3ff', label: '500-Day Legend',     desc: '500-day streak',                      category: 'streak' },
  { key: 'streak_1000', icon: Crown,           iconColor: '#f59e0b', iconBg: '#fffbeb', label: '1000-Day God',       desc: '1000-day streak — legendary!',        category: 'streak' },

  // ── WORKOUT badges ──
  { key: 'workout_1',        icon: Dumbbell,   iconColor: '#64748b', iconBg: '#f8fafc', label: 'First Rep',       desc: 'Log your first workout',              category: 'workout' },
  { key: 'workout_5',        icon: Dumbbell,   iconColor: '#0ea5e9', iconBg: '#f0f9ff', label: 'Getting Started', desc: 'Log 5 workouts',                      category: 'workout' },
  { key: 'workout_10',       icon: Target,     iconColor: '#0284c7', iconBg: '#f0f9ff', label: '10 Workouts',     desc: 'Log 10 workouts',                     category: 'workout' },
  { key: 'workout_25',       icon: Activity,   iconColor: '#059669', iconBg: '#f0fdf4', label: '25 Workouts',     desc: 'Log 25 workouts',                     category: 'workout' },
  { key: 'workout_50',       icon: Medal,      iconColor: '#d97706', iconBg: '#fffbeb', label: '50 Workouts',     desc: 'Log 50 workouts',                     category: 'workout' },
  { key: 'workout_75',       icon: Award,      iconColor: '#7c3aed', iconBg: '#f5f3ff', label: '75 Workouts',     desc: 'Log 75 workouts',                     category: 'workout' },
  { key: 'workout_100',      icon: Trophy,     iconColor: '#f59e0b', iconBg: '#fffbeb', label: '100 Workouts',    desc: 'Log 100 workouts — iron will!',       category: 'workout' },
  { key: 'workout_250',      icon: Trophy,     iconColor: '#0ea5e9', iconBg: '#f0f9ff', label: '250 Workouts',    desc: 'Log 250 workouts',                    category: 'workout' },
  { key: 'workout_500',      icon: Star,       iconColor: '#f59e0b', iconBg: '#fffbeb', label: '500 Workouts',    desc: 'Log 500 workouts — elite level!',     category: 'workout' },
  { key: 'workout_1000',     icon: Crown,      iconColor: '#dc2626', iconBg: '#fef2f2', label: '1000 Workouts',   desc: 'Log 1000 workouts — immortal!',       category: 'workout' },
  { key: 'workout_streak_7', icon: Calendar,   iconColor: '#0284c7', iconBg: '#f0f9ff', label: '7-Day Grind',     desc: 'Work out 7 days in a row',            category: 'workout' },

  // ── NUTRITION badges ──
  { key: 'meal_1',      icon: UtensilsCrossed, iconColor: '#059669', iconBg: '#f0fdf4', label: 'First Bite',        desc: 'Log your first meal',                 category: 'nutrition' },
  { key: 'meal_5',      icon: Salad,           iconColor: '#16a34a', iconBg: '#f0fdf4', label: '5 Meals Logged',    desc: 'Log 5 meals',                         category: 'nutrition' },
  { key: 'meal_3day',   icon: Calendar,        iconColor: '#0284c7', iconBg: '#f0f9ff', label: '3-Day Logger',      desc: 'Log meals 3 days in a row',           category: 'nutrition' },
  { key: 'meal_50',     icon: UtensilsCrossed, iconColor: '#7c3aed', iconBg: '#f5f3ff', label: '50 Meals Logged',   desc: 'Log 50 meals',                        category: 'nutrition' },
  { key: 'meal_100',    icon: ChefHat,         iconColor: '#d97706', iconBg: '#fffbeb', label: '100 Meals Logged',  desc: 'Log 100 meals',                       category: 'nutrition' },
  { key: 'meal_200',    icon: ChefHat,         iconColor: '#b45309', iconBg: '#fffbeb', label: '200 Meals Logged',  desc: 'Log 200 meals',                       category: 'nutrition' },
  { key: 'meal_500',    icon: ChefHat,         iconColor: '#7c3aed', iconBg: '#f5f3ff', label: '500 Meals Logged',  desc: 'Log 500 meals — food fanatic!',       category: 'nutrition' },
  { key: 'calorie_1',   icon: Target,          iconColor: '#059669', iconBg: '#f0fdf4', label: 'Calorie Bullseye',  desc: 'Hit your calorie goal for the day',   category: 'nutrition' },
  { key: 'calorie_7',   icon: Target,          iconColor: '#0284c7', iconBg: '#f0f9ff', label: '7x Calorie Goal',   desc: 'Hit calorie goal 7 times',            category: 'nutrition' },
  { key: 'calorie_10',  icon: Star,            iconColor: '#f59e0b', iconBg: '#fffbeb', label: '10x Calorie Goal',  desc: 'Hit calorie goal 10 times',           category: 'nutrition' },
  { key: 'calorie_30',  icon: Star,            iconColor: '#d97706', iconBg: '#fffbeb', label: '30x Calorie Goal',  desc: 'Hit calorie goal 30 times',           category: 'nutrition' },
  { key: 'calorie_50',  icon: Star,            iconColor: '#b45309', iconBg: '#fffbeb', label: '50x Calorie Goal',  desc: 'Hit calorie goal 50 times',           category: 'nutrition' },
  { key: 'protein_pro', icon: Dumbbell,        iconColor: '#dc2626', iconBg: '#fef2f2', label: 'Protein Pro',       desc: 'Log 50g+ protein in a single day',   category: 'nutrition' },

  // ── WEIGHT badges ──
  { key: 'weight_1',      icon: Scale,    iconColor: '#64748b', iconBg: '#f8fafc', label: 'Weigh-In',           desc: 'Log your first weight',               category: 'weight' },
  { key: 'weight_5',      icon: BarChart2,iconColor: '#0284c7', iconBg: '#f0f9ff', label: '5 Weigh-Ins',        desc: 'Log weight 5 times',                  category: 'weight' },
  { key: 'weight_10',     icon: BarChart2,iconColor: '#0369a1', iconBg: '#e0f2fe', label: 'Consistent Tracker', desc: 'Log weight 10 times',                 category: 'weight' },
  { key: 'weight_25',     icon: Calendar, iconColor: '#7c3aed', iconBg: '#f5f3ff', label: '25 Weigh-Ins',       desc: 'Log weight 25 times',                 category: 'weight' },
  { key: 'weight_50',     icon: Dumbbell, iconColor: '#d97706', iconBg: '#fffbeb', label: '50 Weigh-Ins',       desc: 'Log weight 50 times — dedicated!',   category: 'weight' },
  { key: 'weight_loss_1', icon: Activity, iconColor: '#059669', iconBg: '#f0fdf4', label: '1kg Lost',           desc: 'Lose 1kg from your starting weight', category: 'weight' },
  { key: 'weight_goal',   icon: Trophy,   iconColor: '#f59e0b', iconBg: '#fffbeb', label: 'Goal Achieved!',     desc: 'Reach your goal weight',              category: 'weight' },
];

export const CATEGORY_LABELS = {
  streak:    { label: 'Streak',    icon: Flame },
  workout:   { label: 'Workouts',  icon: Dumbbell },
  nutrition: { label: 'Nutrition', icon: UtensilsCrossed },
  weight:    { label: 'Weight',    icon: Scale },
};

export function computeEarnedBadges(stats) {
  const earned = [];
  const {
    streak = 0,
    totalWorkouts = 0,
    workoutStreak = 0,
    totalMeals = 0,
    calorieGoalHits = 0,
    maxProteinInDay = 0,
    totalWeightLogs = 0,
    startingWeight = 0,
    currentWeight = 0,
    reachedGoalWeight = false,
  } = stats;

  if (streak >= 3)    earned.push('streak_3');
  if (streak >= 7)    earned.push('streak_7');
  if (streak >= 10)   earned.push('streak_10');
  if (streak >= 14)   earned.push('streak_14');
  if (streak >= 21)   earned.push('streak_21');
  if (streak >= 30)   earned.push('streak_30');
  if (streak >= 50)   earned.push('streak_50');
  if (streak >= 100)  earned.push('streak_100');
  if (streak >= 365)  earned.push('streak_365');
  if (streak >= 500)  earned.push('streak_500');
  if (streak >= 1000) earned.push('streak_1000');

  if (totalWorkouts >= 1)    earned.push('workout_1');
  if (totalWorkouts >= 5)    earned.push('workout_5');
  if (totalWorkouts >= 10)   earned.push('workout_10');
  if (totalWorkouts >= 25)   earned.push('workout_25');
  if (totalWorkouts >= 50)   earned.push('workout_50');
  if (totalWorkouts >= 75)   earned.push('workout_75');
  if (totalWorkouts >= 100)  earned.push('workout_100');
  if (totalWorkouts >= 250)  earned.push('workout_250');
  if (totalWorkouts >= 500)  earned.push('workout_500');
  if (totalWorkouts >= 1000) earned.push('workout_1000');
  if (workoutStreak >= 7)    earned.push('workout_streak_7');

  if (totalMeals >= 1)   earned.push('meal_1');
  if (totalMeals >= 5)   earned.push('meal_5');
  if (totalMeals >= 50)  earned.push('meal_50');
  if (totalMeals >= 100) earned.push('meal_100');
  if (totalMeals >= 200) earned.push('meal_200');
  if (totalMeals >= 500) earned.push('meal_500');
  if (calorieGoalHits >= 1)  earned.push('calorie_1');
  if (calorieGoalHits >= 7)  earned.push('calorie_7');
  if (calorieGoalHits >= 10) earned.push('calorie_10');
  if (calorieGoalHits >= 30) earned.push('calorie_30');
  if (calorieGoalHits >= 50) earned.push('calorie_50');
  if (maxProteinInDay >= 50)  earned.push('protein_pro');
  if (stats.mealStreakDays >= 3) earned.push('meal_3day');

  if (totalWeightLogs >= 1)  earned.push('weight_1');
  if (totalWeightLogs >= 5)  earned.push('weight_5');
  if (totalWeightLogs >= 10) earned.push('weight_10');
  if (totalWeightLogs >= 25) earned.push('weight_25');
  if (totalWeightLogs >= 50) earned.push('weight_50');
  if (startingWeight > 0 && currentWeight > 0 && startingWeight - currentWeight >= 1) earned.push('weight_loss_1');
  if (reachedGoalWeight)     earned.push('weight_goal');

  return earned;
}
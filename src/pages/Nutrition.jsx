// @ts-ignore
import React, { useState, useMemo } from 'react';
import PullToRefresh from '@/components/common/PullToRefresh';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { invokeGated } from '@/lib/api-error';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getToday } from '@/lib/fitness-utils';
// @ts-ignore
import { Button } from '@/components/ui/button';
import { Plus, Sparkles, Loader2, Trash2, Crown, BarChart2, ChefHat, Database, Flame } from 'lucide-react';
import PaywallModal from '@/components/profile/PaywallModal';
import AddFoodDialog from '@/components/nutrition/AddFoodDialog';
import MealPlanCard from '@/components/nutrition/MealPlanCard';
import RecipesTab from '@/components/nutrition/RecipesTab';
import FoodDatabaseTab from '@/components/nutrition/FoodDatabaseTab';

export default function Nutrition() {
  const queryClient = useQueryClient();
  const { t, lang } = useLanguage();
  const today = getToday();
  const urlParams = new URLSearchParams(window.location.search);
  const [showAddFood, setShowAddFood] = useState(false);
  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [regeneratingMeal, setRegeneratingMeal] = useState(null);
  const [activeTab, setActiveTab] = useState(urlParams.get('tab') === 'database' ? 'database' : 'today');
  const [showPaywall, setShowPaywall] = useState(false);
  const [mealsView, setMealsView] = useState('plan');

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = Array.isArray(profiles) ? profiles[0] : null;
  const isPremium = profile?.subscription === 'premium' || profile?.subscription === 'trial';

  const { data: foodLogs = [] } = useQuery({
    queryKey: ['foodLogs', today],
    queryFn: () => base44.entities.FoodLog.filter({ date: today }),
  });

  const { data: mealPlans = [] } = useQuery({
    queryKey: ['mealPlans', today],
    queryFn: () => base44.entities.MealPlan.filter({ date: today }),
  });

  const { data: workoutLogs = [] } = useQuery({
    queryKey: ['workoutLogs', today],
    queryFn: () => base44.entities.WorkoutLog.filter({ date: today }),
  });

  const deleteFood = useMutation({
    // @ts-ignore
    mutationFn: (id) => base44.entities.FoodLog.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['foodLogs', today] }),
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

  const calTarget = profile?.daily_calorie_target || 2547;
  const burned = (Array.isArray(workoutLogs) ? workoutLogs : []).reduce((sum, l) => sum + (l.calories_burned || 0), 0);
  const remaining = Math.max(calTarget - totals.calories + burned, 0);
  const safeMealPlans = Array.isArray(mealPlans) ? mealPlans : [];
  const todayPlan = safeMealPlans[0];

  const generateMealPlan = async () => {
    if (!profile) return;
    setGeneratingPlan(true);

    const resp = await invokeGated(base44, 'generateMealPlan', { lang }, () => setShowPaywall(true));
    if (!resp) { setGeneratingPlan(false); return; }
    if (resp.data?.error) { setGeneratingPlan(false); return; }
    const result = resp.data;
    // @ts-ignore
    const sanitizeIngredients = (arr) =>
      (Array.isArray(arr) ? arr : []).map(i => typeof i === 'string' ? i : Object.values(i || {}).filter(Boolean).join(' '));
    // @ts-ignore
    const meals = (Array.isArray(result?.meals) ? result.meals : []).map(m => ({
      ...m,
      ingredients: sanitizeIngredients(m.ingredients),
    }));
    // @ts-ignore
    const totalsCalc = (Array.isArray(meals) ? meals : []).reduce((a, m) => ({ cal: a.cal + (m.calories || 0), p: a.p + (m.protein || 0), c: a.c + (m.carbs || 0), f: a.f + (m.fat || 0) }), { cal: 0, p: 0, c: 0, f: 0 });
    await base44.entities.MealPlan.create({ date: today, meals, total_calories: totalsCalc.cal, total_protein: totalsCalc.p, total_carbs: totalsCalc.c, total_fat: totalsCalc.f });
    queryClient.invalidateQueries({ queryKey: ['mealPlans', today] });
    setGeneratingPlan(false);
  };

  // @ts-ignore
  const regenerateMeal = async (mealType) => {
    if (!profile || !todayPlan) return;
    setRegeneratingMeal(mealType);

    const resp = await invokeGated(base44, 'regenerateMeal', { mealType, lang }, () => setShowPaywall(true));
    if (!resp) { setRegeneratingMeal(null); return; }
    if (resp.data?.error) { setRegeneratingMeal(null); return; }
    const result = resp.data;
    // @ts-ignore
    const sanitizeIngredients = (arr) =>
      (Array.isArray(arr) ? arr : []).map(i => typeof i === 'string' ? i : Object.values(i || {}).filter(Boolean).join(' '));

    const newMeal = { ...result, meal_type: mealType, ingredients: sanitizeIngredients(result.ingredients) };
    const planMeals = Array.isArray(todayPlan.meals) ? todayPlan.meals : [];
    const updatedMeals = planMeals.map(m => m.meal_type === mealType ? newMeal : m);
    // @ts-ignore
    const totalsCalc = (Array.isArray(updatedMeals) ? updatedMeals : []).reduce((a, m) => ({
      cal: a.cal + (m.calories || 0), p: a.p + (m.protein || 0),
      c: a.c + (m.carbs || 0), f: a.f + (m.fat || 0),
    }), { cal: 0, p: 0, c: 0, f: 0 });

    await base44.entities.MealPlan.update(todayPlan.id, {
      meals: updatedMeals,
      total_calories: totalsCalc.cal,
      total_protein: totalsCalc.p,
      total_carbs: totalsCalc.c,
      total_fat: totalsCalc.f,
    });
    queryClient.invalidateQueries({ queryKey: ['mealPlans', today] });
    setRegeneratingMeal(null);
  };

  // @ts-ignore
  const customMealRequest = async (mealType, userRequest) => {
    if (!profile || !todayPlan) return;
    setRegeneratingMeal(mealType);

    const resp = await invokeGated(base44, 'customMealRequest', { mealType, userRequest, lang }, () => setShowPaywall(true));
    if (!resp) { setRegeneratingMeal(null); return; }
    if (resp.data?.error) { setRegeneratingMeal(null); return; }
    const result = resp.data;
    // @ts-ignore
    const sanitizeIngredients2 = (arr) =>
      (Array.isArray(arr) ? arr : []).map(i => typeof i === 'string' ? i : Object.values(i || {}).filter(Boolean).join(' '));

    const newMeal = { ...result, meal_type: mealType, ingredients: sanitizeIngredients2(result.ingredients) };
    const planMeals = Array.isArray(todayPlan.meals) ? todayPlan.meals : [];
    const updatedMeals = planMeals.map(m => m.meal_type === mealType ? newMeal : m);
    // @ts-ignore
    const totalsCalc = (Array.isArray(updatedMeals) ? updatedMeals : []).reduce((a, m) => ({
      cal: a.cal + (m.calories || 0), p: a.p + (m.protein || 0),
      c: a.c + (m.carbs || 0), f: a.f + (m.fat || 0),
    }), { cal: 0, p: 0, c: 0, f: 0 });

    await base44.entities.MealPlan.update(todayPlan.id, {
      meals: updatedMeals,
      total_calories: totalsCalc.cal,
      total_protein: totalsCalc.p,
      total_carbs: totalsCalc.c,
      total_fat: totalsCalc.f,
    });
    queryClient.invalidateQueries({ queryKey: ['mealPlans', today] });
    setRegeneratingMeal(null);
  };

  const macroIcons = {
    protein: (
      <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/3fdf62d4e_xteakkkk.jpg" width="22" height="22" style={{ objectFit: 'contain' }} className="[mix-blend-mode:multiply] dark:[mix-blend-mode:screen] dark:invert" />
    ),
    carbs: (
      <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/72da02e4c_wheat.PNG" width="22" height="22" style={{ objectFit: 'contain' }} className="[mix-blend-mode:multiply] dark:[mix-blend-mode:screen] dark:invert" />
    ),
    fat: (
      <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/d43743b39_avocadoooo.PNG" width="22" height="22" style={{ objectFit: 'contain' }} className="[mix-blend-mode:multiply] dark:[mix-blend-mode:screen] dark:invert" />
    ),
  };
  const macros = [
    // @ts-ignore
    { label: t?.protein || 'Protein', current: totals.protein, target: profile?.protein_target || 191, color: 'text-blue-500', iconKey: 'protein' },
    // @ts-ignore
    { label: t?.carbsLabel || 'Carbs', current: totals.carbs, target: profile?.carbs_target || 255, color: 'text-amber-500', iconKey: 'carbs' },
    // @ts-ignore
    { label: t?.fatLabel || 'Fat', current: totals.fat, target: profile?.fat_target || 85, color: 'text-red-500', iconKey: 'fat' },
  ];

  const safeFoodLogs = Array.isArray(foodLogs) ? foodLogs : [];

  return (
    <PullToRefresh className="pb-24 max-w-lg mx-auto pt-[env(safe-area-inset-top)]" queryKeys={[['userProfile'], ['foodLogs', today], ['mealPlans', today], ['workoutLogs', today]]}>
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{t?.
// @ts-ignore
        nutrition || 'Nutrition'}</h1>
        <button onClick={isPremium ? generateMealPlan : () => setShowPaywall(true)} disabled={generatingPlan}
          className="flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-xl text-xs font-semibold">
          {generatingPlan ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isPremium ? <Sparkles className="h-3.5 w-3.5" /> : <Crown className="h-3.5 w-3.5" />}
          {t?.
// @ts-ignore
          aiPlan || 'AI Plan'}
        </button>
      </div>

      {/* Tabs */}
      <div className="px-5 mb-4">
        <div className="bg-muted rounded-2xl p-1 flex">
          {[
            // @ts-ignore
            { key: 'today', label: t?.today || 'Today', icon: BarChart2 },
            // @ts-ignore
            { key: 'recipes', label: t?.recipes || 'Recipes', icon: ChefHat },
            // @ts-ignore
            { key: 'database', label: t?.foodDatabase || 'Food DB', icon: Database },
          ].map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all flex items-center justify-center gap-1.5 ${activeTab === tab.key ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'recipes' && (
        <div className="px-5 pb-8">
          <RecipesTab />
        </div>
      )}

      {activeTab === 'database' && (
        <div className="px-5 pb-8">
          <FoodDatabaseTab />
        </div>
      )}

      <div className={`px-5 space-y-4 ${activeTab !== 'today' ? 'hidden' : ''}`} style={activeTab !== 'today' ? {display:'none'} : {}}>
        {/* Calories */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-4 mb-3">
            <div className="flex-1 text-center">
              <p className="text-3xl font-bold">{totals.calories}</p>
              <p className="text-xs text-muted-foreground">{t?.
// @ts-ignore
              consumed || 'Consumed'}</p>
            </div>
            {burned > 0 && (
              <>
                <div className="w-px h-10 bg-border" />
                <div className="flex-1 text-center">
                  <p className="text-3xl font-bold text-accent">{burned}</p>
                  <p className="text-xs text-muted-foreground">{t?.
// @ts-ignore
                  burned || 'Burned'}</p>
                </div>
              </>
            )}
            <div className="w-px h-10 bg-border" />
            <div className="flex-1 text-center">
              <p className="text-3xl font-bold text-emerald-500">{remaining}</p>
              <p className="text-xs text-muted-foreground">{t?.
// @ts-ignore
              remaining || 'Remaining'}</p>
            </div>
          </div>
          <div className="h-1.5 bg-muted rounded-full">
            <div className="h-full bg-foreground rounded-full transition-all" style={{ width: `${Math.min((totals.calories / calTarget) * 100, 100)}%` }} />
          </div>
          <p className="text-xs text-center text-muted-foreground mt-2">{t?.
// @ts-ignore
          dailyTarget || 'Daily Target'}: {calTarget} kcal</p>
        </div>

        {/* Macros */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="font-semibold text-sm mb-3">{t?.
// @ts-ignore
          macros || 'Macros'}</p>
          <div className="space-y-3">
            {macros.map(m => (
              <div key={m.label} className="flex items-center gap-3">
                <div className="flex-shrink-0">{
// @ts-ignore
                macroIcons[m.iconKey]}</div>
                <span className={`text-sm font-medium flex-1 ${m.color}`}>{m.label}</span>
                <span className="text-sm text-muted-foreground">{m.current}/{m.target}g</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Meals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">{t?.
// @ts-ignore
            todaysMeals || "Today's Meals"}</h2>
            <div className="flex bg-muted rounded-xl p-0.5 gap-0.5">
              <button
                onClick={() => setMealsView('plan')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${mealsView === 'plan' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                Meal Plan
              </button>
              <button
                onClick={() => setMealsView('logged')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${mealsView === 'logged' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                Food Eaten{safeFoodLogs.length > 0 ? ` (${safeFoodLogs.length})` : ''}
              </button>
            </div>
          </div>

          {mealsView === 'plan' && (
            <>
              {!todayPlan ? (
                <div className="text-center py-10">
                  <div className="mb-3 flex justify-center">
                    <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center">
                      <Flame className="h-7 w-7 text-muted-foreground" />
                    </div>
                  </div>
                  <p className="text-muted-foreground text-sm">{t?.
// @ts-ignore
                  noMealPlan || 'No meal plan found'}</p>
                  <button onClick={generateMealPlan} disabled={generatingPlan}
                    className="mt-4 bg-foreground text-background px-6 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 mx-auto">
                    {generatingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {t?.
// @ts-ignore
                    generateAIMealPlan || 'Generate AI Meal Plan'}
                  </button>
                </div>
              ) : (
                (Array.isArray(todayPlan.meals) ? todayPlan.meals : []).map((meal, i) => (
                  <MealPlanCard
                    key={i}
                    meal={meal}
                    onRegenerate={() => regenerateMeal(meal.meal_type)}
                    // @ts-ignore
                    onCustomMeal={(req) => customMealRequest(meal.meal_type, req)}
                    regenerating={regeneratingMeal === meal.meal_type}
                    isPremium={isPremium}
                    onPaywall={() => setShowPaywall(true)}
                  />
                ))
              )}
            </>
          )}

          {mealsView === 'logged' && (
            <>
              {safeFoodLogs.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-muted-foreground text-sm">No Food Logged</p>
                </div>
              ) : (
                safeFoodLogs.map(log => (
                  <div key={log.id} className="bg-card border border-border rounded-2xl mb-2 overflow-hidden">
                    {log.image_url && (
                      <div className="w-full h-36 overflow-hidden">
                        <img src={log.image_url} alt={log.food_name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-3 flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{log.food_name}</p>
                        <p className="text-xs text-muted-foreground capitalize mb-1.5">{t?.[log.meal_type] || log.meal_type}</p>
                        <div className="flex gap-2 flex-wrap">
                          <span className="text-xs font-bold text-orange-500">{log.calories} kcal</span>
                          {log.protein > 0 && <span className="text-xs text-blue-500">P: {log.protein}g</span>}
                          {log.carbs > 0 && <span className="text-xs text-amber-500">C: {log.carbs}g</span>}
                          {log.fat > 0 && <span className="text-xs text-red-500">F: {log.fat}g</span>}
                        </div>
                      </div>
                      <button onClick={() => deleteFood.mutate(log.id)} className="text-muted-foreground hover:text-destructive p-1 flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </>
          )}

          <button onClick={() => setActiveTab('database')}
            className="w-full mt-3 py-4 border border-dashed border-border rounded-2xl flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <Plus className="h-4 w-4" /> {t?.
// @ts-ignore
            logCustomMeal || 'Log Custom Meal'}
          </button>
        </div>
      </div>

      <AddFoodDialog open={showAddFood} onOpenChange={setShowAddFood}
        onAdded={() => queryClient.invalidateQueries({ queryKey: ['foodLogs', today] })} />
    </PullToRefresh>
  );
}
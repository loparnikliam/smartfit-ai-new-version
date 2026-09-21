import React, { useState, useMemo } from 'react';
import PullToRefresh from '@/components/common/PullToRefresh';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getToday } from '@/lib/fitness-utils';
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
  const [regeneratingMeal, setRegeneratingMeal] = useState(null); // meal_type being regenerated
  const [activeTab, setActiveTab] = useState(urlParams.get('tab') === 'database' ? 'database' : 'today');
  const [showPaywall, setShowPaywall] = useState(false);
  const [mealsView, setMealsView] = useState('plan'); // 'plan' | 'logged'

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];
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
    mutationFn: (id) => base44.entities.FoodLog.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['foodLogs', today] }),
  });

  const totals = useMemo(() => foodLogs.reduce((acc, log) => ({
    calories: acc.calories + (log.calories || 0),
    protein: acc.protein + (log.protein || 0),
    carbs: acc.carbs + (log.carbs || 0),
    fat: acc.fat + (log.fat || 0),
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [foodLogs]);

  const calTarget = profile?.daily_calorie_target || 2547;
  const burned = workoutLogs.reduce((sum, l) => sum + (l.calories_burned || 0), 0);
  const remaining = Math.max(calTarget - totals.calories + burned, 0);
  const todayPlan = mealPlans[0];

  const generateMealPlan = async () => {
    if (!profile) return;
    setGeneratingPlan(true);

    const dietType = profile.diet_type || 'standard';
    const allergies = (profile.allergies || []);
    const goal = profile.goal || 'maintain';
    const totalCal = profile.daily_calorie_target || 2000;
    const proteinTarget = profile.protein_target || Math.round(totalCal * 0.3 / 4);
    const carbsTarget = profile.carbs_target || Math.round(totalCal * 0.4 / 4);
    const fatTarget = profile.fat_target || Math.round(totalCal * 0.3 / 9);

    // Diet-specific rules
    const dietRules = {
      vegan: 'STRICT: No meat, fish, poultry, dairy, eggs, or any animal products whatsoever. Use only plant-based foods.',
      vegetarian: 'STRICT: No meat, fish, or poultry. Dairy and eggs are allowed.',
      keto: `STRICT keto diet: Very low carbs (max 20-30g total carbs for the whole day). High fat (${fatTarget}g), moderate protein (${proteinTarget}g). NO bread, pasta, rice, grains, sugar, fruit (except small berries), potatoes, or high-carb vegetables.`,
      high_protein: `High protein diet: Prioritize protein in every meal. Target ${proteinTarget}g protein total. Include lean meats, eggs, dairy, legumes.`,
      low_calorie: `Low calorie diet: Keep total at exactly ${totalCal} kcal. Use low-calorie dense foods, lots of vegetables, lean proteins.`,
      standard: 'Balanced diet with varied whole foods.',
    };

    const goalRules = {
      lose_weight: `Weight loss goal: Total must be EXACTLY ${totalCal} kcal. Use filling, low-calorie-dense foods. High protein to preserve muscle. Low refined carbs and sugars.`,
      gain_muscle: `Muscle gain goal: Total must be EXACTLY ${totalCal} kcal. High protein (${proteinTarget}g+). Include complex carbs for energy. Sufficient healthy fats.`,
      maintain: `Maintenance goal: Total must be EXACTLY ${totalCal} kcal. Well-balanced macros.`,
      improve_fitness: `Fitness improvement goal: Total must be EXACTLY ${totalCal} kcal. Complex carbs for energy, good protein for recovery.`,
    };

    const allergyRule = allergies.length > 0
      ? `ALLERGIES - STRICTLY FORBIDDEN ingredients/foods: ${allergies.join(', ')}. Do NOT include these in any meal or ingredient list.`
      : 'No allergies.';

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Create a simple, realistic daily meal plan with EXACTLY 4 meals: breakfast, lunch, snack, dinner.

PERSONAL STATS:
- Daily calorie target: ${totalCal} kcal (all 4 meals MUST add up to exactly this)
- Protein target: ${proteinTarget}g | Carbs: ${carbsTarget}g | Fat: ${fatTarget}g
- Goal: ${goal}

DIET TYPE: ${dietType}
${dietRules[dietType] || dietRules.standard}

GOAL RULE: ${goalRules[goal] || goalRules.maintain}

${allergyRule}

CALORIE DISTRIBUTION:
- Breakfast: ~${Math.round(totalCal * 0.25)} kcal
- Lunch: ~${Math.round(totalCal * 0.35)} kcal
- Snack: ~${Math.round(totalCal * 0.10)} kcal
- Dinner: ~${Math.round(totalCal * 0.30)} kcal

MEAL STYLE — CRITICAL:
- Meals must be SIMPLE, AFFORDABLE, and realistic for everyday life
- Use only COMMON, CHEAP ingredients that anyone can find in a basic grocery store
- Max 5–6 ingredients per meal
- Instructions should be clear and easy to follow (2–4 steps) — not just one sentence, but never complicated
- NO expensive, fancy, or "fitness influencer" foods (no salmon, quinoa, chia seeds, acai, exotic superfoods)
- PREFERRED ingredients: eggs, chicken, rice, pasta, potatoes, bread, yogurt, cheese, tuna, banana, apple, oats, milk, butter
- Meals should feel like "what a normal budget-conscious person would actually eat every day"
- Practicality and affordability over perfection

RULES:
1. Total calories of all 4 meals MUST equal ${totalCal} kcal
2. Respect diet type STRICTLY
3. Never include forbidden allergens
4. meal_type must be exactly: "breakfast", "lunch", "snack", "dinner"

LANGUAGE: Write ALL text (name, description, ingredients, instructions) in ${lang === 'sl' ? 'Slovenian' : lang === 'de' ? 'German' : lang === 'hr' ? 'Croatian' : lang === 'sr' ? 'Serbian' : lang === 'bg' ? 'Bulgarian' : lang === 'ro' ? 'Romanian' : lang === 'el' ? 'Greek' : lang === 'pl' ? 'Polish' : lang === 'cs' ? 'Czech' : lang === 'ru' ? 'Russian' : lang === 'tr' ? 'Turkish' : lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : lang === 'it' ? 'Italian' : 'English'}.`,
      response_json_schema: {
        type: 'object',
        properties: {
          meals: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                meal_type: { type: 'string' }, name: { type: 'string' },
                description: { type: 'string' }, calories: { type: 'number' },
                protein: { type: 'number' }, carbs: { type: 'number' }, fat: { type: 'number' },
                ingredients: { type: 'array', items: { type: 'string' } },
                instructions: { type: 'string' }, prep_time: { type: 'number' },
              },
            },
          },
        },
      },
    });
    const sanitizeIngredients = (arr) =>
      (arr || []).map(i => typeof i === 'string' ? i : Object.values(i).filter(Boolean).join(' '));
    const meals = (result.meals || []).map(m => ({
      ...m,
      ingredients: sanitizeIngredients(m.ingredients),
    }));
    const totalsCalc = meals.reduce((a, m) => ({ cal: a.cal + (m.calories || 0), p: a.p + (m.protein || 0), c: a.c + (m.carbs || 0), f: a.f + (m.fat || 0) }), { cal: 0, p: 0, c: 0, f: 0 });
    await base44.entities.MealPlan.create({ date: today, meals, total_calories: totalsCalc.cal, total_protein: totalsCalc.p, total_carbs: totalsCalc.c, total_fat: totalsCalc.f });
    queryClient.invalidateQueries({ queryKey: ['mealPlans', today] });
    setGeneratingPlan(false);
  };

  const regenerateMeal = async (mealType) => {
    if (!profile || !todayPlan) return;
    setRegeneratingMeal(mealType);

    const dietType = profile.diet_type || 'standard';
    const allergies = profile.allergies || [];
    const totalCal = profile.daily_calorie_target || 2000;
    const proteinTarget = profile.protein_target || Math.round(totalCal * 0.3 / 4);
    const fatTarget = profile.fat_target || Math.round(totalCal * 0.3 / 9);

    const mealCalMap = { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 };
    const targetCal = Math.round(totalCal * (mealCalMap[mealType] || 0.25));

    const allergyRule = allergies.length > 0
      ? `ALLERGIES - STRICTLY FORBIDDEN: ${allergies.join(', ')}.`
      : '';

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Generate a single simple, affordable, realistic ${mealType} meal with exactly ~${targetCal} kcal for a ${dietType} diet. ${allergyRule}
RULES: Use only common cheap ingredients (eggs, chicken, rice, pasta, bread, potatoes, yogurt, cheese, tuna, oats, banana, apple, milk, butter). Max 5–6 ingredients. Instructions should be clear and easy (2–4 steps). NO expensive or fancy foods. Quick to make (under 15 min). Fill ALL fields: name, description, calories, protein, carbs, fat, ingredients, instructions, prep_time.
LANGUAGE: Write ALL text in ${lang === 'sl' ? 'Slovenian' : lang === 'de' ? 'German' : lang === 'hr' ? 'Croatian' : lang === 'sr' ? 'Serbian' : lang === 'bg' ? 'Bulgarian' : lang === 'ro' ? 'Romanian' : lang === 'el' ? 'Greek' : lang === 'pl' ? 'Polish' : lang === 'cs' ? 'Czech' : lang === 'ru' ? 'Russian' : lang === 'tr' ? 'Turkish' : lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : lang === 'it' ? 'Italian' : 'English'}.`,
      response_json_schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          ingredients: { type: 'array', items: { type: 'string' } },
          instructions: { type: 'string' },
          prep_time: { type: 'number' },
        },
        required: ['name', 'calories', 'protein', 'carbs', 'fat'],
      },
    });

    const sanitizeIngredients = (arr) =>
      (arr || []).map(i => typeof i === 'string' ? i : Object.values(i).filter(Boolean).join(' '));

    const newMeal = { ...result, meal_type: mealType, ingredients: sanitizeIngredients(result.ingredients) };
    const updatedMeals = todayPlan.meals.map(m => m.meal_type === mealType ? newMeal : m);
    const totalsCalc = updatedMeals.reduce((a, m) => ({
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

  const customMealRequest = async (mealType, userRequest) => {
    if (!profile || !todayPlan) return;
    setRegeneratingMeal(mealType);

    const dietType = profile.diet_type || 'standard';
    const allergies = profile.allergies || [];
    const totalCal = profile.daily_calorie_target || 2000;
    const mealCalMap = { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 };
    const targetCal = Math.round(totalCal * (mealCalMap[mealType] || 0.25));
    const allergyRule = allergies.length > 0 ? `ALLERGIES - STRICTLY FORBIDDEN: ${allergies.join(', ')}.` : '';

    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a nutritionist. The user wants this for their ${mealType}: "${userRequest}". Create a full recipe based on what they described. Target ~${targetCal} kcal, ${dietType} diet. ${allergyRule} Fill ALL fields including name, description, ingredients (with quantities), instructions, prep_time, and accurate macros. LANGUAGE: Write ALL text in ${lang === 'sl' ? 'Slovenian' : lang === 'de' ? 'German' : lang === 'hr' ? 'Croatian' : lang === 'sr' ? 'Serbian' : lang === 'bg' ? 'Bulgarian' : lang === 'ro' ? 'Romanian' : lang === 'el' ? 'Greek' : lang === 'pl' ? 'Polish' : lang === 'cs' ? 'Czech' : lang === 'ru' ? 'Russian' : lang === 'tr' ? 'Turkish' : lang === 'fr' ? 'French' : lang === 'es' ? 'Spanish' : lang === 'it' ? 'Italian' : 'English'}.`,
      response_json_schema: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          description: { type: 'string' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          ingredients: { type: 'array', items: { type: 'string' } },
          instructions: { type: 'string' },
          prep_time: { type: 'number' },
        },
        required: ['name', 'calories', 'protein', 'carbs', 'fat'],
      },
    });

    const sanitizeIngredients2 = (arr) =>
      (arr || []).map(i => typeof i === 'string' ? i : Object.values(i).filter(Boolean).join(' '));

    const newMeal = { ...result, meal_type: mealType, ingredients: sanitizeIngredients2(result.ingredients) };
    const updatedMeals = todayPlan.meals.map(m => m.meal_type === mealType ? newMeal : m);
    const totalsCalc = updatedMeals.reduce((a, m) => ({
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
    { label: t.protein, current: totals.protein, target: profile?.protein_target || 191, color: 'text-blue-500', iconKey: 'protein' },
    { label: t.carbsLabel, current: totals.carbs, target: profile?.carbs_target || 255, color: 'text-amber-500', iconKey: 'carbs' },
    { label: t.fatLabel, current: totals.fat, target: profile?.fat_target || 85, color: 'text-red-500', iconKey: 'fat' },
  ];

  return (
    <PullToRefresh className="pb-24 max-w-lg mx-auto pt-[env(safe-area-inset-top)]" queryKeys={[['userProfile'], ['foodLogs', today], ['mealPlans', today], ['workoutLogs', today]]}>
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{t.nutrition}</h1>
        <button onClick={isPremium ? generateMealPlan : () => setShowPaywall(true)} disabled={generatingPlan}
          className="flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-xl text-xs font-semibold">
          {generatingPlan ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : isPremium ? <Sparkles className="h-3.5 w-3.5" /> : <Crown className="h-3.5 w-3.5" />}
          {t.aiPlan}
        </button>
      </div>

      {/* Tabs */}
      <div className="px-5 mb-4">
        <div className="bg-muted rounded-2xl p-1 flex">
          {[
            { key: 'today', label: t.today, icon: BarChart2 },
            { key: 'recipes', label: t.recipes, icon: ChefHat },
            { key: 'database', label: t.foodDatabase || 'Food DB', icon: Database },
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
              <p className="text-xs text-muted-foreground">{t.consumed}</p>
            </div>
            {burned > 0 && (
              <>
                <div className="w-px h-10 bg-border" />
                <div className="flex-1 text-center">
                  <p className="text-3xl font-bold text-accent">{burned}</p>
                  <p className="text-xs text-muted-foreground">{t.burned}</p>
                </div>
              </>
            )}
            <div className="w-px h-10 bg-border" />
            <div className="flex-1 text-center">
              <p className="text-3xl font-bold text-emerald-500">{remaining}</p>
              <p className="text-xs text-muted-foreground">{t.remaining}</p>
            </div>
          </div>
          <div className="h-1.5 bg-muted rounded-full">
            <div className="h-full bg-foreground rounded-full transition-all" style={{ width: `${Math.min((totals.calories / calTarget) * 100, 100)}%` }} />
          </div>
          <p className="text-xs text-center text-muted-foreground mt-2">{t.dailyTarget}: {calTarget} kcal</p>
        </div>

        {/* Macros */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="font-semibold text-sm mb-3">{t.macros}</p>
          <div className="space-y-3">
            {macros.map(m => (
              <div key={m.label} className="flex items-center gap-3">
                <div className="flex-shrink-0">{macroIcons[m.iconKey]}</div>
                <span className={`text-sm font-medium flex-1 ${m.color}`}>{m.label}</span>
                <span className="text-sm text-muted-foreground">{m.current}/{m.target}g</span>
              </div>
            ))}
          </div>
        </div>

        {/* Today's Meals */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-bold">{t.todaysMeals}</h2>
            <div className="flex bg-muted rounded-xl p-0.5 gap-0.5">
              <button
                onClick={() => setMealsView('plan')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${mealsView === 'plan' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                Meal Plan
                </button>
                <button
                onClick={() => setMealsView('logged')}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${mealsView === 'logged' ? 'bg-background shadow-sm' : 'text-muted-foreground'}`}>
                Food Eaten{foodLogs.length > 0 ? ` (${foodLogs.length})` : ''}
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
                  <p className="text-muted-foreground text-sm">{t.noMealPlan}</p>
                  <button onClick={generateMealPlan} disabled={generatingPlan}
                    className="mt-4 bg-foreground text-background px-6 py-3 rounded-2xl text-sm font-semibold flex items-center gap-2 mx-auto">
                    {generatingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {t.generateAIMealPlan}
                  </button>
                </div>
              ) : (
                todayPlan.meals?.map((meal, i) => (
                  <MealPlanCard
                    key={i}
                    meal={meal}
                    onRegenerate={() => regenerateMeal(meal.meal_type)}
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
              {foodLogs.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-muted-foreground text-sm">No Food Logged</p>
                </div>
              ) : (
                foodLogs.map(log => (
                  <div key={log.id} className="bg-card border border-border rounded-2xl mb-2 overflow-hidden">
                    {log.image_url && (
                      <div className="w-full h-36 overflow-hidden">
                        <img src={log.image_url} alt={log.food_name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="p-3 flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate">{log.food_name}</p>
                        <p className="text-xs text-muted-foreground capitalize mb-1.5">{t[log.meal_type] || log.meal_type}</p>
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
            <Plus className="h-4 w-4" /> {t.logCustomMeal}
          </button>
        </div>
      </div>

      <AddFoodDialog open={showAddFood} onOpenChange={setShowAddFood}
        onAdded={() => queryClient.invalidateQueries({ queryKey: ['foodLogs', today] })} />
    </PullToRefresh>
  );
}
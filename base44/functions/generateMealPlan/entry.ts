import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requirePremium } from '../../shared/entitlement.ts';

const LANG_NAMES = {
  sl: 'Slovenian', de: 'German', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian',
  ro: 'Romanian', el: 'Greek', pl: 'Polish', cs: 'Czech', ru: 'Russian',
  tr: 'Turkish', fr: 'French', es: 'Spanish', it: 'Italian',
};

// Generates a full daily meal plan. Premium-gated, enforced server-side.
// Reads the caller's profile server-side so targets can't be tampered with.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const guard = await requirePremium(base44, user.id);
    if (!guard.ok) return Response.json({ error: guard.error, code: 'PREMIUM_REQUIRED' }, { status: guard.status });

    const { lang } = await req.json();

    const profiles = await base44.entities.UserProfile.list();
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'No profile found' }, { status: 404 });

    const dietType = profile.diet_type || 'standard';
    const allergies = profile.allergies || [];
    const goal = profile.goal || 'maintain';
    const totalCal = profile.daily_calorie_target || 2000;
    const proteinTarget = profile.protein_target || Math.round(totalCal * 0.3 / 4);
    const carbsTarget = profile.carbs_target || Math.round(totalCal * 0.4 / 4);
    const fatTarget = profile.fat_target || Math.round(totalCal * 0.3 / 9);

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
    const langName = LANG_NAMES[lang] || 'English';

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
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

LANGUAGE: Write ALL text (name, description, ingredients, instructions) in ${langName}.`,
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

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requirePremium } from '../../shared/entitlement.ts';

const LANG_NAMES = {
  sl: 'Slovenian', de: 'German', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian',
  ro: 'Romanian', el: 'Greek', pl: 'Polish', cs: 'Czech', ru: 'Russian',
  tr: 'Turkish', fr: 'French', es: 'Spanish', it: 'Italian',
};

// Regenerates a single meal. Premium-gated, enforced server-side.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const guard = await requirePremium(base44, user.id);
    if (!guard.ok) return Response.json({ error: guard.error, code: 'PREMIUM_REQUIRED' }, { status: guard.status });

    const { mealType, lang } = await req.json();

    const profiles = await base44.entities.UserProfile.list();
    const profile = profiles[0];
    if (!profile) return Response.json({ error: 'No profile found' }, { status: 404 });

    const dietType = profile.diet_type || 'standard';
    const allergies = profile.allergies || [];
    const totalCal = profile.daily_calorie_target || 2000;
    const proteinTarget = profile.protein_target || Math.round(totalCal * 0.3 / 4);
    const fatTarget = profile.fat_target || Math.round(totalCal * 0.3 / 9);
    const mealCalMap = { breakfast: 0.25, lunch: 0.35, dinner: 0.30, snack: 0.10 };
    const targetCal = Math.round(totalCal * (mealCalMap[mealType] || 0.25));
    const allergyRule = allergies.length > 0 ? `ALLERGIES - STRICTLY FORBIDDEN: ${allergies.join(', ')}.` : '';
    const langName = LANG_NAMES[lang] || 'English';

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Generate a single simple, affordable, realistic ${mealType} meal with exactly ~${targetCal} kcal for a ${dietType} diet. ${allergyRule}
RULES: Use only common cheap ingredients (eggs, chicken, rice, pasta, bread, potatoes, yogurt, cheese, tuna, oats, banana, apple, milk, butter). Max 5–6 ingredients. Instructions should be clear and easy (2–4 steps). NO expensive or fancy foods. Quick to make (under 15 min). Fill ALL fields: name, description, calories, protein, carbs, fat, ingredients, instructions, prep_time.
LANGUAGE: Write ALL text in ${langName}.`,
      response_json_schema: {
        type: 'object',
        properties: {
          name: { type: 'string' }, description: { type: 'string' },
          calories: { type: 'number' }, protein: { type: 'number' },
          carbs: { type: 'number' }, fat: { type: 'number' },
          ingredients: { type: 'array', items: { type: 'string' } },
          instructions: { type: 'string' }, prep_time: { type: 'number' },
        },
        required: ['name', 'calories', 'protein', 'carbs', 'fat'],
      },
    });

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkOrConsumeQuota } from '../../shared/entitlement.ts';

const LANG_NAMES = {
  sl: 'Slovenian', de: 'German', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian',
  ro: 'Romanian', el: 'Greek', pl: 'Polish', cs: 'Czech', ru: 'Russian',
  tr: 'Turkish', fr: 'French', es: 'Spanish', it: 'Italian',
};

// Generates recipes from a query. Enforces the recipe freemium quota
// (1/day free, unlimited premium) server-side.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { query, lang } = await req.json();
    if (!query || !query.trim()) return Response.json({ error: 'No query provided' }, { status: 400 });

    const quota = await checkOrConsumeQuota(base44, user.id, 'recipe', 1);
    if (!quota.allowed) {
      return Response.json({ error: 'Daily limit reached', code: 'QUOTA_EXCEEDED' }, { status: 403 });
    }

    const langName = LANG_NAMES[lang] || 'English';

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: 'gpt_5_mini',
      prompt: `Generate 5 simple, affordable, realistic recipes for: "${query}". Write all text (name, description, category, ingredients, steps, tip) in language code "${lang}". If lang is "en" use English.

RULES:
- Use only common, cheap, everyday ingredients (eggs, chicken, rice, pasta, bread, potatoes, yogurt, cheese, tuna, oats, banana, apple, milk, butter)
- NO expensive or fancy ingredients (no salmon, quinoa, chia seeds, avocado, acai, exotic items)
- Max 5–6 ingredients per recipe
- Instructions must be clear and easy to follow (2–4 steps) — simple enough for anyone with no cooking skills
- Prep time under 20 minutes
- Meals should feel like what a normal budget-conscious person would actually eat every day

For each recipe include: emoji, name, category, short description, calories, protein, carbs, fat (g), prep_time (min), ingredients (with quantities), steps, tip.`,
      response_json_schema: {
        type: 'object',
        properties: {
          recipes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                emoji: { type: 'string' }, name: { type: 'string' },
                category: { type: 'string' }, description: { type: 'string' },
                calories: { type: 'number' }, protein: { type: 'number' },
                carbs: { type: 'number' }, fat: { type: 'number' },
                prep_time: { type: 'number' },
                ingredients: { type: 'array', items: { type: 'string' } },
                steps: { type: 'array', items: { type: 'string' } },
                tips: { type: 'string' },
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
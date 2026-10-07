import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Recalculates nutrition for a recipe after the user edits ingredients.
// Server-side InvokeLLM (migrated from RecipeDetail / NutritionRecipeDetail).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { recipeName, ingredients } = await req.json();

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a nutritionist. Recalculate the nutrition for "${recipeName}" with these updated ingredients:
${(ingredients || []).map((ing, i) => `${i + 1}. ${ing}`).join('\n')}
Return accurate calories, protein (g), carbs (g), fat (g), and the updated full ingredients list.`,
      response_json_schema: {
        type: 'object',
        properties: {
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          ingredients: { type: 'array', items: { type: 'string' } },
        },
      },
    });

    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
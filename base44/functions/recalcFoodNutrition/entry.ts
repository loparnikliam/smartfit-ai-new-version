import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Recalculates nutrition for an edited food item. Server-side InvokeLLM
// (migrated from the client so the restricted call is not client-invoked).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { food_name, portion_description, description } = await req.json();

    const recalc = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are an expert nutritionist. Based on the food name, description, and portion size below, calculate accurate nutritional values and list the ingredients with estimated grams.

Food name: ${food_name || ''}
Portion size: ${portion_description || 'standard serving'}
Description: ${description || ''}

Return REALISTIC values. Do not return zeros.`,
      response_json_schema: {
        type: 'object',
        properties: {
          food_name: { type: 'string' },
          portion_description: { type: 'string' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          description: { type: 'string' },
          ingredients: {
            type: 'array',
            items: {
              type: 'object',
              properties: { name: { type: 'string' }, grams: { type: 'number' } },
            },
          },
        },
      },
    });
    return Response.json(recalc);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
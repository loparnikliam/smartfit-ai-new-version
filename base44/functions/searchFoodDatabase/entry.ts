import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Searches the AI food database. Server-side InvokeLLM (migrated from client).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { query } = await req.json();
    if (!query || !query.trim()) return Response.json({ foods: [] });

    const qtySpecified = /\d+\s*(g|ml|kg|l|oz|lb|cup|cups|slice|slices|piece|pieces|tbsp|tsp)\b/i.test(query) ||
      /^\d+(\.\d+)?\s+\w/i.test(query);

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `The user typed: "${query}"

${qtySpecified
  ? `The user specified an exact quantity. Give nutritional info for EXACTLY what they typed. Return 1-3 results (e.g. slight variants like "classic" vs "zero" if relevant, but always for the same quantity they specified).`
  : `The user did NOT specify a quantity. Return 3-5 common serving size variants for this food (e.g. "Chicken breast 100g", "Chicken breast 150g cooked", "Chicken breast 200g grilled"). Each entry should represent a realistic serving. Also include a "base_name" field with just the food name (e.g. "chicken breast") and a "default_amount" (number, the amount in the unit) and "unit" field (e.g. "g", "ml") so the user can edit the portion.`
}

Return accurate data from standard nutritional databases.`,
      response_json_schema: {
        type: 'object',
        properties: {
          foods: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                product_name: { type: 'string' }, base_name: { type: 'string' },
                default_amount: { type: 'number' }, unit: { type: 'string' },
                calories: { type: 'number' }, protein: { type: 'number' },
                carbs: { type: 'number' }, fat: { type: 'number' },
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
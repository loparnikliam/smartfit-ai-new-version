import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkOrConsumeQuota } from '../../shared/entitlement.ts';

// Analyzes a food photo. Enforces the foodScan freemium quota (1/day free,
// unlimited premium) server-side — the client's localStorage counter is only
// a UI hint. The image is uploaded client-side (public URL) and passed in.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { file_url, preview_url } = await req.json();
    if (!file_url) return Response.json({ error: 'No image provided' }, { status: 400 });

    const quota = await checkOrConsumeQuota(base44, user.id, 'foodScan', 1);
    if (!quota.allowed) {
      return Response.json({ error: 'Daily limit reached', code: 'QUOTA_EXCEEDED' }, { status: 403 });
    }

    const data = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are an expert nutritionist. Analyze this food image carefully.
Identify every food item visible, estimate realistic portion sizes, and calculate ACCURATE total nutritional values for the full plate/portion shown.
Do not return zeros — always provide realistic estimates based on standard nutritional databases.
For ingredients, list each food component with its estimated weight in grams.`,
      file_urls: [file_url],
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

    return Response.json({ ...data, image_url: file_url, _previewUrl: preview_url || file_url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkOrConsumeQuota } from '../../shared/entitlement.ts';
import { lookupOpenFoodFacts } from '../../shared/openfoodfacts.ts';

// Looks up a manually-entered barcode via Open Food Facts, falling back to AI.
// Enforces the manualBarcode freemium quota (2/day free, unlimited premium).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { barcode } = await req.json();
    const clean = String(barcode || '').replace(/\D/g, '').trim();
    if (clean.length < 6) return Response.json({ error: 'Barcode too short' }, { status: 400 });

    const quota = await checkOrConsumeQuota(base44, user.id, 'manualBarcode', 2);
    if (!quota.allowed) {
      return Response.json({ error: 'Daily limit reached', code: 'QUOTA_EXCEEDED' }, { status: 403 });
    }

    // Look up OFF directly via the shared helper (the quota is already consumed
    // above); calling the barcodelookup function would re-run auth + quota and
    // double-consume the daily limit.
    const lookup = await lookupOpenFoodFacts(clean);
    if (lookup?.found) return Response.json(lookup);

    const aiResult = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Find nutritional info for barcode ${clean}. Provide realistic values per serving. Do NOT return zeros.`,
      response_json_schema: {
        type: 'object',
        properties: {
          food_name: { type: 'string' },
          brand: { type: 'string' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          serving_size: { type: 'string' },
          portion_description: { type: 'string' },
        },
      },
    });
    return Response.json({ ...aiResult, barcode: clean });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
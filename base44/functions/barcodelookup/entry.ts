import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { checkOrConsumeQuota } from '../../shared/entitlement.ts';
import { lookupOpenFoodFacts } from '../../shared/openfoodfacts.ts';

// Looks up a barcode via Open Food Facts. Authenticated and metered — shares
// the manualBarcode freemium quota (2/day free, unlimited premium) with
// aiBarcodeLookup — so it cannot be used as an unauthenticated, unmetered open
// proxy to the Open Food Facts API from the app's egress IP.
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

    const result = await lookupOpenFoodFacts(clean);
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requirePremium } from '../../shared/entitlement.ts';

// Generates an AI body-transformation preview image. Premium-gated, enforced
// server-side. The prompt is built client-side from the user's own profile
// data and passed in; the entitlement check is what protects the integration.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const guard = await requirePremium(base44, user.id);
    if (!guard.ok) return Response.json({ error: guard.error, code: 'PREMIUM_REQUIRED' }, { status: guard.status });

    const { prompt, existing_image_urls } = await req.json();
    if (!prompt) return Response.json({ error: 'No prompt provided' }, { status: 400 });

    const result = await base44.asServiceRole.integrations.Core.GenerateImage({
      prompt,
      existing_image_urls: existing_image_urls || undefined,
    });

    return Response.json({ url: result.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
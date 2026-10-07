import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Generates a food photo for a recipe. Server-side GenerateImage.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { recipeName } = await req.json();
    if (!recipeName) return Response.json({ error: 'No recipe name provided' }, { status: 400 });

    const result = await base44.asServiceRole.integrations.Core.GenerateImage({
      prompt: `Professional food photography of ${recipeName}. Beautiful plating, natural lighting, appetizing, restaurant quality, vibrant colors.`,
    });

    return Response.json({ url: result.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Generates a short title for a fitness chat conversation. Server-side InvokeLLM.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { firstMessage } = await req.json();
    if (!firstMessage) return Response.json({ title: '' });

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Give this fitness chat a short title (max 4 words) based on this first message: "${firstMessage}". Return only the title, no quotes or punctuation.`,
    });

    const title = typeof result === 'string' ? result.trim() : firstMessage.slice(0, 30);
    return Response.json({ title });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
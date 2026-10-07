import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Generates a daily motivational fitness quote. Server-side InvokeLLM.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { date, lang } = await req.json();

    const result = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `Generate a single short, unique, and powerful motivational fitness quote for today (${date}). Write it in language code "${lang}". It should be inspiring, related to health, fitness, or self-improvement. Return ONLY the quote text itself, no author, no quotation marks, no extra text.`,
    });

    return Response.json({ text: typeof result === 'string' ? result : result?.text || '' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
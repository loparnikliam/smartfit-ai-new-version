import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requirePremium } from '../../shared/entitlement.ts';

// Adds a user message to the fitness_coach agent conversation, but only after a
// server-side premium entitlement check. This is the trust boundary for the AI
// coach: the client UI paywall is cosmetic, so a free user could otherwise call
// the agent directly and consume paid LLM credits. Routing the message through
// this function makes the premium gate server-side, consistent with the other
// premium-gated backend functions (generateMealPlan, generateProgressImage…).
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const guard = await requirePremium(base44, user.id);
    if (!guard.ok) return Response.json({ error: guard.error, code: 'PREMIUM_REQUIRED' }, { status: guard.status });

    const { conversationId, message } = await req.json();
    if (!conversationId) return Response.json({ error: 'No conversation id provided' }, { status: 400 });
    const content = String(message || '').trim();
    if (!content) return Response.json({ error: 'No message provided' }, { status: 400 });

    const conversation = await base44.asServiceRole.agents.getConversation(conversationId);
    if (!conversation) return Response.json({ error: 'Conversation not found' }, { status: 404 });

    await base44.asServiceRole.agents.addMessage(conversation, { role: 'user', content });
    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
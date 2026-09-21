import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (!user) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await base44.asServiceRole.integrations.Core.SendEmail({
    to: user.email,
    subject: 'Reset Your SmartFit AI Password',
    body: `Hi ${user.full_name || 'there'},\n\nYou requested a password reset for your SmartFit AI account.\n\nTo reset your password, please contact our support team by replying to this email or emailing us at loparnik.liam@gmail.com and we'll help you update it.\n\nIf you didn't request this, you can safely ignore this email.\n\nBest,\nThe SmartFit AI Team`,
  });

  return Response.json({ success: true });
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (user?.role !== 'ceo & owner') {
    return Response.json({ error: 'Forbidden: Admin only' }, { status: 403 });
  }

  const { subject, body } = await req.json();

  if (!subject || !body) {
    return Response.json({ error: 'subject and body are required' }, { status: 400 });
  }

  // Get all profiles with email consent
  const profiles = await base44.asServiceRole.entities.UserProfile.filter({ email_consent: true });

  if (!profiles.length) {
    return Response.json({ sent: 0, message: 'No users with email consent found' });
  }

  let sent = 0;
  const failed = [];

  for (const profile of profiles) {
    const email = profile.created_by;
    if (!email) continue;
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject,
        body: body.replace('{{name}}', 'there'),
      });
      sent++;
    } catch (e) {
      failed.push(email);
    }
  }

  return Response.json({ sent, failed, total_with_consent: profiles.length });
});
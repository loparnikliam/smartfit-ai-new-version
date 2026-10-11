import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();

  if (user?.role !== 'ceo & owner') {
    return Response.json({ error: 'Forbidden: Admin only' }, { status: 403 });
  }

  const { subject, body, dry_run } = await req.json();

  // Profiles with marketing consent. A profile record carries created_by_id
  // (the owner's user id), NOT an email address, so the recipient address has
  // to be resolved from the User list.
  const profiles = await base44.asServiceRole.entities.UserProfile.filter({ email_consent: true });
  const users = await base44.asServiceRole.entities.User.list();
  const usersById = new Map(users.map((u) => [u.id, u]));

  const recipients = [];
  const unresolved = [];

  for (const profile of profiles) {
    const owner = usersById.get(profile.created_by_id);
    if (!owner?.email) {
      unresolved.push(profile.created_by_id || profile.id);
      continue;
    }
    recipients.push({ email: owner.email, name: owner.full_name || '' });
  }

  // Preview mode: lets the admin page show exactly who will receive the email.
  if (dry_run) {
    return Response.json({
      dry_run: true,
      sent: 0,
      recipients,
      unresolved,
      total_with_consent: profiles.length,
    });
  }

  if (!subject || !body) {
    return Response.json({ error: 'subject and body are required' }, { status: 400 });
  }

  if (!recipients.length) {
    return Response.json({ sent: 0, failed: unresolved, total_with_consent: profiles.length, message: 'No reachable recipients with email consent' });
  }

  let sent = 0;
  const failed = [];

  for (const recipient of recipients) {
    const firstName = recipient.name ? recipient.name.split(' ')[0] : 'there';
    try {
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: recipient.email,
        from_name: 'SmartFit AI',
        subject,
        body: body.split('{{name}}').join(firstName),
      });
      sent++;
    } catch (e) {
      failed.push(recipient.email);
    }
  }

  return Response.json({ sent, failed, total_with_consent: profiles.length });
});
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'ceo & owner') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Get all users
    const users = await base44.asServiceRole.entities.User.list();

    let sent = 0;
    for (const u of users) {
      if (!u.email) continue;
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: u.email,
        subject: '⚖️ Time to log your weight!',
        body: `Hey${u.full_name ? ' ' + u.full_name.split(' ')[0] : ''},\n\nIt's been a week — time to step on the scale! 💪\n\nLogging your weight regularly helps you track your progress and stay motivated. Open SmartFit AI now to log your weight and see how far you've come.\n\n🎯 Keep going — every step counts!\n\nSmartFit AI`,
      });
      sent++;
    }

    return Response.json({ success: true, sent });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
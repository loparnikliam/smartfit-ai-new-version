import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Admin-only: checks trial entitlements, sends reminder/expiry emails, and
// reverts expired trials to free. Uses the Entitlement entity (server-only
// source of truth) and keeps UserProfile.subscription in sync as a cache.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (user?.role !== 'ceo & owner') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const trialEnts = await base44.asServiceRole.entities.Entitlement.filter({
      subscription: 'trial',
    });

    const now = new Date();
    let reminders = 0;
    let expired = 0;

    for (const ent of trialEnts) {
      if (!ent.trial_start_date) continue;

      const start = new Date(ent.trial_start_date);
      const diffDays = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
      const daysLeft = 7 - diffDays;

      if (daysLeft <= 0) {
        await base44.asServiceRole.entities.Entitlement.update(ent.id, { subscription: 'free' });

        const profiles = await base44.asServiceRole.entities.UserProfile.filter({ created_by_id: ent.user_id });
        if (profiles[0]) {
          await base44.asServiceRole.entities.UserProfile.update(profiles[0].id, { subscription: 'free' });
        }

        await base44.asServiceRole.integrations.Core.SendEmail({
          to: ent.user_email || ent.user_id,
          subject: 'Your SmartFit AI trial has ended',
          body: `<div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
            <h1 style="font-size: 24px; font-weight: 800; color: #111;">Your free trial has ended</h1>
            <p style="color: #666; line-height: 1.6;">Your 7-day premium trial has expired. You're now on the Free plan.</p>
            <p style="color: #666; line-height: 1.6;">Don't lose access to your AI fitness coach, smart meal plans, and advanced analytics. Upgrade today to keep your progress going!</p>
            <p style="color: #111; font-weight: 600; margin-top: 24px;">— The SmartFit AI Team</p>
          </div>`,
        });
        expired++;
        continue;
      }

      if (daysLeft === 1 && !ent.trial_reminder_sent) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: ent.user_email || ent.user_id,
          subject: "Your free trial ends tomorrow — don't lose your progress",
          body: `<div style="font-family: -apple-system, BlinkMacSystemFont, sans-serif; max-width: 480px; margin: 0 auto; padding: 40px 20px;">
            <h1 style="font-size: 24px; font-weight: 800; color: #111;">Your trial ends tomorrow</h1>
            <p style="color: #666; line-height: 1.6;">Hey! Just a heads up — your 7-day SmartFit AI premium trial ends tomorrow.</p>
            <p style="color: #666; line-height: 1.6;">After that, you'll lose access to AI meal plans, the fitness coach, camera food scanning, and all premium analytics.</p>
            <p style="color: #666; line-height: 1.6;"><strong>Don't lose your progress.</strong> Open the app and subscribe to keep all your premium features.</p>
            <p style="color: #111; font-weight: 600; margin-top: 24px;">— The SmartFit AI Team</p>
          </div>`,
        });

        await base44.asServiceRole.entities.Entitlement.update(ent.id, { trial_reminder_sent: true });
        reminders++;
      }
    }

    return Response.json({
      checked: trialEnts.length,
      reminders_sent: reminders,
      trials_expired: expired,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
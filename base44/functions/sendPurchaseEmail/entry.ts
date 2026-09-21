import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await base44.integrations.Core.SendEmail({
      to: user.email,
      from_name: 'SmartFit AI',
      subject: 'Thank you for your purchase 🙌 You just leveled up',
      body: `Thank you for upgrading to SmartFit AI Premium! 💪

You now have access to advanced workouts, tracking, and personalized fitness tools designed to push your progress further.

This is your moment to level up your consistency and results.

Use your new features today and make every workout count.

We're excited to see your progress 🔥
— SmartFit AI Team`
    });

    return Response.json({ success: true, message: 'Purchase email sent' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
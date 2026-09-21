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
      subject: 'Welcome to SmartFit AI 💪 Let\'s start your journey',
      body: `Hey and welcome to SmartFit AI! 👋

You just took the first step toward a stronger, healthier version of yourself.

SmartFit AI is here to guide you through workouts, nutrition, and progress tracking — all in one place.

Remember:
Consistency beats motivation. Show up, even on the hard days.

Start your first workout today and build momentum from day one.

Let's do this together 💪
— SmartFit AI Team`
    });

    return Response.json({ success: true, message: 'Signup email sent' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
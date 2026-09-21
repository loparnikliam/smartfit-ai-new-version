import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me();
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

  const { type, message } = await req.json();

  const supabaseUrl = 'https://ogrjedwlzvrphuyoduld.supabase.co/rest/v1';
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

  const res = await fetch(`${supabaseUrl}/feedback`, {
    method: 'POST',
    headers: {
      'apikey': serviceKey,
      'Authorization': `Bearer ${serviceKey}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=minimal',
    },
    body: JSON.stringify({
      type,
      message,
      user_email: user.email,
      created_at: new Date().toISOString(),
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    return Response.json({ error: err }, { status: 500 });
  }

  // Send email notification only (no Supabase save for email)
  await base44.integrations.Core.SendEmail({
    to: 'loparnik.liam@gmail.com',
    subject: type === 'bug' ? `[SmartFit Bug] from ${user.email}` : `[SmartFit Suggestion] from ${user.email}`,
    body: `Type: ${type}\nFrom: ${user.full_name} (${user.email})\n\n${message}`,
  });

  return Response.json({ success: true });
});
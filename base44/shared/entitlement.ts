// Shared server-side entitlement + freemium quota logic.
// Imported by backend functions that gate premium/metered operations.
// The Entitlement entity is the ONLY source of truth for subscription state —
// it is not client-writable (RLS denies app users), so a user cannot self-grant
// premium by writing to their own UserProfile.

const TRIAL_DAYS = 7;

// Returns the caller's authoritative entitlement, computed server-side.
export async function getEntitlement(base44, userId) {
  const records = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId });
  const ent = records && records[0];
  if (!ent) {
    return { subscription: 'free', isPremium: false, isTrialActive: false, trialExpired: false, trialDaysLeft: 0, record: null };
  }
  let subscription = ent.subscription || 'free';
  let isTrialActive = false;
  let trialExpired = false;
  let trialDaysLeft = 0;
  if (subscription === 'trial' && ent.trial_start_date) {
    const start = new Date(ent.trial_start_date);
    const diffDays = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
    trialDaysLeft = Math.max(TRIAL_DAYS - diffDays, 0);
    isTrialActive = trialDaysLeft > 0;
    trialExpired = trialDaysLeft <= 0;
    // A trial that has run out is treated as free for gating purposes.
    if (trialExpired) subscription = 'free';
  }
  const isPremium = subscription === 'premium' || isTrialActive;
  return { subscription, isPremium, isTrialActive, trialExpired, trialDaysLeft, record: ent };
}

// Resolves premium entitlement. Returns {ok, entitlement} or {ok:false, error, status}.
export async function requirePremium(base44, userId) {
  const ent = await getEntitlement(base44, userId);
  if (!ent.isPremium) {
    return { ok: false, error: 'Premium subscription required', status: 403 };
  }
  return { ok: true, entitlement: ent };
}

// Checks + consumes a daily freemium quota. Premium users bypass the quota.
// Returns {allowed, remaining, isPremium}.
export async function checkOrConsumeQuota(base44, userId, key, max) {
  const ent = await getEntitlement(base44, userId);
  if (ent.isPremium) {
    return { allowed: true, remaining: Infinity, isPremium: true };
  }
  const today = new Date().toISOString().slice(0, 10);
  // Insert the usage record first (the consumption), then count the committed
  // records. If the count exceeds the limit, roll back the record we just
  // created and deny. This closes the count-then-insert race: concurrent
  // requests all insert before any count runs, so each sees the true committed
  // total and self-corrects — the daily limit cannot be bypassed by firing N
  // parallel requests that each observe count=0.
  const created = await base44.asServiceRole.entities.UsageLog.create({ user_id: userId, key, date: today });
  const all = await base44.asServiceRole.entities.UsageLog.filter({ user_id: userId, key, date: today });
  const count = (all || []).length;
  if (count > max) {
    try { await base44.asServiceRole.entities.UsageLog.delete(created.id); } catch {}
    return { allowed: false, remaining: 0, isPremium: false };
  }
  return { allowed: true, remaining: Math.max(max - count, 0), isPremium: false };
}
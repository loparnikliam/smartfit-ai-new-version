/**
 * useSubscription hook
 * Returns subscription state including free trial support.
 * States: free | trial | premium | trial_expired
 */
export function useSubscription(profile) {
  const subscription = profile?.subscription || 'free';
  const trialStartDate = profile?.trial_start_date;

  // Calculate trial info
  let trialDaysLeft = 0;
  let trialActive = false;
  let trialExpired = false;

  if (subscription === 'trial' && trialStartDate) {
    const start = new Date(trialStartDate);
    const now = new Date();
    const diffMs = now.getTime() - start.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    trialDaysLeft = Math.max(7 - diffDays, 0);
    trialActive = trialDaysLeft > 0;
    trialExpired = trialDaysLeft <= 0;
  }

  const isPremium = subscription === 'premium' || trialActive;

  return {
    isPremium,
    subscription,
    trialActive,
    trialExpired,
    trialDaysLeft,
    trialStartDate,
  };
}
import React, { useState } from 'react';
import { X, Check, Zap, ArrowLeft, Loader2, Clock, Shield } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { useSubscription } from '@/hooks/useSubscription';
import { useLanguage } from '@/lib/LanguageContext';

const PRICING = {
  metric:   { symbol: '€', monthly: 6.99, yearly: 59.99 },
  imperial: { symbol: '$', monthly: 8.23, yearly: 70.54 },
};

export default function PaywallModal({ onClose, units = 'metric', profile }) {
  const [plan, setPlan] = useState('yearly');
  const [step, setStep] = useState('plans');
  const [purchasing, setPurchasing] = useState(false);
  const queryClient = useQueryClient();
  const { trialActive, trialExpired } = useSubscription(profile);
  const { t } = useLanguage();
  const [purchaseError, setPurchaseError] = useState(null);

  // Product IDs configured in App Store Connect — change these to match yours.
  const IAP_PRODUCT_IDS = {
    monthly: 'com.smartfitai.premium.monthly',
    yearly: 'com.smartfitai.premium.yearly',
  };

  // Calls the native StoreKit bridge (Capacitor IAP plugin) to show Apple's
  // payment sheet. Returns the base64 transaction receipt, or null if the
  // user cancelled / the flow isn't available (e.g. web preview).
  const initiateNativePurchase = async (productId) => {
    if (!window.Capacitor?.isNative) return null;
    const IAP = window.Capacitor.Plugins?.InAppPurchases || window.Capacitor.Plugins?.Purchases;
    if (!IAP) throw new Error('In-app purchases not available');
    const result = await IAP.purchase({ productId });
    if (result.cancelled || result.success === false) return null;
    return result.transaction?.receipt || result.receipt || result.transactionReceipt || null;
  };

  const hasUsedTrial = !!profile?.trial_start_date;

  const p = PRICING[units] || PRICING.metric;
  const s = p.symbol;
  const yearlyPerMonth = (p.yearly / 12).toFixed(2);
  const savingsPct = Math.round((1 - p.yearly / (p.monthly * 12)) * 100);

  const FREE_FEATURES = [
    'Track calories & macros',
    'Limited AI food scan',
    'Limited barcode scanning',
    'AI meal plan preview',
    'Limited AI recipe generation',
    'Limited sport tracking',
    'Limited custom workouts',
    'Water intake tracking',
  ];

  const PREMIUM_FEATURES = [
    'Unlimited AI food scan',
    'Unlimited barcode scanning',
    'Full AI meal plans (recipes & ingredients)',
    'Unlimited AI recipe generation',
    'Unlimited sport tracking',
    'Unlimited custom workouts',
    'AI Coach access',
    'AI Transformation access',
  ];

  const FEATURE_PILLS = [
    t.pillMealPlans || 'AI Meal Plans',
    t.pillCoachChat || 'AI Coach Chat',
    t.pillScanner || 'Food & Barcode Scanner',
    t.pillTransformation || 'AI Transformation',
    t.pillCalorieTracker || 'Advanced Calorie Tracker',
    t.pillAnalytics || 'Advanced Analytics',
  ];

  const handleGetPlan = () => {
    if (plan === 'free') { onClose(); return; }
    setStep('checkout');
  };

  const handleStartTrial = () => setStep('trial-confirm');

  const handleConfirmTrial = async () => {
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const receiptData = await initiateNativePurchase(IAP_PRODUCT_IDS.yearly);
      if (!receiptData) { setPurchasing(false); return; }
      const resp = await base44.functions.invoke('verifyAppleReceipt', { receiptData, isTrial: true });
      if (resp.data?.success) {
        queryClient.invalidateQueries({ queryKey: ['userProfile'] });
        setPurchasing(false);
        setStep('trial-success');
      } else {
        setPurchaseError(resp.data?.error || 'Verification failed');
        setPurchasing(false);
      }
    } catch (err) {
      setPurchaseError(err.message || 'Purchase failed. Please try again.');
      setPurchasing(false);
    }
  };

  const handleConfirmPurchase = async () => {
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const productId = plan === 'monthly' ? IAP_PRODUCT_IDS.monthly : IAP_PRODUCT_IDS.yearly;
      const receiptData = await initiateNativePurchase(productId);
      if (!receiptData) { setPurchasing(false); return; }
      const resp = await base44.functions.invoke('verifyAppleReceipt', { receiptData, isTrial: false });
      if (resp.data?.success) {
        queryClient.invalidateQueries({ queryKey: ['userProfile'] });
        setPurchasing(false);
        setStep('success');
      } else {
        setPurchaseError(resp.data?.error || 'Verification failed');
        setPurchasing(false);
      }
    } catch (err) {
      setPurchaseError(err.message || 'Purchase failed. Please try again.');
      setPurchasing(false);
    }
  };

  const planLabelText = plan === 'monthly' ? (t.monthlyPlan || 'Monthly') : (t.yearlyPlan || 'Yearly');
  const planPrice = plan === 'monthly' ? `${s}${p.monthly}/month` : `${s}${p.yearly}/year`;

  const trialSteps = [
    { day: t.today || 'Today', desc: t.trialStep1 || 'Get instant access to all premium features', icon: '1' },
    { day: t.trialDay6 || 'Day 6', desc: t.trialStep2 || "We'll remind you 1 day before billing", icon: '6' },
    { day: t.trialDay7 || 'Day 7', desc: t.trialStep3 || 'Auto-charged unless you cancel before this date', icon: '7' },
  ];

  return (
    <div
      onClick={onClose}
      style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.65)', zIndex: 99999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="bg-background text-foreground"
        style={{ borderRadius: '24px 24px 0 0', width: '100%', maxWidth: '480px', maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}
      >

        {/* ── PLANS STEP ── */}
        {step === 'plans' && (
          <>
            {!hasUsedTrial ? (
              <div style={{ background: '#000000', borderRadius: '24px 24px 0 0', padding: '32px 24px 28px', textAlign: 'center', position: 'relative', color: 'white', flexShrink: 0 }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)' }}>
                  <X size={20} />
                </button>
                <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/47fb06105_LogoSmartFitAI.png" alt="SmartFit AI" style={{ width: 140, height: 140, objectFit: 'contain', margin: '0 auto 20px', display: 'block' }} />
                <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: -0.5 }}>{t.tryForFree || 'Try SmartFit AI For Free'}</div>
                <div style={{ fontSize: 15, opacity: 0.7, marginTop: 8, fontWeight: 400 }}>{t.freeTrial || '7-Day Free Trial · No charge today'}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', marginTop: 24 }}>
                  {FEATURE_PILLS.map(f => (
                    <span key={f} style={{ background: '#2a2a2a', borderRadius: 99, padding: '8px 16px', fontSize: 13, fontWeight: 500, color: 'white' }}>{f}</span>
                  ))}
                </div>
                <button onClick={handleStartTrial} style={{ marginTop: 22, width: '100%', padding: '17px', borderRadius: 16, border: 'none', background: 'white', color: '#111', cursor: 'pointer', fontSize: 17, fontWeight: 800 }}>
                  {t.startFreeTrial || 'Start Free Trial'}
                </button>
                <p style={{ marginTop: 10, fontSize: 11, opacity: 0.5 }}>{t.autoBilledAfter || 'Auto-billed after 7 days · Cancel anytime'}</p>
              </div>
            ) : (
              <div style={{ background: '#000000', borderRadius: '24px 24px 0 0', padding: '32px 24px 28px', textAlign: 'center', position: 'relative', color: 'white', flexShrink: 0 }}>
                <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.6)' }}>
                  <X size={20} />
                </button>
                <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/47fb06105_LogoSmartFitAI.png" alt="SmartFit AI" style={{ width: 140, height: 140, objectFit: 'contain', margin: '0 auto 20px', display: 'block' }} />
                <div style={{ fontSize: 20, fontWeight: 700 }}>SmartFit AI Premium</div>
                <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>{t.choosePlanDesc || 'Choose a plan to unlock all features'}</div>
              </div>
            )}

            <div style={{ padding: '20px 20px 24px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {!hasUsedTrial && (
                <div style={{ textAlign: 'center', fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>{t.orChoosePlan || 'or choose a paid plan'}</div>
              )}

              {[
                { key: 'free',    label: t.freePlan || 'Free',    sub: t.foreverFree || 'Forever free',          price: `${s}0`,           right: null },
                { key: 'monthly', label: t.monthlyPlan || 'Monthly', sub: t.billedMonthly || 'Billed every month', price: `${s}${p.monthly}`, right: '/ month' },
                { key: 'yearly',  label: t.yearlyPlan || 'Yearly',   sub: t.billedYearly || 'Billed once a year',  price: `${s}${p.yearly}`,  right: `${s}${yearlyPerMonth}/mo`, badge: `${t.save || 'Save'} ${savingsPct}%` },
              ].map(({ key, label, sub, price, right, badge }) => (
                <button key={key} onClick={() => setPlan(key)}
                  style={{ width: '100%', border: `2px solid ${plan === key ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`, borderRadius: 16, padding: '14px 16px', background: plan === key ? 'hsl(var(--accent) / 0.08)' : 'hsl(var(--card))', cursor: 'pointer', textAlign: 'left', position: 'relative' }}
                >
                  {badge && (
                    <span style={{ position: 'absolute', top: -10, right: 12, background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 99 }}>{badge}</span>
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'hsl(var(--foreground))' }}>{label}</div>
                      <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>{sub}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 20, fontWeight: 800, color: 'hsl(var(--foreground))' }}>{price}</div>
                      {right && <div style={{ fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>{right}</div>}
                    </div>
                  </div>
                </button>
              ))}

              <div style={{ background: 'hsl(var(--muted))', borderRadius: 16, padding: '16px' }}>
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'hsl(var(--muted-foreground))', marginBottom: 8 }}>{t.freeIncludes || 'Free includes'}</div>
                {FREE_FEATURES.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'hsl(var(--muted-foreground))', marginBottom: 6 }}>
                    <Check size={13} color="hsl(var(--muted-foreground))" /> {f}
                  </div>
                ))}
                <div style={{ borderTop: '1px solid hsl(var(--border))', margin: '12px 0' }} />
                <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'hsl(var(--foreground))', marginBottom: 8 }}>{t.premiumAdds || 'Premium adds'}</div>
                {PREMIUM_FEATURES.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'hsl(var(--foreground))', fontWeight: 500, marginBottom: 6 }}>
                    <Check size={13} color="hsl(var(--foreground))" /> {f}
                  </div>
                ))}
              </div>

              <p style={{ textAlign: 'center', fontSize: 11, color: 'hsl(var(--muted-foreground))' }}>{t.paymentsVia || 'Payments via App Store & Google Play. Cancel anytime.'}</p>

              <button onClick={handleGetPlan}
                style={{ width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: 'pointer', background: plan === 'free' ? 'hsl(var(--secondary))' : 'hsl(var(--primary))', color: plan === 'free' ? 'hsl(var(--secondary-foreground))' : 'hsl(var(--primary-foreground))', fontSize: 16, fontWeight: 700 }}
              >
                {plan === 'free' ? (t.continueWithFree || 'Continue with Free') : `${t.getPlan || 'Get'} ${planLabelText} ${t.planWord || 'Plan'}`}
              </button>
              <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: 'hsl(var(--muted-foreground))', padding: '4px' }}>
                {t.maybeLater || 'Maybe later'}
              </button>
            </div>
          </>
        )}

        {/* ── TRIAL CONFIRM STEP ── */}
        {step === 'trial-confirm' && (
          <>
            <div style={{ background: '#111', borderRadius: '24px 24px 0 0', padding: '24px', textAlign: 'center', position: 'relative', color: 'white', flexShrink: 0 }}>
              <button onClick={() => setStep('plans')} style={{ position: 'absolute', top: 16, left: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
                <ArrowLeft size={20} />
              </button>
              <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
                <X size={20} />
              </button>
              <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.2)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Clock size={28} color="white" />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{t.startYourFreeTrial || 'Start Your Free Trial'}</div>
              <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>{t.trialSubtitle || '7 days of full premium access'}</div>
            </div>

            <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'hsl(var(--muted))', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'hsl(var(--foreground))' }}>{t.howItWorks || 'How it works'}</div>
                {trialSteps.map((item, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, marginBottom: i < 2 ? 16 : 0, alignItems: 'flex-start' }}>
                    <div style={{ width: 32, height: 32, borderRadius: 10, background: i === 0 ? 'hsl(var(--primary))' : 'hsl(var(--background))', color: i === 0 ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
                      {item.icon}
                    </div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: 'hsl(var(--foreground))' }}>{item.day}</div>
                      <div style={{ fontSize: 12, color: 'hsl(var(--muted-foreground))', marginTop: 2 }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ background: 'hsl(var(--muted))', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 12, color: 'hsl(var(--foreground))' }}>{t.youllUnlock || "You'll unlock"}</div>
                {PREMIUM_FEATURES.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'hsl(var(--foreground))', fontWeight: 500, marginBottom: 8 }}>
                    <Check size={14} color="hsl(var(--foreground))" /> {f}
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px', background: 'hsl(var(--muted))', borderRadius: 12, border: '1px solid hsl(var(--border))' }}>
                <Shield size={18} color="#16a34a" style={{ flexShrink: 0 }} />
                <p style={{ fontSize: 12, color: 'hsl(var(--foreground))', fontWeight: 500, lineHeight: 1.5 }}>
                  {t.cancelGuarantee || 'Cancel anytime before Day 7 to avoid being charged. Manage in App Store or Google Play settings.'}
                </p>
              </div>

              {purchaseError && (
                <p style={{ fontSize: 13, color: '#dc2626', textAlign: 'center' }}>{purchaseError}</p>
              )}
              <button onClick={handleConfirmTrial} disabled={purchasing}
                style={{ width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: purchasing ? 'not-allowed' : 'pointer', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: purchasing ? 0.7 : 1 }}
              >
                {purchasing && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                {purchasing ? (t.activating || 'Activating...') : `${t.startFreeTrial || 'Start Free Trial'} — ${s}0.00 ${t.today || 'today'}`}
              </button>

              <p style={{ textAlign: 'center', fontSize: 10, color: 'hsl(var(--muted-foreground))' }}>
                {(t.autoChargeNotice || 'After 7 days, you will be automatically charged {price}/month unless you cancel before then.').replace('{price}', `${s}${p.monthly}`)}
              </p>
            </div>
          </>
        )}

        {/* ── CHECKOUT STEP ── */}
        {step === 'checkout' && (
          <>
            <div style={{ background: '#111', borderRadius: '24px 24px 0 0', padding: '24px', textAlign: 'center', position: 'relative', color: 'white', flexShrink: 0 }}>
              <button onClick={() => setStep('plans')} style={{ position: 'absolute', top: 16, left: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
                <ArrowLeft size={20} />
              </button>
              <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,255,255,0.8)' }}>
                <X size={20} />
              </button>
              <div style={{ width: 56, height: 56, background: 'rgba(255,255,255,0.2)', borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
                <Zap size={28} color="white" />
              </div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{t.confirmPurchase || 'Confirm Purchase'}</div>
              <div style={{ fontSize: 14, opacity: 0.85, marginTop: 4 }}>{planLabelText} Plan · {planPrice}</div>
            </div>

            <div style={{ padding: '24px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: 'hsl(var(--muted))', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4, color: 'hsl(var(--foreground))' }}>SmartFit AI {planLabelText}</div>
                <div style={{ fontSize: 13, color: 'hsl(var(--muted-foreground))', marginBottom: 16 }}>{t.everythingInFree || 'Everything in Free, plus:'}</div>
                {PREMIUM_FEATURES.map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'hsl(var(--foreground))', fontWeight: 500, marginBottom: 8 }}>
                    <Check size={14} color="hsl(var(--foreground))" /> {f}
                  </div>
                ))}
              </div>

              <div style={{ background: 'hsl(var(--muted))', border: '1px solid hsl(var(--border))', borderRadius: 16, padding: 16 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>{t.planWord || 'Plan'}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))' }}>{planLabelText}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>{t.priceLabel || 'Price'}</span>
                  <span style={{ fontSize: 14, fontWeight: 600, color: 'hsl(var(--foreground))' }}>{planPrice}</span>
                </div>
                {plan === 'yearly' && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))' }}>{t.youSave || 'You save'}</span>
                    <span style={{ fontSize: 14, fontWeight: 700, color: 'hsl(var(--foreground))' }}>{savingsPct}% vs monthly</span>
                  </div>
                )}
              </div>

              <p style={{ textAlign: 'center', fontSize: 11, color: 'hsl(var(--muted-foreground))', marginTop: -4 }}>
                {t.subscriptionRenews || 'Subscription renews automatically. Cancel anytime in App Store / Google Play settings.'}
              </p>

              {purchaseError && (
                <p style={{ fontSize: 13, color: '#dc2626', textAlign: 'center' }}>{purchaseError}</p>
              )}
              <button onClick={handleConfirmPurchase} disabled={purchasing}
                style={{ width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: purchasing ? 'not-allowed' : 'pointer', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, opacity: purchasing ? 0.7 : 1 }}
              >
                {purchasing && <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />}
                {purchasing ? (t.processing || 'Processing...') : `${t.subscribe || 'Subscribe'} — ${planPrice}`}
              </button>
              <button onClick={() => setStep('plans')} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, color: 'hsl(var(--muted-foreground))', padding: '4px' }}>
                {t.backToPlans || '← Back to plans'}
              </button>
            </div>
          </>
        )}

        {/* ── TRIAL SUCCESS STEP ── */}
        {step === 'trial-success' && (
          <div style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: 'hsl(var(--muted))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Check size={40} color="#16a34a" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'hsl(var(--foreground))' }}>{t.trialActivated || 'Trial Activated!'}</div>
            <div style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>
              {t.trialActivatedDesc || 'All features are now unlocked for 7 days. Enjoy your AI fitness coach, meal plans, and more!'}
            </div>
            <div style={{ background: 'hsl(var(--muted))', border: '1px solid hsl(var(--border))', borderRadius: 12, padding: '12px 20px', fontSize: 13, color: 'hsl(var(--foreground))', fontWeight: 500 }}>
              {t.autoChargeWarning || 'You will be'} <strong>{t.automaticallyCharged || 'automatically charged'}</strong>{t.on ? ` ${t.on} ` : ' on '}<strong>{(() => {
                const d = new Date();
                d.setDate(d.getDate() + 7);
                return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
              })()}</strong> {t.unlessCancelBefore || 'unless you cancel before then.'}
            </div>
            <button onClick={onClose}
              style={{ marginTop: 8, width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: 'pointer', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 16, fontWeight: 700 }}
            >
              {t.startExploring || 'Start Exploring Premium'}
            </button>
          </div>
        )}

        {/* ── SUCCESS STEP ── */}
        {step === 'success' && (
          <div style={{ padding: '48px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, background: 'hsl(var(--muted))', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Zap size={40} color="#f97316" />
            </div>
            <div style={{ fontSize: 22, fontWeight: 800, color: 'hsl(var(--foreground))' }}>{t.welcomeToPremium || 'Welcome to Premium!'}</div>
            <div style={{ fontSize: 14, color: 'hsl(var(--muted-foreground))', lineHeight: 1.6 }}>
              {t.welcomeToPremiumDesc || 'All premium features are now unlocked. Enjoy your AI fitness coach, meal plans, and more!'}
            </div>
            <button onClick={onClose}
              style={{ marginTop: 8, width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: 'pointer', background: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))', fontSize: 16, fontWeight: 700 }}
            >
              {t.startUsingPremium || 'Start Using Premium'}
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
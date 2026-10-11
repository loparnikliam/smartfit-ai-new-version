import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import { ChevronRight, Pencil, Sun, Shield, HelpCircle, Info, LogOut, Crown, Pill, Mail, Settings, Bug, BarChart2, Heart } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { formatGoal, calculateBMI, calculateBMR, calculateTDEE, calculateCalorieTarget, calculateMacros, displayWeight, displayHeight } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';
import ResetConfirmScreen from '@/components/profile/ResetConfirmScreen';
import PaywallModal from '@/components/profile/PaywallModal';
import TrialBanner from '@/components/profile/TrialBanner';
import FeedbackModal from '@/components/profile/FeedbackModal';
import { useSubscription } from '@/hooks/useSubscription';
import { FEATURES } from '@/lib/features';

export default function Profile() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [darkMode, setDarkMode] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('theme', next ? 'dark' : 'light');
  };

  const { data: supplementLogs = [] } = useQuery({
    queryKey: ['supplementLogs'],
    queryFn: () => base44.entities.SupplementLog.list(),
    enabled: FEATURES.supplements,
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];

  const { isPremium, trialActive, trialExpired, trialDaysLeft } = useSubscription(profile);
  const bmi = profile?.weight && profile?.height ? calculateBMI(profile.weight, profile.height) : null;
  const bmr = profile ? Math.round(calculateBMR(profile.weight, profile.height, profile.age, profile.gender)) : null;
  const tdee = bmr && profile ? Math.round(calculateTDEE(bmr, profile.activity_level)) : null;

  const initials = (user?.full_name || 'F').charAt(0).toUpperCase();

  const startEdit = () => {
    setForm({
      age: String(profile?.age || ''),
      height: String(profile?.height || ''),
      weight: String(profile?.weight || ''),
      goal: profile?.goal || 'maintain',
      diet_type: profile?.diet_type || 'standard',
      activity_level: profile?.activity_level || 'moderately_active',
    });
    setEditing(true);
  };

  const saveProfile = async () => {
    if (!profile || !form) return;
    const age = Number(form.age), height = Number(form.height), weight = Number(form.weight);
    const bmrCalc = calculateBMR(weight, height, age, profile.gender);
    const tdeeCalc = calculateTDEE(bmrCalc, form.activity_level);
    const calories = calculateCalorieTarget(tdeeCalc, form.goal);
    const macros = calculateMacros(calories, form.goal);
    await base44.entities.UserProfile.update(profile.id, {
      ...form, age, height, weight,
      daily_calorie_target: calories, protein_target: macros.protein,
      carbs_target: macros.carbs, fat_target: macros.fat,
    });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    setEditing(false);
  };

  return (
    <div className="pb-52 max-w-lg mx-auto pt-[env(safe-area-inset-top)]">
      {showResetConfirm && <ResetConfirmScreen onCancel={() => setShowResetConfirm(false)} />}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}

      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4">
        <h1 className="text-2xl font-bold">{t.profile}</h1>
        <button onClick={editing ? saveProfile : startEdit}
          className="w-8 h-8 flex items-center justify-center text-muted-foreground">
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      <div className="px-5 space-y-5">
        {/* Avatar & Info */}
        <div className="bg-card border border-border rounded-2xl p-6 text-center">
          <div className="w-20 h-20 bg-foreground rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-3xl font-bold text-background">{initials}</span>
          </div>
          <h2 className="text-xl font-bold">{user?.full_name || 'Fitness Enthusiast'}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{user?.email || 'user@example.com'}</p>
          {profile && (
            <div className="flex justify-center gap-6 mt-4">
              <div className="text-center">
                <div className="w-8 h-8 rounded-full border-2 border-muted-foreground flex items-center justify-center mx-auto mb-1">
                  <div className="w-3 h-3 rounded-full border-2 border-muted-foreground" />
                </div>
                <p className="text-sm font-medium">{{ lose_weight: t.loseWeight, gain_muscle: t.gainMuscle, maintain: t.maintain, improve_fitness: t.improveFitness }[profile.goal] || formatGoal(profile.goal)}</p>
                <p className="text-sm text-muted-foreground">{t.goal}</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 flex items-center justify-center mx-auto mb-1">
                  <BarChart2 className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">{bmi || '—'}</p>
                <p className="text-sm text-muted-foreground">{t.bmi}</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 flex items-center justify-center mx-auto mb-1">
                  <Heart className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-sm font-medium">{profile.age}</p>
                <p className="text-sm text-muted-foreground">{t.age}</p>
              </div>
            </div>
          )}
        </div>

        {/* Body Metrics */}
        {profile && !editing && (
          <div>
            <h2 className="font-bold mb-3">{t.bodyMetrics}</h2>
            <div className="bg-card border border-border rounded-2xl p-4">
              <div className="grid grid-cols-3 gap-3 pb-3 border-b border-border">
                <div>
                  <p className="text-sm text-muted-foreground">{t.heightLabel}</p>
                  <p className="text-base font-bold mt-0.5">{displayHeight(profile.height, profile.units)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.weightLabel}</p>
                  <p className="text-base font-bold mt-0.5">{displayWeight(profile.weight, profile.units)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.bmr}</p>
                  <p className="text-base font-bold mt-0.5">{bmr || '—'}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 pt-3">
                <div>
                  <p className="text-sm text-muted-foreground">{t.tdee}</p>
                  <p className="text-base font-bold mt-0.5">{tdee || '—'}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.dailyTargetLabel}</p>
                  <p className="text-base font-bold mt-0.5">{profile.daily_calorie_target}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{t.activityLabel}</p>
                  <p className="text-sm font-bold mt-0.5 leading-tight">{{ sedentary: t.sedentary, lightly_active: t.lightlyActive, moderately_active: t.moderatelyActive, very_active: t.veryActive, extra_active: t.extraActive }[profile.activity_level] || profile.activity_level?.replace(/_/g, ' ') || '—'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Edit form */}
        {editing && form && (
          <div>
            <h2 className="font-bold mb-3">{t.editProfile}</h2>
            <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <Label className="text-sm text-muted-foreground">{t.age}</Label>
                  <Input value={form.age} onChange={e => setForm(p => ({ ...p, age: e.target.value }))} className="mt-1 h-9 rounded-lg" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">{t.heightLabel}</Label>
                  <Input value={form.height} onChange={e => setForm(p => ({ ...p, height: e.target.value }))} className="mt-1 h-9 rounded-lg" />
                </div>
                <div>
                  <Label className="text-sm text-muted-foreground">{t.weightLabel}</Label>
                  <Input value={form.weight} onChange={e => setForm(p => ({ ...p, weight: e.target.value }))} className="mt-1 h-9 rounded-lg" />
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">{t.goal}</Label>
                <ActionSheetSelect
                  value={form.goal}
                  onValueChange={v => setForm(p => ({ ...p, goal: v }))}
                  options={[
                    { value: 'lose_weight', label: t.loseWeight },
                    { value: 'gain_muscle', label: t.gainMuscle },
                    { value: 'maintain', label: t.maintain },
                    { value: 'improve_fitness', label: t.improveFitness },
                  ]}
                  triggerClassName="mt-1 h-9 rounded-lg w-full"
                />
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">{t.activityLabel}</Label>
                <ActionSheetSelect
                  value={form.activity_level}
                  onValueChange={v => setForm(p => ({ ...p, activity_level: v }))}
                  options={[
                    { value: 'sedentary', label: t.sedentary },
                    { value: 'lightly_active', label: t.lightlyActive },
                    { value: 'moderately_active', label: t.moderatelyActive },
                    { value: 'very_active', label: t.veryActive },
                    { value: 'extra_active', label: t.extraActive },
                  ]}
                  triggerClassName="mt-1 h-9 rounded-lg w-full"
                />
              </div>
              <button onClick={saveProfile} className="w-full h-11 bg-foreground text-background rounded-xl text-sm font-semibold">
                {t.saveChanges}
              </button>
            </div>
          </div>
        )}

        {/* Supplements — hidden until the public release (FEATURES.supplements) */}
        {FEATURES.supplements && (
        <div>
          <button onClick={() => navigate('/profile/supplements')}
            className="w-full bg-card border border-border rounded-2xl p-4 flex items-center gap-3 text-left">
            <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center">
              <Pill className="h-6 w-6 text-emerald-600" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-sm">{t.manageSupplemets}</p>
              <p className="text-sm text-muted-foreground">{supplementLogs.length} {t.activeSupplements}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </button>
        </div>
        )}

        {/* Subscription / Trial status */}
        {trialActive ? (
          <TrialBanner trialDaysLeft={trialDaysLeft} onUpgrade={() => setShowPaywall(true)} />
        ) : trialExpired ? (
          <button onClick={() => setShowPaywall(true)} className="w-full bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800 rounded-2xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/50 rounded-2xl flex items-center justify-center">
              <Crown className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-orange-800 dark:text-orange-300 text-sm">{t.trialEnded}</p>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-0.5">{t.subscribeKeepPremium}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-orange-400" />
          </button>
        ) : isPremium ? (
          <div className="bg-accent rounded-2xl p-4 flex items-center gap-3">
            <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
              <Crown className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="font-bold text-white">{t.premiumActive}</p>
              <p className="text-sm text-white/80">{t.allFeaturesUnlocked}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/80" />
          </div>
        ) : (
          <button onClick={() => setShowPaywall(true)} className="w-full rounded-2xl p-4 flex items-center gap-3 bg-zinc-900 dark:bg-zinc-800 border border-zinc-700">
            <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center">
              <Crown className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1 text-left">
              <p className="font-bold text-white">{t.startFreeTrial7}</p>
              <p className="text-sm text-white/70">{t.trialDaysDesc}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-white/60" />
          </button>
        )}

        {/* Settings */}
        <div>
          <h2 className="font-bold mb-3">{t.settings}</h2>
          <div className="bg-card border border-border rounded-2xl overflow-hidden">
            {[
              { icon: Settings, label: t.accountSettings, value: t.accountSettingsDesc, action: () => navigate('/profile/settings') },
              { icon: Sun, label: t.darkMode, value: darkMode ? t.on : t.off, action: toggleDarkMode },
              { icon: Bug, label: t.bugsAndSuggestions, value: null, action: () => setShowFeedback(true) },
              { icon: Shield, label: t.privacy, value: null, action: () => window.open('https://docs.google.com/document/d/1vnphgU5xwXmR_p74BksdLsoQVhC0sE6k_dio4viPTUk/edit?usp=sharing', '_blank') },
              { icon: Shield, label: t.termsOfService, value: null, action: () => navigate('/terms') },
              { icon: HelpCircle, label: t.helpSupport, value: null, action: () => {
                const deviceInfo = [
                  `App Version: 1.0.0`,
                  `Platform: ${navigator.platform || 'Unknown'}`,
                  `OS: ${navigator.userAgent}`,
                ].join('\n');
                const body = encodeURIComponent(`Describe your issue here...\n\n---\n${deviceInfo}`);
                const subject = encodeURIComponent('SmartFit AI Support Request');
                window.location.href = `mailto:support@appsmartfitai.com?subject=${subject}&body=${body}`;
              } },
              { icon: Info, label: t.credits, value: null, action: () => navigate('/profile/credits') },
            ].map((item, i, arr) => (
              <button key={item.label}
                onClick={item.action}
                className={`w-full flex items-center gap-3 p-4 text-left transition-colors hover:bg-muted ${i < arr.length - 1 ? 'border-b border-border' : ''}`}>
                <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center">
                  <item.icon className="h-4 w-4 text-muted-foreground" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  {item.value && <p className="text-sm text-muted-foreground">{item.value}</p>}
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </div>
        </div>

        {/* Admin Panel - only for admins */}
        {user?.role === 'ceo & owner' && (
          <Link to="/admin/emails" className="w-full py-4 bg-card border border-border rounded-2xl font-semibold text-sm flex items-center justify-center gap-2">
            <Mail className="h-4 w-4 text-accent" />
            <span>Send Marketing Emails</span>
          </Link>
        )}

        {/* Logout */}
        {!showLogoutConfirm ? (
          <button onClick={() => setShowLogoutConfirm(true)} className="w-full py-4 bg-card border border-border rounded-2xl font-semibold text-sm flex items-center justify-center gap-2 text-foreground">
            <LogOut className="h-4 w-4" /> {t.logOut}
          </button>
        ) : (
          <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
            <p className="text-sm font-semibold text-center">{t.areYouSureLogout}</p>
            <div className="flex gap-3">
              <button onClick={() => setShowLogoutConfirm(false)} className="flex-1 py-3 rounded-xl border border-border text-sm font-semibold">{t.no}</button>
              <button onClick={() => base44.auth.logout()} className="flex-1 py-3 rounded-xl bg-foreground text-background text-sm font-semibold">{t.yesLogOut}</button>
            </div>
          </div>
        )}

        {/* Reset / Delete */}
        <button onClick={() => setShowResetConfirm(true)} className="w-full py-4 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/40 rounded-2xl text-red-500 font-semibold text-sm flex items-center justify-center gap-2">
          {t.resetAllData}
        </button>

        <button onClick={() => navigate('/profile/delete-account')} className="w-full py-4 bg-red-500 rounded-2xl text-white font-semibold text-sm flex items-center justify-center gap-2">
          {t.deleteAccount}
        </button>

        <p className="text-center text-sm text-muted-foreground pb-2">SmartFit AI · {t.versionLabel} 1.0.0</p>
      </div>
    </div>
  );
}
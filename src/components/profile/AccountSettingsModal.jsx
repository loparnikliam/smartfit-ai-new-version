import React, { useState } from 'react';
import { X, ChevronLeft, User, Lock, Scale, Ruler, Target, Activity, Calendar, Mail } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import { useQueryClient } from '@tanstack/react-query';
import { calculateBMR, calculateTDEE, calculateCalorieTarget, calculateMacros, kgToLbs, lbsToKg, cmToFeetInches, feetInchesToCm } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';

export default function AccountSettingsModal({ onClose, profile, user }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [section, setSection] = useState(null); // null = menu, or key string
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isImperial = profile?.units === 'imperial';

  // Form state — display values in user's preferred units
  const initWeight = () => {
    if (!profile?.weight) return '';
    return isImperial ? String(kgToLbs(profile.weight)) : String(profile.weight);
  };
  const initHeight = () => {
    if (!profile?.height) return { cm: '', ft: '', in: '' };
    if (isImperial) {
      const { ft, inches } = cmToFeetInches(profile.height);
      return { cm: '', ft: String(ft), in: String(inches) };
    }
    return { cm: String(profile.height), ft: '', in: '' };
  };
  const initGoalWeight = () => {
    if (!profile?.goal_weight) return '';
    return isImperial ? String(kgToLbs(profile.goal_weight)) : String(profile.goal_weight);
  };

  const initH = initHeight();
  const [form, setForm] = useState({
    weight: initWeight(),
    height: initH.cm,
    height_ft: initH.ft,
    height_in: initH.in,
    goal_weight: initGoalWeight(),
    activity_level: profile?.activity_level || 'moderately_active',
    goal: profile?.goal || 'maintain',
    gender: profile?.gender || 'male',
    date_of_birth: profile?.date_of_birth || '',
    age: String(profile?.age || ''),
    email: user?.email || '',
    new_password: '',
    confirm_password: '',
  });

  const update = (key, val) => setForm(p => ({ ...p, [key]: val }));

  const saveSection = async () => {
    setSaving(true);
    const updates = {};

    if (section === 'body') {
      updates.weight = isImperial ? lbsToKg(Number(form.weight)) : Number(form.weight);
      updates.height = isImperial ? feetInchesToCm(Number(form.height_ft), Number(form.height_in || 0)) : Number(form.height);
      updates.gender = form.gender;
      updates.age = Number(form.age);
      if (form.date_of_birth) updates.date_of_birth = form.date_of_birth;
      // recalculate targets
      const bmr = calculateBMR(updates.weight, updates.height, updates.age, updates.gender);
      const tdee = calculateTDEE(bmr, profile?.activity_level || form.activity_level);
      const calories = calculateCalorieTarget(tdee, profile?.goal || form.goal);
      const macros = calculateMacros(calories, profile?.goal || form.goal);
      updates.daily_calorie_target = calories;
      updates.protein_target = macros.protein;
      updates.carbs_target = macros.carbs;
      updates.fat_target = macros.fat;
    }

    if (section === 'fitness') {
      updates.goal = form.goal;
      updates.goal_weight = Number(form.goal_weight);
      updates.activity_level = form.activity_level;
      // recalculate targets
      const w = profile?.weight || Number(form.weight);
      const h = profile?.height || Number(form.height);
      const a = profile?.age || Number(form.age);
      const g = profile?.gender || form.gender;
      const bmr = calculateBMR(w, h, a, g);
      const tdee = calculateTDEE(bmr, updates.activity_level);
      const calories = calculateCalorieTarget(tdee, updates.goal);
      const macros = calculateMacros(calories, updates.goal);
      updates.daily_calorie_target = calories;
      updates.protein_target = macros.protein;
      updates.carbs_target = macros.carbs;
      updates.fat_target = macros.fat;
    }

    if (Object.keys(updates).length > 0 && profile?.id) {
      await base44.entities.UserProfile.update(profile.id, updates);
      queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    }

    setSaving(false);
    setSaved(true);
    setTimeout(() => { setSaved(false); setSection(null); }, 1000);
  };

  const menuItems = [
    { key: 'body', icon: User, label: t.personalInfo || 'Personal Info', desc: t.personalInfoDesc || 'Age, gender, weight, height' },
    { key: 'units', icon: Scale, label: t.unitsLabel || 'Units', desc: profile?.units === 'imperial' ? `${t.imperialLabel || 'Imperial'} (lbs, ft)` : `${t.metricLabel || 'Metric'} (kg, cm)` },
    { key: 'email', icon: Mail, label: t.emailAddress || 'Email Address', desc: user?.email || '—' },
    { key: 'password', icon: Lock, label: t.changePassword || 'Change Password', desc: t.updatePassword || 'Update your password' },
  ];

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 99999, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
      onClick={onClose}
    >
      <div
        style={{ background: 'white', borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 480, maxHeight: '90vh', display: 'flex', flexDirection: 'column', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
        className="bg-background text-foreground"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-2">
            {section && (
              <button onClick={() => setSection(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="text-lg font-bold">
              {section ? menuItems.find(m => m.key === section)?.label : (t.accountSettings || 'Account Settings')}
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Menu */}
        {!section && (
          <div className="p-5 space-y-2">
            {menuItems.map(item => (
              <button key={item.key} onClick={() => setSection(item.key)}
                className="w-full flex items-center gap-3 p-4 bg-card border border-border rounded-2xl text-left hover:bg-muted transition-colors">
                <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{item.label}</p>
                  <p className="text-xs text-muted-foreground truncate">{item.desc}</p>
                </div>
                <ChevronLeft className="h-4 w-4 text-muted-foreground rotate-180" />
              </button>
            ))}
          </div>
        )}

        {/* Personal Info */}
        {section === 'body' && (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs text-muted-foreground">{t.weightLabel || 'Weight'} ({isImperial ? 'lbs' : 'kg'})</Label>
                <Input value={form.weight} onChange={e => update('weight', e.target.value)} type="number" className="mt-1 h-11 rounded-xl" />
              </div>
              {isImperial ? (
                <div>
                  <Label className="text-xs text-muted-foreground">{t.heightLabel || 'Height'} (ft / in)</Label>
                  <div className="flex gap-2 mt-1">
                    <Input value={form.height_ft} onChange={e => update('height_ft', e.target.value)} type="number" placeholder="ft" className="h-11 rounded-xl" />
                    <Input value={form.height_in} onChange={e => update('height_in', e.target.value)} type="number" placeholder="in" className="h-11 rounded-xl" />
                  </div>
                </div>
              ) : (
                <div>
                  <Label className="text-xs text-muted-foreground">{t.heightLabel || 'Height'} (cm)</Label>
                  <Input value={form.height} onChange={e => update('height', e.target.value)} type="number" className="mt-1 h-11 rounded-xl" />
                </div>
              )}
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.age || 'Age'}</Label>
              <Input value={form.age} onChange={e => update('age', e.target.value)} type="number" className="mt-1 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.dateOfBirth || 'Date of Birth'}</Label>
              <Input value={form.date_of_birth} onChange={e => update('date_of_birth', e.target.value)} type="date" className="mt-1 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.genderLabel || 'Gender'}</Label>
              <ActionSheetSelect value={form.gender} onValueChange={v => update('gender', v)}
                triggerClassName="mt-1 h-11 rounded-xl"
                options={[
                  { value: 'male', label: t.male || 'Male' },
                  { value: 'female', label: t.female || 'Female' },
                  { value: 'other', label: t.other || 'Other' },
                ]} />
            </div>
            <SaveButton saving={saving} saved={saved} onClick={saveSection} t={t} />
          </div>
        )}

        {/* Fitness Goals */}
        {section === 'fitness' && (
          <div className="p-5 space-y-4">
            <div>
              <Label className="text-xs text-muted-foreground">{t.fitnessGoal || 'Fitness Goal'}</Label>
              <ActionSheetSelect value={form.goal} onValueChange={v => update('goal', v)}
                triggerClassName="mt-1 h-11 rounded-xl"
                options={[
                  { value: 'lose_weight', label: t.loseWeight || 'Lose Weight' },
                  { value: 'gain_muscle', label: t.gainMuscle || 'Gain Muscle' },
                  { value: 'maintain', label: t.maintain || 'Maintain Weight' },
                  { value: 'improve_fitness', label: t.improveFitness || 'Improve Fitness' },
                ]} />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.goalWeightLabel || 'Goal Weight'} (kg)</Label>
              <Input value={form.goal_weight} onChange={e => update('goal_weight', e.target.value)} type="number" className="mt-1 h-11 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.activityLabel || 'Activity Level'}</Label>
              <ActionSheetSelect value={form.activity_level} onValueChange={v => update('activity_level', v)}
                triggerClassName="mt-1 h-11 rounded-xl"
                options={[
                  { value: 'sedentary', label: t.sedentary || 'Sedentary' },
                  { value: 'lightly_active', label: t.lightlyActive || 'Lightly Active' },
                  { value: 'moderately_active', label: t.moderatelyActive || 'Moderately Active' },
                  { value: 'very_active', label: t.veryActive || 'Very Active' },
                  { value: 'extra_active', label: t.extraActive || 'Extra Active' },
                ]} />
            </div>
            <SaveButton saving={saving} saved={saved} onClick={saveSection} t={t} />
          </div>
        )}

        {/* Units */}
        {section === 'units' && (
          <UnitsSection profile={profile} t={t} onSaved={() => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); setSection(null); }} />
        )}

        {/* Email */}
        {section === 'email' && (
          <div className="p-5 space-y-4">
            <p className="text-sm text-muted-foreground">{t.emailChangeDesc || "To change your email, tap the button below. It will open your email app with a pre-filled request — just send it and we'll take care of the rest."}</p>
            <div>
              <Label className="text-xs text-muted-foreground">{t.currentEmail || 'Current Email'}</Label>
              <Input value={form.email} disabled className="mt-1 h-11 rounded-xl bg-muted" />
            </div>
            <a
              href={`mailto:loparnik.liam@gmail.com?subject=Change Email - SmartFit AI&body=Hi, I would like to change my account email.%0A%0ACurrent email: ${encodeURIComponent(form.email)}%0ANew email: [Enter your new email here]%0A%0AThank you!`}
              className="w-full h-11 bg-foreground text-background rounded-xl text-sm font-semibold flex items-center justify-center">
              {t.requestEmailChange || 'Request Email Change'}
            </a>
          </div>
        )}

        {/* Password */}
        {section === 'password' && (
          <PasswordResetForm email={form.email} t={t} />
        )}
      </div>
    </div>
  );
}

function PasswordResetForm({ email: defaultEmail, t = {} }) {
  const [email, setEmail] = useState(defaultEmail || '');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleReset = async (e) => {
    e.stopPropagation();
    setSending(true);
    await base44.auth.resetPasswordRequest(email);
    setSending(false);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="p-5 space-y-4">
        <div className="w-full py-4 bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center">
          ✓ {t.resetLinkSent || 'Reset link sent! Check your inbox.'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-4">
      <p className="text-sm text-muted-foreground">{t.passwordResetDesc || "Enter your email address and we'll send you a link to reset your password."}</p>
      <div>
        <Label className="text-xs text-muted-foreground">{t.emailAddress || 'Email Address'}</Label>
        <Input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="your@email.com" className="mt-1 h-11 rounded-xl" />
      </div>
      <button onClick={handleReset} disabled={sending || !email}
        className="w-full h-11 bg-foreground text-background rounded-xl text-sm font-semibold flex items-center justify-center disabled:opacity-60">
        {sending ? (t.sending || 'Sending...') : (t.sendResetLink || 'Send Reset Link')}
      </button>
    </div>
  );
}

function UnitsSection({ profile, onSaved, t = {} }) {
  const [units, setUnits] = React.useState(profile?.units || 'metric');
  const [saving, setSaving] = React.useState(false);
  const [saved, setSaved] = React.useState(false);

  const handleSave = async () => {
    if (!profile?.id) return;
    setSaving(true);
    await base44.entities.UserProfile.update(profile.id, { units });
    setSaving(false);
    setSaved(true);
    setTimeout(() => { setSaved(false); onSaved(); }, 1000);
  };

  return (
    <div className="p-5 space-y-4">
      <p className="text-sm text-muted-foreground">{t.unitsDesc || 'Choose your preferred measurement system. This affects how weight, height, and distances are displayed.'}</p>
      <div className="grid grid-cols-2 gap-3">
        {[
          { value: 'metric', label: t.metricLabel || 'Metric', sub: 'kg, cm' },
          { value: 'imperial', label: t.imperialLabel || 'Imperial', sub: 'lbs, ft' },
        ].map(opt => (
          <button key={opt.value} onClick={() => setUnits(opt.value)}
            className={`p-4 rounded-2xl border-2 text-left transition-colors ${units === opt.value ? 'border-foreground bg-foreground/5' : 'border-border'}`}>
            <p className="font-bold text-sm">{opt.label}</p>
            <p className="text-xs text-muted-foreground">{opt.sub}</p>
          </button>
        ))}
      </div>
      <SaveButton saving={saving} saved={saved} onClick={handleSave} t={t} />
    </div>
  );
}

function SaveButton({ saving, saved, onClick, t = {} }) {
  return (
    <button onClick={onClick} disabled={saving}
      className={`w-full h-11 rounded-xl text-sm font-semibold transition-colors ${saved ? 'bg-emerald-500 text-white' : 'bg-foreground text-background'}`}>
      {saving ? (t.saving || 'Saving...') : saved ? '✓ ' + (t.saveChanges || 'Saved!') : (t.saveChanges || 'Save Changes')}
    </button>
  );
}
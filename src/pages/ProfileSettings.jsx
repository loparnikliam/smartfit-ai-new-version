import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, User, Lock, Scale, Mail, PlayCircle } from 'lucide-react';
import { markTutorialSeen } from '@/pages/AppTutorial';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import { calculateBMR, calculateTDEE, calculateCalorieTarget, calculateMacros, kgToLbs, lbsToKg, cmToFeetInches, feetInchesToCm } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';

export default function ProfileSettings() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });
  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border" style={{ paddingTop: `calc(env(safe-area-inset-top) + 1.5rem)` }}>
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">{t.accountSettings || 'Account Settings'}</h1>
      </div>
      <AccountSettingsInline profile={profile} user={user} onClose={() => navigate(-1)} />
    </div>
  );
}

function AccountSettingsInline({ profile, user, onClose }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [section, setSection] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const isImperial = profile?.units === 'imperial';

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
    age: String(profile?.age || ''),
    date_of_birth: profile?.date_of_birth || '',
    email: user?.email || '',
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
      const bmr = calculateBMR(updates.weight, updates.height, updates.age, updates.gender);
      const tdee = calculateTDEE(bmr, profile?.activity_level || form.activity_level);
      const weeklyLoss = profile?.weekly_loss_kg || 0.7;
      const calories = calculateCalorieTarget(tdee, profile?.goal || form.goal, weeklyLoss);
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
      const w = profile?.weight || Number(form.weight);
      const h = profile?.height || Number(form.height);
      const a = profile?.age || Number(form.age);
      const g = profile?.gender || form.gender;
      const bmr = calculateBMR(w, h, a, g);
      const tdee = calculateTDEE(bmr, updates.activity_level);
      const weeklyLoss = profile?.weekly_loss_kg || 0.7;
      const calories = calculateCalorieTarget(tdee, updates.goal, weeklyLoss);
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
    <div className="max-w-lg mx-auto">
      {section && (
        <div className="flex items-center gap-2 px-5 py-3 border-b border-border">
          <button onClick={() => setSection(null)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <p className="font-semibold text-sm">{menuItems.find(m => m.key === section)?.label}</p>
        </div>
      )}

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

          {/* View Tutorial Again */}
          <button
            onClick={() => { markTutorialSeen(); navigate('/tutorial'); }}
            className="w-full flex items-center gap-3 p-4 bg-card border border-border rounded-2xl text-left hover:bg-muted transition-colors"
          >
            <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
              <PlayCircle className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm">View Tutorial</p>
              <p className="text-xs text-muted-foreground">Replay the app tour</p>
            </div>
            <ChevronLeft className="h-4 w-4 text-muted-foreground rotate-180" />
          </button>
        </div>
      )}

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
            <ActionSheetSelect
              value={form.gender}
              onValueChange={v => update('gender', v)}
              options={[
                { value: 'male', label: t.male || 'Male' },
                { value: 'female', label: t.female || 'Female' },
                { value: 'other', label: t.other || 'Other' },
              ]}
              placeholder={t.genderLabel || 'Gender'}
              triggerClassName="mt-1 h-11 rounded-xl w-full"
            />
          </div>
          <SaveButton saving={saving} saved={saved} onClick={saveSection} t={t} />
        </div>
      )}

      {section === 'fitness' && (
        <div className="p-5 space-y-4">
          <div>
            <Label className="text-xs text-muted-foreground">{t.fitnessGoal || 'Fitness Goal'}</Label>
            <ActionSheetSelect
              value={form.goal}
              onValueChange={v => update('goal', v)}
              options={[
                { value: 'lose_weight', label: t.loseWeight || 'Lose Weight' },
                { value: 'gain_muscle', label: t.gainMuscle || 'Gain Muscle' },
                { value: 'maintain', label: t.maintain || 'Maintain Weight' },
                { value: 'improve_fitness', label: t.improveFitness || 'Improve Fitness' },
              ]}
              placeholder={t.fitnessGoal || 'Fitness Goal'}
              triggerClassName="mt-1 h-11 rounded-xl w-full"
            />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{t.goalWeightLabel || 'Goal Weight'} ({isImperial ? 'lbs' : 'kg'})</Label>
            <Input value={form.goal_weight} onChange={e => update('goal_weight', e.target.value)} type="number" className="mt-1 h-11 rounded-xl" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{t.activityLabel || 'Activity Level'}</Label>
            <ActionSheetSelect
              value={form.activity_level}
              onValueChange={v => update('activity_level', v)}
              options={[
                { value: 'sedentary', label: t.sedentary || 'Sedentary' },
                { value: 'lightly_active', label: t.lightlyActive || 'Lightly Active' },
                { value: 'moderately_active', label: t.moderatelyActive || 'Moderately Active' },
                { value: 'very_active', label: t.veryActive || 'Very Active' },
                { value: 'extra_active', label: t.extraActive || 'Extra Active' },
              ]}
              placeholder={t.activityLabel || 'Activity Level'}
              triggerClassName="mt-1 h-11 rounded-xl w-full"
            />
          </div>
          <SaveButton saving={saving} saved={saved} onClick={saveSection} t={t} />
        </div>
      )}

      {section === 'units' && (
        <UnitsSection profile={profile} t={t} onSaved={() => { queryClient.invalidateQueries({ queryKey: ['userProfile'] }); setSection(null); }} />
      )}

      {section === 'email' && (
        <div className="p-5 space-y-4">
          <p className="text-sm text-muted-foreground">{t.emailChangeDesc || "To change your email, tap the button below. It will open your email app — just send it and we'll take care of the rest."}</p>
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

      {section === 'password' && (
        <PasswordResetForm email={form.email} t={t} />
      )}
    </div>
  );
}

function PasswordResetForm({ email: defaultEmail, t = {} }) {
  const [email, setEmail] = useState(defaultEmail || '');
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const handleReset = async () => {
    setSending(true);
    await base44.auth.resetPasswordRequest(email);
    setSending(false);
    setSent(true);
  };

  if (sent) {
    return (
      <div className="p-5">
        <div className="w-full py-4 bg-emerald-500 text-white rounded-xl text-sm font-semibold flex items-center justify-center">
          ✓ {t.resetLinkSent || 'Reset link sent! Check your inbox.'}
        </div>
      </div>
    );
  }

  return (
    <div className="p-5 space-y-4">
      <p className="text-sm text-muted-foreground">{t.passwordResetDesc || "Enter your email and we'll send you a link to reset your password."}</p>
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
  const [units, setUnits] = useState(profile?.units || 'metric');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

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
      {saving ? (t.saving || 'Saving...') : saved ? `✓ ${t.saveChanges || 'Saved!'}` : (t.saveChanges || 'Save Changes')}
    </button>
  );
}
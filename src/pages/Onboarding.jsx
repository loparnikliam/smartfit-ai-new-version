import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { Input } from '@/components/ui/input';
import { ArrowRight, ArrowLeft, Check, Target, Zap, Dumbbell, Activity } from 'lucide-react';
import { calculateBMR, calculateTDEE } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';
import { FEATURES } from '@/lib/features';

const dietValues = { 'Standard': 'standard', 'Vegetarian': 'vegetarian', 'Vegan': 'vegan', 'Keto': 'keto', 'Gluten Free': 'standard', 'Lactose Free': 'standard', 'High Protein': 'high_protein' };

const ALL_SUPPLEMENTS = [
  'Creatine Monohydrate', 'Whey Protein', 'Omega-3', 'Magnesium', 'Vitamin D3',
  'Multivitamin', 'Zinc', 'Vitamin B Complex', 'Ashwagandha', 'BCAA',
  'EAA', 'Glutamine', 'Collagen', 'Calcium', 'Iron', 'Fiber Supplement',
];
const FREQUENCY_OPTIONS = ['Daily', 'Weekly', 'Custom'];

const WEEKLY_LOSS_OPTIONS = [
  { value: 0.5, label: '0.5 kg / week', desc: 'Gentle & sustainable', tag: '' },
  { value: 0.7, label: '0.7 kg / week', desc: 'Balanced approach', tag: 'Recommended' },
  { value: 1.0, label: '1.0 kg / week', desc: 'Moderate deficit', tag: '' },
  { value: 1.2, label: '1.2 kg / week', desc: 'Aggressive — requires discipline', tag: '' },
];

const STRENGTH_LEVELS = [
  { value: 'beginner', label: 'Beginner', desc: 'Less than 6 months of training' },
  { value: 'intermediate', label: 'Intermediate', desc: '6 months – 2 years of training' },
  { value: 'advanced', label: 'Advanced', desc: '2+ years of consistent training' },
];

// Steps per goal (step 4 = Supplements details, inserted after Preferences):
// 0=Welcome, 1=Basics, 2=Goal, 3=Preferences(+supplements select), 4=SupplementDetails(if any), 5=Metrics
// lose_weight:    6=GoalWeight, 7=WeeklyLoss, 8=Complete
// gain_muscle:    6=StrengthLevel, 7=Complete
// improve_fitness/maintain: 6=Complete
// If no supplements selected, step 4 is skipped.

function getCompleteStep(goal) {
  if (goal === 'lose_weight') return 8;
  if (goal === 'gain_muscle') return 7;
  return 6;
}

function calculateCaloriesForGoal(tdee, goal, weeklyLossKg = 0) {
  if (goal === 'lose_weight') {
    const dailyDeficit = Math.round((weeklyLossKg * 7700) / 7);
    return Math.max(1200, Math.round(tdee - dailyDeficit));
  }
  if (goal === 'gain_muscle') return Math.round(tdee + 300);
  if (goal === 'maintain') return Math.round(tdee);
  return Math.round(tdee); // improve_fitness
}

function calculateMacros(calories, goal) {
  if (goal === 'lose_weight') {
    // High protein to preserve muscle during deficit
    return {
      protein: Math.round((calories * 0.40) / 4),
      fat: Math.round((calories * 0.30) / 9),
      carbs: Math.round((calories * 0.30) / 4),
    };
  }
  if (goal === 'gain_muscle') {
    // High protein + carbs for muscle building
    return {
      protein: Math.round((calories * 0.35) / 4),
      fat: Math.round((calories * 0.25) / 9),
      carbs: Math.round((calories * 0.40) / 4),
    };
  }
  if (goal === 'maintain') {
    // Balanced macros
    return {
      protein: Math.round((calories * 0.25) / 4),
      fat: Math.round((calories * 0.30) / 9),
      carbs: Math.round((calories * 0.45) / 4),
    };
  }
  // improve_fitness — balanced with slightly more carbs for endurance
  return {
    protein: Math.round((calories * 0.25) / 4),
    fat: Math.round((calories * 0.25) / 9),
    carbs: Math.round((calories * 0.50) / 4),
  };
}

export default function Onboarding() {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showMoreSupplements, setShowMoreSupplements] = useState(false);
  const PRIVACY_POLICY_URL = 'https://docs.google.com/document/d/1vnphgU5xwXmR_p74BksdLsoQVhC0sE6k_dio4viPTUk/edit?usp=sharing';

  const [data, setData] = useState({
    name: '', gender: 'male',
    age: '', height: '', weight: '',
    units: 'metric',
    goal: '',
    diet: 'Standard', location: 'Gym', level: 'Beginner',
    activity_level: '',
    goal_weight: '',
    weekly_loss: 0.7,
    strength_level: '',
    height_ft: '', height_in: '',
    allergies: [],
    custom_allergy: '',
    supplements: [], // selected supplement names
    supplement_details: {}, // { 'Protein': { frequency: 'Daily', time: '08:00', custom_frequency: '' }, ... }
  });

  const COMMON_ALLERGENS = ['Gluten', 'Dairy', 'Eggs', 'Nuts', 'Peanuts', 'Soy', 'Fish', 'Shellfish', 'Sesame'];

  const toggleAllergy = (item) => {
    setData(prev => ({
      ...prev,
      allergies: prev.allergies.includes(item)
        ? prev.allergies.filter(a => a !== item)
        : [...prev.allergies, item],
    }));
  };

  const addCustomAllergy = () => {
    const val = data.custom_allergy.trim();
    if (val && !data.allergies.includes(val)) {
      setData(prev => ({ ...prev, allergies: [...prev.allergies, val], custom_allergy: '' }));
    }
  };

  const completeStep = getCompleteStep(data.goal);

  const goals = [
    { value: 'lose_weight', label: t.loseWeight, desc: 'Burn fat while preserving muscle', emoji: '🔥' },
    { value: 'gain_muscle', label: t.gainMuscle, desc: 'Build lean muscle & strength', emoji: '💪' },
    { value: 'maintain', label: t.maintain, desc: 'Maintain current body composition', emoji: '⚖️' },
    { value: 'improve_fitness', label: t.improveFitness, desc: 'Boost cardio & overall fitness', emoji: '🏃' },
  ];

  const toggleSupplement = (name) => {
    setData(prev => {
      const has = prev.supplements.includes(name);
      const supplements = has ? prev.supplements.filter(s => s !== name) : [...prev.supplements, name];
      const supplement_details = { ...prev.supplement_details };
      if (!has && !supplement_details[name]) {
        supplement_details[name] = { frequency: 'Daily', time: '08:00', custom_frequency: '' };
      }
      if (has) delete supplement_details[name];
      return { ...prev, supplements, supplement_details };
    });
  };

  const updateSupplementDetail = (name, field, value) => {
    setData(prev => ({
      ...prev,
      supplement_details: {
        ...prev.supplement_details,
        [name]: { ...prev.supplement_details[name], [field]: value },
      },
    }));
  };

  const diets = ['Standard', 'Vegetarian', 'Vegan', 'Keto', 'Gluten Free', 'Lactose Free', 'High Protein'];
  const locations = [
    { value: 'Home', desc: 'Bodyweight & no-equipment workouts' },
    { value: 'Gym', desc: 'Weights, machines & gym-based training' },
    { value: 'Both', desc: 'Mix of home & gym workouts' },
  ];

  const activityLevels = [
    { value: 'sedentary', label: t.sedentary, desc: 'Little to no exercise' },
    { value: 'lightly_active', label: t.lightlyActive, desc: '1-3 days/week' },
    { value: 'moderately_active', label: t.moderatelyActive, desc: '3-5 days/week' },
    { value: 'very_active', label: t.veryActive, desc: '6-7 days/week' },
    { value: 'extra_active', label: t.extraActive, desc: 'Physical job + training' },
  ];

  const update = (field, value) => setData(prev => ({ ...prev, [field]: value }));

  const hasSupplements = data.supplements.length > 0;

  const goNext = () => {
    // Step 3 (Preferences) → step 4 (Supplement Details) only if supplements selected, else jump to step 5
    if (step === 3) { setStep(hasSupplements ? 4 : 5); return; }
    // Step 4 (Supplement Details) → step 5 (Metrics)
    if (step === 4) { setStep(5); return; }
    // After body metrics (step 5), jump to goal-specific next step or complete
    if (step === 5) {
      if (data.goal === 'lose_weight') { setStep(6); return; }
      if (data.goal === 'gain_muscle') { setStep(6); return; }
      setStep(completeStep); return;
    }
    setStep(s => s + 1);
  };

  const goBack = () => {
    // From complete step, go back correctly per goal
    if (step === completeStep) {
      if (data.goal === 'lose_weight') { setStep(7); return; }
      if (data.goal === 'gain_muscle') { setStep(6); return; }
      setStep(5); return;
    }
    // Step 5 (Metrics) → back to supplement details or preferences
    if (step === 5) { setStep(hasSupplements ? 4 : 3); return; }
    setStep(s => s - 1);
  };

  const ageTooYoung = step === 5 && data.age && Number(data.age) < 13;

  const canNext = () => {
    if (step === 2) return !!data.goal;
    if (step === 5) {
      const hasHeight = data.units === 'imperial' ? !!data.height_ft : !!data.height;
      return !!(data.age && hasHeight && data.weight && data.activity_level) && Number(data.age) >= 13;
    }
    // lose_weight: step 6 = goal weight
    if (step === 6 && data.goal === 'lose_weight') {
      return !!data.goal_weight && Number(data.goal_weight) < Number(data.weight);
    }
    // lose_weight: step 7 = weekly loss
    if (step === 7 && data.goal === 'lose_weight') return !!data.weekly_loss;
    // gain_muscle: step 6 = strength level
    if (step === 6 && data.goal === 'gain_muscle') return !!data.strength_level;
    return true;
  };

  // Calorie preview calculations (height_ft used for imperial)
  const heightForCalc = data.units === 'imperial'
    ? Math.round(((Number(data.height_ft) * 12) + Number(data.height_in || 0)) * 2.54)
    : Number(data.height);
  const bmr = data.age && heightForCalc && data.weight
    ? calculateBMR(Number(data.weight), heightForCalc, Number(data.age), data.gender)
    : 0;
  const tdee = bmr ? calculateTDEE(bmr, data.activity_level || 'moderately_active') : 0;
  const dailyDeficit = data.weekly_loss ? Math.round((data.weekly_loss * 7700) / 7) : 0;
  const targetCalories = tdee ? calculateCaloriesForGoal(tdee, data.goal, data.weekly_loss) : 0;
  const weeksToGoal = data.goal_weight && data.weight && data.weekly_loss && data.goal === 'lose_weight'
    ? Math.ceil(Math.max(0, Number(data.weight) - Number(data.goal_weight)) / data.weekly_loss)
    : null;

  const handleFinish = async () => {
    setSaving(true);
    const isImperial = data.units === 'imperial';
    const weightKg = isImperial ? Math.round(Number(data.weight) * 0.453592 * 10) / 10 : Number(data.weight);
    const heightCm = isImperial
      ? Math.round(((Number(data.height_ft) * 12) + Number(data.height_in || 0)) * 2.54)
      : Number(data.height);
    const goalWeightKg = data.goal_weight
      ? (isImperial ? Math.round(Number(data.goal_weight) * 0.453592 * 10) / 10 : Number(data.goal_weight))
      : undefined;
    const bmrFinal = calculateBMR(weightKg, heightCm, Number(data.age), data.gender);
    const tdeeFinal = calculateTDEE(bmrFinal, data.activity_level || 'moderately_active');
    const calories = calculateCaloriesForGoal(tdeeFinal, data.goal, data.weekly_loss);
    const macros = calculateMacros(calories, data.goal);
    await base44.entities.UserProfile.create({
      age: Number(data.age),
      height: heightCm,
      weight: weightKg,
      starting_weight: weightKg,
      goal_weight: goalWeightKg,
      gender: data.gender,
      goal: data.goal || 'maintain',
      diet_type: dietValues[data.diet] || 'standard',
      activity_level: data.activity_level || 'moderately_active',
      allergies: data.allergies,
      daily_calorie_target: calories,
      protein_target: macros.protein,
      carbs_target: macros.carbs,
      fat_target: macros.fat,
      weekly_loss_kg: data.goal === 'lose_weight' ? data.weekly_loss : undefined,
      current_streak: 1,
      longest_streak: 1,
      last_active_date: new Date().toISOString().split('T')[0],
      onboarding_complete: true,
      badges: ['first_step'],
      total_workouts: 0,
      units: data.units,
      training_location: data.location,
      email_consent: localStorage.getItem('email_consent') === 'true',
    });

    // Save supplement logs
    if (data.supplements.length > 0) {
      await Promise.all(data.supplements.map(name => {
        const details = data.supplement_details[name] || {};
        return base44.entities.SupplementLog.create({
          name,
          reminder_time: details.time || '08:00',
          frequency: details.frequency?.toLowerCase() || 'daily',
          custom_frequency: details.custom_frequency || undefined,
          active: true,
        });
      }));
    }

    setSaving(false);
    navigate('/tutorial');
  };

  const slideVariants = {
    enter: { x: 60, opacity: 0 },
    center: { x: 0, opacity: 1 },
    exit: { x: -60, opacity: 0 },
  };

  const SelectPill = ({ value, selected, onSelect }) => (
    <button
      onClick={() => onSelect(value)}
      className={`px-5 py-2.5 rounded-full border text-sm font-medium transition-all ${
        selected ? 'bg-foreground text-background border-foreground' : 'bg-background text-foreground border-border'
      }`}
    >
      {value}
    </button>
  );

  // Goal-specific summary for the complete screen
  const renderGoalSummary = () => {
    if (data.goal === 'lose_weight' && targetCalories > 0 && weeksToGoal !== null) {
      const goalDate = new Date();
      goalDate.setDate(goalDate.getDate() + weeksToGoal * 7);
      const goalDateStr = goalDate.toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
      return (
        <div className="space-y-3 mb-6">
          <div className="bg-muted rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-0.5">Daily calorie target</p>
              <p className="text-3xl font-bold text-accent">{targetCalories} kcal</p>
              <p className="text-sm text-muted-foreground mt-0.5">−{dailyDeficit} kcal deficit / day</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-0.5">Weekly loss</p>
              <p className="text-xl font-bold">{data.weekly_loss} kg</p>
            </div>
          </div>
          <div className="bg-muted rounded-2xl p-5">
            <p className="text-sm text-muted-foreground mb-1">Estimated time to reach {data.goal_weight} {data.units === 'imperial' ? 'lbs' : 'kg'}</p>
            <p className="text-2xl font-bold mb-1">{weeksToGoal} weeks</p>
            <div className="flex items-center gap-2">
              <div className="h-1.5 flex-1 bg-border rounded-full">
                <div className="h-full w-0 bg-accent rounded-full" />
              </div>
              <span className="text-sm font-semibold text-accent whitespace-nowrap">🎯 {goalDateStr}</span>
            </div>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <p className="text-sm text-muted-foreground mb-2 font-semibold uppercase tracking-wide">High-protein plan to preserve muscle</p>
            <div className="flex gap-4">
              <div><p className="text-sm text-muted-foreground">Protein</p><p className="font-bold">{calculateMacros(targetCalories, 'lose_weight').protein}g</p></div>
              <div><p className="text-sm text-muted-foreground">Carbs</p><p className="font-bold">{calculateMacros(targetCalories, 'lose_weight').carbs}g</p></div>
              <div><p className="text-sm text-muted-foreground">Fat</p><p className="font-bold">{calculateMacros(targetCalories, 'lose_weight').fat}g</p></div>
            </div>
          </div>
        </div>
      );
    }

    if (data.goal === 'gain_muscle' && targetCalories > 0) {
      const macros = calculateMacros(targetCalories, 'gain_muscle');
      return (
        <div className="space-y-3 mb-6">
          <div className="bg-muted rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-0.5">Daily calorie target</p>
              <p className="text-3xl font-bold text-accent">{targetCalories} kcal</p>
              <p className="text-sm text-muted-foreground mt-0.5">+300 kcal surplus for muscle growth</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground mb-0.5">Level</p>
              <p className="text-base font-bold capitalize">{data.strength_level}</p>
            </div>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <p className="text-sm text-muted-foreground mb-2 font-semibold uppercase tracking-wide">High-protein muscle building plan</p>
            <div className="flex gap-4">
              <div><p className="text-sm text-muted-foreground">Protein</p><p className="font-bold">{macros.protein}g</p></div>
              <div><p className="text-sm text-muted-foreground">Carbs</p><p className="font-bold">{macros.carbs}g</p></div>
              <div><p className="text-sm text-muted-foreground">Fat</p><p className="font-bold">{macros.fat}g</p></div>
            </div>
          </div>
        </div>
      );
    }

    if (data.goal === 'maintain' && targetCalories > 0) {
      const macros = calculateMacros(targetCalories, 'maintain');
      return (
        <div className="space-y-3 mb-6">
          <div className="bg-muted rounded-2xl p-5">
            <p className="text-sm text-muted-foreground mb-0.5">Daily calorie target</p>
            <p className="text-3xl font-bold text-accent">{targetCalories} kcal</p>
            <p className="text-sm text-muted-foreground mt-0.5">Balanced to maintain your current weight</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <p className="text-sm text-muted-foreground mb-2 font-semibold uppercase tracking-wide">Balanced nutrition plan</p>
            <div className="flex gap-4">
              <div><p className="text-sm text-muted-foreground">Protein</p><p className="font-bold">{macros.protein}g</p></div>
              <div><p className="text-sm text-muted-foreground">Carbs</p><p className="font-bold">{macros.carbs}g</p></div>
              <div><p className="text-sm text-muted-foreground">Fat</p><p className="font-bold">{macros.fat}g</p></div>
            </div>
          </div>
        </div>
      );
    }

    if (data.goal === 'improve_fitness' && targetCalories > 0) {
      const macros = calculateMacros(targetCalories, 'improve_fitness');
      return (
        <div className="space-y-3 mb-6">
          <div className="bg-muted rounded-2xl p-5">
            <p className="text-sm text-muted-foreground mb-0.5">Daily calorie target</p>
            <p className="text-3xl font-bold text-accent">{targetCalories} kcal</p>
            <p className="text-sm text-muted-foreground mt-0.5">Optimized for cardio & endurance performance</p>
          </div>
          <div className="bg-muted rounded-2xl p-4">
            <p className="text-sm text-muted-foreground mb-2 font-semibold uppercase tracking-wide">Endurance-focused nutrition plan</p>
            <div className="flex gap-4">
              <div><p className="text-sm text-muted-foreground">Protein</p><p className="font-bold">{macros.protein}g</p></div>
              <div><p className="text-sm text-muted-foreground">Carbs</p><p className="font-bold">{macros.carbs}g</p></div>
              <div><p className="text-sm text-muted-foreground">Fat</p><p className="font-bold">{macros.fat}g</p></div>
            </div>
          </div>
        </div>
      );
    }

    return null;
  };

  const getMotivationalQuote = () => {
    if (data.goal === 'lose_weight') return { title: '"Every pound lost is a battle won."', body: 'Your calorie target is set, your plan is ready. Stay consistent and trust the process — the results will follow. 🔥' };
    if (data.goal === 'gain_muscle') return { title: '"Strength is built in the moments you want to quit."', body: 'Your muscle-building plan is ready. Progressive overload, high protein, and consistency will transform your physique. 💪' };
    if (data.goal === 'maintain') return { title: '"Consistency is the key to everything."', body: 'Maintaining your body is a lifestyle, not a phase. Stay balanced, stay active, and enjoy the journey. ⚖️' };
    return { title: '"Fitness is not a destination, it\'s a way of life."', body: 'Your endurance and fitness plan is ready. Mix cardio and strength, stay active, and watch your performance soar. 🏃' };
  };

  const quote = getMotivationalQuote();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          variants={slideVariants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.25, ease: 'easeInOut' }}
          className="flex-1 flex flex-col min-h-screen"
        >
          {/* Step 0: Welcome */}
          {step === 0 && (
            <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
              <div className="w-24 h-24 rounded-3xl overflow-hidden mb-8 shadow-2xl">
                <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/183346301_ChatGPTImageMar19202608_05_43PM.png" alt="SmartFit AI Logo" className="w-full h-full object-cover" />
              </div>
              <h1 className="text-3xl font-bold mb-4">{t.welcomeTo}</h1>
              <p className="text-muted-foreground text-base leading-relaxed max-w-xs">
                {t.welcomeDesc}
              </p>
              <div className="fixed bottom-0 left-0 right-0 p-6">
                <button onClick={() => setStep(1)}
                  className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-semibold flex items-center justify-center gap-2">
                  {t.getStarted} <ArrowRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          )}

          {/* Step 1: Basics */}
          {step === 1 && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <h2 className="text-3xl font-bold mb-1">{t.letsKnowYou}</h2>
              <p className="text-muted-foreground mb-8">{t.personalizeDesc}</p>
              <div className="space-y-5">
                <div>
                  <label className="text-sm font-medium mb-2 block">{t.nameLabel}</label>
                  <Input placeholder={t.nameLabel} value={data.name} onChange={e => update('name', e.target.value)}
                    className="h-12 rounded-xl border-border bg-background" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-3 block">{t.genderLabel}</label>
                  <div className="flex gap-3">
                    {[
                      { val: 'male', label: t.male },
                      { val: 'female', label: t.female },
                      { val: 'other', label: t.other },
                    ].map(g => (
                      <SelectPill key={g.val} value={g.label} selected={data.gender === g.val} onSelect={() => update('gender', g.val)} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-3 block">Units</label>
                  <div className="flex gap-3">
                    <SelectPill value="Metric (kg, cm)" selected={data.units === 'metric'} onSelect={() => update('units', 'metric')} />
                    <SelectPill value="Imperial (lbs, ft)" selected={data.units === 'imperial'} onSelect={() => update('units', 'imperial')} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 2: Goal */}
          {step === 2 && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <h2 className="text-3xl font-bold mb-1">{t.whatsYourGoal}</h2>
              <p className="text-muted-foreground mb-8">{t.goalDesc}</p>
              <div className="grid grid-cols-2 gap-3">
                {goals.map(g => (
                  <button key={g.value} onClick={() => update('goal', g.value)}
                    className={`p-5 rounded-2xl border-2 text-left transition-all ${
                      data.goal === g.value ? 'border-foreground bg-muted' : 'border-border bg-background'
                    }`}>
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 text-xl ${
                      data.goal === g.value ? 'bg-foreground' : 'bg-muted'
                    }`}>
                      {g.emoji}
                    </div>
                    <p className="font-semibold text-sm">{g.label}</p>
                    <p className="text-sm text-muted-foreground mt-0.5">{g.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {step === 3 && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <h2 className="text-3xl font-bold mb-1">{t.yourPreferences}</h2>
              <p className="text-muted-foreground mb-8">{t.preferencesDesc}</p>
              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-3 block">{t.dietaryPreference}</label>
                  <div className="flex flex-wrap gap-2">
                    {diets.map(d => (
                      <SelectPill key={d} value={d} selected={data.diet === d} onSelect={() => update('diet', d)} />
                    ))}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium mb-3 block">{t.trainingLocation}</label>
                  <div className="space-y-2">
                    {locations.map(l => (
                      <button key={l.value} onClick={() => update('location', l.value)}
                        className={`w-full p-3 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          data.location === l.value ? 'border-foreground bg-muted' : 'border-border bg-background'
                        }`}>
                        <div>
                          <p className="font-semibold text-sm">{l.value}</p>
                          <p className="text-sm text-muted-foreground">{l.desc}</p>
                        </div>
                        {data.location === l.value && <Check className="h-4 w-4 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Supplements — hidden until the public release (FEATURES.supplements) */}
                {FEATURES.supplements && <div>
                  <label className="text-sm font-medium mb-3 block">Supplements <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <div className="flex flex-wrap gap-2">
                    {(showMoreSupplements ? ALL_SUPPLEMENTS : ALL_SUPPLEMENTS.slice(0, 5)).map(s => (
                      <button key={s} onClick={() => toggleSupplement(s)}
                        className={`px-4 py-2 rounded-full border text-sm font-medium transition-all ${
                          data.supplements.includes(s) ? 'bg-foreground text-background border-foreground' : 'bg-background text-foreground border-border'
                        }`}>
                        {data.supplements.includes(s) ? '✓ ' : ''}{s}
                      </button>
                    ))}
                    <button
                      onClick={() => setShowMoreSupplements(v => !v)}
                      className="px-4 py-2 rounded-full border border-dashed border-border text-sm font-medium text-muted-foreground transition-all hover:border-foreground"
                    >
                      {showMoreSupplements ? '− Show less' : '+ Show more'}
                    </button>
                  </div>
                  {data.supplements.length > 0 && (
                    <p className="text-sm text-muted-foreground mt-2">We'll set up reminders for each supplement on the next step.</p>
                  )}
                </div>}
                <div>
                  <label className="text-sm font-medium mb-3 block">Food Allergies <span className="text-muted-foreground font-normal">(optional)</span></label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {COMMON_ALLERGENS.map(a => (
                      <button key={a} onClick={() => toggleAllergy(a)}
                        className={`px-3.5 py-2 rounded-full border text-sm font-medium transition-all ${
                          data.allergies.includes(a) ? 'bg-destructive/10 border-destructive text-destructive' : 'bg-background border-border text-foreground'
                        }`}>
                        {data.allergies.includes(a) ? '✕ ' : ''}{a}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add custom allergy..."
                      value={data.custom_allergy}
                      onChange={e => update('custom_allergy', e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && addCustomAllergy()}
                      className="h-10 rounded-xl border-border flex-1"
                    />
                    <button onClick={addCustomAllergy}
                      className="h-10 px-4 rounded-xl bg-foreground text-background text-sm font-medium">
                      Add
                    </button>
                  </div>
                  {data.allergies.filter(a => !COMMON_ALLERGENS.includes(a)).length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {data.allergies.filter(a => !COMMON_ALLERGENS.includes(a)).map(a => (
                        <button key={a} onClick={() => toggleAllergy(a)}
                          className="px-3.5 py-2 rounded-full border text-sm font-medium bg-destructive/10 border-destructive text-destructive">
                          ✕ {a}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Supplement Details (only reachable with FEATURES.supplements) */}
          {FEATURES.supplements && step === 4 && hasSupplements && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <h2 className="text-3xl font-bold mb-1">Supplement Schedule</h2>
              <p className="text-muted-foreground mb-6">Set a reminder time and frequency for each supplement.</p>
              <div className="space-y-5">
                {data.supplements.map(name => {
                  const detail = data.supplement_details[name] || { frequency: 'Daily', time: '08:00', custom_frequency: '' };
                  return (
                    <div key={name} className="bg-muted rounded-2xl p-4 space-y-3">
                      <p className="font-bold text-base">{name}</p>
                      <div>
                        <label className="text-sm text-muted-foreground font-medium mb-2 block">Frequency</label>
                        <div className="flex gap-2">
                          {FREQUENCY_OPTIONS.map(f => (
                            <button key={f} onClick={() => updateSupplementDetail(name, 'frequency', f)}
                              className={`flex-1 py-2 rounded-xl border text-sm font-medium transition-all ${
                                detail.frequency === f ? 'bg-foreground text-background border-foreground' : 'bg-background text-foreground border-border'
                              }`}>
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>
                      {detail.frequency === 'Custom' && (
                        <div>
                          <label className="text-sm text-muted-foreground font-medium mb-2 block">Custom frequency (e.g. "Every other day")</label>
                          <Input
                            placeholder="Describe frequency..."
                            value={detail.custom_frequency || ''}
                            onChange={e => updateSupplementDetail(name, 'custom_frequency', e.target.value)}
                            className="h-10 rounded-xl border-border"
                          />
                        </div>
                      )}
                      <div>
                        <label className="text-sm text-muted-foreground font-medium mb-2 block">Reminder time</label>
                        <input
                          type="time"
                          value={detail.time || '08:00'}
                          onChange={e => updateSupplementDetail(name, 'time', e.target.value)}
                          className="h-10 w-full rounded-xl border border-border bg-background px-3 text-sm font-medium"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 5: Body Metrics */}
          {step === 5 && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <h2 className="text-3xl font-bold mb-1">{t.yourBodyMetrics}</h2>
              <p className="text-muted-foreground mb-8">{t.bodyMetricsDesc}</p>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">{t.age}</label>
                    <Input type="number" placeholder="25" value={data.age} onChange={e => update('age', e.target.value)}
                      className={`h-12 rounded-xl border-border ${ageTooYoung ? 'border-destructive' : ''}`} />
                    {ageTooYoung && (
                      <p className="text-destructive text-sm mt-1.5 font-medium">You must be at least 13 years old to use this app.</p>
                    )}
                  </div>
                  {data.units === 'imperial' ? (
                    <div>
                      <label className="text-sm font-medium mb-2 block">Height</label>
                      <div className="flex gap-2">
                        <Input type="number" placeholder="5 ft" value={data.height_ft} onChange={e => update('height_ft', e.target.value)}
                          className="h-12 rounded-xl border-border" />
                        <Input type="number" placeholder="10 in" value={data.height_in} onChange={e => update('height_in', e.target.value)}
                          className="h-12 rounded-xl border-border" />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="text-sm font-medium mb-2 block">{t.heightCm}</label>
                      <Input type="number" placeholder="170" value={data.height} onChange={e => update('height', e.target.value)}
                        className="h-12 rounded-xl border-border" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">{data.units === 'imperial' ? 'Weight (lbs)' : t.weightKg}</label>
                  <Input type="number" placeholder={data.units === 'imperial' ? '155' : '70'} value={data.weight} onChange={e => update('weight', e.target.value)}
                    className="h-12 rounded-xl border-border" />
                </div>
                <div>
                  <label className="text-sm font-medium mb-3 block">{t.activityLabel || 'Activity Level'}</label>
                  <div className="space-y-2">
                    {activityLevels.map(a => (
                      <button key={a.value} onClick={() => update('activity_level', a.value)}
                        className={`w-full p-3 rounded-xl border-2 text-left flex items-center justify-between transition-all ${
                          data.activity_level === a.value ? 'border-foreground bg-muted' : 'border-border bg-background'
                        }`}>
                        <div>
                          <p className="font-semibold text-sm">{a.label}</p>
                          <p className="text-sm text-muted-foreground">{a.desc}</p>
                        </div>
                        {data.activity_level === a.value && <Check className="h-4 w-4 flex-shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 6: Lose Weight — Goal Weight */}
          {step === 6 && data.goal === 'lose_weight' && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mb-6">
                <Target className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold mb-1">What's your goal weight?</h2>
              <p className="text-muted-foreground mb-8">
                Your current weight is <span className="font-semibold text-foreground">{data.weight} {data.units === 'imperial' ? 'lbs' : 'kg'}</span>.
                How much do you want to weigh?
              </p>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Goal weight ({data.units === 'imperial' ? 'lbs' : 'kg'})</label>
                  <Input
                    type="number"
                    placeholder={`e.g. ${Math.max(data.units === 'imperial' ? 110 : 50, Number(data.weight) - (data.units === 'imperial' ? 22 : 10))}`}
                    value={data.goal_weight}
                    onChange={e => update('goal_weight', e.target.value)}
                    className="h-14 rounded-xl border-border text-lg font-semibold"
                  />
                </div>
                {data.goal_weight && Number(data.goal_weight) < Number(data.weight) && (
                  <div className="bg-muted rounded-2xl p-4">
                    <p className="text-sm text-muted-foreground">You want to lose</p>
                    <p className="text-2xl font-bold mt-0.5">
                      {(Number(data.weight) - Number(data.goal_weight)).toFixed(1)} {data.units === 'imperial' ? 'lbs' : 'kg'}
                    </p>
                  </div>
                )}
                {data.goal_weight && Number(data.goal_weight) >= Number(data.weight) && (
                  <p className="text-sm text-destructive">Goal weight must be less than your current weight.</p>
                )}
              </div>
            </div>
          )}

          {/* Step 7: Lose Weight — Weekly Loss Rate */}
          {step === 7 && data.goal === 'lose_weight' && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mb-6">
                <Zap className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold mb-1">How fast do you want to lose weight?</h2>
              <p className="text-muted-foreground mb-6">
                Based on your body and activity level, we'll calculate exactly how much less to eat.
              </p>
              <div className="space-y-3 mb-6">
                {WEEKLY_LOSS_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => update('weekly_loss', opt.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                      data.weekly_loss === opt.value ? 'border-foreground bg-muted' : 'border-border bg-background'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-sm">{opt.label}</p>
                        {opt.tag && (
                          <span className="text-sm font-bold px-2 py-0.5 rounded-full bg-accent text-accent-foreground">
                            {opt.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-0.5">{opt.desc}</p>
                    </div>
                    {data.weekly_loss === opt.value && <Check className="h-5 w-5 flex-shrink-0" />}
                  </button>
                ))}
              </div>
              {tdee > 0 && data.weekly_loss && (
                <div className="bg-muted rounded-2xl p-5 space-y-3">
                  <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">Your personalised plan</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Calories burned at rest (TDEE)</span>
                    <span className="font-semibold">{tdee} kcal</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Daily deficit needed</span>
                    <span className="font-semibold text-destructive">−{dailyDeficit} kcal</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold">Daily calorie target</span>
                    <span className="text-xl font-bold text-accent">{targetCalories} kcal</span>
                  </div>
                  {weeksToGoal !== null && (
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-muted-foreground">Estimated time to goal</span>
                      <span className="font-semibold">{weeksToGoal} weeks</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 6: Gain Muscle — Strength Level */}
          {step === 6 && data.goal === 'gain_muscle' && (
            <div className="flex-1 flex flex-col px-6 pt-16 pb-32">
              <div className="w-12 h-12 bg-muted rounded-2xl flex items-center justify-center mb-6">
                <Dumbbell className="h-6 w-6" />
              </div>
              <h2 className="text-3xl font-bold mb-1">What's your strength level?</h2>
              <p className="text-muted-foreground mb-8">
                We'll tailor your progressive overload plan and protein targets to match your experience.
              </p>
              <div className="space-y-3">
                {STRENGTH_LEVELS.map(lvl => (
                  <button
                    key={lvl.value}
                    onClick={() => update('strength_level', lvl.value)}
                    className={`w-full p-4 rounded-2xl border-2 text-left flex items-center justify-between transition-all ${
                      data.strength_level === lvl.value ? 'border-foreground bg-muted' : 'border-border bg-background'
                    }`}
                  >
                    <div>
                      <p className="font-semibold text-sm">{lvl.label}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{lvl.desc}</p>
                    </div>
                    {data.strength_level === lvl.value && <Check className="h-5 w-5 flex-shrink-0" />}
                  </button>
                ))}
              </div>
              {tdee > 0 && (
                <div className="bg-muted rounded-2xl p-5 space-y-3 mt-6">
                  <p className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">Your muscle building plan</p>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Maintenance calories (TDEE)</span>
                    <span className="font-semibold">{tdee} kcal</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Calorie surplus for growth</span>
                    <span className="font-semibold text-emerald-500">+300 kcal</span>
                  </div>
                  <div className="h-px bg-border" />
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-semibold">Daily calorie target</span>
                    <span className="text-xl font-bold text-accent">{tdee + 300} kcal</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Complete step */}
          {step === completeStep && (
            <div className="flex-1 flex flex-col px-6 pt-14 pb-32 max-w-lg mx-auto w-full">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-20 h-20 bg-emerald-500 rounded-3xl flex items-center justify-center mb-5 shadow-lg">
                  <Check className="h-10 w-10 text-white" strokeWidth={3} />
                </div>
                <h1 className="text-3xl font-bold mb-2">{t.allSetTitle}</h1>
                <p className="text-muted-foreground">{t.allSetDesc}</p>
              </div>

              {renderGoalSummary()}

              <div className="bg-foreground text-background rounded-2xl p-5 mb-2">
                <p className="text-lg font-bold leading-snug mb-2">{quote.title}</p>
                <p className="text-sm opacity-70">{quote.body}</p>
              </div>

              <div className="fixed bottom-0 left-0 right-0 p-6 space-y-3">
                <div className="flex items-start gap-3 bg-muted rounded-2xl px-4 py-3">
                  <button
                    onClick={() => setPrivacyAccepted(p => !p)}
                    className={`w-5 h-5 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                      privacyAccepted ? 'bg-foreground border-foreground' : 'border-muted-foreground bg-background'
                    }`}
                  >
                    {privacyAccepted && <Check className="h-3 w-3 text-background" strokeWidth={3} />}
                  </button>
                  <p className="text-sm text-muted-foreground leading-snug">
                    I have read and agree to the{' '}
                    <a href={PRIVACY_POLICY_URL} target="_blank" rel="noopener noreferrer" className="text-blue-500 underline font-medium">
                      Privacy Policy & Terms
                    </a>
                  </p>
                </div>
                <button onClick={handleFinish} disabled={saving || !privacyAccepted}
                  className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-semibold disabled:opacity-40">
                  {saving ? t.settingUp : t.startMyJourney}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Bottom nav buttons (steps 1 to completeStep-1) */}
      {step > 0 && step < completeStep && (
        <div className="fixed bottom-0 left-0 right-0 p-6 flex gap-3">
          <button onClick={goBack}
            className="w-14 h-14 rounded-2xl border border-border flex items-center justify-center bg-background">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <button onClick={goNext} disabled={!canNext()}
            className="flex-1 h-14 bg-foreground text-background rounded-2xl text-base font-semibold flex items-center justify-center gap-2 disabled:opacity-40">
            {t.continueBtn} <ArrowRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
}
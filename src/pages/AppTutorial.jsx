import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, X, Camera, Dumbbell, Activity, Sparkles, TrendingUp, ScanLine, Keyboard, ChefHat, Database, Zap, Brain, BarChart2, Footprints, Scale } from 'lucide-react';

const TUTORIAL_KEY = 'smartfit_has_seen_tutorial';

export function markTutorialSeen() {
  localStorage.setItem(TUTORIAL_KEY, 'true');
}

export function hasTutorialBeenSeen() {
  return localStorage.getItem(TUTORIAL_KEY) === 'true';
}

// ─── Screen Visuals ────────────────────────────────────────────────────────────

function FoodTrackingVisual() {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: Camera, label: 'AI Scan', color: 'text-orange-500', bg: 'bg-orange-100 dark:bg-orange-900/40' },
          { icon: ScanLine, label: 'Barcode', color: 'text-amber-500', bg: 'bg-amber-100 dark:bg-amber-900/40' },
          { icon: Keyboard, label: 'Manual', color: 'text-blue-500', bg: 'bg-blue-100 dark:bg-blue-900/40' },
        ].map(({ icon: Icon, label, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-3 flex flex-col items-center gap-1.5 shadow-sm">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bg}`}>
              <Icon className={`h-4.5 w-4.5 ${color}`} size={18} />
            </div>
            <span className="text-sm font-semibold text-foreground">{label}</span>
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-2.5">
          <p className="text-sm font-bold">Today's Nutrition</p>
          <span className="text-sm text-muted-foreground">1,840 / 2,200 kcal</span>
        </div>
        <div className="h-2 bg-muted rounded-full mb-3">
          <div className="h-full w-[84%] bg-gradient-to-r from-orange-400 to-orange-500 rounded-full" />
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          {[
            { label: 'Protein', val: '142g', color: 'text-blue-500' },
            { label: 'Carbs', val: '198g', color: 'text-amber-500' },
            { label: 'Fat', val: '61g', color: 'text-rose-500' },
          ].map(m => (
            <div key={m.label}>
              <p className={`text-sm font-bold ${m.color}`}>{m.val}</p>
              <p className="text-sm text-muted-foreground">{m.label}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl p-3 shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-orange-100 dark:bg-orange-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
            <Camera size={16} className="text-orange-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold">Grilled Chicken & Rice</p>
            <p className="text-sm text-muted-foreground">Analyzed from photo</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-orange-500">480</p>
            <p className="text-sm text-muted-foreground">kcal</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function FoodDatabaseVisual() {
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: Database, label: 'Food Database', sub: '1M+ foods', color: 'text-indigo-500', bg: 'bg-indigo-100 dark:bg-indigo-900/40' },
          { icon: ChefHat, label: 'Recipes', sub: 'Browse & save', color: 'text-pink-500', bg: 'bg-pink-100 dark:bg-pink-900/40' },
        ].map(({ icon: Icon, label, sub, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${bg} mb-2`}>
              <Icon size={17} className={color} />
            </div>
            <p className="text-sm font-bold">{label}</p>
            <p className="text-sm text-muted-foreground">{sub}</p>
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={14} className="text-purple-500" />
          <p className="text-sm font-bold">AI Meal Plan — Today</p>
          <span className="ml-auto text-sm bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full font-semibold">AI</span>
        </div>
        {[
          { emoji: '🌅', meal: 'Breakfast', name: 'Oat Porridge', kcal: 340 },
          { emoji: '☀️', meal: 'Lunch', name: 'Chicken & Rice', kcal: 520 },
          { emoji: '🍎', meal: 'Snack', name: 'Greek Yogurt', kcal: 150 },
          { emoji: '🌙', meal: 'Dinner', name: 'Salmon & Veggies', kcal: 490 },
        ].map(item => (
          <div key={item.meal} className="flex items-center gap-2 py-1.5 border-b border-border last:border-0">
            <span className="text-sm">{item.emoji}</span>
            <span className="text-sm text-foreground flex-1">{item.name}</span>
            <span className="text-sm font-semibold text-muted-foreground">{item.kcal} kcal</span>
          </div>
        ))}
      </div>
      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 rounded-2xl p-3 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-white" />
          <p className="text-white text-sm font-semibold">AI Recipe Generator</p>
        </div>
        <p className="text-white/75 text-sm mt-0.5">Generate personalized recipes based on your goals & diet</p>
      </div>
    </div>
  );
}

function WorkoutTrackingVisual() {
  return (
    <div className="space-y-2.5">
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold">Push Day</p>
          <span className="text-sm bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full font-semibold">5 exercises</span>
        </div>
        {[
          { name: 'Bench Press', sets: '4×8', done: true },
          { name: 'Shoulder Press', sets: '3×10', done: true },
          { name: 'Incline Dumbbell', sets: '3×12', done: false },
          { name: 'Tricep Pushdown', sets: '3×15', done: false },
        ].map(ex => (
          <div key={ex.name} className="flex items-center gap-2 py-1.5 border-b border-border last:border-0">
            <div className={`w-2 h-2 rounded-full flex-shrink-0 ${ex.done ? 'bg-emerald-500' : 'bg-muted'}`} />
            <span className="text-sm flex-1">{ex.name}</span>
            <span className="text-sm text-muted-foreground font-medium">{ex.sets}</span>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Workouts', val: '47', icon: Dumbbell, color: 'text-blue-500' },
          { label: 'kcal Burned', val: '380', icon: Zap, color: 'text-orange-500' },
          { label: 'This Week', val: '4', icon: TrendingUp, color: 'text-emerald-500' },
        ].map(s => (
          <div key={s.label} className="bg-card border border-border rounded-xl p-2.5 text-center shadow-sm">
            <p className={`text-base font-bold ${s.color}`}>{s.val}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="bg-card border border-border rounded-2xl p-3 shadow-sm flex items-center justify-between">
        <div>
          <p className="text-sm font-bold">Custom Workouts</p>
          <p className="text-sm text-muted-foreground">Build your own routine</p>
        </div>
        <div className="w-8 h-8 bg-foreground rounded-xl flex items-center justify-center">
          <ChevronRight size={14} className="text-background" />
        </div>
      </div>
    </div>
  );
}

function SportTrackingVisual() {
  const sports = [
    { emoji: '🏃', name: 'Running', kcal: 420, duration: '45 min', intensity: 'High' },
    { emoji: '🚴', name: 'Cycling', kcal: 310, duration: '60 min', intensity: 'Moderate' },
    { emoji: '⚽', name: 'Football', kcal: 510, duration: '90 min', intensity: 'High' },
    { emoji: '🏀', name: 'Basketball', kcal: 460, duration: '60 min', intensity: 'High' },
  ];
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-2">
        {sports.map(s => (
          <div key={s.name} className="bg-card border border-border rounded-2xl p-3 shadow-sm">
            <span className="text-2xl">{s.emoji}</span>
            <p className="text-sm font-bold mt-1">{s.name}</p>
            <p className="text-sm text-muted-foreground">{s.duration}</p>
            <div className="flex items-center justify-between mt-1.5">
              <span className={`text-sm font-semibold px-1.5 py-0.5 rounded-full ${s.intensity === 'High' ? 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400' : 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400'}`}>{s.intensity}</span>
              <span className="text-sm font-bold text-emerald-500">{s.kcal} kcal</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function AIFeaturesVisual() {
  return (
    <div className="space-y-2.5">
      <div className="bg-gradient-to-br from-purple-600 to-indigo-600 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Brain size={16} className="text-white" />
          <p className="text-white text-sm font-bold">AI Coach</p>
        </div>
        <p className="text-white/85 text-sm leading-relaxed">"You're 3 days away from your best streak! Increase protein by 15g today and hit the gym — you're ahead of pace. 💪"</p>
      </div>
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles size={14} className="text-purple-500" />
          <p className="text-sm font-bold">AI Transformation</p>
          <span className="ml-auto text-sm bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 px-2 py-0.5 rounded-full font-semibold">Premium</span>
        </div>
        <p className="text-sm text-muted-foreground">Visualize your body transformation based on your goal & timeline</p>
        <div className="mt-2.5 h-10 bg-gradient-to-r from-muted via-purple-100 dark:via-purple-900/30 to-muted rounded-xl flex items-center justify-center">
          <p className="text-sm text-muted-foreground font-medium">Before → After Preview</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { icon: Sparkles, label: 'Meal Plans', sub: 'AI-generated daily', color: 'text-purple-500', bg: 'bg-purple-100 dark:bg-purple-900/40' },
          { icon: Brain, label: 'Smart Tips', sub: 'Personalized advice', color: 'text-indigo-500', bg: 'bg-indigo-100 dark:bg-indigo-900/40' },
        ].map(({ icon: Icon, label, sub, color, bg }) => (
          <div key={label} className="bg-card border border-border rounded-2xl p-3 shadow-sm">
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${bg} mb-1.5`}>
              <Icon size={15} className={color} />
            </div>
            <p className="text-sm font-bold">{label}</p>
            <p className="text-sm text-muted-foreground">{sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProgressTrackingVisual() {
  const bars = [40, 65, 50, 80, 70, 90, 85];
  const weightData = [82.4, 81.8, 81.3, 80.9, 80.2, 79.8, 79.1];
  return (
    <div className="space-y-2.5">
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <div className="flex items-center justify-between mb-1">
          <p className="text-sm font-bold">Weight Progress</p>
          <span className="text-sm font-bold text-emerald-500">−3.3 kg</span>
        </div>
        <div className="flex items-end gap-1 h-10 mt-2">
          {weightData.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col justify-end">
              <div
                className={`w-full rounded-sm transition-all ${i === weightData.length - 1 ? 'bg-emerald-500' : 'bg-emerald-200 dark:bg-emerald-900/50'}`}
                style={{ height: `${((82.5 - v) / 3.5) * 80 + 20}%` }}
              />
            </div>
          ))}
        </div>
        <div className="flex justify-between mt-1">
          {['M','T','W','T','F','S','S'].map((d, i) => (
            <span key={i} className="flex-1 text-center text-sm text-muted-foreground">{d}</span>
          ))}
        </div>
      </div>
      <div className="bg-card border border-border rounded-2xl p-3.5 shadow-sm">
        <p className="text-sm font-bold mb-2">Weekly Activity</p>
        <div className="flex items-end gap-1.5 h-10">
          {bars.map((v, i) => (
            <div key={i} className="flex-1 flex flex-col justify-end">
              <div
                className={`w-full rounded-md ${i === bars.length - 1 ? 'bg-foreground' : 'bg-muted'}`}
                style={{ height: `${v}%` }}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {[
          { icon: '🔥', label: 'Streak', val: '12d' },
          { icon: '📊', label: 'Workouts', val: '47' },
          { icon: Scale, label: 'BMI', val: '22.4', isIcon: true },
        ].map((s, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-2.5 text-center shadow-sm">
            {s.isIcon ? <Scale size={14} className="mx-auto mb-0.5 text-muted-foreground" /> : <p className="text-sm mb-0.5">{s.icon}</p>}
            <p className="text-sm font-bold">{s.val}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Screen Config ─────────────────────────────────────────────────────────────

const SCREENS = [
  {
    id: 'food',
    accent: 'from-orange-500 to-amber-500',
    iconBg: 'bg-orange-100 dark:bg-orange-900/40',
    iconColor: 'text-orange-500',
    Icon: Camera,
    tag: 'Food Tracking',
    title: 'Log meals\nin seconds',
    desc: 'Scan food, use barcode scanning, or manually enter products to track calories and macros instantly.',
    visual: <FoodTrackingVisual />,
  },
  {
    id: 'database',
    accent: 'from-purple-500 to-indigo-500',
    iconBg: 'bg-purple-100 dark:bg-purple-900/40',
    iconColor: 'text-purple-500',
    Icon: ChefHat,
    tag: 'Food Database & Recipes',
    title: 'Your personal\nnutrition hub',
    desc: 'Discover recipes, search foods, and generate personalized AI meal plans for your entire day.',
    visual: <FoodDatabaseVisual />,
  },
  {
    id: 'workout',
    accent: 'from-blue-500 to-cyan-500',
    iconBg: 'bg-blue-100 dark:bg-blue-900/40',
    iconColor: 'text-blue-500',
    Icon: Dumbbell,
    tag: 'Workout Tracking',
    title: 'Train smarter,\nnot harder',
    desc: 'Create workouts, track exercises, and automatically calculate calories burned during your training.',
    visual: <WorkoutTrackingVisual />,
  },
  {
    id: 'sport',
    accent: 'from-emerald-500 to-teal-500',
    iconBg: 'bg-emerald-100 dark:bg-emerald-900/40',
    iconColor: 'text-emerald-500',
    Icon: Activity,
    tag: 'Sport Tracking',
    title: 'Every move\ncounts',
    desc: 'Log sports and daily activities to track movement and calories burned throughout your day.',
    visual: <SportTrackingVisual />,
  },
  {
    id: 'ai',
    accent: 'from-violet-500 to-purple-600',
    iconBg: 'bg-violet-100 dark:bg-violet-900/40',
    iconColor: 'text-violet-500',
    Icon: Sparkles,
    tag: 'AI Features',
    title: 'Your AI\nfitness coach',
    desc: 'Use powerful AI tools to stay motivated, visualize your progress, and reach your fitness goals faster.',
    visual: <AIFeaturesVisual />,
  },
  {
    id: 'progress',
    accent: 'from-rose-500 to-pink-500',
    iconBg: 'bg-rose-100 dark:bg-rose-900/40',
    iconColor: 'text-rose-500',
    Icon: TrendingUp,
    tag: 'Progress Tracking',
    title: 'Watch yourself\ntransform',
    desc: 'Track progress with detailed charts, calorie insights, workout stats, and activity tracking.',
    visual: <ProgressTrackingVisual />,
  },
];

// ─── Main Component ────────────────────────────────────────────────────────────

export default function AppTutorial() {
  const navigate = useNavigate();
  const [screen, setScreen] = useState(-1);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const handleSkip = () => {
    markTutorialSeen();
    navigate('/');
  };

  const handleStart = () => {
    setDirection(1);
    setScreen(0);
  };

  const handleNext = () => {
    if (screen < SCREENS.length - 1) {
      setDirection(1);
      setScreen(s => s + 1);
    } else {
      markTutorialSeen();
      navigate('/');
    }
  };

  const handlePrev = () => {
    if (screen > 0) {
      setDirection(-1);
      setScreen(s => s - 1);
    }
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = touchStartX.current - e.changedTouches[0].clientX;
    const dy = Math.abs(touchStartY.current - e.changedTouches[0].clientY);
    if (Math.abs(dx) > 50 && Math.abs(dx) > dy) {
      if (dx > 0) handleNext();
      else handlePrev();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  const isLast = screen === SCREENS.length - 1;

  // ── Intro ──
  if (screen === -1) {
    return (
      <div className="min-h-screen bg-background flex flex-col" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
          <motion.div
            initial={{ scale: 0.75, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
          >
            <div className="w-24 h-24 rounded-3xl overflow-hidden mb-6 shadow-2xl mx-auto ring-4 ring-border">
              <img src="https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/183346301_ChatGPTImageMar19202608_05_43PM.png" alt="SmartFit AI" className="w-full h-full object-cover" />
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.4 }}
          >
            <h1 className="text-3xl font-bold mb-2">Quick App Tour</h1>
            <p className="text-muted-foreground text-base mb-4">Learn how to use SmartFit AI<br />in seconds</p>
            <div className="flex flex-wrap justify-center gap-2 mb-10">
              {['🍎 Nutrition', '💪 Workouts', '🤖 AI Coach', '📈 Progress'].map(tag => (
                <span key={tag} className="text-sm font-medium bg-muted px-3 py-1.5 rounded-full">{tag}</span>
              ))}
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.4 }}
          className="px-6 pb-10 space-y-3"
          style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.5rem)' }}
        >
          <button onClick={handleStart}
            className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-bold flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition-transform">
            Continue <ChevronRight className="h-5 w-5" />
          </button>
          <button onClick={handleSkip}
            className="w-full h-11 text-muted-foreground text-sm font-medium active:opacity-70">
            Skip
          </button>
        </motion.div>
      </div>
    );
  }

  const current = SCREENS[screen];
  const { Icon } = current;

  return (
    <div
      className="min-h-screen bg-background flex flex-col overflow-hidden"
      style={{ paddingTop: 'env(safe-area-inset-top)' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress dots + skip */}
      <div className="flex items-center justify-between px-5 pt-5 pb-2 flex-shrink-0">
        <div className="flex gap-1.5 items-center">
          {SCREENS.map((_, i) => (
            <motion.div
              key={i}
              animate={{ width: i === screen ? 20 : 6, opacity: i <= screen ? 1 : 0.3 }}
              transition={{ duration: 0.25 }}
              className={`h-1.5 rounded-full ${i <= screen ? 'bg-foreground' : 'bg-muted'}`}
            />
          ))}
        </div>
        <button onClick={handleSkip}
          className="flex items-center gap-1 text-sm text-muted-foreground font-medium px-2 py-1 rounded-lg hover:bg-muted transition-colors">
          <X size={13} /> Skip
        </button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={screen}
            custom={direction}
            variants={{
              enter: (d) => ({ x: d * 56, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d) => ({ x: d * -56, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.2, ease: 'easeInOut' }}
            className="px-5 pb-4"
          >
            {/* Tag + Icon */}
            <div className="flex items-center gap-2 mt-1 mb-3">
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${current.iconBg}`}>
                <Icon size={18} className={current.iconColor} />
              </div>
              <span className={`text-sm font-semibold px-2.5 py-1 rounded-full bg-gradient-to-r ${current.accent} text-white`}>
                {current.tag}
              </span>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold leading-tight mb-2 whitespace-pre-line">{current.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed mb-5">{current.desc}</p>

            {/* Visual */}
            {current.visual}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom nav */}
      <div
        className="flex-shrink-0 px-5 pt-3 pb-6 border-t border-border bg-background flex gap-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1rem)' }}
      >
        {screen > 0 && (
          <button onClick={handlePrev}
            className="w-12 h-12 rounded-2xl border border-border flex items-center justify-center bg-background flex-shrink-0 active:scale-95 transition-transform">
            <ChevronRight size={18} className="rotate-180" />
          </button>
        )}
        <button onClick={handleNext}
          className="flex-1 h-12 bg-foreground text-background rounded-2xl text-sm font-bold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform">
          {isLast ? "Let's Go 🚀" : (
            <>Next <ChevronRight size={16} /></>
          )}
        </button>
      </div>
    </div>
  );
}
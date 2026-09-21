import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { Clock, RefreshCw, Loader2, Sparkles, ChevronRight, X, CheckCircle2, ChevronDown, ChevronUp, Plus, Crown, Lock } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useQueryClient } from '@tanstack/react-query';

export default function MealPlanCard({ meal, onRegenerate, onCustomMeal, regenerating, isPremium, onPaywall }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customText, setCustomText] = useState('');
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);

  const handleTap = () => {
    if (!isPremium) {
      onPaywall?.();
      return;
    }
    setExpanded(e => !e);
    setShowOptions(false);
  };

  const handleCustomSubmit = () => {
    if (!customText.trim()) return;
    onCustomMeal(customText);
    setCustomText('');
    setShowCustomInput(false);
    setShowOptions(false);
  };

  const handleAutoGenerate = () => {
    onRegenerate();
    setShowOptions(false);
    setExpanded(false);
  };

  const handleLogFood = async () => {
    setLogging(true);
    await base44.entities.FoodLog.create({
      date: getToday(),
      meal_type: meal.meal_type,
      food_name: meal.name,
      calories: meal.calories || 0,
      protein: meal.protein || 0,
      carbs: meal.carbs || 0,
      fat: meal.fat || 0,
    });
    queryClient.invalidateQueries({ queryKey: ['foodLogs', getToday()] });
    setLogging(false);
    setLogged(true);
    setTimeout(() => setLogged(false), 3000);
  };

  return (
    <div className="bg-card rounded-2xl border border-border mb-2 overflow-hidden">
      {/* Header - always visible, clickable to expand */}
      <button
        className="w-full p-4 text-left active:bg-muted/50 transition-colors"
        onClick={handleTap}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0 mr-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{t[meal.meal_type] || meal.meal_type}</p>
            <p className="font-semibold mt-0.5">{meal.name}</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-sm font-bold text-accent">{meal.calories} kcal</span>
            {isPremium
              ? (expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />)
              : <Lock className="h-4 w-4 text-muted-foreground" />
            }
          </div>
        </div>

        {meal.description && !expanded && (
          <p className={`text-xs text-muted-foreground line-clamp-1 mt-1 ${!isPremium ? 'blur-sm select-none' : ''}`}>
            {isPremium ? meal.description : 'Full meal details available in Premium — upgrade to unlock'}
          </p>
        )}
        <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
          <span>{(t.protein || 'Protein').charAt(0).toUpperCase()}: {meal.protein}g</span>
          <span>{(t.carbsLabel || 'Carbs').substring(0, t.carbsLabel === 'OH' ? 2 : 1).toUpperCase()}: {meal.carbs}g</span>
          <span>{(t.fatLabel || 'Fat').charAt(0).toUpperCase()}: {meal.fat}g</span>
          {meal.prep_time && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" /> {meal.prep_time}min
            </span>
          )}
        </div>

        {/* Free user upgrade nudge */}
        {!isPremium && (
          <div className="mt-3 flex items-center gap-2 bg-muted rounded-xl px-3 py-2">
            <Crown className="h-3.5 w-3.5 text-amber-500 flex-shrink-0" />
            <p className="text-xs text-muted-foreground">Tap to unlock full recipe — <span className="font-semibold text-foreground">Try Premium</span></p>
          </div>
        )}
      </button>

      {/* Expanded recipe content — only for premium */}
      {expanded && isPremium && (
        <div className="px-4 pb-4 space-y-4 border-t border-border pt-3">
          {meal.description && (
            <p className="text-sm text-muted-foreground">{meal.description}</p>
          )}

          {/* Ingredients */}
          {meal.ingredients?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">{t.ingredientsLabel || 'Ingredients'}</p>
              <ul className="space-y-1">
                {meal.ingredients.map((ing, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-accent mt-1.5 flex-shrink-0" />
                    {ing}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Instructions */}
          {meal.instructions && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">{t.instructionsLabel || 'Instructions'}</p>
              <p className="text-sm leading-relaxed">{meal.instructions}</p>
            </div>
          )}

          {/* Log Food button */}
          <button
            onClick={handleLogFood}
            disabled={logging || logged}
            className="w-full py-3 rounded-xl bg-foreground text-background text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60 active:scale-95 transition-transform"
          >
            {logging ? <Loader2 className="h-4 w-4 animate-spin" /> : logged ? <CheckCircle2 className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {logged ? (t.logged || 'Logged!') : (t.logThisMeal || 'Log this meal')}
          </button>

          {/* New meal options */}
          <div>
            <button
              onClick={(e) => { e.stopPropagation(); setShowOptions(o => !o); setShowCustomInput(false); }}
              disabled={regenerating}
              className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl border border-border text-xs font-medium text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
            >
              {regenerating ? <Loader2 className="h-3 w-3 animate-spin" /> : <RefreshCw className="h-3 w-3" />}
              {t.replaceThisMeal || 'Replace this meal'}
            </button>

            {showOptions && !regenerating && (
              <div className="mt-2 space-y-2">
                <button
                  onClick={handleAutoGenerate}
                  className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-muted hover:bg-foreground hover:text-background transition-colors text-sm font-medium text-left"
                >
                  <RefreshCw className="h-4 w-4 flex-shrink-0" />
                  {t.generateNewMeal || 'Generate new meal for me'}
                </button>

                {!showCustomInput ? (
                  <button
                    onClick={() => setShowCustomInput(true)}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl bg-accent/10 hover:bg-accent/20 transition-colors text-sm font-medium text-accent text-left"
                  >
                    <Sparkles className="h-4 w-4 flex-shrink-0" />
                    {t.iKnowWhatIWant || 'I know what I want...'}
                    <ChevronRight className="h-4 w-4 ml-auto" />
                  </button>
                ) : (
                  <div className="space-y-2">
                    <p className="text-xs text-muted-foreground px-1">{t.describeWhatYoudLike || "Describe what you'd like to eat:"}</p>
                    <textarea
                      autoFocus
                      value={customText}
                      onChange={e => setCustomText(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleCustomSubmit()}
                      placeholder={t.customMealPlaceholder || "e.g. 3 scrambled eggs with avocado and cherry tomatoes"}
                      className="w-full h-20 px-3 py-2 rounded-xl border border-border bg-background text-sm resize-none focus:outline-none focus:ring-2 focus:ring-accent/50"
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={handleCustomSubmit}
                        disabled={!customText.trim()}
                        className="flex-1 py-2 rounded-xl bg-accent text-white text-sm font-semibold flex items-center justify-center gap-1.5 disabled:opacity-40"
                      >
                        <Sparkles className="h-3.5 w-3.5" /> {t.makeIt || 'Make it!'}
                      </button>
                      <button
                        onClick={() => { setShowCustomInput(false); setCustomText(''); }}
                        className="w-10 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
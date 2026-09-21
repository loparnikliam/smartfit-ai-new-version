import React, { useState } from 'react';
import { Search, Loader2, Sparkles, Clock, Flame, ChevronRight, X, ChefHat, UtensilsCrossed, Crown } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '@/lib/LanguageContext';
import { useQuery } from '@tanstack/react-query';
import { useFreemiumLimits } from '@/hooks/useFreemiumLimits';
import PaywallModal from '@/components/profile/PaywallModal';

const SUGGESTIONS = [
  'Scrambled eggs with toast', 'Chicken and rice', 'Tuna pasta',
  'Oatmeal with banana', 'Potato and egg pan', 'Yogurt with fruit',
  'Chicken soup', 'Pasta with cheese', 'Egg fried rice',
  'Toast with cheese and tomato', 'Tuna with rice', 'Banana oat pancakes',
  'Simple chicken stir fry', 'Bread omelette', 'Boiled eggs and potatoes',
];

function RecipeCard({ recipe, onOpen }) {
  return (
    <button
      className="w-full bg-card border border-border rounded-2xl overflow-hidden text-left active:scale-[0.98] transition-transform"
      onClick={() => onOpen(recipe)}
    >
      <div className="px-4 py-4 flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0 text-2xl">
          {recipe.emoji ? <span>{recipe.emoji}</span> : <UtensilsCrossed className="h-5 w-5 text-muted-foreground" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm leading-snug">{recipe.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{recipe.description}</p>
          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            <span className="flex items-center gap-1 text-xs text-accent font-semibold">
              <Flame className="h-3 w-3" />{recipe.calories} kcal
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="h-3 w-3" />{recipe.prep_time} min
            </span>
            <span className="text-xs bg-muted text-muted-foreground px-2 py-0.5 rounded-full">{recipe.category}</span>
          </div>
          <div className="flex gap-3 mt-1 text-[11px]">
            <span className="text-red-500 font-semibold">P <span className="text-muted-foreground font-normal">{recipe.protein}g</span></span>
            <span className="text-amber-500 font-semibold">C <span className="text-muted-foreground font-normal">{recipe.carbs}g</span></span>
            <span className="text-blue-500 font-semibold">F <span className="text-muted-foreground font-normal">{recipe.fat}g</span></span>
          </div>
        </div>
        <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
      </div>
    </button>
  );
}

export default function RecipesTab() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recipes, setRecipes] = useState([]);
  const [searched, setSearched] = useState(false);
  const [showPaywall, setShowPaywall] = useState(false);

  const { data: profiles = [] } = useQuery({ queryKey: ['userProfile'], queryFn: () => base44.entities.UserProfile.list() });
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const profile = profiles[0];
  const isPremium = profile?.subscription === 'premium' || profile?.subscription === 'trial';
  const { canUseDaily, recordDaily } = useFreemiumLimits(user?.email, isPremium);

  const handleOpenRecipe = (recipe) => {
    navigate(`/nutrition/recipe/${encodeURIComponent(recipe.name)}`, {
      state: { recipe },
    });
  };

  const generateRecipes = async (searchQuery) => {
    const q = searchQuery || query;
    if (!q.trim()) return;

    // Enforce free limit: 1 generation per day
    if (!canUseDaily('recipe')) {
      setShowPaywall(true);
      return;
    }

    recordDaily('recipe');
    setLoading(true);
    setSearched(true);
    setRecipes([]);

    const result = await base44.integrations.Core.InvokeLLM({
      model: 'gpt_5_mini',
      prompt: `Generate 5 simple, affordable, realistic recipes for: "${q}". Write all text (name, description, category, ingredients, steps, tip) in language code "${lang}". If lang is "en" use English.

RULES:
- Use only common, cheap, everyday ingredients (eggs, chicken, rice, pasta, bread, potatoes, yogurt, cheese, tuna, oats, banana, apple, milk, butter)
- NO expensive or fancy ingredients (no salmon, quinoa, chia seeds, avocado, acai, exotic items)
- Max 5–6 ingredients per recipe
- Instructions must be clear and easy to follow (2–4 steps) — simple enough for anyone with no cooking skills
- Prep time under 20 minutes
- Meals should feel like what a normal budget-conscious person would actually eat every day

For each recipe include: emoji, name, category, short description, calories, protein, carbs, fat (g), prep_time (min), ingredients (with quantities), steps, tip.`,
      response_json_schema: {
        type: 'object',
        properties: {
          recipes: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                emoji: { type: 'string' },
                name: { type: 'string' },
                category: { type: 'string' },
                description: { type: 'string' },
                calories: { type: 'number' },
                protein: { type: 'number' },
                carbs: { type: 'number' },
                fat: { type: 'number' },
                prep_time: { type: 'number' },
                ingredients: { type: 'array', items: { type: 'string' } },
                steps: { type: 'array', items: { type: 'string' } },
                tips: { type: 'string' },
              },
            },
          },
        },
      },
    });

    setRecipes(result.recipes || []);
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') generateRecipes();
  };

  const handleSuggestion = (s) => {
    setQuery(s);
    generateRecipes(s);
  };

  const limitReached = !isPremium && !canUseDaily('recipe');

  return (
    <div className="space-y-4">
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}

      {/* Header */}
      <div className="text-center pb-1">
        <div className="flex items-center justify-center gap-2 mb-1">
          <ChefHat className="h-6 w-6 text-accent" />
          <h2 className="text-xl font-bold">{t.aiRecipeGenerator || 'AI Recipe Generator'}</h2>
        </div>
        <p className="text-sm text-muted-foreground">{t.aiRecipeDesc || 'Type any food or meal — AI will create recipes for you'}</p>
      </div>

      {/* Daily limit banner for free users */}
      {limitReached && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-amber-800">Daily limit reached</p>
            <p className="text-xs text-amber-600 mt-0.5">Upgrade to unlock unlimited AI recipes</p>
          </div>
          <button onClick={() => setShowPaywall(true)}
            className="flex items-center gap-1.5 bg-foreground text-background text-xs font-semibold px-3 py-2 rounded-xl whitespace-nowrap flex-shrink-0">
            <Crown className="h-3.5 w-3.5" /> Try Premium
          </button>
        </div>
      )}

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          placeholder={t.recipePlaceholder || "e.g. high protein breakfast, vegan pasta, quick lunch..."}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full pl-10 pr-24 h-12 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
        />
        {query && (
          <button onClick={() => { setQuery(''); setRecipes([]); setSearched(false); }}
            className="absolute right-20 top-1/2 -translate-y-1/2 text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
        <button
          onClick={() => generateRecipes()}
          disabled={loading || !query.trim()}
          className="absolute right-2 top-1/2 -translate-y-1/2 bg-foreground text-background px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 transition-opacity"
        >
          {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : limitReached ? <Crown className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5" />}
          {t.generate || 'Generate'}
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-16 gap-3">
          <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center">
            <ChefHat className="h-7 w-7 text-accent animate-bounce" />
          </div>
          <p className="font-semibold text-sm">{t.cookingRecipes || 'Cooking up your recipes...'}</p>
          <p className="text-xs text-muted-foreground">{t.aiChefWorking || 'AI chef is working 👨‍🍳'}</p>
        </div>
      )}

      {/* Results */}
      {!loading && recipes.length > 0 && (
        <div className="space-y-3">
          <p className="text-xs text-muted-foreground font-medium">{recipes.length} {t.recipesGenerated || 'recipes generated'} for "{query}"</p>
          {recipes.map((r, i) => <RecipeCard key={i} recipe={r} onOpen={handleOpenRecipe} />)}
          {isPremium && (
            <button
              onClick={() => generateRecipes()}
              className="w-full py-3 border border-dashed border-border rounded-2xl text-sm text-muted-foreground flex items-center justify-center gap-2 hover:border-accent hover:text-accent transition-colors"
            >
              <Sparkles className="h-4 w-4" /> {t.generate5More || 'Generate 5 more variations'}
            </button>
          )}
          {!isPremium && (
            <button onClick={() => setShowPaywall(true)}
              className="w-full py-3 border border-dashed border-amber-300 rounded-2xl text-sm text-amber-600 flex items-center justify-center gap-2">
              <Crown className="h-4 w-4" /> Upgrade for unlimited generations
            </button>
          )}
        </div>
      )}

      {/* Empty / Initial state */}
      {!loading && !searched && (
        <div className="space-y-4">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">{t.tryOneOfThese || 'Try one of these'}</p>
          <div className="flex flex-wrap gap-2">
            {SUGGESTIONS.map(s => (
              <button key={s} onClick={() => handleSuggestion(s)}
                className="px-3.5 py-2 rounded-2xl bg-muted text-sm font-medium text-foreground hover:bg-foreground hover:text-background transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* No results after search */}
      {!loading && searched && recipes.length === 0 && (
        <div className="text-center py-12">
          <p className="text-3xl mb-2">😕</p>
          <p className="font-semibold text-sm">{t.couldntGenerateRecipes || "Couldn't generate recipes"}</p>
          <p className="text-xs text-muted-foreground mt-1">{t.tryRephrasing || 'Try rephrasing your request'}</p>
        </div>
      )}
    </div>
  );
}
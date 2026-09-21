import React, { useState, useEffect } from 'react';
import { ArrowLeft, Flame, Clock, Loader2, Check, Pencil, X, RefreshCw, Lightbulb, CheckCircle2, ChefHat } from 'lucide-react';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useQueryClient } from '@tanstack/react-query';

export default function RecipeDetail({ recipe: initialRecipe, imagePromise, onBack }) {
  const queryClient = useQueryClient();
  const [recipe, setRecipe] = useState(initialRecipe);
  const [ingredients, setIngredients] = useState(initialRecipe.ingredients);
  const [imageUrl, setImageUrl] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [editingIndex, setEditingIndex] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [changed, setChanged] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [mealType, setMealType] = useState('lunch');
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);

  useEffect(() => {
    const resolveImage = async () => {
      setImageLoading(true);
      const p = imagePromise || base44.integrations.Core.GenerateImage({
        prompt: `Professional food photography of ${recipe.name}. Beautiful plating, natural lighting, appetizing, restaurant quality, vibrant colors.`,
      });
      const result = await p;
      setImageUrl(result.url);
      setImageLoading(false);
    };
    resolveImage();
  }, []);

  const startEdit = (i) => {
    setEditingIndex(i);
    setEditValue(ingredients[i]);
  };

  const confirmEdit = (i) => {
    const updated = [...ingredients];
    updated[i] = editValue;
    setIngredients(updated);
    setEditingIndex(null);
    setChanged(true);
  };

  const recalculate = async () => {
    setRecalculating(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `You are a nutritionist. Recalculate the nutrition for "${recipe.name}" with these updated ingredients:
${ingredients.map((ing, i) => `${i + 1}. ${ing}`).join('\n')}
Return accurate calories, protein (g), carbs (g), fat (g), and the updated full ingredients list.`,
      response_json_schema: {
        type: 'object',
        properties: {
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
          ingredients: { type: 'array', items: { type: 'string' } },
        },
      },
    });
    setRecipe(r => ({ ...r, calories: result.calories, protein: result.protein, carbs: result.carbs, fat: result.fat }));
    setIngredients(result.ingredients || ingredients);
    setRecalculating(false);
    setChanged(false);
  };

  const handleLogMeal = async () => {
    setLogging(true);
    await base44.entities.FoodLog.create({
      date: getToday(),
      meal_type: mealType,
      food_name: recipe.name,
      calories: Math.round(recipe.calories || 0),
      protein: Math.round((recipe.protein || 0) * 10) / 10,
      carbs: Math.round((recipe.carbs || 0) * 10) / 10,
      fat: Math.round((recipe.fat || 0) * 10) / 10,
    });
    queryClient.invalidateQueries({ queryKey: ['foodLogs', getToday()] });
    setLogging(false);
    setLogged(true);
    setTimeout(() => setLogged(false), 3000);
  };

  const MEAL_TYPES = [
    { value: 'breakfast', label: '🌅 Breakfast' },
    { value: 'lunch', label: '☀️ Lunch' },
    { value: 'dinner', label: '🌙 Dinner' },
    { value: 'snack', label: '🍎 Snack' },
  ];

  return (
    <div className="fixed inset-0 bg-background z-50 overflow-y-auto">
      {/* Hero image */}
      <div className="relative w-full h-64 bg-muted">
        {imageLoading ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2">
            <ChefHat className="h-8 w-8 text-accent animate-bounce" />
            <p className="text-xs text-muted-foreground">Generating food photo...</p>
          </div>
        ) : imageUrl ? (
          <img src={imageUrl} alt={recipe.name} className="w-full h-full object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-6xl">
            {recipe.emoji || '🍽️'}
          </div>
        )}

        {/* Back button */}
        <button
          onClick={onBack}
          className="absolute top-4 left-4 w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>

        {/* Gradient overlay */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" />
      </div>

      {/* Content */}
      <div className="px-5 pb-8 -mt-6 relative space-y-5">
        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold">{recipe.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{recipe.description}</p>
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            <span className="flex items-center gap-1 text-sm text-accent font-semibold">
              <Flame className="h-4 w-4" />{recipe.calories} kcal
            </span>
            <span className="flex items-center gap-1 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />{recipe.prep_time} min
            </span>
            <span className="text-xs bg-muted text-muted-foreground px-2.5 py-1 rounded-full">{recipe.category}</span>
          </div>
        </div>

        {/* Log Food button + meal type selector */}
        <div className="space-y-2">
          <ActionSheetSelect
            value={mealType}
            onValueChange={setMealType}
            options={MEAL_TYPES}
            placeholder="Meal type"
            triggerClassName="h-10 rounded-xl w-full"
          />
          <button
            onClick={handleLogMeal}
            disabled={logging || logged}
            className="w-full py-3 rounded-2xl bg-accent text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95 transition-transform"
          >
            {logging ? <Loader2 className="h-4 w-4 animate-spin" /> : logged ? <CheckCircle2 className="h-4 w-4" /> : null}
            {logged ? '✓ Logged!' : 'LOG FOOD'}
          </button>
        </div>

        {/* Macros */}
        <div className="grid grid-cols-4 gap-2 text-center">
          {[
            { label: 'Calories', value: recipe.calories, unit: 'kcal', color: 'text-accent', bg: 'bg-orange-50' },
            { label: 'Protein', value: recipe.protein, unit: 'g', color: 'text-red-500', bg: 'bg-red-50' },
            { label: 'Carbs', value: recipe.carbs, unit: 'g', color: 'text-amber-500', bg: 'bg-amber-50' },
            { label: 'Fat', value: recipe.fat, unit: 'g', color: 'text-blue-500', bg: 'bg-blue-50' },
          ].map(m => (
            <div key={m.label} className={`${m.bg} rounded-2xl py-3`}>
              <p className={`text-xl font-bold ${m.color}`}>{m.value}</p>
              <p className="text-[9px] text-muted-foreground">{m.unit}</p>
              <p className="text-[10px] font-semibold text-foreground">{m.label}</p>
            </div>
          ))}
        </div>

        {/* Ingredients */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center justify-between mb-3">
            <p className="font-semibold text-sm">Ingredients</p>
            <p className="text-[10px] text-muted-foreground flex items-center gap-1">
              <Pencil className="h-3 w-3" /> tap to edit
            </p>
          </div>
          <ul className="space-y-2">
            {ingredients.map((ing, i) => (
              <li key={i} className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-accent rounded-full flex-shrink-0" />
                {editingIndex === i ? (
                  <div className="flex-1 flex gap-1.5 items-center">
                    <input
                      autoFocus
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && confirmEdit(i)}
                      className="flex-1 h-9 px-2 rounded-xl border border-accent text-sm focus:outline-none focus:ring-1 focus:ring-accent bg-background"
                    />
                    <button onClick={() => confirmEdit(i)}
                      className="w-8 h-8 rounded-xl bg-accent text-white flex items-center justify-center flex-shrink-0">
                      <Check className="h-4 w-4" />
                    </button>
                    <button onClick={() => setEditingIndex(null)}
                      className="w-8 h-8 rounded-xl border border-border flex items-center justify-center flex-shrink-0">
                      <X className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEdit(i)}
                    className="flex-1 text-left text-sm py-0.5 hover:text-accent transition-colors group flex items-center justify-between"
                  >
                    <span>{ing}</span>
                    <Pencil className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 ml-2" />
                  </button>
                )}
              </li>
            ))}
          </ul>

          {changed && (
            <button
              onClick={recalculate}
              disabled={recalculating}
              className="mt-4 w-full py-3 rounded-xl bg-accent text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {recalculating
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Recalculating...</>
                : <><RefreshCw className="h-4 w-4" /> Recalculate Calories & Macros</>}
            </button>
          )}
        </div>

        {/* Steps */}
        <div className="bg-card border border-border rounded-2xl p-4">
          <p className="font-semibold text-sm mb-3">How to Make It</p>
          <ol className="space-y-3">
            {recipe.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3 text-sm text-muted-foreground">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-foreground text-background text-xs font-bold flex items-center justify-center mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        {recipe.tips && (
          <div className="flex items-start gap-2 bg-accent/10 border border-accent/20 rounded-2xl px-4 py-3">
            <Lightbulb className="h-4 w-4 text-accent flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-accent mb-0.5">Pro Tip</p>
              <p className="text-sm text-muted-foreground">{recipe.tips}</p>
            </div>
          </div>
        )}
      </div>


    </div>
  );
}
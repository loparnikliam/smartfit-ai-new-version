import React, { useState, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { Search, Loader2, X, Plus, CheckCircle2, Database } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useQueryClient } from '@tanstack/react-query';

// MEAL_TYPES labels are generated using t in the component

// Check if user specified a quantity in their query (e.g. "500ml", "300g", "1 egg", "2 slices")
function hasQuantity(query) {
  return /\d+\s*(g|ml|kg|l|oz|lb|cup|cups|slice|slices|piece|pieces|tbsp|tsp)\b/i.test(query) ||
    /^\d+(\.\d+)?\s+\w/i.test(query); // starts with a number like "1 egg", "2 bananas"
}

function FoodItem({ product, userSpecifiedQuantity, t }) {
  const [expanded, setExpanded] = useState(false);
  const [mealType, setMealType] = useState('lunch');
  const MEAL_TYPES = [
    { value: 'breakfast', label: `🌅 ${t?.breakfast || 'Breakfast'}` },
    { value: 'lunch', label: `☀️ ${t?.lunch || 'Lunch'}` },
    { value: 'dinner', label: `🌙 ${t?.dinner || 'Dinner'}` },
    { value: 'snack', label: `🍎 ${t?.snack || 'Snack'}` },
    { value: 'drink', label: `🥤 ${t?.drink || 'Drink'}` },
  ];
  const [logging, setLogging] = useState(false);
  const [logged, setLogged] = useState(false);
  // Portion editing — only shown if user didn't specify a quantity
  const [portionAmount, setPortionAmount] = useState(String(product.default_amount || 100));
  const [recalcLoading, setRecalcLoading] = useState(false);
  const [macros, setMacros] = useState({
    calories: product.calories,
    protein: product.protein,
    carbs: product.carbs,
    fat: product.fat,
  });
  const queryClient = useQueryClient();

  const showPortionEditor = !userSpecifiedQuantity;

  const recalculate = async () => {
    const amount = Number(portionAmount);
    if (!amount || amount <= 0) return;
    setRecalcLoading(true);
    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `Give me accurate nutritional info for: ${amount}${product.unit || 'g'} of ${product.base_name || product.product_name}. Return only the total calories, protein, carbs, fat for that exact amount.`,
        response_json_schema: {
          type: 'object',
          properties: {
            calories: { type: 'number' },
            protein: { type: 'number' },
            carbs: { type: 'number' },
            fat: { type: 'number' },
          }
        }
      });
      setMacros({
        calories: Math.round(result.calories || 0),
        protein: Math.round((result.protein || 0) * 10) / 10,
        carbs: Math.round((result.carbs || 0) * 10) / 10,
        fat: Math.round((result.fat || 0) * 10) / 10,
      });
    } catch {}
    setRecalcLoading(false);
  };

  const handleLog = async () => {
    setLogging(true);
    const label = showPortionEditor ? ` (${portionAmount}${product.unit || 'g'})` : '';
    await base44.entities.FoodLog.create({
      date: getToday(),
      meal_type: mealType,
      food_name: `${product.product_name}${label}`,
      calories: macros.calories,
      protein: macros.protein,
      carbs: macros.carbs,
      fat: macros.fat,
    });
    queryClient.invalidateQueries({ queryKey: ['foodLogs', getToday()] });
    setLogging(false);
    setLogged(true);
    setTimeout(() => setLogged(false), 3000);
  };

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <button
        className="w-full flex items-center gap-3 p-3 text-left active:scale-[0.99] transition-transform"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
          <Search className="h-5 w-5 text-muted-foreground" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-snug line-clamp-2">{product.product_name}</p>
          <div className="flex gap-3 mt-1 text-sm">
            <span className="text-accent font-bold">{macros.calories} kcal</span>
            <span className="text-red-500">P <span className="text-muted-foreground font-normal">{macros.protein}g</span></span>
            <span className="text-amber-500">C <span className="text-muted-foreground font-normal">{macros.carbs}g</span></span>
            <span className="text-blue-500">F <span className="text-muted-foreground font-normal">{macros.fat}g</span></span>
          </div>
        </div>
        <Plus className={`h-5 w-5 text-muted-foreground flex-shrink-0 transition-transform ${expanded ? 'rotate-45' : ''}`} />
      </button>

      {expanded && (
        <div className="px-3 pb-3 space-y-3 border-t border-border pt-3">

          {/* Portion editor — only when no quantity specified */}
          {showPortionEditor && (
            <div>
              <p className="text-sm font-semibold text-muted-foreground mb-2">Portion size</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPortionAmount(a => String(Math.max(1, Number(a) - 10)))}
                  className="w-10 h-10 rounded-xl bg-muted text-lg font-bold flex items-center justify-center flex-shrink-0"
                >−</button>
                <div className="flex-1 flex items-center gap-1 border border-accent rounded-xl overflow-hidden">
                  <input
                    type="number"
                    value={portionAmount}
                    onChange={e => setPortionAmount(e.target.value)}
                    className="flex-1 h-10 px-2 text-center font-bold text-sm bg-background focus:outline-none"
                  />
                  <span className="pr-3 text-sm text-muted-foreground font-medium">{product.unit || 'g'}</span>
                </div>
                <button
                  onClick={() => setPortionAmount(a => String(Number(a) + 10))}
                  className="w-10 h-10 rounded-xl bg-muted text-lg font-bold flex items-center justify-center flex-shrink-0"
                >+</button>
                <button
                  onClick={recalculate}
                  disabled={recalcLoading}
                  className="h-10 px-3 bg-foreground text-background rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5 flex-shrink-0"
                >
                  {recalcLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : '↻'}
                </button>
              </div>
              <p className="text-sm text-muted-foreground mt-1.5">Adjust portion then tap ↻ to recalculate</p>
            </div>
          )}

          {/* Macros */}
          <div className="grid grid-cols-4 gap-2 text-center">
            {[
              { label: 'Calories', value: macros.calories, unit: 'kcal', color: 'text-accent', bg: 'bg-orange-50' },
              { label: 'Protein', value: macros.protein, unit: 'g', color: 'text-red-500', bg: 'bg-red-50' },
              { label: 'Carbs', value: macros.carbs, unit: 'g', color: 'text-amber-500', bg: 'bg-amber-50' },
              { label: 'Fat', value: macros.fat, unit: 'g', color: 'text-blue-500', bg: 'bg-blue-50' },
            ].map(m => (
              <div key={m.label} className={`${m.bg} rounded-xl py-2`}>
                <p className={`text-base font-bold ${m.color}`}>{m.value}</p>
                <p className="text-sm text-muted-foreground">{m.unit}</p>
                <p className="text-sm font-semibold text-foreground">{t ? (t[m.label.toLowerCase()] || m.label) : m.label}</p>
              </div>
            ))}
          </div>

          {/* Meal type */}
          <div className="flex gap-1.5 flex-wrap">
            {MEAL_TYPES.map(mt => (
              <button
                key={mt.value}
                onClick={() => setMealType(mt.value)}
                className={`flex-1 py-1.5 rounded-xl text-sm font-medium transition-all ${
                  mealType === mt.value ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
                }`}
              >
                {mt.label}
              </button>
            ))}
          </div>

          {/* Log button */}
          <button
            onClick={handleLog}
            disabled={logging || logged}
            className="w-full py-3 rounded-2xl bg-accent text-white font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-70 active:scale-95 transition-transform"
          >
            {logging ? <Loader2 className="h-4 w-4 animate-spin" /> : logged ? <CheckCircle2 className="h-4 w-4" /> : null}
            {logged ? `✓ ${t?.logged || 'Logged!'}` : (t?.logFood || 'LOG FOOD')}
          </button>
        </div>
      )}
    </div>
  );
}

export default function FoodDatabaseTab() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [quantitySpecified, setQuantitySpecified] = useState(false);
  const debounceRef = useRef(null);
  const abortRef = useRef(null);

  const search = async (q) => {
    if (!q.trim()) return;
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const qtySpecified = hasQuantity(q);
    setQuantitySpecified(qtySpecified);
    setLoading(true);
    setSearched(true);
    setResults([]);

    try {
      const result = await base44.integrations.Core.InvokeLLM({
        prompt: `The user typed: "${q}"

${qtySpecified
  ? `The user specified an exact quantity. Give nutritional info for EXACTLY what they typed. Return 1-3 results (e.g. slight variants like "classic" vs "zero" if relevant, but always for the same quantity they specified).`
  : `The user did NOT specify a quantity. Return 3-5 common serving size variants for this food (e.g. "Chicken breast 100g", "Chicken breast 150g cooked", "Chicken breast 200g grilled"). Each entry should represent a realistic serving. Also include a "base_name" field with just the food name (e.g. "chicken breast") and a "default_amount" (number, the amount in the unit) and "unit" field (e.g. "g", "ml") so the user can edit the portion.`
}

Return accurate data from standard nutritional databases.`,
        response_json_schema: {
          type: 'object',
          properties: {
            foods: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  product_name: { type: 'string' },
                  base_name: { type: 'string' },
                  default_amount: { type: 'number' },
                  unit: { type: 'string' },
                  calories: { type: 'number' },
                  protein: { type: 'number' },
                  carbs: { type: 'number' },
                  fat: { type: 'number' },
                }
              }
            }
          }
        }
      });

      if (!controller.signal.aborted) {
        setResults(result.foods || []);
        setLoading(false);
      }
    } catch (e) {
      if (e.name !== 'AbortError') { setResults([]); setLoading(false); }
    }
  };

  const handleChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (!val.trim()) {
      if (abortRef.current) abortRef.current.abort();
      setResults([]); setSearched(false); setLoading(false); return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => search(val), 600);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      clearTimeout(debounceRef.current);
      search(query);
    }
  };

  const clear = () => {
    setQuery('');
    setResults([]);
    setSearched(false);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="text-center pb-1">
        <div className="flex items-center justify-center gap-2 mb-1">
          <Database className="h-6 w-6 text-accent" />
          <h2 className="text-xl font-bold">{t.foodDatabase || 'Food Database'}</h2>
        </div>
        <p className="text-sm text-muted-foreground">{t.foodDatabaseDesc || 'Type exactly what you ate — or search and adjust the portion'}</p>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          placeholder={t.foodSearchPlaceholder || 'e.g. "1 egg", "Coca Cola 500ml", "chicken breast"'}
          value={query}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          className="w-full pl-10 pr-10 h-12 rounded-2xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
        />
        {query && (
          <button onClick={clear} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex flex-col items-center py-16 gap-3">
          <Loader2 className="h-8 w-8 text-accent animate-spin" />
          <p className="text-sm text-muted-foreground">{t.calculatingCalories || 'Calculating calories...'}</p>
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground font-medium">
            {results.length} {t.results || 'results'} for "{query}"
            {!quantitySpecified && <span className="ml-1 text-accent">· {t.tapToAdjustPortion || 'tap to adjust portion'}</span>}
          </p>
          {results.map((p, i) => (
            <FoodItem key={i} product={p} userSpecifiedQuantity={quantitySpecified} t={t} />
          ))}
        </div>
      )}

      {/* No results */}
      {!loading && searched && results.length === 0 && (
        <div className="text-center py-12">
          <p className="text-3xl mb-2">😕</p>
          <p className="font-semibold text-sm">{t.noResultsFound || 'No results found'}</p>
          <p className="text-sm text-muted-foreground mt-1">{t.tryDifferentSearch || 'Try a different search term'}</p>
        </div>
      )}

      {/* Initial state */}
      {!searched && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{t.trySearchingFor || 'Try searching for'}</p>
          <div className="flex flex-wrap gap-2">
            {['1 egg', 'Coca Cola 500ml', 'Chicken breast', 'Banana', 'Greek yogurt', 'Protein bar', 'Oatmeal', 'Avocado'].map(s => (
              <button key={s} onClick={() => { setQuery(s); search(s); }}
                className="px-3.5 py-2 rounded-2xl bg-muted text-sm font-medium text-foreground hover:bg-foreground hover:text-background transition-colors">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import ActionSheetSelect from '@/components/ui/ActionSheetSelect';
import { Loader2, Sparkles } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';
import { useQueryClient } from '@tanstack/react-query';

export default function AddFoodDialog({ open, onOpenChange, onAdded }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [aiQuery, setAiQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    food_name: '', meal_type: 'lunch', calories: '', protein: '', carbs: '', fat: '',
  });

  const update = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleAILookup = async () => {
    if (!aiQuery.trim()) return;
    setLoading(true);
    const result = await base44.integrations.Core.InvokeLLM({
      prompt: `Estimate the nutritional information for: "${aiQuery}". Return the data as JSON.`,
      response_json_schema: {
        type: 'object',
        properties: {
          food_name: { type: 'string' },
          calories: { type: 'number' },
          protein: { type: 'number' },
          carbs: { type: 'number' },
          fat: { type: 'number' },
        },
      },
    });
    setForm(prev => ({
      ...prev,
      food_name: result.food_name || aiQuery,
      calories: String(result.calories || 0),
      protein: String(result.protein || 0),
      carbs: String(result.carbs || 0),
      fat: String(result.fat || 0),
    }));
    setLoading(false);
  };

  const handleSubmit = async () => {
    if (!form.food_name || !form.calories) return;
    const today = getToday();
    const entry = {
      date: today,
      meal_type: form.meal_type,
      food_name: form.food_name,
      calories: Number(form.calories),
      protein: Number(form.protein) || 0,
      carbs: Number(form.carbs) || 0,
      fat: Number(form.fat) || 0,
    };
    // Optimistic update
    const key = ['foodLogs', today];
    const prev = queryClient.getQueryData(key);
    queryClient.setQueryData(key, old => [...(old || []), { id: `optimistic-${Date.now()}`, ...entry }]);
    setForm({ food_name: '', meal_type: 'lunch', calories: '', protein: '', carbs: '', fat: '' });
    setAiQuery('');
    onAdded();
    onOpenChange(false);
    setLoading(true);
    try {
      await base44.entities.FoodLog.create(entry);
    } catch {
      queryClient.setQueryData(key, prev);
    } finally {
      queryClient.invalidateQueries({ queryKey: key });
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{t.logCustomMeal}</DialogTitle>
        </DialogHeader>

        {/* AI Quick Add */}
        <div className="bg-accent/5 border border-accent/20 rounded-xl p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-accent" />
            <span className="text-sm font-medium">{t.aiPlan} {t.scanFood}</span>
          </div>
          <div className="flex gap-2">
            <Input placeholder="e.g. chicken breast 200g" value={aiQuery}
              onChange={e => setAiQuery(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAILookup()}
              className="h-9 text-sm rounded-xl" />
            <Button size="sm" onClick={handleAILookup} disabled={loading} className="rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.send}
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <Label className="text-xs text-muted-foreground">{t.foodName}</Label>
            <Input value={form.food_name} onChange={e => update('food_name', e.target.value)} className="mt-1 h-10 rounded-xl" />
          </div>
          <div>
            <Label className="text-xs text-muted-foreground">{t.mealType}</Label>
            <ActionSheetSelect value={form.meal_type} onValueChange={v => update('meal_type', v)}
              triggerClassName="mt-1 h-10 rounded-xl"
              options={[
                { value: 'breakfast', label: t.breakfast },
                { value: 'lunch', label: t.lunch },
                { value: 'dinner', label: t.dinner },
                { value: 'snack', label: t.snack },
                { value: 'drink', label: '🥤 Drink' },
              ]} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-muted-foreground">{t.calories}</Label>
              <Input type="number" value={form.calories} onChange={e => update('calories', e.target.value)} className="mt-1 h-10 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.protein} (g)</Label>
              <Input type="number" value={form.protein} onChange={e => update('protein', e.target.value)} className="mt-1 h-10 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.carbsLabel} (g)</Label>
              <Input type="number" value={form.carbs} onChange={e => update('carbs', e.target.value)} className="mt-1 h-10 rounded-xl" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">{t.fatLabel} (g)</Label>
              <Input type="number" value={form.fat} onChange={e => update('fat', e.target.value)} className="mt-1 h-10 rounded-xl" />
            </div>
          </div>
        </div>

        <Button onClick={handleSubmit} disabled={loading || !form.food_name}
          className="w-full h-12 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground font-semibold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : t.logMeal}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
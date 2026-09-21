import React, { useState } from 'react';
import { X, Flame, Check } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { getToday } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';

export default function QuickAddCaloriesModal({ onClose }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [calories, setCalories] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const handleAdd = async () => {
    const kcal = parseInt(calories, 10);
    if (!kcal || kcal <= 0) return;
    setSaving(true);
    await base44.entities.FoodLog.create({
      date: getToday(),
      meal_type: 'snack',
      food_name: t.quickCaloriesEntry || 'Quick Add',
      calories: kcal,
      protein: 0,
      carbs: 0,
      fat: 0,
    });
    queryClient.invalidateQueries({ queryKey: ['foodLogs'] });
    setSaving(false);
    setDone(true);
    setTimeout(onClose, 900);
  };

  return (
    <div
      className="fixed inset-0 z-[99999] flex items-end justify-center bg-black/50"
      onClick={onClose}
    >
      <div
        className="bg-background w-full max-w-lg rounded-t-3xl p-6 pb-10 space-y-5"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-500" />
            <h2 className="text-lg font-bold">{t.quickAddCalories || 'Quick Add Calories'}</h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Question */}
        <p className="text-sm text-muted-foreground">{t.howManyCaloriesEaten || 'How many calories have you eaten?'}</p>

        {/* Input */}
        <div className="relative">
          <input
            type="number"
            inputMode="numeric"
            autoFocus
            placeholder="0"
            value={calories}
            onChange={e => setCalories(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAdd()}
            className="w-full h-16 text-3xl font-bold text-center rounded-2xl border border-border bg-muted focus:outline-none focus:ring-2 focus:ring-foreground"
          />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">kcal</span>
        </div>

        {/* Add button */}
        <button
          onClick={handleAdd}
          disabled={saving || done || !calories || parseInt(calories) <= 0}
          className={`w-full h-14 rounded-2xl text-base font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50 ${
            done ? 'bg-emerald-500 text-white' : 'bg-foreground text-background'
          }`}
        >
          {done ? (
            <><Check className="h-5 w-5" /> {t.added || 'Added!'}</>
          ) : saving ? (
            t.saving || 'Saving...'
          ) : (
            t.addCalories || 'Add Calories'
          )}
        </button>
      </div>
    </div>
  );
}
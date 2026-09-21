import React, { useState } from 'react';
import { ALL_BADGES, CATEGORY_LABELS } from '@/lib/badges-config';
import { Medal } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

const CAT_LABEL_KEYS = {
  all: 'badgeCatAll',
  streak: 'badgeCatStreak',
  workout: 'badgeCatWorkout',
  nutrition: 'badgeCatNutrition',
  water: 'badgeCatWater',
  weight: 'badgeCatWeight',
};

export default function BadgesSection({ earnedKeys = [] }) {
  const { t } = useLanguage();
  const [activeCategory, setActiveCategory] = useState('all');

  const categories = ['all', ...Object.keys(CATEGORY_LABELS)];
  const filtered = ALL_BADGES.filter(b =>
    activeCategory === 'all' ? true : b.category === activeCategory
  );
  const earnedCount = ALL_BADGES.filter(b => earnedKeys.includes(b.key)).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-bold">{t.badgesTitle2}</h2>
        <span className="text-xs text-muted-foreground font-medium">{earnedCount}/{ALL_BADGES.length} {t.earnedLabel}</span>
      </div>

      {/* Category filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-3 no-scrollbar">
        {categories.map(cat => {
          const isActive = activeCategory === cat;
          const CatIcon = cat === 'all' ? Medal : CATEGORY_LABELS[cat]?.icon;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                isActive ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'
              }`}
            >
              {CatIcon && <CatIcon className="h-3.5 w-3.5" />}
              {t[CAT_LABEL_KEYS[cat]] || cat}
            </button>
          );
        })}
      </div>

      {/* Badge grid */}
      <div className="grid grid-cols-2 gap-2">
        {filtered.map(b => {
          const earned = earnedKeys.includes(b.key);
          const IconComponent = b.icon;
          const labelKey = `badge_${b.key}_label`;
          const descKey = `badge_${b.key}_desc`;
          return (
            <div
              key={b.key}
              className={`flex items-center gap-3 p-3 bg-card border rounded-2xl transition-all ${
                earned ? 'border-border' : 'border-border opacity-40'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: earned ? b.iconBg : '#f1f5f9' }}
              >
                <IconComponent
                  className="h-6 w-6"
                  style={{ color: earned ? b.iconColor : '#94a3b8' }}
                />
              </div>
              <div className="min-w-0">
                <p className={`font-semibold text-xs leading-tight ${earned ? 'text-foreground' : 'text-muted-foreground'}`}>
                  {t[labelKey] || b.label}
                </p>
                <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{t[descKey] || b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
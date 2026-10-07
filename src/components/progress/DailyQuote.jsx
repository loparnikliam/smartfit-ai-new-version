import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { getToday } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';

export default function DailyQuote() {
  const { lang } = useLanguage();
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const today = getToday();
    const cacheKey = `daily_quote_${today}_${lang}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      setQuote(cached);
      return;
    }

    setLoading(true);
    base44.functions.invoke('getDailyQuote', { date: today, lang }).then(resp => {
      const q = (resp.data?.text || '').trim();
      if (q) {
        localStorage.setItem(cacheKey, q);
        setQuote(q);
      }
    }).finally(() => setLoading(false));
  }, [lang]);

  return (
    <div className="bg-foreground text-background rounded-2xl p-5">
      {loading || !quote ? (
        <div className="h-5 bg-white/20 rounded animate-pulse w-3/4 mx-auto" />
      ) : (
        <p className="text-sm font-medium italic text-center">"{quote}"</p>
      )}
    </div>
  );
}
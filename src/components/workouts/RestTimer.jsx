import React, { useState, useEffect, useRef } from 'react';
import { Plus, SkipForward } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export default function RestTimer({ duration, onDone }) {
  const { t } = useLanguage();
  const [remaining, setRemaining] = useState(duration);
  const [totalDuration, setTotalDuration] = useState(duration);
  const [showDone, setShowDone] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setRemaining(r => {
        if (r <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (remaining === 0) setShowDone(true);
  }, [remaining]);

  useEffect(() => {
    if (!showDone) return;
    const t = setTimeout(() => onDone(), 1500);
    return () => clearTimeout(t);
  }, [showDone]);

  if (showDone) {
    return (
      <div className="fixed inset-0 z-50 bg-foreground flex flex-col items-center justify-center gap-4">
        <span className="text-7xl">💪</span>
        <p className="text-4xl font-black text-background">{t.restOver}</p>
        <p className="text-background/70 text-sm font-medium">{t.getReady}</p>
      </div>
    );
  }

  const pct = Math.max(0, remaining / totalDuration);
  const circumference = 2 * Math.PI * 52;

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col items-center justify-center px-6 gap-6">
      <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{t.restTime}</p>

      {/* Circular countdown */}
      <div className="relative w-44 h-44">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 116 116">
          <circle cx="58" cy="58" r="52" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
          <circle
            cx="58" cy="58" r="52" fill="none"
            stroke="hsl(var(--foreground))" strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct)}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-black tabular-nums">{remaining}</span>
          <span className="text-xs text-muted-foreground font-medium">{t.seconds}</span>
        </div>
      </div>

      <p className="text-muted-foreground text-sm">{t.getReadyNextSet}</p>

      <div className="flex gap-3 w-full max-w-xs">
        <button
          onClick={() => { setRemaining(r => r + 30); setTotalDuration(d => d + 30); }}
          className="flex-1 h-12 rounded-2xl bg-muted text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          <Plus className="h-4 w-4" /> 30 sec
        </button>
        <button
          onClick={onDone}
          className="flex-1 h-12 rounded-2xl bg-foreground text-background text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          <SkipForward className="h-4 w-4" /> {t.skipRest}
        </button>
      </div>
    </div>
  );
}
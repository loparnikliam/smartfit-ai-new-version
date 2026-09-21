import React from 'react';
import { Flame } from 'lucide-react';

export default function StreakBanner({ streak }) {
  if (!streak || streak < 1) return null;

  return (
    <div className="bg-accent/10 border border-accent/20 rounded-2xl p-4 flex items-center gap-3">
      <div className="w-10 h-10 bg-accent/20 rounded-xl flex items-center justify-center">
        <Flame className="h-5 w-5 text-accent" />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-sm">{streak} Day Streak! 🔥</p>
        <p className="text-xs text-muted-foreground">Keep it up, you're on fire!</p>
      </div>
    </div>
  );
}
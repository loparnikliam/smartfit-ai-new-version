import React from 'react';
import { Clock, Crown, Zap } from 'lucide-react';

export default function TrialBanner({ trialDaysLeft, onUpgrade }) {
  const urgent = trialDaysLeft <= 2;

  return (
    <div
      className={`rounded-2xl p-4 flex items-center gap-3 ${
        urgent
          ? 'bg-orange-50 dark:bg-orange-950/40 border border-orange-200 dark:border-orange-800'
          : 'bg-zinc-900 dark:bg-zinc-800 border border-zinc-700'
      }`}
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
        urgent ? 'bg-orange-100' : 'bg-white/20'
      }`}>
        {urgent
          ? <Clock className="h-6 w-6 text-orange-600" />
          : <Crown className="h-6 w-6 text-white" />
        }
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-bold text-sm ${urgent ? 'text-orange-800' : 'text-white'}`}>
          Free Trial Active
        </p>
        <p className={`text-xs mt-0.5 ${urgent ? 'text-orange-600' : 'text-white/80'}`}>
          {trialDaysLeft <= 1
            ? 'You will be charged today — cancel now to avoid billing'
            : `Auto-billed in ${trialDaysLeft} days — cancel to avoid charge`
          }
        </p>
      </div>
      <button
        onClick={onUpgrade}
        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex-shrink-0 ${
          urgent
            ? 'bg-orange-600 text-white'
            : 'bg-white text-zinc-900'
        }`}
      >
        {urgent ? 'Subscribe Now' : 'Upgrade'}
      </button>
    </div>
  );
}
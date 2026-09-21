import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { RotateCcw, Loader2 } from 'lucide-react';

export default function ResetConfirmScreen({ onCancel }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    setLoading(true);
    await base44.functions.invoke('resetAllData', {});
    queryClient.clear();
    setLoading(false);
    navigate('/onboarding');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4 pb-6"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.5rem)' }}>
      <div className="bg-background rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden">
        <div className="bg-orange-50 dark:bg-orange-900/20 px-6 pt-7 pb-5 text-center">
          <div className="w-14 h-14 bg-orange-100 dark:bg-orange-900/40 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <RotateCcw className="h-7 w-7 text-orange-500" />
          </div>
          <h2 className="text-xl font-bold">Reset App Data?</h2>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            This will clear your progress and tracking data but keep your account.
          </p>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="bg-red-50 dark:bg-red-900/20 rounded-2xl p-3">
              <p className="text-xs font-bold text-red-600 dark:text-red-400 mb-1.5">Will be reset</p>
              {['Calories & macros', 'Workout history', 'Sport tracking', 'Weight progress', 'Meal history', 'Streaks & badges'].map(item => (
                <p key={item} className="text-[11px] text-muted-foreground leading-tight py-0.5">· {item}</p>
              ))}
            </div>
            <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-3">
              <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400 mb-1.5">Kept safe</p>
              {['Account & email', 'Login credentials', 'Subscription', 'App settings', 'Profile info'].map(item => (
                <p key={item} className="text-[11px] text-muted-foreground leading-tight py-0.5">· {item}</p>
              ))}
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={handleReset}
              disabled={loading}
              className="w-full h-12 rounded-2xl bg-orange-500 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] transition-transform"
            >
              {loading
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Resetting...</>
                : <><RotateCcw className="h-4 w-4" /> Reset Data</>
              }
            </button>
            <button
              onClick={onCancel}
              className="w-full h-11 text-sm text-muted-foreground font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
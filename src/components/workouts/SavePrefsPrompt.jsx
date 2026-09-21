import React from 'react';
import { BookmarkCheck } from 'lucide-react';

/**
 * Modal prompt shown when user changed sets/reps/rest during a session
 * and a saved preference exists for this workout.
 */
export default function SavePrefsPrompt({ onYes, onNo }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50">
      <div
        className="bg-card w-full max-w-sm rounded-t-3xl p-6"
        style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom))' }}
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 bg-muted rounded-xl flex items-center justify-center">
            <BookmarkCheck className="h-5 w-5 text-foreground" />
          </div>
          <div>
            <p className="font-bold text-base">Update saved preferences?</p>
            <p className="text-xs text-muted-foreground">You changed settings during this workout</p>
          </div>
        </div>

        <div className="flex gap-3 mt-5">
          <button
            onClick={onNo}
            className="flex-1 bg-muted py-3 rounded-2xl text-sm font-semibold text-foreground"
          >
            No, just this session
          </button>
          <button
            onClick={onYes}
            className="flex-1 bg-foreground text-background py-3 rounded-2xl text-sm font-semibold"
          >
            Yes, update
          </button>
        </div>
      </div>
    </div>
  );
}
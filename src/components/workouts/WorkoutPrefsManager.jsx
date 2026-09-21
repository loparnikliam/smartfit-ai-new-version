import React, { useState, useEffect } from 'react';
import { Trash2, BookmarkCheck, ChevronDown, ChevronUp } from 'lucide-react';
import { getAllSavedWorkoutPrefs, clearWorkoutPrefs } from '@/hooks/useWorkoutPrefs';

export default function WorkoutPrefsManager() {
  const [prefs, setPrefs] = useState([]);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setPrefs(getAllSavedWorkoutPrefs());
  }, [expanded]);

  const handleDelete = (name) => {
    clearWorkoutPrefs(name);
    setPrefs(getAllSavedWorkoutPrefs());
  };

  if (prefs.length === 0 && !expanded) return null;

  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden">
      <button
        onClick={() => setExpanded(v => !v)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <div className="flex items-center gap-2">
          <BookmarkCheck className="h-4 w-4 text-foreground" />
          <span className="font-semibold text-sm">Saved Workout Settings</span>
          {prefs.length > 0 && (
            <span className="bg-muted text-muted-foreground text-xs px-2 py-0.5 rounded-full">{prefs.length}</span>
          )}
        </div>
        {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
      </button>

      {expanded && (
        <div className="border-t border-border">
          {prefs.length === 0 ? (
            <p className="text-sm text-muted-foreground px-5 py-4">No saved settings yet.</p>
          ) : (
            prefs.map(({ name, prefs: p }) => (
              <div key={name} className="flex items-center justify-between px-5 py-3 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium capitalize">{name}</p>
                  <p className="text-xs text-muted-foreground">{p.sets} sets · {p.reps} reps · {p.rest}s rest</p>
                </div>
                <button
                  onClick={() => handleDelete(name)}
                  className="w-8 h-8 flex items-center justify-center rounded-xl bg-muted"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
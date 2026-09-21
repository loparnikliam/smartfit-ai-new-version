import React, { useState } from 'react';
import { X, Minus, Plus } from 'lucide-react';

export default function ExerciseSetEditor({ config, exerciseName, onSave, onClose }) {
  const [sets, setSets] = useState(config.sets);
  const [reps, setReps] = useState(config.reps);
  const [rest, setRest] = useState(config.rest);

  const rows = [
    { label: 'Sets', value: sets, set: setSets, min: 1, max: 10, step: 1, suffix: '' },
    { label: 'Reps', value: reps, set: setReps, min: 1, max: 50, step: 1, suffix: '' },
    { label: 'Rest', value: rest, set: setRest, min: 15, max: 300, step: 15, suffix: 's' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="bg-background w-full max-w-lg rounded-t-3xl p-6 space-y-5" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 80px)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base">Edit Exercise</h3>
            <p className="text-xs text-muted-foreground mt-0.5">{exerciseName}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
            <X className="h-4 w-4" />
          </button>
        </div>

        {rows.map(({ label, value, set, min, max, step, suffix }) => (
          <div key={label} className="flex items-center justify-between">
            <p className="font-medium">{label}</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => set(v => Math.max(min, v - step))}
                className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-2xl font-bold w-14 text-center">{value}{suffix}</span>
              <button
                onClick={() => set(v => Math.min(max, v + step))}
                className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        <div className="fixed bottom-0 left-0 right-0 flex justify-center p-5" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 64px)' }}>
          <button
            onClick={() => onSave({ sets, reps, rest })}
            className="w-full max-w-lg bg-foreground text-background h-12 rounded-2xl font-bold"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Plus } from 'lucide-react';

const muscleColors = {
  chest: 'bg-chart-1/10 text-chart-1',
  back: 'bg-chart-2/10 text-chart-2',
  legs: 'bg-chart-4/10 text-chart-4',
  shoulders: 'bg-chart-5/10 text-chart-5',
  biceps: 'bg-chart-3/10 text-chart-3',
  triceps: 'bg-accent/10 text-accent',
  core: 'bg-chart-2/10 text-chart-2',
  glutes: 'bg-chart-3/10 text-chart-3',
};

export default function ExerciseCard({ exercise, onAdd }) {
  return (
    <div className="bg-card rounded-2xl border border-border p-4 flex items-center gap-3">
      <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center text-lg">
        {exercise.emoji || '🏋️'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">{exercise.name}</p>
        <div className="flex items-center gap-2 mt-1">
          <Badge variant="secondary" className={`text-[10px] px-1.5 py-0 ${muscleColors[exercise.muscle_group] || 'bg-muted text-muted-foreground'}`}>
            {exercise.muscle_group}
          </Badge>
          <span className="text-[10px] text-muted-foreground capitalize">{exercise.equipment}</span>
        </div>
      </div>
      {onAdd && (
        <button onClick={() => onAdd(exercise)} className="p-2 rounded-xl bg-accent/10 text-accent hover:bg-accent/20 transition-colors">
          <Plus className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
import React, { useState, useMemo } from 'react';
import { X, Search, Check, Plus, Trash2 } from 'lucide-react';
import { exerciseDatabase, muscleGroups } from '@/lib/exercises-data';
import { useLanguage } from '@/lib/LanguageContext';

export default function CustomWorkoutBuilder({ onSave, onClose }) {
  const { t } = useLanguage();
  const [step, setStep] = useState('build'); // 'build' | 'name'
  const [workoutName, setWorkoutName] = useState('');
  const [selected, setSelected] = useState([]); // array of exercise objects
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState('all');

  const filtered = useMemo(() => exerciseDatabase.filter(ex => {
    const matchSearch = !search || ex.name.toLowerCase().includes(search.toLowerCase());
    const matchFilter = muscleFilter === 'all' || ex.muscle_group === muscleFilter;
    return matchSearch && matchFilter;
  }), [search, muscleFilter]);

  const toggle = (ex) => {
    setSelected(prev =>
      prev.find(e => e.name === ex.name)
        ? prev.filter(e => e.name !== ex.name)
        : [...prev, ex]
    );
  };

  const isSelected = (ex) => selected.some(e => e.name === ex.name);

  const handleSave = () => {
    if (!workoutName.trim() || selected.length === 0) return;
    onSave({ name: workoutName.trim(), exercises: selected });
  };

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-6 pb-4 border-b border-border flex-shrink-0">
        <div>
          <h2 className="text-xl font-bold">{step === 'build' ? (t.createWorkout || 'Create Workout') : (t.nameYourWorkout || 'Name Your Workout')}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            {step === 'build' ? `${selected.length} ${t.exercisesSelected || 'exercises selected'}` : (t.giveItAName || 'Give it a memorable name')}
          </p>
        </div>
        <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-full bg-muted">
          <X className="h-4 w-4" />
        </button>
      </div>

      {step === 'build' ? (
        <>
          {/* Search + Filter */}
          <div className="px-5 pt-4 space-y-3 flex-shrink-0">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={t.searchExercises || 'Search exercises...'}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-muted text-sm outline-none border border-border"
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setMuscleFilter('all')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 ${muscleFilter === 'all' ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}
              >{t.catAll || 'All'}</button>
              {muscleGroups.map(mg => (
                <button key={mg} onClick={() => setMuscleFilter(mg)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap capitalize flex-shrink-0 ${muscleFilter === mg ? 'bg-foreground text-background' : 'bg-muted text-muted-foreground'}`}>
                  {mg}
                </button>
              ))}
            </div>
          </div>

          {/* Exercise list */}
          <div className="flex-1 overflow-y-auto px-5 py-3">
            <div className="space-y-1">
              {filtered.map((ex, i) => {
                const sel = isSelected(ex);
                return (
                  <button key={i} onClick={() => toggle(ex)}
                    className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all text-left ${sel ? 'bg-foreground text-background' : 'bg-muted/50'}`}>
                    <div>
                      <p className={`font-medium text-sm ${sel ? 'text-background' : ''}`}>{ex.name}</p>
                      <p className={`text-xs mt-0.5 capitalize ${sel ? 'text-background/70' : 'text-muted-foreground'}`}>{ex.muscle_group}</p>
                    </div>
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${sel ? 'bg-background' : 'border-2 border-border'}`}>
                      {sel && <Check className="h-3.5 w-3.5 text-foreground" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected preview + next — always visible at bottom */}
          <div className="px-5 pt-3 border-t border-border flex-shrink-0" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 64px)' }}>
            {selected.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                {selected.map((ex, i) => (
                  <div key={i} className="flex items-center gap-1.5 bg-muted px-3 py-1.5 rounded-full whitespace-nowrap flex-shrink-0 text-xs font-medium">
                    {ex.name}
                    <button onClick={() => toggle(ex)}>
                      <X className="h-3 w-3 text-muted-foreground" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <button
              onClick={() => selected.length > 0 && setStep('name')}
              disabled={selected.length === 0}
              className="w-full h-14 bg-foreground text-background rounded-2xl font-bold text-base disabled:opacity-30"
            >
              {selected.length > 0 ? `${t.continueBtn || 'Continue'} (${selected.length}) →` : (t.selectExercisesAbove || 'Select exercises above')}
            </button>
          </div>
        </>
      ) : (
        <>
        {/* Name step */}
        <div className="flex-1 overflow-y-auto px-5 pt-8">
          <input
            type="text"
            placeholder={t.workoutNamePlaceholder || 'e.g. Monday Push Day'}
            value={workoutName}
            onChange={e => setWorkoutName(e.target.value)}
            className="w-full text-2xl font-bold bg-transparent outline-none border-b-2 border-border pb-3 mb-6"
            autoFocus
          />

          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
            {selected.length} {t.exercises || 'Exercises'}
          </p>
          <div className="space-y-2 mb-6">
            {selected.map((ex, i) => (
              <div key={i} className="flex items-center justify-between bg-muted/50 rounded-xl px-4 py-3">
                <div>
                  <p className="text-sm font-medium">{ex.name}</p>
                  <p className="text-xs text-muted-foreground capitalize">{ex.muscle_group}</p>
                </div>
                <button onClick={() => setSelected(prev => prev.filter((_, idx) => idx !== i))}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Fixed bottom buttons */}
        <div className="px-5 pt-3 border-t border-border flex-shrink-0 space-y-2 bg-background" style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 64px)' }}>
          <button onClick={() => setStep('build')} className="w-full h-12 bg-muted rounded-2xl font-semibold text-sm">
            ← {t.backToExercises || 'Back to Exercises'}
          </button>
          <button
            onClick={handleSave}
            disabled={!workoutName.trim()}
            className="w-full h-14 bg-foreground text-background rounded-2xl font-bold text-base disabled:opacity-40"
          >
            {t.saveWorkout || 'Save Workout'}
          </button>
        </div>
        </>
      )}
    </div>
  );
}
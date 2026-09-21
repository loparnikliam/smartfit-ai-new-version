import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { Trash2, Pencil, Check, X, Clock, Flame, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

const INTENSITY_OPTIONS = ['low', 'moderate', 'high'];

function calcCalories(durationMinutes, intensity, weightKg = 75) {
  const metMap = { low: 4, moderate: 6, high: 9 };
  const met = metMap[intensity] || 6;
  return Math.round((met * weightKg * (durationMinutes / 60)));
}

export default function WorkoutHistoryList({ logs, userWeight = 75 }) {
  const { t, lang } = useLanguage();
  const queryClient = useQueryClient();
  const [expanded, setExpanded] = useState(null);
  const [editing, setEditing] = useState(null); // { id, duration, intensity }
  const [saving, setSaving] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const grouped = logs.reduce((acc, log) => {
    const date = log.date || log.created_date?.split('T')[0] || '—';
    if (!acc[date]) acc[date] = [];
    acc[date].push(log);
    return acc;
  }, {});

  const sortedDates = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  const startEdit = (log) => {
    setEditing({ id: log.id, duration: log.duration_minutes || 30, intensity: log.intensity || 'moderate' });
  };

  const handleSave = async (log) => {
    setSaving(log.id);
    const newCalories = calcCalories(Number(editing.duration), editing.intensity, userWeight);
    await base44.entities.WorkoutLog.update(log.id, {
      duration_minutes: Number(editing.duration),
      intensity: editing.intensity,
      calories_burned: newCalories,
    });
    queryClient.invalidateQueries({ queryKey: ['workoutLogs'] });
    setEditing(null);
    setSaving(null);
  };

  const handleDelete = async (id) => {
    setDeleting(id);
    await base44.entities.WorkoutLog.delete(id);
    queryClient.invalidateQueries({ queryKey: ['workoutLogs'] });
    setDeleting(null);
  };

  if (!logs.length) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <p className="text-4xl mb-3">🏋️</p>
        <p className="font-semibold text-sm">{t.noWorkoutsYet || 'No workouts logged yet'}</p>
        <p className="text-xs text-muted-foreground mt-1">{t.startWorkoutToSeeHistory || 'Start a workout to see your history here'}</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {sortedDates.map(date => (
        <div key={date}>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {new Date(date + 'T12:00:00').toLocaleDateString(lang || 'en', { weekday: 'long', month: 'short', day: 'numeric' })}
          </p>
          <div className="space-y-2">
            {grouped[date].map(log => {
              const isEditing = editing?.id === log.id;
              const isExpanded = expanded === log.id;
              const previewCalories = isEditing
                ? calcCalories(Number(editing.duration), editing.intensity, userWeight)
                : log.calories_burned || 0;

              return (
                <div key={log.id} className="bg-card border border-border rounded-2xl overflow-hidden">
                  {/* Header row */}
                  <div className="flex items-center justify-between px-4 py-3">
                    <button className="flex-1 flex items-start gap-3 text-left" onClick={() => setExpanded(isExpanded ? null : log.id)}>
                      <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-base">💪</span>
                      </div>
                      <div>
                        <p className="font-semibold text-sm leading-tight">{log.workout_name}</p>
                        <div className="flex items-center gap-3 mt-0.5">
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />{log.duration_minutes || '—'} min
                          </span>
                          <span className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Flame className="h-3 w-3 text-accent" />{log.calories_burned || 0} kcal
                          </span>
                          {log.intensity && (
                            <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium capitalize ${
                              log.intensity === 'high' ? 'bg-red-100 text-red-600' :
                              log.intensity === 'moderate' ? 'bg-amber-100 text-amber-600' :
                              'bg-emerald-100 text-emerald-600'
                            }`}>{t[log.intensity] || log.intensity}</span>
                          )}
                        </div>
                      </div>
                    </button>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => isExpanded ? setExpanded(null) : setExpanded(log.id)}
                        className="p-2 text-muted-foreground hover:text-foreground transition-colors">
                        {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded content */}
                  {isExpanded && (
                    <div className="border-t border-border px-4 py-4 space-y-4">
                      {/* Exercises list */}
                      {log.exercises && log.exercises.length > 0 && !isEditing && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-2">{t.exercisesLabel || 'Exercises'}</p>
                          <div className="space-y-1">
                            {log.exercises.map((ex, i) => (
                              <div key={i} className="flex items-center justify-between text-sm py-1">
                                <span className="text-foreground">{ex.name}</span>
                                <span className="text-muted-foreground text-xs">{ex.sets}×{ex.reps}{ex.weight_kg ? ` @ ${ex.weight_kg}kg` : ''}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Edit form */}
                      {isEditing ? (
                        <div className="space-y-3">
                          <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{t.duration || 'Duration'} ({t.minutes || 'minutes'})</label>
                            <Input
                              type="number"
                              value={editing.duration}
                              onChange={e => setEditing(p => ({ ...p, duration: e.target.value }))}
                              className="h-10 rounded-xl"
                            />
                          </div>
                          <div>
                            <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{t.intensity || 'Intensity'}</label>
                            <div className="flex gap-2">
                              {INTENSITY_OPTIONS.map(opt => (
                                <button key={opt} onClick={() => setEditing(p => ({ ...p, intensity: opt }))}
                                  className={`flex-1 py-2 rounded-xl text-sm font-medium capitalize transition-all border ${
                                    editing.intensity === opt ? 'bg-foreground text-background border-foreground' : 'border-border text-muted-foreground'
                                  }`}>
                                  {t[opt] || opt}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="bg-muted rounded-xl px-4 py-3 flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">{t.newCaloriesBurned || 'New calories burned'}</span>
                            <span className="font-bold text-accent">{previewCalories} kcal</span>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={() => setEditing(null)}
                              className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium text-muted-foreground flex items-center justify-center gap-1">
                              <X className="h-4 w-4" /> {t.cancel || 'Cancel'}
                            </button>
                            <button onClick={() => handleSave(log)} disabled={saving === log.id}
                              className="flex-1 py-2.5 rounded-xl bg-foreground text-background text-sm font-medium flex items-center justify-center gap-1">
                              {saving === log.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Check className="h-4 w-4" /> {t.saveChanges || 'Save'}</>}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <button onClick={() => startEdit(log)}
                            className="flex-1 py-2.5 rounded-xl border border-border text-sm font-medium flex items-center justify-center gap-1.5">
                            <Pencil className="h-3.5 w-3.5" /> {t.edit || 'Edit'}
                          </button>
                          <button onClick={() => handleDelete(log.id)} disabled={deleting === log.id}
                            className="flex-1 py-2.5 rounded-xl border border-destructive/30 text-destructive text-sm font-medium flex items-center justify-center gap-1.5">
                            {deleting === log.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Trash2 className="h-3.5 w-3.5" /> {t.delete || 'Delete'}</>}
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { X, Dumbbell, Target, Info, Play, Loader2 } from 'lucide-react';
import MuscleVisualization from '@/components/workouts/MuscleVisualization';
import { EXERCISE_VIDEOS } from '@/lib/exercise-videos';
import { getExerciseInfo } from '@/lib/exercise-info';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';

const LANG_NAMES = {
  sl: 'Slovenian', de: 'German', hr: 'Croatian', sr: 'Serbian', bg: 'Bulgarian',
  ro: 'Romanian', el: 'Greek', pl: 'Polish', cs: 'Czech', ru: 'Russian',
  tr: 'Turkish', fr: 'French', es: 'Spanish', it: 'Italian',
};

// In-memory cache: { "BenchPress_sl": { description, tips, primaryMuscles, secondaryMuscles } }
const translationCache = {};

export default function ExerciseDetailModal({ exercise, onClose }) {
  const { lang, t } = useLanguage();
  const info = getExerciseInfo(exercise);
  const videoId = EXERCISE_VIDEOS[exercise.name];

  const [displayInfo, setDisplayInfo] = useState(info);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    setDisplayInfo(info); // reset to English immediately when exercise changes

    if (!lang || lang === 'en' || !LANG_NAMES[lang]) return;

    const cacheKey = `${exercise.name}_${lang}`;
    if (translationCache[cacheKey]) {
      setDisplayInfo(translationCache[cacheKey]);
      return;
    }

    let cancelled = false;
    setTranslating(true);

    base44.integrations.Core.InvokeLLM({
      prompt: `Translate the following exercise information into ${LANG_NAMES[lang]}. Keep muscle names in English (e.g. chest, triceps, shoulders, back, biceps, legs, glutes, core, forearms). Return ONLY the JSON.

Exercise: ${exercise.name}
Description: ${info.description}
Tips: ${JSON.stringify(info.tips)}`,
      response_json_schema: {
        type: 'object',
        properties: {
          description: { type: 'string' },
          tips: { type: 'array', items: { type: 'string' } },
        },
        required: ['description', 'tips'],
      },
    }).then((result) => {
      if (cancelled) return;
      const translated = {
        ...info,
        description: result.description || info.description,
        tips: result.tips?.length ? result.tips : info.tips,
      };
      translationCache[cacheKey] = translated;
      setDisplayInfo(translated);
      setTranslating(false);
    }).catch(() => {
      if (!cancelled) setTranslating(false);
    });

    return () => { cancelled = true; };
  }, [exercise.name, lang]);

  const muscleLabels = {
    chest: t.muscleChest || 'Chest', triceps: t.muscleTriceps || 'Triceps',
    shoulders: t.muscleShoulders || 'Shoulders', back: t.muscleBack || 'Back',
    biceps: t.muscleBiceps || 'Biceps', legs: t.muscleLegs || 'Legs',
    glutes: t.muscleGlutes || 'Glutes', core: t.muscleCore || 'Core',
    forearms: t.muscleForearms || 'Forearms',
  };
  const getMuscleLabel = (m) => muscleLabels[m.toLowerCase()] || m;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.6)' }}
      onClick={onClose}
    >
      <div
        className="bg-background w-full max-w-lg rounded-t-3xl overflow-y-auto"
        style={{ maxHeight: '92vh' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold">{exercise.name}</h2>
            <p className="text-sm text-muted-foreground capitalize">
              {getMuscleLabel(exercise.muscle_group)} · {exercise.equipment}
            </p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-5 space-y-6 pb-10">

          {/* Video */}
          <div>
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
              <Play className="h-4 w-4" /> {t.exerciseDemo || 'Exercise Demo'}
            </h3>
            {videoId ? (
              <div>
                <div className="relative w-full rounded-2xl overflow-hidden bg-black" style={{ paddingBottom: '56.25%' }}>
                  <iframe
                    src={`https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0&modestbranding=1&showinfo=0`}
                    title={`${exercise.name} demonstration`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: 'none' }}
                  />
                </div>
                <a
                  href={`https://www.youtube.com/watch?v=${videoId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-center text-xs text-muted-foreground mt-2 underline"
                >
                  {t.watchOnYouTube || 'Watch on YouTube'} ↗
                </a>
              </div>
            ) : (
              <div className="w-full rounded-2xl bg-muted flex flex-col items-center justify-center gap-3 py-10 px-6 text-center" style={{ minHeight: 200 }}>
                <Dumbbell className="h-10 w-10 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">{t.noDemoAvailable || 'No demo available for this exercise yet'}</p>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="flex gap-3">
            <div className="w-9 h-9 bg-muted rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5">
              {translating ? <Loader2 className="h-4 w-4 text-muted-foreground animate-spin" /> : <Info className="h-4 w-4 text-muted-foreground" />}
            </div>
            <p className="text-sm text-foreground leading-relaxed">{displayInfo.description}</p>
          </div>

          {/* Tips */}
          <div>
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
              <Target className="h-4 w-4" /> {t.formTips || 'Form Tips'}
            </h3>
            <div className="space-y-2">
              {displayInfo.tips.map((tip, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <div className="w-5 h-5 rounded-full bg-foreground text-background text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</div>
                  <p className="text-sm text-muted-foreground">{tip}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Muscle Map */}
          <div>
            <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
              <Dumbbell className="h-4 w-4" /> {t.musclesWorked || 'Muscles Worked'}
            </h3>
            <MuscleVisualization exerciseName={exercise.name} primaryMuscles={displayInfo.primaryMuscles} secondaryMuscles={displayInfo.secondaryMuscles} />
            <div className="flex flex-wrap gap-2 mt-3 justify-center">
              {displayInfo.primaryMuscles.map(m => (
                <span key={m} className="text-xs px-3 py-1 bg-foreground text-background rounded-full capitalize font-medium">{getMuscleLabel(m)}</span>
              ))}
              {displayInfo.secondaryMuscles.map(m => (
                <span key={m} className="text-xs px-3 py-1 bg-muted text-muted-foreground rounded-full capitalize">{getMuscleLabel(m)} ({t.secondary || 'Secondary'})</span>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
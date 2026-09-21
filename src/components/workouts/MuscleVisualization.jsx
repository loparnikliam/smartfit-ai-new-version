import React, { useState } from 'react';
import { EXERCISE_MUSCLES, WGER_BODY_FRONT, WGER_BODY_BACK } from '@/lib/wger-muscle-data';
import { useLanguage } from '@/lib/LanguageContext';

// wger compositing: all images share the same canvas size (200×446 px native ratio ≈ 0.448)
// We render at a fixed display width and let height scale proportionally.
const PANEL_WIDTH  = 200;
const PANEL_HEIGHT = 446;

function BodyPanel({ base, primary, secondary }) {
  return (
    <div style={{ position: 'relative', width: PANEL_WIDTH, height: PANEL_HEIGHT, flexShrink: 0 }}>
      {/* 1. Body silhouette base */}
      <img
        src={base}
        alt="body"
        draggable={false}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
      />
      {/* 2. Secondary muscles (orange) — below primary */}
      {secondary.map(m => (
        <img
          key={`s-${m.id}`}
          src={m.image_url_secondary}
          alt={m.name}
          draggable={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      ))}
      {/* 3. Primary muscles (red) — on top */}
      {primary.map(m => (
        <img
          key={`p-${m.id}`}
          src={m.image_url_main}
          alt={m.name}
          draggable={false}
          style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
        />
      ))}
    </div>
  );
}

export default function MuscleVisualization({ exerciseName, primaryMuscles = [], secondaryMuscles = [] }) {
  const [view, setView] = useState('front');
  const { t } = useLanguage();

  const MUSCLE_LABELS = {
    chest: t.muscleChest || 'Chest',
    triceps: t.muscleTriceps || 'Triceps',
    shoulders: t.muscleShoulders || 'Shoulders',
    back: t.muscleBack || 'Back',
    biceps: t.muscleBiceps || 'Biceps',
    legs: t.muscleLegs || 'Legs',
    glutes: t.muscleGlutes || 'Glutes',
    core: t.muscleCore || 'Core',
    forearms: t.muscleForearms || 'Forearms',
  };
  const getMuscleLabel = (name) => MUSCLE_LABELS[name?.toLowerCase()] || name;

  const data = EXERCISE_MUSCLES[exerciseName];

  const muscles          = data?.muscles ?? [];
  const musclesSecondary = data?.muscles_secondary ?? [];

  const frontPrimary   = muscles.filter(m => m.is_front);
  const backPrimary    = muscles.filter(m => !m.is_front);
  const frontSecondary = musclesSecondary.filter(m => m.is_front);
  const backSecondary  = musclesSecondary.filter(m => !m.is_front);

  const allPrimaryNames   = muscles.map(m => m.name);
  const allSecondaryNames = musclesSecondary.map(m => m.name);

  return (
    <div className="flex flex-col items-center gap-4">

      {/* Front / Back toggle */}
      <div className="flex bg-muted rounded-xl p-1 gap-1">
        {[
          { key: 'front', label: t.frontView || 'Front' },
          { key: 'back', label: t.backView || 'Back' },
        ].map(side => (
          <button
            key={side.key}
            onClick={() => setView(side.key)}
            className={`px-5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              view === side.key
                ? 'bg-background shadow-sm text-foreground'
                : 'text-muted-foreground'
            }`}
          >
            {side.label}
          </button>
        ))}
      </div>

      {/* Body diagram — centered, single view */}
      <div className="flex justify-center">
        {data ? (
          view === 'front' ? (
            <BodyPanel
              base={WGER_BODY_FRONT}
              primary={frontPrimary}
              secondary={frontSecondary}
            />
          ) : (
            <BodyPanel
              base={WGER_BODY_BACK}
              primary={backPrimary}
              secondary={backSecondary}
            />
          )
        ) : (
          // Fallback — no muscle data
          <div style={{ position: 'relative', width: PANEL_WIDTH, height: PANEL_HEIGHT }}>
            <img
              src={view === 'front' ? WGER_BODY_FRONT : WGER_BODY_BACK}
              alt="body"
              draggable={false}
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        )}
      </div>

      {/* Muscle name tags */}
      {(allPrimaryNames.length > 0 || allSecondaryNames.length > 0) && (
        <div className="flex flex-wrap gap-2 justify-center">
          {allPrimaryNames.map(name => (
            <span key={name} className="text-xs px-3 py-1 bg-red-100 text-red-700 rounded-full font-semibold">{getMuscleLabel(name)}</span>
          ))}
          {allSecondaryNames.map(name => (
            <span key={name} className="text-xs px-3 py-1 bg-orange-100 text-orange-700 rounded-full">{getMuscleLabel(name)}</span>
          ))}
        </div>
      )}

      {/* Legend */}
      <div className="flex gap-4 justify-center">
        <div className="flex items-center gap-1.5">
          <div className="w-3 h-3 rounded-sm bg-red-500" />
          <span className="text-xs text-muted-foreground">{t.primary || 'Primary'}</span>
        </div>
        {musclesSecondary.length > 0 && (
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-sm bg-orange-400" />
            <span className="text-xs text-muted-foreground">{t.secondary || 'Secondary'}</span>
          </div>
        )}
      </div>

    </div>
  );
}
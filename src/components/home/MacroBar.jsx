import React from 'react';
import { useLanguage } from '@/lib/LanguageContext';

const MACROS = {
  protein: {
    stroke: '#3b82f6',
    labelKey: 'proteinLabel',
    imgSrc: 'https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/3fdf62d4e_xteakkkk.jpg',
    lightBg: '#eff6ff', lightBorder: '#bfdbfe', lightText: '#1d4ed8',
    darkBg: 'rgba(29,78,216,0.15)', darkBorder: 'rgba(29,78,216,0.4)', darkText: '#93c5fd',
    ringTrackLight: '#bfdbfe', ringTrackDark: 'rgba(29,78,216,0.4)',
  },
  carbs: {
    stroke: '#f59e0b',
    labelKey: 'carbsLabelMacro',
    imgSrc: 'https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/72da02e4c_wheat.PNG',
    lightBg: '#fffbeb', lightBorder: '#fde68a', lightText: '#b45309',
    darkBg: 'rgba(180,83,9,0.15)', darkBorder: 'rgba(180,83,9,0.4)', darkText: '#fcd34d',
    ringTrackLight: '#fde68a', ringTrackDark: 'rgba(180,83,9,0.4)',
  },
  fat: {
    stroke: '#ef4444',
    labelKey: 'fatLabelMacro',
    imgSrc: 'https://media.base44.com/images/public/69bd44f5e9eba50a179dd1db/d43743b39_avocadoooo.PNG',
    lightBg: '#fef2f2', lightBorder: '#fecaca', lightText: '#b91c1c',
    darkBg: 'rgba(185,28,28,0.15)', darkBorder: 'rgba(185,28,28,0.4)', darkText: '#fca5a5',
    ringTrackLight: '#fecaca', ringTrackDark: 'rgba(185,28,28,0.4)',
  },
};

function MacroCard({ macroKey, current, target }) {
  const { t } = useLanguage();
  const m = MACROS[macroKey];
  const size = 60;
  const strokeWidth = 5;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = target > 0 ? Math.min(current / target, 1) : 0;
  const offset = circumference * (1 - percent);

  return (
    <>
      <style>{`
        .macro-${macroKey} {
          background: ${m.lightBg};
          border: 1px solid ${m.lightBorder};
        }
        .macro-${macroKey} .macro-label { color: ${m.lightText}; }
        .macro-${macroKey} .macro-sub   { color: ${m.lightText}; }
        .macro-${macroKey} .macro-track { stroke: ${m.ringTrackLight}; }
        .macro-${macroKey} .macro-img   { mix-blend-mode: multiply; filter: none; }

        .dark .macro-${macroKey} {
          background: ${m.darkBg};
          border-color: ${m.darkBorder};
        }
        .dark .macro-${macroKey} .macro-label { color: ${m.darkText}; }
        .dark .macro-${macroKey} .macro-sub   { color: ${m.darkText}; }
        .dark .macro-${macroKey} .macro-track { stroke: ${m.darkBorder}; }
        .dark .macro-${macroKey} .macro-img   { mix-blend-mode: screen; filter: invert(1); }
      `}</style>
      <div className={`macro-${macroKey} flex flex-col items-center gap-1.5 flex-1 rounded-2xl py-3 px-1`}>
        {/* Icon + label */}
        <div className="flex items-center gap-1">
          <img
            src={m.imgSrc}
            width="18"
            height="18"
            className="macro-img"
            style={{ objectFit: 'contain' }}
          />
          <span className="macro-label text-[10px] font-bold">{t[m.labelKey]}</span>
        </div>

        {/* Ring */}
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
            <circle
              cx={size / 2} cy={size / 2} r={radius}
              fill="none" className="macro-track" strokeWidth={strokeWidth}
            />
            <circle
              cx={size / 2} cy={size / 2} r={radius}
              fill="none" stroke={m.stroke} strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-sm font-bold leading-none" style={{ color: m.stroke }}>{current}</span>
            <span className="macro-sub text-[9px] font-medium leading-none mt-0.5" style={{ opacity: 0.7 }}>/{target}g</span>
          </div>
        </div>
      </div>
    </>
  );
}

export default function MacroBar({ proteinCurrent, proteinTarget, carbsCurrent, carbsTarget, fatCurrent, fatTarget }) {
  return (
    <div className="flex items-stretch gap-2 w-full">
      <MacroCard macroKey="protein" current={proteinCurrent} target={proteinTarget} />
      <MacroCard macroKey="carbs"   current={carbsCurrent}   target={carbsTarget} />
      <MacroCard macroKey="fat"     current={fatCurrent}     target={fatTarget} />
    </div>
  );
}
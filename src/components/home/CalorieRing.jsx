import React from 'react';

export default function CalorieRing({ consumed, target, size = 160 }) {
  const radius = (size - 16) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(consumed / target, 1);
  const offset = circumference * (1 - progress);
  const remaining = Math.max(target - consumed, 0);

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="hsl(var(--muted))" strokeWidth="10" />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
          stroke="hsl(var(--accent))" strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" className="transition-all duration-700 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tracking-tight">{remaining}</span>
        <span className="text-xs text-muted-foreground font-medium">kcal left</span>
      </div>
    </div>
  );
}
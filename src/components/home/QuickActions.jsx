import React from 'react';
import { Link } from 'react-router-dom';
import { Utensils, Dumbbell, Droplets, Scale, MessageCircle, Activity } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export default function QuickActions() {
  const { t } = useLanguage();

  const actions = [
    { icon: Utensils, label: t.logFood, path: '/nutrition', color: 'bg-chart-2/10 text-chart-2' },
    { icon: Dumbbell, label: t.logWorkout, path: '/workouts', color: 'bg-chart-1/10 text-chart-1' },
    { icon: Scale, label: t.viewProgress, path: '/progress', color: 'bg-chart-5/10 text-chart-5' },
    { icon: MessageCircle, label: t.aiCoach, path: '/ai-chat', color: 'bg-chart-3/10 text-chart-3' },
    { icon: Activity, label: t.logSport, path: '/sport-tracking', color: 'bg-chart-4/10 text-chart-4' },
  ];

  return (
    <div className="flex gap-3 overflow-x-auto pb-1 -mx-1 px-1">
      {actions.map(({ icon: Icon, label, path, color }) => (
        <Link key={label} to={path}
          className="flex flex-col items-center gap-1.5 min-w-[64px]">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color} transition-transform active:scale-95`}>
            <Icon className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-medium text-muted-foreground">{label}</span>
        </Link>
      ))}
    </div>
  );
}
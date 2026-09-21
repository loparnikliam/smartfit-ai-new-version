import React, { useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';
import { format, subDays } from 'date-fns';
import { TrendingDown, TrendingUp, Minus, Pencil, Check, X, Trash2 } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQueryClient } from '@tanstack/react-query';
import { kgToLbs, weightUnit } from '@/lib/fitness-utils';
import { useLanguage } from '@/lib/LanguageContext';

const PERIODS = [
  { key: '30d', label: '30D', days: 30 },
  { key: '90d', label: '90D', days: 90 },
  { key: '6m', label: '6M', days: 180 },
  { key: 'all', label: 'ALL', days: null },
];

function getWeightAtDaysAgo(logs, days) {
  if (!logs.length) return null;
  const cutoff = days ? subDays(new Date(), days) : null;
  const filtered = cutoff ? logs.filter(l => new Date(l.date) >= cutoff) : logs;
  if (!filtered.length) return null;
  const sorted = [...filtered].sort((a, b) => new Date(a.date) - new Date(b.date));
  return sorted[0].weight;
}

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-foreground text-background px-3 py-2 rounded-xl text-xs shadow-lg">
      <p className="font-bold text-sm">{payload[0].value} {unit}</p>
      <p className="opacity-70">{label}</p>
    </div>
  );
};

function WeightHistoryList({ weightLogs, onUpdated, isImperial, wUnit }) {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const toDisplay = (kg) => isImperial ? Math.round(kgToLbs(kg) * 10) / 10 : kg;

  const sorted = [...weightLogs].sort((a, b) => new Date(b.created_date) - new Date(a.created_date));

  const startEdit = (log) => {
    setEditingId(log.id);
    setEditValue(String(toDisplay(log.weight)));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const saveEdit = async (log) => {
    if (!editValue || isNaN(Number(editValue))) return;
    setSaving(true);
    const weightKg = isImperial ? Math.round(Number(editValue) * 0.453592 * 10) / 10 : Number(editValue);
    await base44.entities.WeightLog.update(log.id, { weight: weightKg });
    queryClient.invalidateQueries({ queryKey: ['weightLogs'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    setEditingId(null);
    setEditValue('');
    setSaving(false);
    onUpdated?.();
  };

  const deleteLog = async (log) => {
    setDeletingId(log.id);
    await base44.entities.WeightLog.delete(log.id);
    queryClient.invalidateQueries({ queryKey: ['weightLogs'] });
    queryClient.invalidateQueries({ queryKey: ['userProfile'] });
    setDeletingId(null);
  };

  if (!sorted.length) {
    return (
      <div className="h-48 flex flex-col items-center justify-center text-center gap-2">
        <p className="text-3xl">⚖️</p>
        <p className="text-sm text-muted-foreground">{t.noWeightLogs}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 mt-2">
      {sorted.map((log) => (
      <div key={log.id} className="flex items-center justify-between bg-muted rounded-xl px-4 py-3">
      <div>
        <p className="font-semibold text-sm">{toDisplay(log.weight)} {wUnit}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {format(new Date(log.date), 'EEE, MMM d yyyy')}
            </p>
          </div>
          {editingId === log.id ? (
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                className="w-20 h-8 rounded-lg border border-border bg-background px-2 text-sm text-center font-semibold"
                autoFocus
              />
              <button
                onClick={() => saveEdit(log)}
                disabled={saving}
                className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center"
              >
                <Check className="h-4 w-4 text-white" />
              </button>
              <button
                onClick={cancelEdit}
                className="w-8 h-8 rounded-lg bg-muted border border-border flex items-center justify-center"
              >
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <button
                onClick={() => startEdit(log)}
                className="w-8 h-8 rounded-lg bg-background border border-border flex items-center justify-center"
              >
                <Pencil className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
              <button
                onClick={() => deleteLog(log)}
                disabled={deletingId === log.id}
                className="w-8 h-8 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center"
              >
                <Trash2 className="h-3.5 w-3.5 text-red-400" />
              </button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function WeightProgressChart({ weightLogs = [], profile }) {
  const { t } = useLanguage();
  const [period, setPeriod] = useState('all');
  const [tab, setTab] = useState('chart');
  const isImperial = profile?.units === 'imperial';
  const wUnit = weightUnit(profile?.units);

  // Helper: convert stored kg value to display value
  const toDisplay = (kg) => kg ? (isImperial ? Math.round(kgToLbs(kg) * 10) / 10 : kg) : kg;

  // Sort all logs by when they were created (chronological order of logging)
  const sortedLogs = [...weightLogs].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));

  const selectedPeriod = PERIODS.find(p => p.key === period);
  const cutoff = selectedPeriod?.days ? subDays(new Date(), selectedPeriod.days) : null;
  const filtered = cutoff ? sortedLogs.filter(l => new Date(l.date) >= cutoff) : sortedLogs;

  // Build chart data: date on X-axis, weight on Y-axis (converted to display units)
  const chartData = filtered.map(l => ({
    date: format(new Date(l.date), 'MMM d'),
    weight: toDisplay(l.weight),
  }));

  // If starting_weight exists, prepend it as the first point
  if (profile?.starting_weight) {
    const startLabel = 'Start';
    const dispStart = toDisplay(profile.starting_weight);
    if (chartData.length === 0) {
      chartData.push({ date: startLabel, weight: dispStart });
    } else if (chartData[0]?.weight !== dispStart) {
      chartData.unshift({ date: startLabel, weight: dispStart });
    }
  }

  const latestWeight = toDisplay(sortedLogs[sortedLogs.length - 1]?.weight);
  const beforeWeight = toDisplay(profile?.starting_weight || sortedLogs[0]?.weight);
  const goalWeight = toDisplay(profile?.goal_weight) || null;

  const goalPct = beforeWeight && latestWeight && goalWeight && beforeWeight !== goalWeight
    ? Math.round(Math.max(0, Math.min(100, (Math.abs(latestWeight - beforeWeight) / Math.abs(goalWeight - beforeWeight)) * 100)))
    : null;

  const yVals = chartData.map(d => d.weight).filter(Boolean);
  const allVals = goalWeight ? [...yVals, goalWeight] : yVals;
  const yMin = allVals.length ? Math.floor(Math.min(...allVals)) - 1 : 'auto';
  const yMax = allVals.length ? Math.ceil(Math.max(...allVals)) + 1 : 'auto';

  return (
    <div className="space-y-3">
      <div className="bg-card border border-border rounded-2xl p-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">{t.weightProgressTitle}</h2>
          <span className="text-sm bg-muted px-4 py-1.5 rounded-full flex items-center gap-1.5">
            <svg width="14" height="14" viewBox="0 0 100 100" fill="#ef4444">
              <rect x="20" y="8" width="6" height="84" rx="3"/>
              <rect x="10" y="88" width="26" height="8" rx="4"/>
              <circle cx="23" cy="11" r="5"/>
              <path d="M26 16 C26 16 52 12 70 20 C70 20 64 28 70 40 C70 40 46 34 26 42 Z"/>
            </svg>
            <span className="font-bold">{goalPct ?? 0}%</span>
            <span className="text-muted-foreground font-normal">{t.ofGoal}</span>
          </span>
        </div>

        {/* Before / Current / Goal pills */}
        {(beforeWeight || latestWeight || goalWeight) && (
          <div className="flex items-stretch gap-2 mb-4">
            {beforeWeight && (
              <div className="flex-1 bg-muted rounded-xl px-3 py-2.5 text-center">
                <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide">{t.before}</p>
                <p className="text-lg font-bold mt-0.5">{beforeWeight}</p>
                <p className="text-[10px] text-muted-foreground">{wUnit}</p>
              </div>
            )}
            {latestWeight && (
              <div className="flex-1 bg-foreground text-background rounded-xl px-3 py-2.5 text-center">
                <p className="text-[10px] opacity-60 font-medium uppercase tracking-wide">{t.current}</p>
                <p className="text-lg font-bold mt-0.5">{latestWeight}</p>
                <p className="text-[10px] opacity-60">{wUnit}</p>
              </div>
            )}
            {goalWeight && (
              <div className="flex-1 bg-accent/10 border border-accent/30 rounded-xl px-3 py-2.5 text-center">
                <p className="text-[10px] text-accent font-medium uppercase tracking-wide">{t.goal}</p>
                <p className="text-lg font-bold text-accent mt-0.5">{goalWeight}</p>
                <p className="text-[10px] text-accent/70">{wUnit}</p>
              </div>
            )}
          </div>
        )}

        {/* Chart / History tabs */}
        <div className="flex gap-1 bg-muted rounded-full p-1 mb-4">
          {[
            { key: 'chart', label: t.chart },
            { key: 'history', label: t.history },
          ].map(tabItem => (
            <button
              key={tabItem.key}
              onClick={() => setTab(tabItem.key)}
              className={`flex-1 py-2 rounded-full text-xs capitalize transition-all ${
                tab === tabItem.key ? 'bg-background shadow-sm text-foreground font-bold' : 'text-muted-foreground font-medium'
              }`}
            >
              {tabItem.key === 'chart' ? (
                <span className="flex items-center justify-center gap-1">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>
                  {tabItem.label}
                </span>
              ) : (
                <span className="flex items-center justify-center gap-1">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
                  {tabItem.label}
                </span>
              )}
            </button>
          ))}
        </div>

        {tab === 'chart' ? (
          <>
            {chartData.length < 2 && !profile?.starting_weight ? (
              <div className="h-48 flex flex-col items-center justify-center text-center gap-2">
                <p className="text-3xl">⚖️</p>
                <p className="text-sm text-muted-foreground">{t.logWeightToSeeProgress}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: -10, bottom: 0 }}>
                  <CartesianGrid horizontal={true} vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.8} />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    tickLine={false}
                    axisLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    domain={[yMin, yMax]}
                    tick={{ fontSize: 12, fill: 'hsl(var(--foreground))', fontWeight: 400 }}
                    tickLine={false}
                    axisLine={false}
                    width={32}
                    tickFormatter={v => `${v}`}
                  />
                  <Tooltip content={<CustomTooltip unit={wUnit} />} />
                  {goalWeight && (
                    <ReferenceLine
                      y={goalWeight}
                      stroke="#f97316"
                      strokeDasharray="6 4"
                      strokeWidth={2}
                    />
                  )}
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#3b82f6', strokeWidth: 0 }}
                    activeDot={{ r: 5, fill: '#3b82f6', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}

            {/* Period selector */}
            <div className="flex gap-1 mt-4 bg-muted rounded-full p-1">
              {PERIODS.map(p => (
                <button
                  key={p.key}
                  onClick={() => setPeriod(p.key)}
                  className={`flex-1 py-2 rounded-full text-xs transition-all ${
                    period === p.key
                      ? 'bg-background shadow-sm text-foreground font-bold'
                      : 'text-muted-foreground font-medium'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </>
        ) : (
          <WeightHistoryList weightLogs={weightLogs} isImperial={isImperial} wUnit={wUnit} />
        )}
      </div>

      {/* Weight Changes */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <h2 className="font-bold text-base mb-3">{t.weightChanges}</h2>
        <div className="space-y-3">
          {[
            { labelKey: 'day7', days: 7 },
            { labelKey: 'day14', days: 14 },
            { labelKey: 'day30', days: 30 },
            { labelKey: 'day90', days: 90 },
            { labelKey: 'allTime', days: null },
          ].map(({ labelKey, days }) => {
            const label = t[labelKey];
            const now = latestWeight;
            // For the period baseline: find the oldest log within the window,
            // or fall back to starting_weight if no older log exists in the window.
            let past;
            const startingWeight = toDisplay(profile?.starting_weight || sortedLogs[0]?.weight);

            if (!days) {
              // All Time: always use starting_weight as baseline
              past = startingWeight;
            } else {
              const cutoffDate = subDays(new Date(), days);
              // Logs that are OLDER than the cutoff (i.e. before the window)
              const logsBeforeWindow = sortedLogs.filter(l => new Date(l.date) < cutoffDate);
              // Logs strictly inside the window
              const logsInWindow = sortedLogs.filter(l => new Date(l.date) >= cutoffDate);

              if (logsBeforeWindow.length > 0) {
                // Use the most recent log before the window as the starting point
                past = toDisplay(logsBeforeWindow[logsBeforeWindow.length - 1].weight);
              } else if (logsInWindow.length > 1) {
                // All logs are within the window — use the oldest one as baseline
                past = toDisplay(logsInWindow[0].weight);
              } else {
                // Only one log or no older reference — use starting_weight
                past = startingWeight;
              }
            }
            // Don't show diff if past === now (same value, no change to report)
            const diff = now && past && now !== past ? Math.round((now - past) * 10) / 10 : null;
            const isLoss = diff !== null && diff < 0;
            const isGain = diff !== null && diff > 0;

            return (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground w-14">{label}</span>
                <div className="w-10 h-5 bg-muted rounded overflow-hidden flex-shrink-0">
                  {diff !== null && diff !== 0 ? (
                    <div
                      className={`h-full transition-all ${isLoss ? 'bg-emerald-400' : 'bg-red-400'}`}
                      style={{ width: `${Math.min(Math.abs(diff) * 10, 100)}%` }}
                    />
                  ) : (
                    <div className="h-full w-full bg-muted" />
                  )}
                </div>
                <span className="text-sm font-bold w-16">
                  {diff === null ? '—' : `${diff > 0 ? '+' : ''}${diff} ${wUnit}`}
                </span>
                <div className={`flex items-center gap-1 text-xs font-medium ${
                  isLoss ? 'text-emerald-500' : isGain ? 'text-red-500' : 'text-muted-foreground'
                }`}>
                  {isLoss ? <TrendingDown className="h-3 w-3" /> : isGain ? <TrendingUp className="h-3 w-3" /> : <Minus className="h-3 w-3" />}
                  {isLoss ? t.lost : isGain ? t.gained : t.noChange}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
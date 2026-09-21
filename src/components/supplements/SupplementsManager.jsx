import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronDown, ChevronUp, X, Check, Bell, Trash2 } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';
import { EI } from '@/lib/emoji-images.jsx';

const BASIC_SUPPLEMENTS = [
  { name: 'Creatine Monohydrate', doseKey: 'dose5gPerDay',         img: EI.muscle },
  { name: 'Whey Protein',         doseKey: 'dose2550gPostWorkout', img: EI.milk },
  { name: 'Omega-3',              doseKey: 'dose13gPerDay',        img: EI.omega3 },
  { name: 'Magnesium',            doseKey: 'dose200400mgPerDay',   img: EI.stone },
  { name: 'Vitamin D3',           doseKey: 'dose10004000IUPerDay', img: EI.sun },
];

const ADVANCED_SUPPLEMENTS = [
  { name: 'Multivitamin',      doseKey: 'dose1TabletPerDay',       img: EI.pill },
  { name: 'Zinc',              doseKey: 'dose811mgPerDay',         img: EI.dot },
  { name: 'Vitamin B Complex', doseKey: 'dose1TabletPerDay',       img: EI.herb },
  { name: 'Ashwagandha',       doseKey: 'dose300600mgPerDay',      img: EI.cherry },
  { name: 'BCAA',              doseKey: 'dose510gAroundWorkouts',  img: EI.lightning },
  { name: 'EAA',               doseKey: 'dose1015gAroundWorkouts', img: EI.battery },
  { name: 'Glutamine',         doseKey: 'dose5gPostWorkout',       img: EI.testTube },
  { name: 'Collagen',          doseKey: 'dose1015gPerDay',         img: EI.sparkle },
  { name: 'Calcium',           doseKey: 'dose5001000mgPerDay',     img: EI.bone },
  { name: 'Iron',              doseKey: 'dose818mgPerDay',         img: EI.bloodDrop },
  { name: 'Fiber Supplement',  doseKey: 'dose510gPerDay',          img: EI.wheat },
];

const WEEKDAYS = [
  { label: 'S', value: 0 },
  { label: 'M', value: 1 },
  { label: 'T', value: 2 },
  { label: 'W', value: 3 },
  { label: 'T', value: 4 },
  { label: 'F', value: 5 },
  { label: 'S', value: 6 },
];

function ReminderForm({ supplement, onSave, onCancel, t }) {
  const [time, setTime] = useState('08:00');
  const [frequency, setFrequency] = useState('daily');
  const [selectedDays, setSelectedDays] = useState([1]); // Mon default
  const [dayOfMonth, setDayOfMonth] = useState(1);

  const toggleDay = (day) => {
    setSelectedDays(prev =>
      prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const freqLabels = { daily: t.daily || 'Daily', weekly: t.weekly || 'Weekly', monthly: t.monthly || 'Monthly', custom: t.custom || 'Custom' };

  const handleSave = () => {
    onSave({
      frequency_type: frequency,
      reminder_time: time,
      selected_days: (frequency === 'weekly' || frequency === 'custom') ? selectedDays : undefined,
      day_of_month: frequency === 'monthly' ? dayOfMonth : undefined,
    });
  };

  return (
    <div className="mt-3 p-3 bg-emerald-50 rounded-xl border border-emerald-200 space-y-3">
      <p className="text-sm font-semibold text-emerald-800">{t.setReminderFor || 'Set reminder for'} {supplement.name}</p>

      {/* Time */}
      <div>
        <label className="text-xs text-muted-foreground block mb-1">{t.timeLabel || 'Time'}</label>
        <input
          type="time"
          value={time}
          onChange={e => setTime(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </div>

      {/* Frequency type */}
      <div>
        <label className="text-xs text-muted-foreground block mb-1">{t.frequencyLabel || 'Frequency'}</label>
        <div className="flex gap-2 flex-wrap">
          {['daily', 'weekly', 'monthly', 'custom'].map(f => (
            <button key={f} onClick={() => setFrequency(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${frequency === f ? 'bg-emerald-600 text-white' : 'bg-background border border-border text-muted-foreground'}`}>
              {freqLabels[f]}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly / Custom: day picker */}
      {(frequency === 'weekly' || frequency === 'custom') && (
        <div>
          <label className="text-xs text-muted-foreground block mb-2">Select days</label>
          <div className="flex gap-1.5">
            {WEEKDAYS.map((d, i) => (
              <button
                key={i}
                onClick={() => toggleDay(d.value)}
                className={`w-9 h-9 rounded-full text-xs font-bold transition-colors ${
                  selectedDays.includes(d.value)
                    ? 'bg-emerald-600 text-white'
                    : 'bg-background border border-border text-muted-foreground'
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Monthly: day of month */}
      {frequency === 'monthly' && (
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Day of month</label>
          <input
            type="number"
            min={1}
            max={31}
            value={dayOfMonth}
            onChange={e => setDayOfMonth(Math.min(31, Math.max(1, Number(e.target.value))))}
            className="w-24 h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-1 focus:ring-emerald-400"
          />
        </div>
      )}

      <div className="flex gap-2">
        <button onClick={handleSave}
          className="flex-1 h-9 bg-emerald-600 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-1.5">
          <Check className="h-3.5 w-3.5" /> {t.saveReminder || 'Save Reminder'}
        </button>
        <button onClick={onCancel}
          className="w-9 h-9 border border-border rounded-xl flex items-center justify-center">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}

function getDose(supp, t) {
  if (supp.doseKey && t[supp.doseKey]) return t[supp.doseKey];
  return supp.dose || supp.doseKey || '';
}

export default function SupplementsManager({ onClose }) {
  const queryClient = useQueryClient();
  const { t } = useLanguage();
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [settingReminder, setSettingReminder] = useState(null);

  const { data: logs = [] } = useQuery({
    queryKey: ['supplementLogs'],
    queryFn: () => base44.entities.SupplementLog.list(),
  });

  const addSupplement = useMutation({
    mutationFn: (data) => base44.entities.SupplementLog.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['supplementLogs'] }),
  });

  const deleteSupplement = useMutation({
    mutationFn: (id) => base44.entities.SupplementLog.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['supplementLogs'] }),
  });

  const activeNames = new Set(logs.filter(l => l.active).map(l => l.name));

  const handleSelect = (supplement) => {
    if (activeNames.has(supplement.name)) return;
    setSettingReminder(supplement);
  };

  const handleSaveReminder = async ({ frequency_type, reminder_time, selected_days, day_of_month }) => {
    await addSupplement.mutateAsync({
      name: settingReminder.name,
      dose: getDose(settingReminder, t),
      frequency_type,
      reminder_time,
      selected_days: selected_days || [],
      day_of_month: day_of_month || null,
      notification_ready: true,
      active: true,
    });
    setSettingReminder(null);
  };

  const allSupplements = [...BASIC_SUPPLEMENTS, ...(showAdvanced ? ADVANCED_SUPPLEMENTS : [])];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end justify-center" onClick={onClose}>
      <div className="bg-background w-full max-w-lg rounded-t-3xl h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-background px-5 pt-5 pb-3 border-b border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{t.manageSupplemets}</h2>
            <button onClick={onClose} className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
              <X className="h-4 w-4" />
            </button>
          </div>
          {logs.length > 0 && (
            <p className="text-xs text-muted-foreground mt-1">{logs.length} {t.activeSupplements}</p>
          )}
        </div>

        <div className="px-5 py-4 pb-10 space-y-4">
          {logs.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t.yourSupplements}</p>
              <div className="space-y-2">
                {logs.map(log => (
                  <div key={log.id} className="bg-emerald-50 border border-emerald-200 rounded-xl p-3 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold">{log.name}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Bell className="h-3 w-3 text-emerald-600" />
                        <span className="text-xs text-emerald-700">
                          {log.reminder_time} · {(() => {
                            const ft = log.frequency_type || log.frequency || 'daily';
                            if (ft === 'weekly' || ft === 'custom') {
                              const dayNames = ['Su','Mo','Tu','We','Th','Fr','Sa'];
                              const days = (log.selected_days || []).map(d => dayNames[d]).join(', ');
                              return `${ft} · ${days || '—'}`;
                            }
                            if (ft === 'monthly') return `Monthly · day ${log.day_of_month || '—'}`;
                            return ft;
                          })()}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">{log.dose}</p>
                    </div>
                    <button onClick={() => deleteSupplement.mutate(log.id)}
                      className="text-muted-foreground hover:text-destructive p-1.5 transition-colors">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {logs.length > 0 ? t.addMore : t.chooseSupplements}
            </p>
            <div className="space-y-2">
              {allSupplements.map(supp => {
                const isActive = activeNames.has(supp.name);
                const isSettingThis = settingReminder?.name === supp.name;
                return (
                  <div key={supp.name}>
                    <button
                      onClick={() => !isActive && handleSelect(supp)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                        isActive
                          ? 'bg-emerald-50 border-emerald-300 opacity-60'
                          : 'bg-card border-border hover:border-emerald-300 active:scale-[0.99]'
                      }`}>
                      <img src={supp.img} alt={supp.name} className="w-8 h-8 object-contain rounded-lg flex-shrink-0" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{supp.name}</p>
                        <p className="text-xs text-muted-foreground">{getDose(supp, t)}</p>
                      </div>
                      {isActive ? (
                        <Check className="h-4 w-4 text-emerald-600 flex-shrink-0" />
                      ) : (
                        <span className="text-xs text-emerald-600 font-medium flex-shrink-0">+ {t.addMore || 'Add'}</span>
                      )}
                    </button>
                    {isSettingThis && (
                      <ReminderForm
                        supplement={supp}
                        onSave={handleSaveReminder}
                        onCancel={() => setSettingReminder(null)}
                        t={t}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setShowAdvanced(v => !v)}
              className="w-full mt-3 py-3 border border-dashed border-border rounded-xl flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
              {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              {showAdvanced ? t.showLess : t.showMoreSupplements}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
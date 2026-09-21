import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown, ChevronUp, Bell, Trash2, Check, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLanguage } from '@/lib/LanguageContext';
import { EI } from '@/lib/emoji-images.jsx';

const BASIC_SUPPLEMENTS = [
  { name: 'Creatine Monohydrate', nameKey: 'suppCreatine',    doseKey: 'dose5gPerDay',         img: EI.muscle },
  { name: 'Whey Protein',         nameKey: 'suppWhey',        doseKey: 'dose2550gPostWorkout', img: EI.milk },
  { name: 'Omega-3',              nameKey: 'suppOmega3',      doseKey: 'dose13gPerDay',        img: EI.omega3 },
  { name: 'Magnesium',            nameKey: 'suppMagnesium',   doseKey: 'dose200400mgPerDay',   img: EI.stone },
  { name: 'Vitamin D3',           nameKey: 'suppVitaminD3',   doseKey: 'dose10004000IUPerDay', img: EI.sun },
];

const ADVANCED_SUPPLEMENTS = [
  { name: 'Multivitamin',      nameKey: 'suppMultivitamin',   doseKey: 'dose1TabletPerDay',       img: EI.pill },
  { name: 'Zinc',              nameKey: 'suppZinc',           doseKey: 'dose811mgPerDay',         img: EI.dot },
  { name: 'Vitamin B Complex', nameKey: 'suppVitaminB',       doseKey: 'dose1TabletPerDay',       img: EI.herb },
  { name: 'Ashwagandha',       nameKey: 'suppAshwagandha',    doseKey: 'dose300600mgPerDay',      img: EI.cherry },
  { name: 'BCAA',              nameKey: 'suppBCAA',           doseKey: 'dose510gAroundWorkouts',  img: EI.lightning },
  { name: 'EAA',               nameKey: 'suppEAA',            doseKey: 'dose1015gAroundWorkouts', img: EI.battery },
  { name: 'Glutamine',         nameKey: 'suppGlutamine',      doseKey: 'dose5gPostWorkout',       img: EI.testTube },
  { name: 'Collagen',          nameKey: 'suppCollagen',       doseKey: 'dose1015gPerDay',         img: EI.sparkle },
  { name: 'Calcium',           nameKey: 'suppCalcium',        doseKey: 'dose5001000mgPerDay',     img: EI.bone },
  { name: 'Iron',              nameKey: 'suppIron',           doseKey: 'dose818mgPerDay',         img: EI.bloodDrop },
  { name: 'Fiber Supplement',  nameKey: 'suppFiber',          doseKey: 'dose510gPerDay',          img: EI.wheat },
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
  const [selectedDays, setSelectedDays] = useState([1]);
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

      <div>
        <label className="text-xs text-muted-foreground block mb-1">{t.timeLabel || 'Time'}</label>
        <input
          type="time"
          value={time}
          onChange={e => setTime(e.target.value)}
          className="w-full h-9 px-3 rounded-lg border border-border text-sm bg-background focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </div>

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
        <button onClick={onCancel} className="w-9 h-9 border border-border rounded-xl flex items-center justify-center">
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}

export default function ProfileSupplements() {
  const navigate = useNavigate();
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
      dose: (settingReminder.doseKey && t[settingReminder.doseKey]) ? t[settingReminder.doseKey] : settingReminder.dose,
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
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border sticky top-0 bg-background z-10"
        style={{ paddingTop: `calc(env(safe-area-inset-top) + 1.5rem)` }}>
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">{t.yourSupplements || 'Supplements'}</h1>
      </div>

      <div className="px-5 py-4 pb-20 space-y-4 max-w-lg mx-auto">
        {logs.length > 0 && (
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">{t.yourSupplements || 'Your Supplements'}</p>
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
                  <button onClick={() => deleteSupplement.mutate(log.id)} className="text-muted-foreground hover:text-destructive p-1.5 transition-colors">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {logs.length > 0 ? (t.addMore || 'Add More') : (t.chooseSupplements || 'Choose Supplements')}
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
                      isActive ? 'bg-emerald-50 border-emerald-300 opacity-60' : 'bg-card border-border hover:border-emerald-300 active:scale-[0.99]'
                    }`}>
                    <img src={supp.img} alt={supp.name} className="w-8 h-8 object-contain rounded-lg flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{(supp.nameKey && t[supp.nameKey]) ? t[supp.nameKey] : supp.name}</p>
                      <p className="text-xs text-muted-foreground">{(supp.doseKey && t[supp.doseKey]) ? t[supp.doseKey] : supp.dose}</p>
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

          <button onClick={() => setShowAdvanced(v => !v)}
            className="w-full mt-3 py-3 border border-dashed border-border rounded-xl flex items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
            {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
            {showAdvanced ? (t.showLess || 'Show less') : (t.showMoreSupplements || 'Show more supplements')}
          </button>
        </div>
      </div>
    </div>
  );
}
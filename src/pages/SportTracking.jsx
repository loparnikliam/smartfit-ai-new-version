import React, { useState } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getToday } from '@/lib/fitness-utils';
import { Search, ArrowLeft, Flame, Clock, CheckCircle, Crown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { EI } from '@/lib/emoji-images.jsx';
import PaywallModal from '@/components/profile/PaywallModal';
import { useFreemiumLimits } from '@/hooks/useFreemiumLimits';

const SPORTS = [
  { name: 'Basketball',       img: EI.basketball,       met: { low: 4.5, mid: 6.5, high: 8.0 } },
  { name: 'Football (Soccer)',img: EI.soccer,            met: { low: 5.0, mid: 7.0, high: 10.0 } },
  { name: 'American Football',img: EI.americanFootball,  met: { low: 4.0, mid: 6.0, high: 8.5 } },
  { name: 'Handball',         img: EI.handball,          met: { low: 5.0, mid: 8.0, high: 12.0 } },
  { name: 'Swimming',         img: EI.swimming,          met: { low: 4.0, mid: 6.0, high: 9.5 } },
  { name: 'Water Polo',       img: EI.waterPolo,         met: { low: 6.0, mid: 8.0, high: 10.0 } },
  { name: 'Pilates',          img: EI.pilates,           met: { low: 2.5, mid: 3.5, high: 4.5 } },
  { name: 'Golf',             img: EI.golf,              met: { low: 2.5, mid: 3.5, high: 4.5 } },
  { name: 'Tennis',           img: EI.tennis,            met: { low: 4.5, mid: 6.5, high: 8.5 } },
  { name: 'Volleyball',       img: EI.volleyball,        met: { low: 3.0, mid: 5.0, high: 7.0 } },
  { name: 'Badminton',        img: EI.badminton,         met: { low: 4.5, mid: 5.5, high: 7.0 } },
  { name: 'Table Tennis',     img: EI.tableTennis,       met: { low: 3.0, mid: 4.0, high: 5.0 } },
  { name: 'Baseball',         img: EI.baseball,          met: { low: 3.5, mid: 5.0, high: 6.5 } },
  { name: 'Rugby',            img: EI.rugby,             met: { low: 5.0, mid: 7.5, high: 10.0 } },
  { name: 'Cricket',          img: EI.cricket,           met: { low: 3.5, mid: 5.0, high: 6.5 } },
  { name: 'Boxing',           img: EI.boxing,            met: { low: 6.0, mid: 9.0, high: 12.0 } },
  { name: 'Kickboxing',       img: EI.martialArts,       met: { low: 6.0, mid: 8.5, high: 12.0 } },
  { name: 'Wrestling',        img: EI.muscle,            met: { low: 5.0, mid: 8.0, high: 11.0 } },
  { name: 'Judo',             img: EI.martialArts,       met: { low: 5.0, mid: 7.5, high: 10.0 } },
  { name: 'Cycling',          img: EI.cycling,           met: { low: 4.0, mid: 7.0, high: 11.0 } },
  { name: 'Running',          img: EI.running,           met: { low: 6.0, mid: 9.0, high: 13.5 } },
  { name: 'Hiking',           img: EI.hiking,            met: { low: 3.5, mid: 5.5, high: 7.5 } },
  { name: 'Rowing',           img: EI.rowing,            met: { low: 4.5, mid: 7.0, high: 10.0 } },
  { name: 'Skiing',           img: EI.skiing,            met: { low: 4.0, mid: 6.0, high: 8.0 } },
  { name: 'Snowboarding',     img: EI.snowboarding,      met: { low: 4.0, mid: 5.5, high: 7.5 } },
  { name: 'Ice Hockey',       img: EI.iceHockey,         met: { low: 5.5, mid: 8.0, high: 10.0 } },
  { name: 'Figure Skating',   img: EI.figureSkating,     met: { low: 3.5, mid: 5.5, high: 8.0 } },
  { name: 'Gymnastics',       img: EI.gymnastics,        met: { low: 3.5, mid: 5.0, high: 7.0 } },
  { name: 'Yoga',             img: EI.yoga,              met: { low: 2.0, mid: 3.0, high: 4.0 } },
  { name: 'CrossFit',         img: EI.weightlifter,      met: { low: 6.0, mid: 9.0, high: 13.0 } },
  { name: 'Aerobics',         img: EI.running,           met: { low: 4.0, mid: 6.0, high: 8.0 } },
  { name: 'Jump Rope',        img: EI.jumpRope,          met: { low: 7.0, mid: 10.0, high: 13.0 } },
  { name: 'Rock Climbing',    img: EI.rockClimbing,      met: { low: 5.0, mid: 7.5, high: 11.0 } },
  { name: 'Surfing',          img: EI.surfing,           met: { low: 3.0, mid: 5.0, high: 7.5 } },
  { name: 'Skateboarding',    img: EI.skateboarding,     met: { low: 3.5, mid: 5.0, high: 7.0 } },
  { name: 'Horse Riding',     img: EI.horseRiding,       met: { low: 3.5, mid: 5.0, high: 7.0 } },
  { name: 'Archery',          img: EI.archery,           met: { low: 2.5, mid: 3.5, high: 4.5 } },
  { name: 'Fencing',          img: EI.fencing,           met: { low: 4.0, mid: 6.0, high: 8.0 } },
  { name: 'Triathlon',        img: EI.triathlon,         met: { low: 7.0, mid: 10.0, high: 14.0 } },
  { name: 'Lacrosse',         img: EI.lacrosse,          met: { low: 5.0, mid: 7.0, high: 10.0 } },
  { name: 'Field Hockey',     img: EI.fieldHockey,       met: { low: 5.0, mid: 7.0, high: 9.0 } },
  { name: 'Squash',           img: EI.tennis,            met: { low: 6.0, mid: 9.0, high: 12.0 } },
  { name: 'Racquetball',      img: EI.tennis,            met: { low: 6.0, mid: 8.5, high: 11.0 } },
  { name: 'Dance',            img: EI.dance,             met: { low: 3.0, mid: 5.0, high: 7.5 } },
  { name: 'Zumba',            img: EI.zumba,             met: { low: 4.0, mid: 6.0, high: 8.0 } },
  { name: 'Karate',           img: EI.martialArts,       met: { low: 4.0, mid: 7.0, high: 10.0 } },
  { name: 'Taekwondo',        img: EI.martialArts,       met: { low: 4.0, mid: 7.5, high: 11.0 } },
  { name: 'Softball',         img: EI.softball,          met: { low: 3.5, mid: 5.0, high: 6.5 } },
  { name: 'Frisbee',          img: EI.frisbee,           met: { low: 3.0, mid: 5.0, high: 7.5 } },
  { name: 'Bowling',          img: EI.bowling,           met: { low: 2.5, mid: 3.5, high: 4.5 } },
];

const INTENSITIES = [
  {
    key: 'low',
    labelKey: 'low',
    descKey: 'intensityLow',
    img: EI.greenDot,
    color: 'border-emerald-400 bg-emerald-50',
    selected: 'border-emerald-500 bg-emerald-100',
    badge: 'bg-emerald-100 text-emerald-700',
  },
  {
    key: 'mid',
    labelKey: 'moderate',
    descKey: 'intensityMid',
    img: EI.yellowDot,
    color: 'border-amber-400 bg-amber-50',
    selected: 'border-amber-500 bg-amber-100',
    badge: 'bg-amber-100 text-amber-700',
  },
  {
    key: 'high',
    labelKey: 'high',
    descKey: 'intensityHigh',
    img: EI.flame,
    color: 'border-red-400 bg-red-50',
    selected: 'border-red-500 bg-red-100',
    badge: 'bg-red-100 text-red-700',
  },
];

const QUICK_TIMES = [15, 30, 45, 60];

export default function SportTracking({ embedded = false }) {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const today = getToday();

  const [step, setStep] = useState('sport'); // sport | intensity | duration | summary
  const [search, setSearch] = useState('');
  const [selectedSport, setSelectedSport] = useState(null);
  const [selectedIntensity, setSelectedIntensity] = useState(null);
  const [selectedMinutes, setSelectedMinutes] = useState(null);
  const [showCustomTime, setShowCustomTime] = useState(false);
  const [customHours, setCustomHours] = useState(0);
  const [customMins, setCustomMins] = useState(30);
  const [logged, setLogged] = useState(false);
  const [logging, setLogging] = useState(false);

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const { data: allWorkoutLogs = [] } = useQuery({
    queryKey: ['workoutLogs'],
    queryFn: () => base44.entities.WorkoutLog.list('-date', 100),
  });
  const { data: user } = useQuery({ queryKey: ['currentUser'], queryFn: () => base44.auth.me() });
  const profile = profiles[0];
  const isPremium = profile?.subscription === 'premium' || profile?.subscription === 'trial';
  const { canLogSportThisWeek, weekSportCount } = useFreemiumLimits(user?.email, isPremium);
  const [showPaywall, setShowPaywall] = useState(false);
  const weightKg = profile?.weight || 70;

  // Translate sport name using t key (sport_Basketball -> t.sport_Basketball || 'Basketball')
  const getSportName = (name) => t[`sport_${name.replace(/[^a-zA-Z]/g, '_')}`] || name;

  const filteredSports = SPORTS.filter(s =>
    getSportName(s.name).toLowerCase().includes(search.toLowerCase()) ||
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalMinutes = showCustomTime
    ? customHours * 60 + customMins
    : selectedMinutes;

  const caloriesBurned = selectedSport && selectedIntensity && totalMinutes
    ? Math.round((selectedSport.met[selectedIntensity] * weightKg * (totalMinutes / 60)) * 3.5 / 200 * totalMinutes / totalMinutes * weightKg * selectedSport.met[selectedIntensity] / 60 * totalMinutes)
    : 0;

  // Correct MET formula: calories = MET * weight_kg * hours
  const calcCalories = (sport, intensity, minutes) => {
    if (!sport || !intensity || !minutes) return 0;
    return Math.round(sport.met[intensity] * weightKg * (minutes / 60));
  };

  const finalCalories = calcCalories(selectedSport, selectedIntensity, totalMinutes);

  const handleLog = async () => {
    if (!canLogSportThisWeek(allWorkoutLogs)) {
      setShowPaywall(true);
      return;
    }
    setLogging(true);
    await base44.entities.WorkoutLog.create({
      date: today,
      workout_name: selectedSport.name,
      workout_type: 'sport',
      sport_type: selectedSport.name,
      duration_minutes: totalMinutes,
      calories_burned: finalCalories,
      intensity: selectedIntensity,
      completed: true,
    });
    queryClient.invalidateQueries({ queryKey: ['workoutLogs'] });
    queryClient.invalidateQueries({ queryKey: ['foodLogs'] });
    setLogging(false);
    setLogged(true);
  };

  const resetFlow = () => { setLogged(false); setStep('sport'); setSelectedSport(null); setSelectedIntensity(null); setSelectedMinutes(null); setShowCustomTime(false); };

  // Success screen
  if (logged) {
    return (
      <div className={`${embedded ? '' : 'fixed inset-0 z-50'} bg-background flex flex-col items-center justify-center px-8 text-center`}>
        <div className="w-20 h-20 bg-emerald-100 rounded-3xl flex items-center justify-center mb-6">
          <CheckCircle className="h-10 w-10 text-emerald-500" />
        </div>
        <h1 className="text-2xl font-bold mb-2">{t.activityLogged}</h1>
        <p className="text-muted-foreground mb-2">
          {getSportName(selectedSport.name)} · {totalMinutes} {t.mins}
        </p>
        <div className="flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-2xl px-6 py-3 mb-8">
          <Flame className="h-5 w-5 text-orange-500" />
          <span className="text-xl font-bold text-orange-600">{finalCalories} {t.kcalBurned}</span>
        </div>
        <p className="text-sm text-muted-foreground mb-6">
          {t.loggingAddsCalories} {finalCalories} {t.toAvailableCalories}
        </p>
        <div className="w-full max-w-xs space-y-3">
          {!embedded && (
            <button onClick={() => navigate('/')}
              className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-semibold">
              {t.backToHome}
            </button>
          )}
          <button onClick={resetFlow}
            className="w-full h-14 bg-muted text-foreground rounded-2xl text-base font-semibold">
            {t.logAnotherSport}
          </button>
        </div>
      </div>
    );
  }

  const sportLogsThisWeek = weekSportCount(allWorkoutLogs);

  return (
    <div className="pb-28 max-w-lg mx-auto">
      {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
      {/* Header */}
      <div className="flex items-center gap-3 px-5 pt-4 pb-4">
        {(!embedded || step !== 'sport') && (
          <button onClick={() => step === 'sport' ? navigate(-1) : setStep(step === 'intensity' ? 'sport' : step === 'duration' ? 'intensity' : 'duration')}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center">
            <ArrowLeft className="h-4 w-4" />
          </button>
        )}
        <div>
          {!embedded && <h1 className="text-xl font-bold">{t.logSportTitle}</h1>}
          <p className="text-xs text-muted-foreground">
            {step === 'sport' && t.chooseSport}
            {step === 'intensity' && `${selectedSport?.name} · ${t.chooseIntensity}`}
            {step === 'duration' && t.howLong}
            {step === 'summary' && t.reviewAndLog}
          </p>
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2 px-5 mb-5">
        {['sport', 'intensity', 'duration', 'summary'].map((s, i) => (
          <div key={s} className={`h-1.5 flex-1 rounded-full transition-all ${
            ['sport', 'intensity', 'duration', 'summary'].indexOf(step) >= i
              ? 'bg-foreground' : 'bg-muted'
          }`} />
        ))}
      </div>

      <div className="px-5 space-y-4">

        {/* Free limit banner */}
        {!isPremium && step === 'sport' && (
          <div className={`rounded-2xl px-4 py-3 flex items-center justify-between gap-3 ${sportLogsThisWeek >= 2 ? 'bg-red-50 border border-red-200' : 'bg-muted border border-border'}`}>
            <div>
              <p className={`text-sm font-semibold ${sportLogsThisWeek >= 2 ? 'text-red-700' : 'text-foreground'}`}>
                {sportLogsThisWeek >= 2 ? 'Weekly limit reached' : `${2 - sportLogsThisWeek} sport log${2 - sportLogsThisWeek === 1 ? '' : 's'} left this week`}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">Free plan: 2 sport logs per week</p>
            </div>
            {sportLogsThisWeek >= 2 && (
              <button onClick={() => setShowPaywall(true)}
                className="flex items-center gap-1.5 bg-foreground text-background text-xs font-semibold px-3 py-2 rounded-xl whitespace-nowrap flex-shrink-0">
                <Crown className="h-3.5 w-3.5" /> Upgrade
              </button>
            )}
          </div>
        )}

        {/* STEP 1: Select Sport */}
        {step === 'sport' && (
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t.searchSport}
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-10 h-11 rounded-xl"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              {filteredSports.map(sport => (
                <button key={sport.name}
                  onClick={() => { setSelectedSport(sport); setStep('intensity'); }}
                  className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3 text-left hover:border-foreground/30 active:scale-95 transition-all">
                  <img src={sport.img} alt={sport.name} className="w-8 h-8 object-contain rounded-lg flex-shrink-0" />
                  <span className="text-sm font-medium leading-tight">{getSportName(sport.name)}</span>
                </button>
              ))}
              {filteredSports.length === 0 && (
                <div className="col-span-2 text-center py-8 text-muted-foreground">{t.noSportsFound}</div>
              )}
            </div>
          </>
        )}

        {/* STEP 2: Intensity */}
        {step === 'intensity' && selectedSport && (
          <div className="space-y-3">
            <div className="bg-muted rounded-2xl p-4 flex items-center gap-3">
              <img src={selectedSport.img} alt={selectedSport.name} className="w-10 h-10 object-contain rounded-xl" />
              <div>
                <p className="font-bold">{getSportName(selectedSport.name)}</p>
                <p className="text-xs text-muted-foreground">{t.selectHardYouPlayed}</p>
              </div>
            </div>

            {INTENSITIES.map(intensity => (
              <button key={intensity.key}
                onClick={() => { setSelectedIntensity(intensity.key); setStep('duration'); }}
                className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
                  selectedIntensity === intensity.key ? intensity.selected : intensity.color
                }`}>
                <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <img src={intensity.img} alt={t[intensity.labelKey]} className="w-5 h-5 object-contain" />
                  <span className="font-bold text-base">{t[intensity.labelKey]} {t.intensity}</span>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${intensity.badge}`}>
                  ~{Math.round(selectedSport.met[intensity.key] * weightKg / 60)} kcal/min
                </span>
                </div>
                <p className="text-sm text-muted-foreground">{t[intensity.descKey]}</p>
              </button>
            ))}
          </div>
        )}

        {/* STEP 3: Duration */}
        {step === 'duration' && (
          <div className="space-y-4">
            <div className="bg-muted rounded-2xl p-4 flex items-center gap-3">
              <img src={selectedSport?.img} alt={selectedSport?.name} className="w-10 h-10 object-contain rounded-xl" />
              <div>
                <p className="font-bold">{getSportName(selectedSport?.name || '')}</p>
                <p className="text-xs text-muted-foreground capitalize">{selectedIntensity} {t.intensity}</p>
              </div>
            </div>

            <p className="font-semibold">{t.howLong}</p>

            {/* Quick time buttons */}
            <div className="grid grid-cols-2 gap-3">
              {QUICK_TIMES.map(min => (
                <button key={min}
                  onClick={() => { setSelectedMinutes(min); setShowCustomTime(false); setStep('summary'); }}
                  className={`h-16 rounded-2xl border-2 flex flex-col items-center justify-center font-bold text-lg transition-all ${
                    selectedMinutes === min && !showCustomTime
                      ? 'border-foreground bg-foreground text-background'
                      : 'border-border bg-card'
                  }`}>
                  {min}
                  <span className="text-xs font-normal text-current opacity-70">{t.minutes}</span>
                </button>
              ))}
            </div>

            {/* Custom time button */}
            <button
              onClick={() => setShowCustomTime(true)}
              className={`w-full h-14 rounded-2xl border-2 font-semibold transition-all ${
                showCustomTime ? 'border-foreground bg-foreground text-background' : 'border-border bg-card'
              }`}>
              {t.customTime}
            </button>

            {/* Custom time picker */}
            {showCustomTime && (
              <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
                <p className="text-sm font-semibold text-center">{t.selectDuration}</p>
                <div className="flex gap-6 items-center justify-center">
                  {/* Hours */}
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-xs text-muted-foreground font-medium">{t.hours}</p>
                    <div className="flex flex-col items-center bg-muted rounded-2xl overflow-hidden">
                      {[0, 1, 2, 3, 4].map(h => (
                        <button key={h} onClick={() => setCustomHours(h)}
                          className={`w-16 h-10 text-sm font-semibold transition-all ${
                            customHours === h ? 'bg-foreground text-background' : 'text-foreground'
                          }`}>
                          {h}h
                        </button>
                      ))}
                    </div>
                  </div>
                  <span className="text-2xl font-bold text-muted-foreground">:</span>
                  {/* Minutes */}
                  <div className="flex flex-col items-center gap-2">
                    <p className="text-xs text-muted-foreground font-medium">{t.mins}</p>
                    <div className="flex flex-col items-center bg-muted rounded-2xl overflow-hidden">
                      {[0, 10, 15, 20, 30, 45].map(m => (
                        <button key={m} onClick={() => setCustomMins(m)}
                          className={`w-16 h-10 text-sm font-semibold transition-all ${
                            customMins === m ? 'bg-foreground text-background' : 'text-foreground'
                          }`}>
                          {m}m
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">{t.total}: <span className="font-bold text-foreground">{customHours}h {customMins}m ({customHours * 60 + customMins} {t.mins})</span></p>
                </div>
                <button
                  onClick={() => { setSelectedMinutes(null); setStep('summary'); }}
                  disabled={customHours * 60 + customMins === 0}
                  className="w-full h-12 bg-foreground text-background rounded-xl font-semibold disabled:opacity-40">
                  {t.confirmTime}
                </button>
              </div>
            )}
          </div>
        )}

        {/* STEP 4: Summary */}
        {step === 'summary' && selectedSport && selectedIntensity && (
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
              <h2 className="font-bold text-lg">{t.activitySummary}</h2>

              <div className="flex items-center gap-3 pb-3 border-b border-border">
                <img src={selectedSport.img} alt={selectedSport.name} className="w-14 h-14 object-contain rounded-2xl" />
                <div>
                  <p className="font-bold text-base">{getSportName(selectedSport.name)}</p>
                  <p className="text-sm text-muted-foreground capitalize">{t[selectedIntensity] || selectedIntensity} {t.intensity}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-muted rounded-xl p-3 text-center">
                  <Clock className="h-5 w-5 text-muted-foreground mx-auto mb-1" />
                  <p className="text-xl font-bold">{totalMinutes}</p>
                  <p className="text-xs text-muted-foreground">{t.minutes}</p>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-center">
                  <Flame className="h-5 w-5 text-orange-500 mx-auto mb-1" />
                  <p className="text-xl font-bold text-orange-600">{finalCalories}</p>
                  <p className="text-xs text-orange-500">{t.kcalBurned}</p>
                </div>
              </div>

              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                <p className="text-sm text-emerald-700 text-center font-medium flex items-center justify-center gap-1.5">
                  <img src={EI.target} alt="target" className="w-4 h-4 object-contain" />
                  {t.loggingAddsCalories} <span className="font-bold">{finalCalories} kcal</span> {t.toAvailableCalories}
                </p>
              </div>
            </div>

            <button onClick={handleLog} disabled={logging}
              className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-semibold disabled:opacity-60 flex items-center justify-center gap-2">
              <Flame className="h-5 w-5" />
              {logging ? t.logging : t.logSportActivity}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
import React, { useState, useRef, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Camera, Loader2, X, Plus, Clock, ChevronLeft, ChevronRight, Sparkles, RefreshCw, Lock } from 'lucide-react';
import { EI } from '@/lib/emoji-images.jsx';
import { format, differenceInDays } from 'date-fns';
import { displayWeight } from '@/lib/fitness-utils';
import { useSubscription } from '@/hooks/useSubscription';
import PaywallModal from '@/components/profile/PaywallModal';
import PrivateImage from '@/components/common/PrivateImage';
import { invokeGated } from '@/lib/api-error';

export default function ProgressPhotoLibrary({ profile }) {
  const queryClient = useQueryClient();
  const { isPremium } = useSubscription(profile);
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [notes, setNotes] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [pendingUrl, setPendingUrl] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);

  // AI After state
  const [generatedUrl, setGeneratedUrl] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [aiLightbox, setAiLightbox] = useState(false);

  const { data: photos = [], isLoading } = useQuery({
    queryKey: ['progressPhotos'],
    queryFn: () => base44.entities.ProgressPhoto.list('created_date', 500),
  });

  const sortedPhotos = [...photos].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));

  const startingPhoto = sortedPhotos[0] || null;
  const latestPhoto = sortedPhotos.length > 1 ? sortedPhotos[sortedPhotos.length - 1] : null;

  const lastPhotoDate = sortedPhotos[sortedPhotos.length - 1]?.created_date
    ? new Date(sortedPhotos[sortedPhotos.length - 1].created_date)
    : null;
  const daysSinceLast = lastPhotoDate ? differenceInDays(new Date(), lastPhotoDate) : null;
  const canAddNew = sortedPhotos.length === 0 || daysSinceLast >= 7;
  const daysUntilNext = daysSinceLast !== null ? Math.max(0, 7 - daysSinceLast) : 0;

  const addPhotoMutation = useMutation({
    mutationFn: async ({ photo_url, notes }) => {
      const weekNumber = sortedPhotos.length;
      await base44.entities.ProgressPhoto.create({
        photo_url,
        week_number: weekNumber,
        weight_at_time: profile?.weight || null,
        notes: notes || null,
        is_starting_photo: weekNumber === 0,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progressPhotos'] });
      setPendingUrl(null);
      setNotes('');
      setShowAddForm(false);
      // After saving a photo, reschedule the next weekly reminder
      scheduleWeeklyNotification();
    },
  });

  const deletePhotoMutation = useMutation({
    mutationFn: (id) => base44.entities.ProgressPhoto.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['progressPhotos'] });
      setLightboxIndex(null);
    },
  });

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setPendingUrl(file_uri);
      setShowAddForm(true);
    } catch (err) {}
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = () => {
    if (!pendingUrl) return;
    addPhotoMutation.mutate({ photo_url: pendingUrl, notes });
  };

  const handleGenerateAI = () => {
    generateAI();
  };

  // AI generation using the starting photo
  const generateAI = async () => {
    if (!startingPhoto) return;
    setGenerating(true);
    try {
      const isImperial = profile?.units === 'imperial';
      const wUnit = isImperial ? 'lbs' : 'kg';
      const currentWeight = profile?.weight;
      const goalWeight = profile?.goal_weight;
      const goal = profile?.goal;

      const toDisplay = (kg) => kg ? (isImperial ? Math.round(kg * 2.20462 * 10) / 10 : kg) : null;
      const currentDisplay = toDisplay(currentWeight);
      const goalDisplay = toDisplay(goalWeight);
      const diff = currentDisplay && goalDisplay ? Math.abs(currentDisplay - goalDisplay) : null;

      const goalLabel = { lose_weight: 'losing weight', gain_muscle: 'building muscle', maintain: 'maintaining fitness', improve_fitness: 'improving overall fitness' }[goal] || 'reaching their fitness goal';

      const prompt = diff
        ? `Photo-realistic body transformation image. This is the SAME person after ${goalLabel}. 
CRITICAL: The person currently weighs ${currentDisplay}${wUnit} and their goal is ${goalDisplay}${wUnit} — a difference of exactly ${diff}${wUnit} ${goal === 'gain_muscle' ? 'of muscle gained' : 'of fat lost'}.
Visually show this exact amount of change: ${goal === 'gain_muscle'
  ? `noticeably more muscle mass, fuller arms, broader shoulders, more defined chest and legs — proportional to gaining ${diff}${wUnit} of muscle`
  : `a slimmer waist, reduced belly, thinner face and neck, less fat on arms and legs — proportional to losing exactly ${diff}${wUnit} of body fat`
}.
Keep the EXACT same face, hairstyle, skin tone, clothing style, and background. Realistic, achievable before/after photo.`
        : `Photo-realistic body transformation image of the same person after ${goalLabel}. Keep exact same face, hair, skin tone, clothing style, and background. Realistic and inspiring.`;

      const resp = await invokeGated(base44, 'generateProgressImage', { prompt, existing_image_urls: [startingPhoto.photo_url] }, () => setShowPaywall(true));
      if (resp?.data?.url) setGeneratedUrl(resp.data.url);
    } catch (err) {}
    setGenerating(false);
  };

  const lightboxPhoto = lightboxIndex !== null ? sortedPhotos[lightboxIndex] : null;

  // ── Weekly progress photo notification ──
  // Only schedules if user has at least 1 photo (i.e. is actively using the feature).
  // Stores the next notification date in localStorage so it persists across sessions.
  // When running inside Xcode/WKWebView, window.webkit.messageHandlers can be used
  // to bridge to native UNUserNotificationCenter — this posts the message automatically.

  const scheduleWeeklyNotification = () => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + 7);
    const payload = {
      type: 'scheduleNotification',
      identifier: 'progress_photo_weekly',
      title: 'Time for your weekly progress photo! 📸',
      body: 'Keep your transformation on track — take this week\'s photo now.',
      triggerDate: nextDate.toISOString(),
      repeats: true,
      intervalSeconds: 7 * 24 * 60 * 60, // 7 days
    };

    // Bridge to native iOS notification (Xcode WKWebView)
    if (window.webkit?.messageHandlers?.notifications) {
      window.webkit.messageHandlers.notifications.postMessage(payload);
    }

    // Also use Web Notifications API as fallback (PWA / browser)
    if ('Notification' in window && Notification.permission === 'granted') {
      // Store schedule in localStorage — a service worker would pick this up in a full PWA
      localStorage.setItem('progress_photo_next_notification', nextDate.toISOString());
    }

    localStorage.setItem('progress_photo_notifications_enabled', 'true');
  };

  const requestAndScheduleNotification = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        scheduleWeeklyNotification();
      }
    } else if (
      ('Notification' in window && Notification.permission === 'granted') ||
      window.webkit?.messageHandlers?.notifications
    ) {
      scheduleWeeklyNotification();
    }
  };

  // When photos load: if user has photos and hasn't set up notifications yet → request
  useEffect(() => {
    if (sortedPhotos.length > 0) {
      const alreadyEnabled = localStorage.getItem('progress_photo_notifications_enabled');
      if (!alreadyEnabled) {
        requestAndScheduleNotification();
      }
    }
  }, [sortedPhotos.length]);

  return (
    <div className="space-y-4">

      {showPaywall && (
        <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units} profile={profile} />
      )}

      {/* ── BEFORE / NOW / AFTER ── */}
      <div className="bg-card border border-border rounded-2xl p-4">
        <p className="font-bold text-base mb-3 flex items-center gap-1.5"><Camera className="h-5 w-5 text-foreground" /> Transformation Timeline</p>

        <div className="grid grid-cols-3 gap-2">
          {/* BEFORE */}
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-bold text-center text-muted-foreground uppercase tracking-wide">Before</p>
            {startingPhoto ? (
              <button
                className="aspect-square rounded-xl overflow-hidden relative"
                onClick={() => setLightboxIndex(0)}
              >
                <PrivateImage src={startingPhoto.photo_url} className="w-full h-full object-cover" alt="Before" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 py-1">
                  <p className="text-white text-sm font-bold">Start</p>
                </div>
              </button>
            ) : (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="aspect-square rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 bg-muted/50 hover:bg-muted transition-colors"
              >
                {uploading ? <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" /> : <Camera className="h-5 w-5 text-muted-foreground" />}
                <p className="text-sm text-muted-foreground font-medium text-center px-1">Add start photo</p>
              </button>
            )}
          </div>

          {/* NOW */}
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-bold text-center text-muted-foreground uppercase tracking-wide">Now</p>
            {latestPhoto ? (
              <button
                className="aspect-square rounded-xl overflow-hidden relative"
                onClick={() => setLightboxIndex(sortedPhotos.length - 1)}
              >
                <PrivateImage src={latestPhoto.photo_url} className="w-full h-full object-cover" alt="Now" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 py-1">
                  <p className="text-white text-sm font-bold">Wk {latestPhoto.week_number}</p>
                </div>
              </button>
            ) : startingPhoto ? (
              // Have a starting photo but no follow-up yet
              canAddNew ? (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="aspect-square rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center gap-1 bg-muted/50 hover:bg-muted transition-colors"
                >
                  {uploading ? <Loader2 className="h-5 w-5 text-muted-foreground animate-spin" /> : <Plus className="h-5 w-5 text-muted-foreground" />}
                  <p className="text-sm text-muted-foreground font-medium text-center px-1">Add week 1</p>
                </button>
              ) : (
                <div className="aspect-square rounded-xl bg-muted flex flex-col items-center justify-center gap-1">
                  <Clock className="h-5 w-5 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground text-center px-1">{daysUntilNext}d left</p>
                </div>
              )
            ) : (
              <div className="aspect-square rounded-xl bg-muted/30 border-2 border-dashed border-border/50 flex items-center justify-center">
                <p className="text-sm text-muted-foreground text-center px-2">Upload start photo first</p>
              </div>
            )}
          </div>

          {/* AI AFTER */}
          <div className="flex flex-col gap-1.5">
            <p className="text-sm font-bold text-center text-violet-500 uppercase tracking-wide flex items-center justify-center gap-0.5">After <svg width="14" height="14" viewBox="0 0 200 200" fill="currentColor" className="text-violet-500"><path d="M100 10 L108 55 L130 30 L118 72 L155 58 L132 88 L175 88 L145 108 L178 125 L140 122 L155 162 L120 142 L115 188 L100 152 L85 188 L80 142 L45 162 L60 122 L22 125 L55 108 L25 88 L68 88 L45 58 L82 72 L70 30 L92 55 Z" opacity="0.3"/><text x="100" y="128" fontSize="80" textAnchor="middle" fontWeight="900" fontFamily="Arial Black,sans-serif" fill="currentColor" stroke="currentColor" strokeWidth="4" paintOrder="stroke">WOW</text><circle cx="32" cy="52" r="8" fill="currentColor"/><circle cx="168" cy="145" r="6" fill="currentColor"/><circle cx="100" cy="185" r="5" fill="currentColor"/></svg></p>
            {generatedUrl ? (
              <button
                className="aspect-square rounded-xl overflow-hidden relative"
                onClick={() => isPremium ? setAiLightbox(true) : setShowPaywall(true)}
              >
                <img src={generatedUrl} className={`w-full h-full object-cover ${isPremium ? '' : 'blur-sm'}`} alt="AI After" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-1.5 py-1">
                  <p className="text-violet-300 text-sm font-bold">AI Goal</p>
                </div>
                {isPremium ? (
                  <button
                    onClick={(e) => { e.stopPropagation(); setGeneratedUrl(null); }}
                    className="absolute top-1 right-1 w-5 h-5 bg-black/50 rounded-full flex items-center justify-center"
                  >
                    <X className="h-3 w-3 text-white" />
                  </button>
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">
                    <Lock className="h-5 w-5 text-white drop-shadow-lg" />
                    <span className="text-white text-sm font-bold drop-shadow-lg">Unlock</span>
                  </div>
                )}
              </button>
            ) : generating ? (
              <div className="aspect-square rounded-xl bg-violet-50 border border-violet-100 flex flex-col items-center justify-center gap-1">
                <Loader2 className="h-5 w-5 text-violet-400 animate-spin" />
                <p className="text-sm text-violet-400 text-center px-1">Generating...</p>
              </div>
            ) : (
              <button
                 onClick={handleGenerateAI}
                 disabled={!startingPhoto || generating}
                 className="aspect-square rounded-xl border-2 border-dashed border-violet-200 bg-violet-50 flex flex-col items-center justify-center gap-1 disabled:opacity-40 hover:bg-violet-100 transition-colors"
               >
                <Sparkles className="h-5 w-5 text-violet-400" />
                <p className="text-sm text-violet-500 font-medium text-center px-1">
                  {startingPhoto ? 'Generate AI' : 'Need start photo'}
                </p>
              </button>
            )}
          </div>
        </div>

        {/* Weekly add button or countdown */}
        {startingPhoto && (
          <div className="mt-3">
            {canAddNew ? (
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="w-full h-10 rounded-xl bg-foreground text-background text-sm font-semibold flex items-center justify-center gap-2"
              >
                {uploading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
                Add This Week's Photo
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-muted rounded-xl px-3 py-2.5">
                <Clock className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  Next photo available in <strong>{daysUntilNext} day{daysUntilNext !== 1 ? 's' : ''}</strong> — weekly tracking helps show real progress
                </p>
              </div>
            )}
          </div>
        )}

        {/* Disclaimer for AI */}
        {generatedUrl && (
          <div className="mt-3 bg-amber-50 border border-amber-100 rounded-xl px-3 py-2">
            <p className="text-sm text-amber-700 leading-relaxed">
              ⚠ AI image is for <strong>motivation only</strong> — not an exact prediction. Your real results will be uniquely yours!
            </p>
          </div>
        )}
      </div>

      {/* Add form */}
      {showAddForm && pendingUrl && (
        <div className="bg-card border border-border rounded-2xl p-4 space-y-3">
          <p className="font-semibold text-sm">
            {sortedPhotos.length === 0 ? 'Starting Photo' : `Week ${sortedPhotos.length}`}
          </p>
          <PrivateImage src={pendingUrl} alt="Preview" className="w-full max-h-64 object-cover rounded-xl" />
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add a note (optional)... how are you feeling?"
            className="w-full h-20 rounded-xl border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-ring"
          />
          <div className="flex gap-2">
            <button
              onClick={() => { setShowAddForm(false); setPendingUrl(null); setNotes(''); }}
              className="flex-1 h-10 rounded-xl border border-border text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={addPhotoMutation.isPending}
              className="flex-1 h-10 rounded-xl bg-foreground text-background text-sm font-semibold"
            >
              {addPhotoMutation.isPending ? 'Saving...' : 'Save Photo'}
            </button>
          </div>
        </div>
      )}

      {/* Full history grid */}
      {sortedPhotos.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-2">All Photos ({sortedPhotos.length})</p>
          <div className="grid grid-cols-3 gap-2">
            {sortedPhotos.map((photo, index) => (
              <button
                key={photo.id}
                className="relative aspect-square rounded-xl overflow-hidden"
                onClick={() => setLightboxIndex(index)}
              >
                <PrivateImage src={photo.photo_url} alt={`Week ${photo.week_number}`} className="w-full h-full object-cover" />
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5">
                  <p className="text-white text-sm font-bold">
                    {photo.is_starting_photo ? 'Start' : `Wk ${photo.week_number}`}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Photo lightbox */}
      {lightboxPhoto && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col" onClick={() => setLightboxIndex(null)}>
          <div className="flex items-center justify-between px-5 pt-5 pb-3 flex-shrink-0" onClick={e => e.stopPropagation()}>
            <div>
              <p className="text-white font-bold text-base">
                {lightboxPhoto.is_starting_photo ? 'Starting Photo' : `Week ${lightboxPhoto.week_number}`}
              </p>
              <p className="text-white/60 text-sm mt-0.5">
                {format(new Date(lightboxPhoto.created_date), 'EEEE, MMM d yyyy')}
                {lightboxPhoto.weight_at_time ? ` · ${displayWeight(lightboxPhoto.weight_at_time, profile?.units)}` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => deletePhotoMutation.mutate(lightboxPhoto.id)}
                className="w-9 h-9 bg-red-500/20 border border-red-500/40 rounded-full flex items-center justify-center"
              >
                <X className="h-4 w-4 text-red-400" />
              </button>
              <button onClick={() => setLightboxIndex(null)} className="w-9 h-9 bg-white/10 rounded-full flex items-center justify-center">
                <X className="h-4 w-4 text-white" />
              </button>
            </div>
          </div>
          <div className="flex-1 flex items-center justify-center px-4" onClick={e => e.stopPropagation()}>
            <PrivateImage src={lightboxPhoto.photo_url} alt="Progress" className="max-w-full max-h-full rounded-2xl object-contain" />
          </div>
          {lightboxPhoto.notes && (
            <div className="px-5 py-3 flex-shrink-0" onClick={e => e.stopPropagation()}>
              <p className="text-white/70 text-sm italic">"{lightboxPhoto.notes}"</p>
            </div>
          )}
          <div className="flex items-center justify-between px-5 py-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
            <button disabled={lightboxIndex === 0} onClick={() => setLightboxIndex(i => i - 1)} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center disabled:opacity-30">
              <ChevronLeft className="h-5 w-5 text-white" />
            </button>
            <p className="text-white/50 text-sm">{lightboxIndex + 1} / {sortedPhotos.length}</p>
            <button disabled={lightboxIndex === sortedPhotos.length - 1} onClick={() => setLightboxIndex(i => i + 1)} className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center disabled:opacity-30">
              <ChevronRight className="h-5 w-5 text-white" />
            </button>
          </div>
        </div>
      )}

      {/* AI lightbox */}
      {aiLightbox && generatedUrl && (
        <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-5" onClick={() => setAiLightbox(false)}>
          <button className="absolute top-5 right-5 w-10 h-10 bg-white/10 rounded-full flex items-center justify-center" onClick={() => setAiLightbox(false)}>
            <X className="h-5 w-5 text-white" />
          </button>
          <p className="text-violet-300 font-bold text-sm mb-3 flex items-center gap-1.5"><img src={EI.sparkle} alt="ai" className="w-4 h-4 object-contain" /> AI Goal Preview</p>
          <img src={generatedUrl} alt="AI After" className="max-w-full max-h-[75vh] rounded-2xl object-contain" onClick={e => e.stopPropagation()} />
          <button
            onClick={(e) => { e.stopPropagation(); setAiLightbox(false); setGeneratedUrl(null); handleGenerateAI(); }}
            className="mt-4 flex items-center gap-2 px-4 py-2.5 bg-violet-600 text-white rounded-xl text-sm font-semibold"
          >
            <RefreshCw className="h-4 w-4" /> Regenerate
          </button>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
    </div>
  );
}
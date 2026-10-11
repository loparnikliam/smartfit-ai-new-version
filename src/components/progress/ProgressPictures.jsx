import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Camera, Sparkles, X, Loader2, RefreshCw, Lock, AlertTriangle, Dumbbell } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import PaywallModal from '@/components/profile/PaywallModal';
import { useLanguage } from '@/lib/LanguageContext';
import PrivateImage from '@/components/common/PrivateImage';
import { invokeGated } from '@/lib/api-error';

export default function ProgressPictures({ profile }) {
  const { t } = useLanguage();
  const { isPremium } = useSubscription(profile);
  const [uploadedUrl, setUploadedUrl] = useState(null);
  const [generatedUrl, setGeneratedUrl] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const fileInputRef = useRef(null);

  const currentWeight = profile?.weight;
  const goalWeight = profile?.goal_weight;
  const goal = profile?.goal;
  const isImperial = profile?.units === 'imperial';
  const wUnit = isImperial ? 'lbs' : 'kg';

  const weightDiff = currentWeight && goalWeight
    ? Math.abs(currentWeight - goalWeight)
    : null;
  const weightDiffDisplay = weightDiff
    ? (isImperial ? Math.round(weightDiff * 2.20462 * 10) / 10 : Math.round(weightDiff * 10) / 10)
    : null;

  const handleFileSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setGeneratedUrl(null);
    try {
      const { file_uri } = await base44.integrations.Core.UploadPrivateFile({ file });
      setUploadedUrl(file_uri);
    } catch (err) {
      setError('Failed to upload image. Please try again.');
    }
    setUploading(false);
  };

  const goalLabel = {
    lose_weight: 'losing weight',
    gain_muscle: 'building muscle',
    maintain: 'maintaining fitness',
    improve_fitness: 'improving overall fitness',
  }[goal] || 'reaching their fitness goal';

  const generateMotivational = async () => {
    if (!uploadedUrl) return;
    setGenerating(true);
    setError(null);
    try {
      const currentWeightDisplay = currentWeight
        ? (isImperial ? Math.round(currentWeight * 2.20462 * 10) / 10 : currentWeight)
        : null;
      const goalWeightDisplay = goalWeight
        ? (isImperial ? Math.round(goalWeight * 2.20462 * 10) / 10 : goalWeight)
        : null;

      const prompt = weightDiffDisplay
        ? `Photo-realistic body transformation image. This is the SAME person after ${goalLabel}. 
CRITICAL: The person currently weighs ${currentWeightDisplay}${wUnit} and their goal is ${goalWeightDisplay}${wUnit} — that is a difference of exactly ${weightDiffDisplay}${wUnit} ${goal === 'gain_muscle' ? 'of muscle gained' : 'of fat lost'}.
Visually show this exact amount of change: ${goal === 'gain_muscle'
  ? `noticeably more muscle mass, fuller arms, broader shoulders, more defined chest and legs — proportional to gaining ${weightDiffDisplay}${wUnit} of muscle`
  : `a slimmer waist, reduced belly, thinner face and neck, less fat on arms and legs — proportional to losing exactly ${weightDiffDisplay}${wUnit} of body fat`
}.
Keep the EXACT same face, hairstyle, skin tone, clothing style, and background as the original photo. 
The transformation must be realistic and proportional — not extreme or cartoonish. 
Do NOT change the person's identity. Make it look like a genuine, achievable before/after photo.`
        : `Photo-realistic body transformation image of the same person after ${goalLabel}. Keep exact same face, hair, skin tone, clothing style, and background. Make it realistic and inspiring.`;

      const resp = await invokeGated(base44, 'generateProgressImage', { prompt, existing_image_urls: [uploadedUrl] }, () => setShowPaywall(true));
      if (resp?.data?.url) setGeneratedUrl(resp.data.url);
    } catch (err) {
      setError('Could not generate image. Please try again.');
    }
    setGenerating(false);
  };

  const reset = () => {
    setUploadedUrl(null);
    setGeneratedUrl(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerateClick = () => {
    generateMotivational();
  };

  const handleRegenerateClick = () => {
    setGeneratedUrl(null);
    generateMotivational();
  };

  return (
    <div className="space-y-4 pb-4">
      {/* Paywall modal */}
      {showPaywall && (
        <PaywallModal
          onClose={() => setShowPaywall(false)}
          units={profile?.units}
          profile={profile}
        />
      )}

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            className="absolute top-5 right-5 w-10 h-10 bg-white/20 rounded-full flex items-center justify-center"
            onClick={() => setLightboxUrl(null)}
          >
            <X className="h-5 w-5 text-white" />
          </button>
          <PrivateImage
            src={lightboxUrl}
            alt="Full screen"
            className="max-w-full max-h-full rounded-2xl object-contain"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
      {/* Info card */}
      <div className="bg-gradient-to-br from-violet-50 to-indigo-50 border border-violet-100 rounded-2xl p-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-violet-100 rounded-xl flex items-center justify-center">
            <Sparkles className="h-5 w-5 text-violet-600" />
          </div>
          <div>
            <p className="font-bold text-sm text-violet-900">{t.aiMotivation}</p>
            <p className="text-xs text-violet-500">{t.seeYourFutureSelf}</p>
          </div>
        </div>
        <p className="text-xs text-violet-700 leading-relaxed">
          {t.aiMotivationDesc}
          {weightDiffDisplay ? ` (${weightDiffDisplay} ${wUnit} ${goal === 'gain_muscle' ? t.ofMuscle : t.lighter})` : ''}.
        </p>
      </div>

      {/* Upload area */}
      {!uploadedUrl ? (
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="w-full h-48 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center gap-3 bg-card transition-colors hover:bg-muted"
        >
          {uploading ? (
            <>
              <Loader2 className="h-8 w-8 text-muted-foreground animate-spin" />
              <p className="text-sm text-muted-foreground font-medium">{t.uploading}</p>
            </>
          ) : (
            <>
              <div className="w-14 h-14 bg-muted rounded-2xl flex items-center justify-center">
                <Camera className="h-7 w-7 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold">{t.uploadYourPhoto}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{t.tapToSelectGallery}</p>
              </div>
            </>
          )}
        </button>
      ) : (
        <div className="space-y-4">
          {/* Side by side images */}
          <div className="grid grid-cols-2 gap-3">
            {/* Original */}
            <div className="relative">
              <PrivateImage
                src={uploadedUrl}
                alt="Your photo"
                className="w-full aspect-square object-cover rounded-2xl cursor-pointer"
                onClick={() => setLightboxUrl(uploadedUrl)}
              />
              <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full font-medium">
                {t.nowLabel}
              </div>
              <button
                onClick={reset}
                className="absolute top-2 right-2 w-7 h-7 bg-black/60 rounded-full flex items-center justify-center"
              >
                <X className="h-3.5 w-3.5 text-white" />
              </button>
            </div>

            {/* Generated */}
            <div className="relative bg-muted rounded-2xl aspect-square flex items-center justify-center">
              {generating ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="h-8 w-8 text-violet-500 animate-spin" />
                  <p className="text-xs text-muted-foreground text-center px-2">{t.generatingFutureSelf}</p>
                </div>
              ) : generatedUrl ? (
                <>
                  <img
                    src={generatedUrl}
                    alt="Your future self"
                    className={`w-full h-full object-cover rounded-2xl ${isPremium ? 'cursor-pointer' : 'blur-sm cursor-pointer'}`}
                    onClick={() => isPremium ? setLightboxUrl(generatedUrl) : setShowPaywall(true)}
                  />
                  <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                    Goal
                    <svg width="14" height="14" viewBox="0 0 100 100" fill="white">
                      <text x="50" y="72" fontSize="70" textAnchor="middle" fontWeight="900" fontFamily="Arial Black, sans-serif">!</text>
                      <circle cx="50" cy="50" r="48" fill="none" stroke="white" strokeWidth="6"/>
                      <path d="M15 25 L50 5 L85 25 L85 75 L50 95 L15 75 Z" fill="none" stroke="white" strokeWidth="5" opacity="0.4"/>
                    </svg>
                  </div>
                  {!isPremium && (
                    <button
                      onClick={() => setShowPaywall(true)}
                      className="absolute inset-0 flex flex-col items-center justify-center gap-1 rounded-2xl"
                    >
                      <Lock className="h-7 w-7 text-white drop-shadow-lg" />
                      <span className="text-white text-xs font-bold drop-shadow-lg">{t.unlockToReveal}</span>
                    </button>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center gap-2 p-3 text-center">
                  <Sparkles className="h-8 w-8 text-violet-300" />
                  <p className="text-xs text-muted-foreground">{t.futureSelfAppearHere}</p>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-500 text-center">{error}</p>
          )}

          {/* Action buttons */}
          <div className="flex gap-3">
            {generatedUrl && (
              <button
                onClick={handleRegenerateClick}
                className="flex-1 h-11 rounded-xl border border-border flex items-center justify-center gap-2 text-sm font-semibold"
              >
                <RefreshCw className="h-4 w-4" />
                {t.regenerate}
              </button>
            )}
            {!generatedUrl && !generating && (
              <button
                onClick={handleGenerateClick}
                className="flex-1 h-12 bg-violet-600 text-white rounded-2xl flex items-center justify-center gap-2 text-sm font-bold relative"
              >
                {isPremium ? <Sparkles className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                {t.generateMyFutureSelf} ✨
                {!isPremium && (
                  <span className="absolute -top-2 -right-2 bg-amber-400 text-black text-[9px] font-bold px-1.5 py-0.5 rounded-full">PRO</span>
                )}
              </button>
            )}
          </div>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />

      {/* Disclaimer */}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
        <div className="flex items-center gap-1.5 mb-1">
          <AlertTriangle className="h-3.5 w-3.5 text-amber-600 flex-shrink-0" />
          <p className="text-xs text-amber-800 font-semibold">{t.importantDisclaimer}</p>
        </div>
        <p className="text-xs text-amber-700 leading-relaxed">
          {t.aiDisclaimerFull} <Dumbbell className="inline h-3 w-3 text-amber-600" />
        </p>
      </div>
    </div>
  );
}
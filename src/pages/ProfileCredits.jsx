import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '@/lib/LanguageContext';

export default function ProfileCredits() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border sticky top-0 bg-background z-10"
        style={{ paddingTop: `calc(env(safe-area-inset-top) + 1.5rem)` }}>
        <button onClick={() => navigate(-1)} className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">{t.credits || 'Credits'}</h1>
      </div>

      <div className="max-w-lg mx-auto px-6 py-5 space-y-5 text-sm pb-20">
        <div className="text-center space-y-1">
          <p className="text-2xl font-bold">SmartFit AI</p>
          <p className="text-muted-foreground">Developed by <span className="font-semibold text-foreground">SmartFit AI Team</span></p>
          <p className="text-muted-foreground">Founded by <span className="font-semibold text-foreground">Liam Loparnik</span></p>
        </div>

        <hr className="border-border" />

        <div className="space-y-1">
          <p className="font-bold">Technologies</p>
          <p className="text-muted-foreground leading-relaxed">Built using advanced AI technologies and modern mobile development frameworks to deliver personalized fitness and nutrition experiences.</p>
        </div>

        <hr className="border-border" />

        <div className="space-y-1">
          <p className="font-bold">Data Sources</p>
          <p className="text-muted-foreground leading-relaxed">Nutrition and fitness data may be provided by trusted third-party sources and APIs to ensure accurate tracking and recommendations.</p>
        </div>

        <hr className="border-border" />

        <div className="space-y-1">
          <p className="font-bold">Special Thanks</p>
          <p className="text-muted-foreground leading-relaxed">Special thanks to our early users, testers, and supporters who helped shape and improve SmartFit AI.</p>
        </div>

        <hr className="border-border" />

        <div className="space-y-1">
          <p className="font-bold">Contact</p>
          <a href="mailto:support@appsmartfitai.com" className="text-accent">support@appsmartfitai.com</a>
        </div>

        <hr className="border-border" />

        <div className="space-y-2 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-2xl p-4">
          <p className="font-bold text-amber-700 dark:text-amber-400">⚠️ Important Disclaimer</p>
          <p className="text-muted-foreground leading-relaxed">SmartFit AI provides fitness, nutrition, and health-related information for general informational purposes only. We are not medical professionals, and the app does not provide medical advice, diagnosis, or treatment.</p>
          <p className="text-muted-foreground leading-relaxed">All recommendations, plans, and data provided by the app should be used at your own risk. Users should consult a qualified healthcare professional before making any significant changes to their diet, exercise, or supplement routine.</p>
          <p className="text-muted-foreground leading-relaxed">By using this app, you acknowledge and accept that SmartFit AI and Loparnik Developments are not responsible for any injuries, health issues, or damages resulting from the use of this application.</p>
        </div>

        <p className="text-center text-xs text-muted-foreground pb-2">© 2026 Loparnik Developments. All rights reserved.</p>
      </div>
    </div>
  );
}
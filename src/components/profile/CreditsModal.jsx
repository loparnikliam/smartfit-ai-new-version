import React from 'react';
import { X } from 'lucide-react';

export default function CreditsModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4 pb-24">
      <div className="bg-background rounded-3xl w-full max-w-md flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-6 pb-4 border-b border-border">
          <h2 className="text-lg font-bold">Credits</h2>
          <button onClick={onClose}><X className="h-5 w-5 text-muted-foreground" /></button>
        </div>

        <div className="overflow-y-auto flex-1 px-6 py-5 space-y-5 text-sm">
          <div className="text-center space-y-1">
            <p className="text-2xl font-bold">SmartFit AI</p>
            <p className="text-muted-foreground">Developed by <span className="font-semibold text-foreground">SmartFit AI Team</span></p>
            <p className="text-muted-foreground">Powered by SmartFit AI Team</p>
            <p className="text-muted-foreground mt-1">A product of <span className="font-semibold text-foreground">Loparnik Developments</span></p>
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
            <a href="mailto:support@smartfitai.com" className="text-accent">support@smartfitai.com</a>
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
    </div>
  );
}
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import AppLayout from '@/components/layout/AppLayout';
import { LanguageProvider } from '@/lib/LanguageContext';
import Home from '@/pages/Home';
import Onboarding from '@/pages/Onboarding';
import Nutrition from '@/pages/Nutrition';
import Workouts from '@/pages/Workouts';
import Progress from '@/pages/Progress';
import Profile from '@/pages/Profile';
import AIChat from '@/pages/AIChat';
import SportTracking from '@/pages/SportTracking';
import PermissionsExplanation from '@/pages/PermissionsExplanation';
import AdminEmails from '@/pages/AdminEmails';
import TermsOfService from '@/pages/TermsOfService';
import NutritionRecipeDetail from '@/pages/NutritionRecipeDetail';
import ProfileSettings from '@/pages/ProfileSettings';
import ProfileSupplements from '@/pages/ProfileSupplements';
import ProfileCredits from '@/pages/ProfileCredits';
import ProfileDeleteAccount from '@/pages/ProfileDeleteAccount';
import AppTutorial from '@/pages/AppTutorial';
import OneSignalIntegration from '@/components/OneSignalIntegration';

const TAB_PATHS = ['/', '/nutrition', '/workouts', '/progress', '/profile'];

const AnimatedRoutes = ({ children }) => {
  const location = useLocation();
  // Stable key for the main bottom tabs so AppLayout (and its mounted tabs +
  // scroll state) is not unmounted/re-animated when switching between them.
  const routeKey = TAB_PATHS.includes(location.pathname) ? 'main-tabs' : location.pathname;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={routeKey}
        initial={{ x: 24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -24, opacity: 0 }}
        transition={{ duration: 0.18, ease: 'easeOut' }}
        style={{ position: 'absolute', inset: 0, overflowY: 'auto' }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
};

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-3 border-muted border-t-accent rounded-full animate-spin"></div>
          <p className="text-sm text-muted-foreground font-medium">SmartFit AI</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <div className="relative min-h-screen">
    <OneSignalIntegration />
    <AnimatedRoutes>
    <Routes>
      <Route path="/permissions" element={<PermissionsExplanation />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/sport-tracking" element={<SportTracking />} />
      <Route path="/ai-chat" element={<AIChat />} />
      {/* Sub-routes that render outside AppLayout (full-screen) */}
      <Route path="/nutrition/recipe/:id" element={<NutritionRecipeDetail />} />
      <Route path="/profile/settings" element={<ProfileSettings />} />
      <Route path="/profile/supplements" element={<ProfileSupplements />} />
      <Route path="/profile/credits" element={<ProfileCredits />} />
      <Route path="/profile/delete-account" element={<ProfileDeleteAccount />} />
      <Route element={<AppLayout />}>
        {/* AppLayout handles its own tab rendering — no children needed */}
        <Route path="/" element={null} />
        <Route path="/nutrition" element={null} />
        <Route path="/workouts" element={null} />
        <Route path="/progress" element={null} />
        <Route path="/profile" element={null} />
      </Route>
      <Route path="/tutorial" element={<AppTutorial />} />
      <Route path="/admin/emails" element={<AdminEmails />} />
      <Route path="/terms" element={<TermsOfService />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    </AnimatedRoutes>
    </div>
  );
};

// Sync dark mode with system preference
if (typeof window !== 'undefined') {
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const savedTheme = localStorage.getItem('theme');
  if (!savedTheme) {
    document.documentElement.classList.toggle('dark', mq.matches);
  }
  mq.addEventListener('change', (e) => {
    if (!localStorage.getItem('theme')) {
      document.documentElement.classList.toggle('dark', e.matches);
    }
  });
}

function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </LanguageProvider>
    </AuthProvider>
  )
}

export default App
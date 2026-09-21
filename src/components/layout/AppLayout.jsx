import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Dumbbell, UtensilsCrossed, BarChart2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import CameraFAB from '@/components/nutrition/CameraFAB';
import React, { Suspense, lazy, useRef, useState, useEffect, useCallback } from 'react';

// Lazy-load each tab page so they're only bundled once
const HomeTab      = lazy(() => import('@/pages/Home'));
const NutritionTab = lazy(() => import('@/pages/Nutrition'));
const WorkoutsTab  = lazy(() => import('@/pages/Workouts'));
const ProgressTab  = lazy(() => import('@/pages/Progress'));
const ProfileTab   = lazy(() => import('@/pages/Profile'));

const TAB_PATHS = ['/', '/nutrition', '/workouts', '/progress', '/profile'];
const TAB_COMPONENTS = [HomeTab, NutritionTab, WorkoutsTab, ProgressTab, ProfileTab];

export default function AppLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const mountedRef = useRef(new Set());
  const [hideFAB, setHideFAB] = useState(false);
  const [resetKeys, setResetKeys] = useState([0, 0, 0, 0, 0]);

  useEffect(() => {
    const handler = (e) => setHideFAB(e.detail?.hide ?? false);
    window.addEventListener('fab-visibility', handler);
    return () => window.removeEventListener('fab-visibility', handler);
  }, []);

  const tabs = [
    { path: '/',          icon: Home,            label: 'Home' },
    { path: '/nutrition', icon: UtensilsCrossed, label: 'Nutrition' },
    { path: '/workouts',  icon: Dumbbell,        label: 'Workouts' },
    { path: '/progress',  icon: BarChart2,       label: 'Progress' },
    { path: '/profile',   icon: User,            label: 'Profile' },
  ];

  const activeIndex = TAB_PATHS.findIndex(p =>
    p === '/' ? location.pathname === '/' : location.pathname.startsWith(p)
  );

  // Mark active tab as mounted
  if (activeIndex !== -1) mountedRef.current.add(activeIndex);

  const handleTabPress = useCallback((path, index) => {
    if (index === activeIndex) {
      // Re-tapping active tab resets it to root by remounting
      setResetKeys(prev => prev.map((k, i) => i === index ? k + 1 : k));
    } else {
      navigate(path);
    }
  }, [activeIndex, navigate]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 pb-20 overflow-y-auto">
        {/* Render all mounted tabs; hide inactive ones via CSS */}
        {TAB_COMPONENTS.map((TabComponent, i) => {
          if (!mountedRef.current.has(i)) return null;
          const isActive = i === activeIndex;
          return (
            <div key={`${i}-${resetKeys[i]}`} style={{ display: isActive ? 'block' : 'none' }}>
              <Suspense fallback={null}>
                <TabComponent />
              </Suspense>
            </div>
          );
        })}
      </main>
      {!hideFAB && <CameraFAB />}
      <nav className="fixed bottom-0 left-0 right-0 bg-background border-t border-border z-50 pb-[env(safe-area-inset-bottom)]">
        <div className="max-w-lg mx-auto flex items-center justify-around px-1">
          {tabs.map(({ path, icon: Icon, label }, i) => {
            const isActive = i === activeIndex;
            return (
              <button key={path}
                onClick={() => handleTabPress(path, i)}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 flex-1 min-h-[52px] min-w-[44px] transition-all",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}>
                <Icon className={cn("h-5 w-5", isActive && "stroke-[2.5px]")} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
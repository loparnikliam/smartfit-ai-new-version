/**
 * Freemium limits hook (UI hint only).
 * Counts are stored in localStorage keyed by user email as a fast client-side
 * hint to show the paywall before a wasted round-trip. The AUTHORITATIVE quota
 * is enforced server-side in the backend functions (analyzeFoodImage,
 * analyzeBarcodeImage, aiBarcodeLookup, generateRecipes) via the UsageLog
 * entity — clearing localStorage does NOT reset the real quota.
 *
 * Limits (free plan only):
 *  - foodScan:      1 per day  (camera food scan)
 *  - barcodeScan:   1 per day  (camera barcode scan)
 *  - manualBarcode: 2 per day  (enter barcode manually)
 *  - recipe:        1 per day
 */

import { useCallback } from 'react';

const STORAGE_KEY = (email) => `freemium_limits_${email}`;

function getStore(email) {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY(email)) || '{}');
  } catch {
    return {};
  }
}

function saveStore(email, store) {
  localStorage.setItem(STORAGE_KEY(email), JSON.stringify(store));
}

function isWithin24h(ts) {
  return ts && Date.now() - ts < 24 * 60 * 60 * 1000;
}

function isWithin7days(ts) {
  return ts && Date.now() - ts < 7 * 24 * 60 * 60 * 1000;
}

export function useFreemiumLimits(userEmail, isPremium) {
  /**
   * Check if a daily action is still allowed (count < max).
   * @param {string} key  - limit key e.g. 'foodScan'
   * @param {number} max  - max uses per day (default 1)
   */
  const canUseDaily = useCallback((key, max = 1) => {
    if (isPremium) return true;
    const store = getStore(userEmail);
    const entry = store[key];
    if (!entry || !isWithin24h(entry.windowStart)) return true; // fresh window
    return (entry.count || 0) < max;
  }, [userEmail, isPremium]);

  /**
   * Record a usage of a daily limit.
   */
  const recordDaily = useCallback((key) => {
    if (isPremium) return;
    const store = getStore(userEmail);
    const entry = store[key];
    if (!entry || !isWithin24h(entry.windowStart)) {
      store[key] = { windowStart: Date.now(), count: 1 };
    } else {
      store[key] = { ...entry, count: (entry.count || 0) + 1 };
    }
    saveStore(userEmail, store);
  }, [userEmail, isPremium]);

  /**
   * How many uses are left today for a daily-limited action.
   */
  const dailyRemaining = useCallback((key, max = 1) => {
    if (isPremium) return Infinity;
    const store = getStore(userEmail);
    const entry = store[key];
    if (!entry || !isWithin24h(entry.windowStart)) return max;
    return Math.max(0, max - (entry.count || 0));
  }, [userEmail, isPremium]);

  /**
   * Check weekly sport logs limit (max 2 per 7 days).
   * Accepts the workoutLogs array so we can count from real DB data.
   */
  const canLogSportThisWeek = useCallback((workoutLogs) => {
    if (isPremium) return true;
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const weekSportLogs = (workoutLogs || []).filter(l => {
      return l.workout_type === 'sport' && new Date(l.date).getTime() >= weekAgo;
    });
    return weekSportLogs.length < 2;
  }, [isPremium]);

  /**
   * Count this week's sport logs.
   */
  const weekSportCount = useCallback((workoutLogs) => {
    if (isPremium) return 0;
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return (workoutLogs || []).filter(l => {
      return l.workout_type === 'sport' && new Date(l.date).getTime() >= weekAgo;
    }).length;
  }, [isPremium]);

  return {
    canUseDaily,
    recordDaily,
    dailyRemaining,
    canLogSportThisWeek,
    weekSportCount,
  };
}
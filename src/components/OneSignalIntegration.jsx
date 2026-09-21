import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';

const ONESIGNAL_APP_ID = '9a68c166-5fc0-43b1-9949-f606cc0cba7c';
const DIALOG_STORAGE_KEY = 'onesignal_verified';

// Loads the OneSignal Web SDK (window.OneSignal), initializes it with the app
// id, and registers a push-subscription observer that shows a one-time
// verification dialog when the device gets a real (server-assigned) id.
export default function OneSignalIntegration() {
  const observerRef = useRef(null);
  const dialogShownRef = useRef(false);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const isRealId = (id) => !!id && typeof id === 'string' && !id.startsWith('local-');

    const maybeShowDialog = (id) => {
      if (cancelled) return;
      if (!isRealId(id)) return;
      if (dialogShownRef.current) return;
      if (localStorage.getItem(DIALOG_STORAGE_KEY) === '1') return;
      dialogShownRef.current = true;
      localStorage.setItem(DIALOG_STORAGE_KEY, '1');
      setShowDialog(true);
    };

    const setup = async () => {
      // Wait for the SDK script (loaded async in index.html) to be ready.
      if (!window.OneSignal) {
        const waitForSdk = () =>
          new Promise((resolve) => {
            const interval = setInterval(() => {
              if (window.OneSignal) {
                clearInterval(interval);
                resolve();
              }
            }, 200);
          });
        await waitForSdk();
      }
      if (cancelled) return;

      try {
        await window.OneSignal.init({
          appId: ONESIGNAL_APP_ID,
          // web push requires https (Base44 preview/prod domains are https)
          notifyButton: { enable: false },
          welcomeNotification: { title: 'SmartFit AI', message: 'Push notifications are ready!' },
        });
      } catch (err) {
        // Most common cause: "App not configured for web push" — the Web Push
        // platform hasn't been set up in the OneSignal dashboard yet. The SDK
        // is loaded but can't register until that's configured there.
        console.warn('[OneSignal] init failed — configure Web Push in the OneSignal dashboard:', err?.message || err);
        return;
      }

      // OneSignal.User is the v16 namespace for the live subscription object.
      const subscription = window.OneSignal.User?.PushSubscription;
      if (!subscription) return;

      // Evaluate immediately — the id may already be server-assigned.
      maybeShowDialog(subscription.id);

      // Retain the observer for the component lifetime (OneSignal stores
      // observers weakly; a local-only reference would be deallocated).
      const observer = {
        onSubscriptionChange: (id) => maybeShowDialog(id),
      };
      observerRef.current = observer;
      subscription.addEventListener('change', observer);
    };

    setup();

    return () => {
      cancelled = true;
      const subscription = window.OneSignal?.User?.PushSubscription;
      if (subscription && observerRef.current) {
        try {
          subscription.removeEventListener('change', observerRef.current);
        } catch (_) {
          // removeEventListener may not be supported on all SDK builds; ignore.
        }
      }
    };
  }, []);

  const handleGotIt = async () => {
    setShowDialog(false);
    try {
      await window.OneSignal.Slidedown.promptPush();
    } catch (_) {
      // Slidedown namespace may vary; fall back to the permission request.
      try {
        await window.OneSignal.Notifications.requestPermission();
      } catch (_) {
        /* no-op */
      }
    }
  };

  if (!showDialog) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
      <div className="bg-background text-foreground" style={{ borderRadius: '20px', padding: '28px 24px', maxWidth: '360px', width: '100%', textAlign: 'center' }}>
        <div style={{ width: '56px', height: '56px', background: '#dcfce7', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
          <CheckCircle2 size={32} color="#16a34a" />
        </div>
        <h2 style={{ fontSize: '18px', fontWeight: 800, marginBottom: '8px' }}>Your OneSignal SDK integration is complete!</h2>
        <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.5, marginBottom: '20px' }}>
          You can now send Push Notifications &amp; In-App Messages through OneSignal. Tap below to enable push notifications.
        </p>
        <button onClick={handleGotIt} style={{ width: '100%', padding: '14px', borderRadius: '14px', border: 'none', background: '#111', color: 'white', fontSize: '15px', fontWeight: 700, cursor: 'pointer' }}>
          Got it
        </button>
      </div>
    </div>
  );
}
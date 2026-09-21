import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Activity, Bell, Camera, Mail, Check } from 'lucide-react';

async function requestPermissions() {
  // Camera
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach(t => t.stop());
  } catch (_) {}

  // Notifications
  try {
    await Notification.requestPermission();
  } catch (_) {}

  // Motion / Activity (Android & some browsers)
  try {
    if (typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function') {
      await DeviceMotionEvent.requestPermission();
    }
  } catch (_) {}
}

const permissions = [
  {
    icon: Activity,
    title: 'Health & Activity',
    description:
      'We use your step data and activity to calculate calories, track your progress, and create personalized fitness plans.',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description:
      'We use notifications to remind you about workouts, hydration, and supplements.',
  },
  {
    icon: Camera,
    title: 'Camera / Barcode Scanner',
    description:
      'We use the camera to scan food and barcodes to accurately log your meals.',
  },
];

export default function PermissionsExplanation() {
  const navigate = useNavigate();
  const [emailConsent, setEmailConsent] = useState(false);

  const handleContinue = async () => {
    requestPermissions();
    localStorage.setItem('permissions_screen_shown', 'true');
    // Remember the consent choice; the UserProfile is created later in onboarding,
    // where this value is applied to the profile's email_consent field.
    localStorage.setItem('email_consent', emailConsent ? 'true' : 'false');
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col px-6 pt-16 pb-10">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-2">We need your permissions</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          To give you the best experience, SmartFit AI needs access to the following.
        </p>
      </div>

      {/* Permission Items */}
      <div className="flex-1 space-y-5">
        {permissions.map(({ icon: Icon, title, description }) => (
          <div key={title} className="flex gap-4 p-5 bg-card border border-border rounded-2xl">
            <div className="w-11 h-11 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
              <Icon className="h-5 w-5 text-foreground" />
            </div>
            <div>
              <p className="font-semibold text-sm mb-1">{title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{description}</p>
            </div>
          </div>
        ))}

        {/* Email — optional */}
        <div className="flex gap-4 p-5 bg-card border border-border rounded-2xl">
          <div className="w-11 h-11 bg-muted rounded-xl flex items-center justify-center flex-shrink-0">
            <Mail className="h-5 w-5 text-foreground" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <p className="font-semibold text-sm">Email Communication</p>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Optional</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              If you'd like, we'll use your email to send you workout reminders, special offers, and discounts.
            </p>
          </div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="pt-8 space-y-4">
        {/* Email consent checkbox — optional */}
        <button
          onClick={() => setEmailConsent(p => !p)}
          className="w-full flex items-start gap-3 bg-card border border-border rounded-2xl px-4 py-4 text-left"
        >
          <div className={`w-5 h-5 rounded-md border-2 flex-shrink-0 mt-0.5 flex items-center justify-center transition-all ${
            emailConsent ? 'bg-foreground border-foreground' : 'border-muted-foreground bg-background'
          }`}>
            {emailConsent && <Check className="h-3 w-3 text-background" strokeWidth={3} />}
          </div>
          <p className="text-sm text-muted-foreground leading-snug">
            Yes, I'd like to receive workout reminders, special offers & discounts via email. <span className="text-foreground font-medium">(Optional)</span>
          </p>
        </button>

        <button
          onClick={handleContinue}
          className="w-full h-14 bg-foreground text-background rounded-2xl text-base font-semibold"
        >
          Continue
        </button>
        <p className="text-center text-xs text-muted-foreground mt-3">
          You can change these permissions anytime in your device settings.
        </p>
      </div>
    </div>
  );
}
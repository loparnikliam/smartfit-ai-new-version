import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function TermsOfService() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background pb-12">
      <div className="flex items-center gap-3 px-5 pt-[env(safe-area-inset-top)] pb-4 border-b border-border sticky top-0 bg-background z-10">
        <button onClick={() => navigate(-1)} className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-muted">
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold">Terms of Service</h1>
      </div>

      <div className="px-5 py-6 max-w-2xl mx-auto space-y-6 text-sm text-foreground">
        <p className="text-xs text-muted-foreground">Last Updated: July 2026</p>

        <Section title="1. Acceptance of Terms">
          By accessing or using SmartFit AI, you agree to be bound by these Terms of Service. If you do not agree, you may not use the application.
        </Section>

        <Section title="2. Eligibility">
          You must be at least 13 years old to use SmartFit AI. By using the app, you confirm that you meet this requirement.
        </Section>

        <Section title="3. Description of Service">
          <p>SmartFit AI provides AI-powered fitness and nutrition services, including:</p>
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Personalized workout plans</li>
            <li>Meal and nutrition recommendations</li>
            <li>Calorie and macro tracking</li>
            <li>Fitness progress monitoring</li>
            <li>AI coaching and insights</li>
          </ul>
          <p className="mt-2">The app is intended for general fitness and wellness purposes only.</p>
        </Section>

        <Section title="4. User Accounts">
          <ul className="list-disc ml-5 space-y-1">
            <li>You are responsible for maintaining the confidentiality of your account</li>
            <li>You must provide accurate information</li>
            <li>You are responsible for all activity under your account</li>
          </ul>
        </Section>

        <Section title="5. Subscriptions & Payments">
          <p>SmartFit AI may offer paid subscriptions.</p>
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Subscriptions are billed on a recurring basis (monthly or yearly)</li>
            <li>Payments are processed through Apple App Store or Google Play</li>
            <li>Subscriptions automatically renew unless canceled</li>
            <li>You can cancel anytime through your app store settings</li>
            <li>Refunds are handled according to platform policies</li>
          </ul>
        </Section>

        <Section title="6. Health & Fitness Disclaimer">
          <p>SmartFit AI is not a medical service.</p>
          <p className="mt-2">All content is for informational purposes only and does not constitute medical advice, diagnosis, or treatment.</p>
          <p className="mt-2">Always consult a qualified healthcare professional before making changes to your diet, exercise, or supplement routine.</p>
          <p className="mt-2">Use of the app is at your own risk.</p>
        </Section>

        <Section title="7. Limitation of Liability">
          <p>To the maximum extent permitted by law, SmartFit AI and Loparnik Developments are not liable for:</p>
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Injuries or health issues</li>
            <li>Incorrect use of workouts or nutrition plans</li>
            <li>Loss of data</li>
            <li>Damages resulting from app usage</li>
          </ul>
        </Section>

        <Section title="8. User Conduct">
          <p>You agree not to:</p>
          <ul className="list-disc ml-5 mt-2 space-y-1">
            <li>Misuse or exploit the app</li>
            <li>Attempt to hack or disrupt services</li>
            <li>Use the app for illegal activities</li>
          </ul>
        </Section>

        <Section title="9. Intellectual Property">
          All content, branding, and features of SmartFit AI are owned by Loparnik Developments. You may not copy, modify, or distribute any part of the app without permission.
        </Section>

        <Section title="10. Termination">
          We reserve the right to suspend or terminate accounts that violate these Terms.
        </Section>

        <Section title="11. Changes to Terms">
          We may update these Terms at any time. Continued use of the app means you accept the updated version.
        </Section>

        <Section title="12. Governing Law">
          These Terms are governed by applicable laws in the jurisdiction of the developer.
        </Section>

        <Section title="13. Contact">
          <p>For questions:</p>
          <a href="mailto:support@appsmartfitai.com" className="text-blue-500 underline mt-1 block">support@appsmartfitai.com</a>
        </Section>

        <Section title="14. Third-Party Terms">
          <p>For users of different platforms:</p>
          <ul className="mt-2 space-y-2">
            <li>
              <span className="text-muted-foreground">Apple App Store Terms apply: </span>
              <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline break-all">
                https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
              </a>
            </li>
            <li>
              <span className="text-muted-foreground">Google Play Terms apply: </span>
              <a href="https://play.google.com/intl/en-US_us/about/play-terms/index.html" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline break-all">
                https://play.google.com/intl/en-US_us/about/play-terms/index.html
              </a>
            </li>
          </ul>
        </Section>

        <Section title="15. Summary">
          SmartFit AI is designed to support fitness and wellness goals, but users are responsible for their own health decisions and outcomes.
        </Section>

        <p className="text-xs text-muted-foreground text-center pt-4">© 2026 Loparnik Developments. All rights reserved.</p>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="space-y-1">
      <h2 className="font-bold text-base">{title}</h2>
      <div className="text-muted-foreground leading-relaxed">{children}</div>
    </div>
  );
}
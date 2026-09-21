import React, { useState } from 'react';
import { X, CheckCircle2, Bug, Lightbulb } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useLanguage } from '@/lib/LanguageContext';

export default function FeedbackModal({ onClose }) {
  const { t } = useLanguage();
  const [type, setType] = useState(null); // null | 'bug' | 'suggestion'
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    if (!message.trim()) return;
    setLoading(true);
    setError(null);
    const res = await base44.functions.invoke('submitFeedback', { type, message: message.trim() });
    setLoading(false);
    if (res.data?.success) {
      setSuccess(true);
      setMessage('');
      setTimeout(onClose, 2000);
    } else {
      setError('Something went wrong. Please try again.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center"
      style={{ background: 'rgba(0,0,0,0.5)', paddingBottom: '64px' }}
      onClick={onClose}
    >
      <div
        className="bg-background w-full max-w-lg rounded-t-3xl flex flex-col"
        style={{ maxHeight: 'calc(100vh - 140px)' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 flex-shrink-0">
          <h2 className="text-lg font-bold">{t.bugsAndSuggestions || 'Bugs & Suggestions'}</h2>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full bg-muted">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 pb-4">
          {success ? (
            <div className="flex flex-col items-center py-8 gap-3">
              <CheckCircle2 className="h-12 w-12 text-emerald-500" />
              <p className="font-semibold text-lg">{t.thanksFeedback || 'Thanks for your feedback!'}</p>
            </div>

          ) : type === null ? (
            <div className="space-y-3 pb-4">
              <p className="text-sm text-muted-foreground mb-4">{t.whatWouldYouLikeToDo || 'What would you like to do?'}</p>
              <button
                onClick={() => setType('bug')}
                className="w-full flex items-center gap-4 p-4 bg-muted rounded-2xl text-left"
              >
                <div className="w-11 h-11 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Bug className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{t.reportABug || 'Report a Bug'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t.somethingNotWorking || 'Something not working right?'}</p>
                </div>
              </button>
              <button
                onClick={() => setType('suggestion')}
                className="w-full flex items-center gap-4 p-4 bg-muted rounded-2xl text-left"
              >
                <div className="w-11 h-11 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{t.makeASuggestion || 'Make a Suggestion'}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 break-words">{t.haveAnIdea || 'Have an idea to improve the app?'}</p>
                </div>
              </button>
            </div>

          ) : (
            <div className="space-y-4 pb-4">
              <button
                onClick={() => setType(null)}
                className="text-xs text-muted-foreground flex items-center gap-1"
              >
                ← Back
              </button>

              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${type === 'bug' ? 'bg-red-100' : 'bg-amber-100'}`}>
                  {type === 'bug'
                    ? <Bug className="h-5 w-5 text-red-500" />
                    : <Lightbulb className="h-5 w-5 text-amber-500" />
                  }
                </div>
                <div>
                  <p className="font-semibold text-sm">{type === 'bug' ? (t.reportABug || 'Report a Bug') : (t.makeASuggestion || 'Make a Suggestion')}</p>
                  <p className="text-xs text-muted-foreground">
                    {type === 'bug' ? (t.tellUsWrong || "Tell us what's wrong with the app") : (t.tellUsHowToImprove || 'Tell us how to make the app better')}
                  </p>
                </div>
              </div>

              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={type === 'bug' ? (t.describeBug || 'Describe the bug...') : (t.shareYourIdea || 'Share your idea...')}
                rows={5}
                className="w-full rounded-xl border border-border bg-muted px-3 py-2.5 text-sm outline-none resize-none"
                autoFocus
              />
              {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
            </div>
          )}
        </div>

        {/* Fixed submit button — only shown on step 2 */}
        {type !== null && !success && (
          <div
            className="flex-shrink-0 px-6 pt-3 border-t border-border bg-background"
            style={{ paddingBottom: 'calc(1.5rem + env(safe-area-inset-bottom) + 64px)' }}
          >
            <button
              onClick={handleSubmit}
              disabled={!message.trim() || loading}
              className="w-full h-14 bg-foreground text-background rounded-2xl font-bold text-base disabled:opacity-40"
            >
              {loading ? (t.sending || 'Sending...') : (t.submit || 'Submit')}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
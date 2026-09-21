import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, AlertTriangle, ExternalLink, Loader2, ShieldAlert } from 'lucide-react';
import { base44 } from '@/api/base44Client';

function DeleteModal({ onClose, onConfirm, loading }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 px-4"
      style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 1.5rem)' }}>
      <div className="bg-background rounded-3xl w-full max-w-sm shadow-2xl overflow-hidden">
        <div className="bg-red-50 dark:bg-red-900/20 px-6 pt-7 pb-5 text-center">
          <div className="w-14 h-14 bg-red-100 dark:bg-red-900/40 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="h-7 w-7 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-red-600 dark:text-red-400">Delete Account?</h2>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-muted-foreground leading-relaxed mb-4">
            Deleting your account will permanently remove all your data, including profile, workouts,
            nutrition logs, progress history, AI data, and settings.
          </p>
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-2xl px-4 py-3 mb-5">
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium leading-relaxed">
              ⚠️ If you have an active Premium subscription, it will <strong>NOT</strong> be automatically
              cancelled. You must cancel it separately via the Apple App Store or Google Play Store.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => {
                const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
                const url = isIOS
                  ? 'https://apps.apple.com/account/subscriptions'
                  : 'https://play.google.com/store/account/subscriptions';
                window.open(url, '_blank');
              }}
              className="w-full h-12 rounded-2xl border border-border flex items-center justify-center gap-2 text-sm font-semibold text-foreground bg-card"
            >
              <ExternalLink className="h-4 w-4" />
              Manage Subscription
            </button>

            <button
              onClick={onConfirm}
              disabled={loading}
              className="w-full h-12 rounded-2xl bg-red-500 text-white text-sm font-bold flex items-center justify-center gap-2 disabled:opacity-60 active:scale-[0.98] transition-transform"
            >
              {loading
                ? <><Loader2 className="h-4 w-4 animate-spin" /> Deleting...</>
                : <><Trash2 className="h-4 w-4" /> Delete Permanently</>
              }
            </button>

            <button
              onClick={onClose}
              className="w-full h-11 text-sm text-muted-foreground font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProfileDeleteAccount() {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    setLoading(true);
    try {
      await base44.functions.invoke('deleteAccount', {});
      base44.auth.logout('/');
    } catch (err) {
      setLoading(false);
      alert('Could not delete your account. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="flex items-center gap-3 px-5 pt-6 pb-4 border-b border-border sticky top-0 bg-background z-10"
        style={{ paddingTop: `calc(env(safe-area-inset-top) + 1.5rem)` }}>
        <button onClick={() => navigate(-1)} aria-label="Back" className="w-11 h-11 flex items-center justify-center rounded-full hover:bg-muted">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-500" />
          <h1 className="text-lg font-bold text-red-500">Delete Account</h1>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-5 py-6 space-y-4">
        <div className="bg-card border border-red-200 dark:border-red-900/50 rounded-2xl overflow-hidden">
          <div className="p-5">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 bg-red-100 dark:bg-red-900/40 rounded-2xl flex items-center justify-center flex-shrink-0">
                <Trash2 className="h-5 w-5 text-red-500" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="font-bold text-red-600 dark:text-red-400 mb-1">Delete Account</h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Permanently delete your account and all associated data. This action is irreversible and cannot be undone.
                </p>
              </div>
            </div>
          </div>
          <div className="border-t border-red-200 dark:border-red-900/50 px-5 py-3">
            <button
              onClick={() => setShowModal(true)}
              className="w-full h-11 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              Delete Account
            </button>
          </div>
        </div>

        <div className="flex items-start gap-3 px-1">
          <AlertTriangle className="h-4 w-4 text-muted-foreground flex-shrink-0 mt-0.5" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Deleting your account does not automatically cancel your App Store or Google Play subscription. Please cancel it separately before deleting.
          </p>
        </div>
      </div>

      {showModal && (
        <DeleteModal
          onClose={() => { if (!loading) setShowModal(false); }}
          onConfirm={handleDelete}
          loading={loading}
        />
      )}
    </div>
  );
}
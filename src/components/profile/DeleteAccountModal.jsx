import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Trash2, AlertTriangle, X } from 'lucide-react';

const losses = [
  '🏋️ All workout logs & history',
  '🥗 All food logs & nutrition data',
  '💧 All water tracking data',
  '⚖️ All weight progress & goals',
  '🍽️ All meal plans & recipes',
  '💊 All supplement reminders',
  '🏆 All badges & streaks',
  '💳 Your subscription will be cancelled',
];

export default function DeleteAccountModal({ onCancel }) {
  const [step, setStep] = useState(1); // 1 = warning, 2 = confirm
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    await base44.functions.invoke('deleteAccount', {});
    base44.auth.logout();
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4 pb-24">
      <div className="bg-background rounded-3xl w-full max-w-md flex flex-col max-h-[80vh]">

        {step === 1 && (
          <>
            <div className="flex items-center justify-between p-6 pb-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <h2 className="text-lg font-bold text-red-500">Delete Account</h2>
              </div>
              <button onClick={onCancel}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed px-6 pb-3">
              This action is <span className="font-bold text-foreground">permanent and irreversible</span>. You will lose everything:
            </p>

            <div className="overflow-y-auto flex-1 px-6">
              {losses.map(loss => (
                <div key={loss} className="flex items-center gap-2 text-sm py-2 border-b border-border last:border-0">
                  <span>{loss}</span>
                </div>
              ))}
            </div>

            <div className="flex gap-3 p-6 pt-4">
              <button onClick={onCancel} className="flex-1 py-3 rounded-2xl border border-border text-sm font-semibold">
                Keep Account
              </button>
              <button onClick={() => setStep(2)} className="flex-1 py-3 rounded-2xl bg-red-500 text-white text-sm font-semibold">
                Continue
              </button>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div className="flex items-center justify-between p-6 pb-3">
              <h2 className="text-lg font-bold">Are you sure?</h2>
              <button onClick={onCancel}><X className="h-5 w-5 text-muted-foreground" /></button>
            </div>

            <p className="text-sm text-muted-foreground leading-relaxed px-6 pb-4">
              Your account and <strong>all data will be permanently deleted</strong>. Your subscription will be cancelled and you will not be charged again.
            </p>

            <div className="flex gap-3 p-6 pt-2">
              <button onClick={onCancel} className="flex-1 py-3 rounded-2xl border border-border text-sm font-semibold">
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-3 rounded-2xl bg-red-500 text-white text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" />
                {deleting ? 'Deleting...' : 'Delete Forever'}
              </button>
            </div>
          </>
        )}

      </div>
    </div>
  );
}
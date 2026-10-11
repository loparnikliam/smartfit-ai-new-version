import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Mail, Send, Users, CheckCircle, Lock } from 'lucide-react';

export default function AdminEmails() {
  const navigate = useNavigate();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const { data: currentUser, isLoading: loadingUser } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  // Recipients are resolved server-side (a profile only stores the owner's user
  // id, so the email address is not readable from the profile record).
  const { data: recipientData, isLoading } = useQuery({
    queryKey: ['marketingRecipients'],
    queryFn: () => base44.functions.invoke('sendMarketingEmail', { dry_run: true }),
    enabled: currentUser?.role === 'ceo & owner',
  });
  const recipients = recipientData?.data?.recipients || [];
  const consentCount = recipientData?.data?.total_with_consent ?? recipients.length;

  const { data: allProfiles = [] } = useQuery({
    queryKey: ['allProfiles'],
    queryFn: () => base44.entities.UserProfile.list(),
    enabled: currentUser?.role === 'ceo & owner',
  });

  if (loadingUser) return null;

  if (currentUser?.role !== 'ceo & owner') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 text-center px-6">
        <Lock className="h-10 w-10 text-muted-foreground" />
        <h1 className="text-xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground text-sm">This page is for admins only.</p>
      </div>
    );
  }

  const handleSend = async () => {
    if (!subject || !body) return;
    setSending(true);
    setResult(null);
    try {
      const res = await base44.functions.invoke('sendMarketingEmail', { subject, body });
      setResult(res.data);
    } catch (e) {
      setResult({ error: e?.message || 'Sending failed. Please try again.' });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-5 pt-8 pb-24">
      <button onClick={() => navigate('/')} className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
        ← Back
      </button>
      <h1 className="text-2xl font-bold mb-1">Email Marketing</h1>
      <p className="text-muted-foreground text-sm mb-8">Send emails to users who opted in.</p>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">Total Users</span>
          </div>
          <p className="text-3xl font-bold">{allProfiles.length}</p>
        </div>
        <div className="bg-card border border-border rounded-2xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Mail className="h-4 w-4 text-accent" />
            <span className="text-xs text-muted-foreground">Email Consent</span>
          </div>
          <p className="text-3xl font-bold text-accent">{consentCount}</p>
        </div>
      </div>

      {/* Users who consented */}
      <div className="bg-card border border-border rounded-2xl p-4 mb-6">
        <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-500" />
          Users opted in ({recipients.length})
        </h2>
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : recipients.length === 0 ? (
          <p className="text-sm text-muted-foreground">No users have opted in yet.</p>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {recipients.map(r => (
              <div key={r.email} className="flex items-center justify-between text-sm py-1.5 border-b border-border last:border-0">
                <span className="text-muted-foreground">{r.email}</span>
                <span className="text-xs bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">opted in</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Compose email */}
      <div className="bg-card border border-border rounded-2xl p-5 space-y-4">
        <h2 className="font-semibold text-sm">Compose Email</h2>
        <p className="text-xs text-muted-foreground -mt-2">Use <code className="bg-muted px-1 rounded">{'{{name}}'}</code> to personalise with the user's name.</p>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Subject</label>
          <input
            type="text"
            placeholder="Your weekly workout plan 💪"
            value={subject}
            onChange={e => setSubject(e.target.value)}
            className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>

        <div>
          <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Message</label>
          <textarea
            placeholder={`Hi {{name}},\n\nHere's your update...`}
            value={body}
            onChange={e => setBody(e.target.value)}
            rows={6}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring resize-none"
          />
        </div>

        {result && (
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ${result.error ? 'bg-destructive/10 text-destructive' : 'bg-emerald-50 text-emerald-700'}`}>
            {result.error ? result.error : `✓ Sent to ${result.sent} users${result.failed?.length ? ` (${result.failed.length} failed)` : ''}`}
          </div>
        )}

        <button
          onClick={handleSend}
          disabled={sending || !subject || !body || recipients.length === 0}
          className="w-full h-12 bg-foreground text-background rounded-xl font-semibold text-sm flex items-center justify-center gap-2 disabled:opacity-40"
        >
          <Send className="h-4 w-4" />
          {sending ? 'Sending...' : `Send to ${recipients.length} users`}
        </button>
      </div>
    </div>
  );
}
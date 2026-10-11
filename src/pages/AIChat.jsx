import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowLeft, Send, Loader2, Bot, User, Crown, History, Plus, Pencil, Check, X, MessageSquare, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import PaywallModal from '@/components/profile/PaywallModal';
import { invokeGated } from '@/lib/api-error';
import { formatDistanceToNow } from 'date-fns';

export default function AIChat() {
  const { t } = useLanguage();
  const [showPaywall, setShowPaywall] = useState(false);

  const { data: profiles = [] } = useQuery({
    queryKey: ['userProfile'],
    queryFn: () => base44.entities.UserProfile.list(),
  });
  const profile = profiles[0];
  const isPremium = profile?.subscription === 'premium';

  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [namingConvId, setNamingConvId] = useState(null); // conv being AI-named
  const [deletingId, setDeletingId] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    const convs = await base44.agents.listConversations({ agent_name: 'fitness_coach' });
    // Sort newest first
    const sorted = [...(convs || [])].filter(c => !c.metadata?.deleted).sort((a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0));
    setConversations(sorted);
    return sorted;
  };

  const autoNameConversation = async (conv, firstMessage) => {
    if (!conv?.id || namingConvId === conv.id) return;
    setNamingConvId(conv.id);
    try {
      const resp = await base44.functions.invoke('nameConversation', { firstMessage });
      const name = (resp.data?.title || '').trim() || firstMessage.slice(0, 30);
      await base44.agents.updateConversation(conv.id, { metadata: { name } });
      await loadConversations();
    } catch (_) {
      // fallback: keep existing name
    }
    setNamingConvId(null);
  };

  const startNewChat = async () => {
    const conv = await base44.agents.createConversation({
      agent_name: 'fitness_coach',
      metadata: { name: 'New Chat' },
    });
    setActiveConv(conv);
    setMessages([]);
    setShowHistory(false);
    loadConversations();
  };

  const openConversation = async (conv) => {
    const full = await base44.agents.getConversation(conv.id);
    setActiveConv(full);
    setMessages(full.messages || []);
    setShowHistory(false);
  };

  useEffect(() => {
    if (!activeConv?.id) return;
    const unsub = base44.agents.subscribeToConversation(activeConv.id, (data) => {
      setMessages(data.messages || []);
    });
    return () => unsub();
  }, [activeConv?.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || sending) return;
    const msg = input.trim();
    setInput('');
    setSending(true);

    let conv = activeConv;
    const isNewConv = !conv;
    if (!conv) {
      conv = await base44.agents.createConversation({
        agent_name: 'fitness_coach',
        metadata: { name: 'New Chat' },
      });
      setActiveConv(conv);
      loadConversations();
    }

    // Route the message through the premium-gated backend function so the
    // entitlement check is enforced server-side, not just in the client UI.
    try {
      const resp = await invokeGated(base44, 'coachSendMessage', { conversationId: conv.id, message: msg }, () => setShowPaywall(true));
      if (!resp) { setSending(false); return; }
    } catch (err) {
      setSending(false);
      return;
    }
    setSending(false);

    // Auto-name new conversations based on first message
    if (isNewConv || conv.metadata?.name === 'New Chat') {
      autoNameConversation(conv, msg);
    }
  };

  const startRename = (conv) => {
    setEditingId(conv.id);
    setEditName(conv.metadata?.name || '');
  };

  const deleteConversation = async (conv) => {
    setDeletingId(conv.id);
    try {
      await base44.agents.updateConversation(conv.id, { metadata: { deleted: true } });
      if (activeConv?.id === conv.id) {
        setActiveConv(null);
        setMessages([]);
      }
      await loadConversations();
    } catch (_) {}
    setDeletingId(null);
  };

  const saveRename = async (conv) => {
    if (!editName.trim()) return;
    await base44.agents.updateConversation(conv.id, { metadata: { name: editName.trim() } });
    setEditingId(null);
    loadConversations();
  };

  const suggestions = [t.suggestWorkout, t.mealIdeas, t.loseFatFaster, t.postWorkoutNutrition];

  const activeConvName = activeConv?.metadata?.name || 'AI Coach';

  if (profile && !isPremium) {
    return (
      <div className="h-screen flex flex-col bg-background max-w-lg mx-auto pt-[env(safe-area-inset-top)]">
        {showPaywall && <PaywallModal onClose={() => setShowPaywall(false)} units={profile?.units || 'metric'} profile={profile} />}
        <div className="flex items-center gap-3 p-4 border-b border-border">
          <Link to="/" className="text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="flex-1">
            <h1 className="text-sm font-bold">{t.aiCoach}</h1>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-5">
          <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center">
            <Crown className="w-9 h-9 text-foreground" />
          </div>
          <div>
            <p className="text-xl font-bold mb-2">{t.premiumFeature || 'Premium Feature'}</p>
            <p className="text-sm text-muted-foreground leading-relaxed">{t.premiumAiDesc}</p>
            </div>
            <button onClick={() => setShowPaywall(true)}
            className="bg-foreground text-background px-8 py-3.5 rounded-2xl text-sm font-bold">
            {t.upgradeToPremiun || 'Upgrade to Premium'}
            </button>
            <Link to="/" className="text-sm text-muted-foreground">← {t.back || 'Go back'}</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-background max-w-lg mx-auto relative pt-[env(safe-area-inset-top)]">

      {/* History Drawer */}
      {showHistory && (
        <div className="absolute inset-0 z-40 flex flex-col bg-background">
          <div className="flex items-center gap-3 p-4 border-b border-border">
            <button onClick={() => setShowHistory(false)} className="text-muted-foreground hover:text-foreground">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <h2 className="font-bold flex-1">{t.chatHistory || 'Chat History'}</h2>
            <button
              onClick={startNewChat}
              className="flex items-center gap-1.5 bg-foreground text-background px-3 py-1.5 rounded-xl text-xs font-semibold">
              <Plus className="h-3.5 w-3.5" /> {t.newChat || 'New Chat'}
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2">
            {conversations.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <MessageSquare className="h-10 w-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">{t.noPreviousChats || 'No previous chats yet'}</p>
              </div>
            )}
            {conversations.map(conv => (
              <div
                key={conv.id}
                className={cn(
                  'flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-all',
                  activeConv?.id === conv.id
                    ? 'bg-accent/10 border-accent/30'
                    : 'bg-card border-border hover:border-accent/30'
                )}
              >
                {editingId === conv.id ? (
                  <div className="flex-1 flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <Input
                      value={editName}
                      onChange={e => setEditName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && saveRename(conv)}
                      className="h-8 text-sm flex-1 rounded-lg"
                      autoFocus
                    />
                    <button onClick={() => saveRename(conv)} className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                      <Check className="h-3.5 w-3.5 text-white" />
                    </button>
                    <button onClick={() => setEditingId(null)} className="w-7 h-7 rounded-lg bg-muted border border-border flex items-center justify-center flex-shrink-0">
                      <X className="h-3.5 w-3.5 text-muted-foreground" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-w-0" onClick={() => openConversation(conv)}>
                      <p className="text-sm font-semibold truncate">
                        {conv.metadata?.name || 'Untitled Chat'}
                        {namingConvId === conv.id && <span className="ml-1 text-xs text-muted-foreground animate-pulse">naming…</span>}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {conv.created_date
                          ? formatDistanceToNow(new Date(conv.created_date), { addSuffix: true })
                          : ''}
                      </p>
                    </div>
                    <button
                      onClick={e => { e.stopPropagation(); startRename(conv); }}
                      className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 opacity-60 hover:opacity-100">
                      <Pencil className="h-3 w-3" />
                    </button>
                    <button
                      onClick={e => { e.stopPropagation(); deleteConversation(conv); }}
                      disabled={deletingId === conv.id}
                      className="w-7 h-7 rounded-lg bg-red-50 border border-red-200 flex items-center justify-center flex-shrink-0 opacity-70 hover:opacity-100">
                      {deletingId === conv.id
                        ? <Loader2 className="h-3 w-3 animate-spin text-red-400" />
                        : <Trash2 className="h-3 w-3 text-red-400" />}
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <Link to="/" className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <div className="w-9 h-9 bg-accent/10 rounded-xl flex items-center justify-center">
          <Bot className="h-5 w-5 text-accent" />
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold truncate">{activeConv ? activeConvName : t.aiCoach}</h1>
          <p className="text-[10px] text-muted-foreground">{t.aiGreetingDesc}</p>
        </div>
        <button
          onClick={() => setShowHistory(true)}
          className="w-9 h-9 rounded-xl border border-border flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors">
          <History className="h-4 w-4" />
        </button>
        <Button variant="outline" size="sm" onClick={startNewChat} className="rounded-xl text-xs">
          <Plus className="h-3.5 w-3.5 mr-1" />{t.newChat}
        </Button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !sending && (
          <div className="text-center py-12">
            <Bot className="h-12 w-12 text-accent/30 mx-auto mb-3" />
            <p className="font-semibold">{t.aiGreeting}</p>
            <p className="text-sm text-muted-foreground mt-1">{t.aiGreetingDesc}</p>
            <div className="flex flex-wrap gap-2 justify-center mt-4">
              {suggestions.map(q => (
                <button key={q} onClick={() => setInput(q)}
                  className="text-xs bg-muted px-3 py-1.5 rounded-xl hover:bg-accent/10 hover:text-accent transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.filter(m => m.role === 'user' || m.role === 'assistant').map((msg, i) => (
          <div key={i} className={cn('flex gap-2', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="h-3.5 w-3.5 text-accent" />
              </div>
            )}
            <div className={cn(
              'max-w-[80%] rounded-2xl px-4 py-2.5',
              msg.role === 'user' ? 'bg-accent text-accent-foreground' : 'bg-card border border-border'
            )}>
              {msg.role === 'user' ? (
                <p className="text-sm">{msg.content}</p>
              ) : (
                <ReactMarkdown className="text-sm prose prose-sm max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                  {msg.content}
                </ReactMarkdown>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 bg-muted rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <User className="h-3.5 w-3.5 text-muted-foreground" />
              </div>
            )}
          </div>
        ))}

        {sending && (
          <div className="flex gap-2">
            <div className="w-7 h-7 bg-accent/10 rounded-lg flex items-center justify-center">
              <Bot className="h-3.5 w-3.5 text-accent" />
            </div>
            <div className="bg-card border border-border rounded-2xl px-4 py-3">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 border-t border-border">
        <div className="flex gap-2">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder={t.askAiCoach}
            className="h-11 rounded-xl flex-1"
          />
          <Button onClick={sendMessage} disabled={!input.trim() || sending}
            className="h-11 w-11 rounded-xl bg-accent hover:bg-accent/90 text-accent-foreground p-0">
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
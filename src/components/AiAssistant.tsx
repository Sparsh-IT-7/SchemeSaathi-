import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Check,
  Copy,
  Loader2,
  MessageSquare,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AssistantMode, AssistantRole, ChatMessage, Language } from '../types';
import { evaluateEligibility, formatINR } from '../utils/eligibility';

function renderInlineBold(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-on-surface dark:text-dark-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function SafeMessageText({ text }: { text: string }) {
  const lines = text.split('\n');
  const blocks: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = (keyPrefix: string) => {
    if (listItems.length > 0) {
      blocks.push(
        <ul key={`${keyPrefix}-ul`} className="list-disc pl-5 space-y-1 my-1.5">
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineBold(item)}</li>
          ))}
        </ul>,
      );
      listItems = [];
    }
  };

  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList(`l${idx}`);
      return;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\.\s+/.test(trimmed)) {
      listItems.push(trimmed.replace(/^([-*]|\d+\.)\s+/, ''));
    } else {
      flushList(`l${idx}`);
      blocks.push(
        <p key={`p-${idx}`} className={idx > 0 ? 'mt-1.5' : ''}>
          {renderInlineBold(trimmed)}
        </p>,
      );
    }
  });
  flushList('end');

  return <div className="leading-relaxed">{blocks}</div>;
}

export function AiAssistant() {
  const {
    chatOpen,
    setChatOpen,
    chatMessages,
    setChatMessages,
    chatSessionId,
    setChatSessionId,
    clearChat,
    language,
    setLanguage,
    t,
    route,
    profile,
    schemes,
    geminiConfigured,
  } = useApp();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [assistantRole, setAssistantRole] = useState<AssistantRole>('guide');
  const [assistantMode, setAssistantMode] = useState<AssistantMode>('balanced');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (chatOpen) {
      window.setTimeout(() => {
        endRef.current?.scrollIntoView({ behavior: 'smooth' });
        inputRef.current?.focus();
      }, 60);
    }
  }, [chatOpen, chatMessages.length, sending]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const sendMessage = async (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const historyPayload = chatMessages
      .filter((m) => !m.isError)
      .slice(-12)
      .map((m) => ({ role: m.role, text: m.text }));

    setChatMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    const profileSummary = [
      `Name: ${profile.name || 'Citizen'}`,
      `Age: ${profile.age ?? 'Not provided'}`,
      `Gender: ${profile.gender || 'Not provided'}`,
      `State: ${profile.state || 'Not provided'}`,
      `District: ${profile.district || 'Not provided'}`,
      `Area: ${profile.areaType}`,
      `Occupation: ${profile.occupation || 'Not provided'}`,
      `Annual Family Income: ${formatINR(profile.annualIncome)}`,
      `Social Category: ${profile.socialCategory || 'Prefer not to say'}`,
      `EWS/BPL Confirmed: ${profile.ewsHolder ? 'Yes' : 'No'}`,
      `Person with Disability: ${profile.hasDisability ? `Yes (${profile.disabilityPercentage ?? 'percentage not provided'}%)` : 'No'}`,
      `Highest Education: ${profile.highestEducation || 'Not provided'}`,
      `Interested Groups: ${(profile.interestedGroups || []).join(', ') || 'None specified'}`,
    ].join(', ');

    const activeScheme = route.schemeId
      ? schemes.find((s) => s.id === route.schemeId || s.slug === route.schemeId)
      : undefined;
    const schemesContext = activeScheme
      ? `Currently viewing: ${activeScheme.name} | Ministry: ${activeScheme.ministry || activeScheme.department} | State: ${activeScheme.state} | Benefit: ${activeScheme.benefitSummary} | Official Website: ${activeScheme.officialUrl || 'Pending verification'} | Apply URL: ${activeScheme.applicationUrl || 'Unavailable'}`
      : '';

    const eligibilityContext = (activeScheme ? [activeScheme] : schemes.slice(0, 6))
      .filter((s) => s.active)
      .map((s) => {
        const a = evaluateEligibility(s, profile, language);
        return {
          schemeId: s.id,
          schemeName: s.name,
          status: a.statusLabel,
          matchedRules: a.rows.filter((r) => r.status === 'matched').map((r) => r.label),
          unmatchedRules: a.rows
            .filter((r) => r.status === 'unmatched')
            .map((r) => `${r.label}: ${r.note}`),
          missingInfo: a.rows
            .filter((r) => r.status === 'missing')
            .map((r) => `${r.label}: ${r.note}`),
          requiredDocuments: s.documents.filter((d) => d.required).map((d) => d.name),
          applicationSteps: s.applicationSteps.slice(0, 5),
          officialPortalUrl: s.officialUrl || undefined,
          applyUrl: s.applicationUrl || undefined,
          officialDomain: s.officialUrl ? s.officialDomain : undefined,
          verifiedDate: s.verifiedDate,
        };
      });

    try {
      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          language,
          role: assistantRole,
          mode: assistantMode,
          chatSessionId: chatSessionId || undefined,
          history: historyPayload,
          profileSummary,
          schemesContext,
          eligibilityContext,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
        model?: string;
        role?: AssistantRole;
        mode?: AssistantMode;
        chatSessionId?: string;
      };

      if (data.chatSessionId) {
        setChatSessionId(data.chatSessionId);
      }

      if (!res.ok || !data.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: data.error || t.assistant.errorGeneric,
            isError: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      } else {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: data.reply!,
            model: data.model,
            assistantRole: data.role || assistantRole,
            assistantMode: data.mode || assistantMode,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } catch {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: t.assistant.errorNetwork,
          isError: true,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage(input);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {/* Chat Panel */}
      <div
        className={`${
          chatOpen ? 'flex' : 'hidden'
        } mb-3 w-[calc(100vw-2.5rem)] sm:w-[410px] h-[560px] max-h-[calc(100vh-6.5rem)] flex-col bg-surface dark:bg-dark-surface border border-outline-strong dark:border-dark-outline-strong rounded-xl shadow-2xl overflow-hidden`}
        role="dialog"
        aria-label={t.assistant.title}
      >
        {/* Header */}
        <div className="bg-primary text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0 border-b-2 border-accent">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Bot className="w-4.5 h-4.5 text-accent" />
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">{t.assistant.title}</div>
              <div className="text-[11px] text-white/75 truncate">{t.assistant.subtitle}</div>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              aria-label={t.assistant.languageSelectLabel}
              className="bg-white/10 text-white border border-white/25 rounded px-1.5 py-1 text-[11px] cursor-pointer"
            >
              <option value="en" className="text-on-surface bg-surface">EN</option>
              <option value="hi" className="text-on-surface bg-surface">हिं</option>
              <option value="mr" className="text-on-surface bg-surface">मर</option>
            </select>
            <button
              type="button"
              onClick={clearChat}
              className="p-1.5 rounded hover:bg-white/15 text-white/85 hover:text-white transition-colors"
              title={t.assistant.clearConversation}
              aria-label={t.assistant.clearConversation}
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(false)}
              className="p-1.5 rounded hover:bg-white/15 text-white/85 hover:text-white transition-colors"
              title={t.assistant.closeAssistant}
              aria-label={t.assistant.closeAssistant}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Role & Speed Selector Bar */}
        <div className="px-3 py-2 bg-surface dark:bg-dark-surface border-b border-outline dark:border-dark-outline flex items-center gap-2 shrink-0">
          <div className="flex-1 min-w-0">
            <label htmlFor="ai-role-select" className="sr-only">{t.assistant.roleLabel}</label>
            <select
              id="ai-role-select"
              value={assistantRole}
              onChange={(e) => setAssistantRole(e.target.value as AssistantRole)}
              className="w-full px-2 py-1 text-[11px] font-medium rounded-md border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface cursor-pointer focus:outline-none focus:border-secondary"
            >
              <option value="guide">{t.assistant.roleGuide}</option>
              <option value="eligibility">{t.assistant.roleEligibility}</option>
              <option value="documents">{t.assistant.roleDocuments}</option>
            </select>
          </div>
          <div className="flex-1 min-w-0">
            <label htmlFor="ai-mode-select" className="sr-only">{t.assistant.modeLabel}</label>
            <select
              id="ai-mode-select"
              value={assistantMode}
              onChange={(e) => setAssistantMode(e.target.value as AssistantMode)}
              className="w-full px-2 py-1 text-[11px] font-medium rounded-md border border-outline dark:border-dark-outline bg-surface-subtle dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface cursor-pointer focus:outline-none focus:border-secondary"
            >
              <option value="fast">{t.assistant.modeFast}</option>
              <option value="balanced">{t.assistant.modeBalanced}</option>
              <option value="detailed">{t.assistant.modeDetailed}</option>
            </select>
          </div>
        </div>

        {!geminiConfigured && (
          <div className="px-3.5 py-2.5 bg-warning-container/70 dark:bg-dark-warning-container/50 border-b border-warning/30 text-[11px] text-on-warning-container dark:text-dark-on-warning-container flex items-start gap-2 shrink-0">
            <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-warning" />
            <div>
              <span className="font-semibold">{t.assistant.configNoticeTitle}: </span>
              <span>{t.assistant.configNoticeBody}</span>
            </div>
          </div>
        )}

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-surface-subtle dark:bg-dark-surface-subtle">
          {chatMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[87%] rounded-lg px-3.5 py-2.5 text-sm shadow-xs ${
                  msg.role === 'user'
                    ? 'bg-primary text-white rounded-br-none'
                    : msg.isError
                      ? 'bg-error-container dark:bg-dark-error-container text-on-error-container dark:text-dark-on-error-container border border-error/30 rounded-bl-none'
                      : 'bg-surface dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface border border-outline dark:border-dark-outline rounded-bl-none'
                }`}
              >
                {msg.isError ? (
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-error dark:text-dark-on-error-container" />
                    <span>{msg.text}</span>
                  </div>
                ) : (
                  <SafeMessageText text={msg.text} />
                )}
                <div
                  className={`flex items-center justify-between gap-3 text-[10px] mt-1.5 ${
                    msg.role === 'user'
                      ? 'text-white/70 justify-end'
                      : 'text-on-surface-muted dark:text-dark-on-surface-muted'
                  }`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span>{msg.timestamp}</span>
                    {msg.role === 'assistant' && msg.model && !msg.isError && (
                      <span className="font-mono opacity-75 truncate">· {msg.model}</span>
                    )}
                  </div>
                  {msg.role === 'assistant' && !msg.isError && msg.id !== 'welcome' && !msg.id.startsWith('welcome-') && (
                    <button
                      type="button"
                      onClick={() => void handleCopy(msg.id, msg.text)}
                      aria-label={copiedId === msg.id ? t.assistant.copiedLabel : t.assistant.copyLabel}
                      title={copiedId === msg.id ? t.assistant.copiedLabel : t.assistant.copyLabel}
                      className="inline-flex items-center gap-0.5 hover:text-primary dark:hover:text-dark-on-surface transition-colors shrink-0"
                    >
                      {copiedId === msg.id ? (
                        <Check className="w-3 h-3 text-success" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="bg-surface dark:bg-dark-surface-container border border-outline dark:border-dark-outline rounded-lg rounded-bl-none px-3.5 py-2.5 text-sm text-on-surface-muted dark:text-dark-on-surface-muted flex items-center gap-2 shadow-xs">
                <Loader2 className="w-4 h-4 animate-spin text-secondary dark:text-dark-secondary-text" />
                <span>{t.assistant.thinking}</span>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-3 py-2 bg-surface dark:bg-dark-surface border-t border-outline dark:border-dark-outline flex gap-1.5 overflow-x-auto shrink-0">
          {t.assistant.suggestedPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={sending}
              onClick={() => void sendMessage(prompt)}
              className="px-2.5 py-1 rounded-md text-xs font-medium bg-surface-container dark:bg-dark-surface-container text-primary dark:text-dark-on-surface border border-outline dark:border-dark-outline hover:border-secondary dark:hover:border-dark-secondary-text whitespace-nowrap shrink-0 transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage(input);
          }}
          className="p-3 bg-surface dark:bg-dark-surface border-t border-outline dark:border-dark-outline shrink-0 space-y-1.5"
        >
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t.assistant.placeholder}
              disabled={sending}
              className="flex-1 min-w-0 max-h-24 resize-none px-3 py-2 text-sm rounded-md border border-outline-strong dark:border-dark-outline-strong bg-surface-subtle dark:bg-dark-surface-container text-on-surface dark:text-dark-on-surface placeholder:text-on-surface-muted/70 focus:outline-none focus:border-secondary"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="p-2.5 rounded-md bg-secondary text-white hover:bg-primary transition-colors disabled:opacity-45 shrink-0"
              aria-label={t.assistant.sendMessage}
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <div className="text-[10px] text-on-surface-muted dark:text-dark-on-surface-muted flex items-center justify-between gap-2 px-0.5">
            <span className="truncate">{t.assistant.multiTurnHint}</span>
            <span className="shrink-0 opacity-80">{t.assistant.freeTierNote}</span>
          </div>
        </form>
      </div>

      {/* Floating Trigger */}
      <button
        type="button"
        onClick={() => setChatOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#12365A] dark:bg-dark-primary text-white font-semibold text-xs shadow-lg border border-white/15 hover:bg-[#0F766E] dark:hover:bg-dark-secondary transition-colors"
        aria-expanded={chatOpen}
        aria-label={t.assistant.toggleLabel}
      >
        {chatOpen ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4 text-[#F4A340]" />}
        <span>{t.assistant.triggerLabel}</span>
      </button>
    </div>
  );
}

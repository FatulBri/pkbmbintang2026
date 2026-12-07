'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import type { ChatResultType } from '@/lib/types';
import { CHAT_MAX_MESSAGE_LENGTH } from '@/lib/validation/chat';
import { t } from '@/lib/i18n';
import type { Locale } from '@/lib/preferences';

interface ChatMessageItem {
  id: string;
  role: 'user' | 'bot';
  text: string;
  jenis_hasil?: ChatResultType;
  relatedQuestion?: string;
}

interface ChatWidgetProps {
  whatsappDigits: string;
  contactEmail: string;
  locale: Locale;
}

function buildEscalationHref(
  whatsappDigits: string,
  contactEmail: string,
  locale: Locale,
  question?: string
): string | null {
  const digits = whatsappDigits.replace(/\D/g, '');
  const summary = (question || '').trim().slice(0, 160);
  const prefill =
    locale === 'en'
      ? summary
        ? `Hello PKBM Bintang staff, I have a question: "${summary}"`
        : 'Hello PKBM Bintang staff, I would like to ask about official information.'
      : summary
        ? `Halo pengurus PKBM Bintang, saya ingin menanyakan hal berikut: "${summary}"`
        : 'Halo pengurus PKBM Bintang, saya ingin menanyakan informasi resmi lembaga.';
  if (digits) return `https://wa.me/${digits}?text=${encodeURIComponent(prefill)}`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)) return null;
  const subject = locale === 'en' ? 'PKBM Bintang information' : 'Informasi PKBM Bintang';
  return `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(prefill)}`;
}

function shouldShowEscalation(jenis?: ChatResultType): boolean {
  return jenis === 'fallback' || jenis === 'biaya' || jenis === 'galat';
}

const RESULT_META: Record<Exclude<ChatResultType, 'terjawab'>, { key: 'chatCostLabel' | 'chatFallbackLabel' | 'chatErrorLabel'; textClass: string }> = {
  biaya: {
    key: 'chatCostLabel',
    textClass: 'text-ungu',
  },
  fallback: {
    key: 'chatFallbackLabel',
    textClass: 'text-ungu',
  },
  galat: {
    key: 'chatErrorLabel',
    textClass: 'text-merah',
  },
};

export function ChatWidget({ whatsappDigits, contactEmail, locale }: ChatWidgetProps) {
  const [ready, setReady] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  useEffect(() => setReady(true), []);

  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 'welcome-bot',
      role: 'bot',
      text: t(locale, 'chatWelcome'),
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [open, messages, sending]);

  useEffect(() => {
    if (!open) return;
    inputRef.current?.focus();
    const panel = inputRef.current?.closest('section');
    function onEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') closePanel();
    }
    panel?.addEventListener('keydown', onEscape);
    return () => panel?.removeEventListener('keydown', onEscape);
  }, [open]);

  function closePanel() {
    setOpen(false);
    launcher.current?.focus();
  }

  async function submitQuestion() {
    if (sending) return;
    setValidationError(null);

    const trimmed = inputValue.trim();
    if (!trimmed) {
      setValidationError(t(locale, 'chatEmpty'));
      return;
    }

    if (trimmed.length > CHAT_MAX_MESSAGE_LENGTH) {
      setValidationError(
        t(locale, 'chatTooLong')
          .replace('{length}', String(trimmed.length))
          .replaceAll('{max}', String(CHAT_MAX_MESSAGE_LENGTH))
      );
      return;
    }

    const userMsg: ChatMessageItem = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setSending(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pesan: trimmed, locale }),
      });

      let body: { jenis_hasil?: ChatResultType; pesan?: string } | null = null;
      try {
        body = (await res.json()) as { jenis_hasil?: ChatResultType; pesan?: string };
      } catch {
        body = null;
      }

      const resultType: ChatResultType =
        body?.jenis_hasil &&
        ['terjawab', 'fallback', 'biaya', 'galat'].includes(body.jenis_hasil)
          ? body.jenis_hasil
          : 'galat';

      const replyText =
        body?.pesan && body.pesan.trim().length > 0
          ? body.pesan.trim()
            : t(locale, 'chatError');

      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'bot',
          text: replyText,
          jenis_hasil: resultType,
          relatedQuestion: trimmed,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          role: 'bot',
          text: t(locale, 'chatConnectionError'),
          jenis_hasil: 'galat',
          relatedQuestion: trimmed,
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  function handleFormSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitQuestion();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      void submitQuestion();
    }
  }

  return (
    <>
      {open && (
        <section
          role="dialog"
          id="chat-widget-panel"
          aria-label={t(locale, 'chatTitle')}
          data-testid="chat-panel"
          className="fixed bottom-20 left-4 right-4 z-50 flex max-h-[min(74vh,520px)] flex-col border border-tinta border-t-2 border-t-hijau bg-kertas sm:left-auto sm:right-4 sm:w-[390px]"
        >
          {/* Header Panel */}
          <div className="flex items-center justify-between gap-3 border-b border-garis bg-hijau px-4 py-3 text-kertas">
            <div className="min-w-0">
              <p className="truncate font-serif text-base font-semibold">
                {t(locale, 'chatTitle')}
              </p>
              <p className="truncate text-xs text-kertas/85">
                {t(locale, 'chatTopics')}
              </p>
            </div>
            <button
              type="button"
              data-testid="chat-close"
              aria-label={t(locale, 'chatClosePanel')}
              onClick={closePanel}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-kertas/35 text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Penafian Singkat */}
          <div
            data-testid="chat-disclaimer"
            className="border-b border-garis bg-kertas-gelap px-4 py-2 text-xs leading-snug text-tinta-redup"
          >
            {t(locale, 'chatDisclaimer')}
          </div>

          {/* Daftar Pesan */}
          <div
            ref={scrollContainerRef}
            data-testid="chat-messages"
            className="flex-1 space-y-3 overflow-y-auto px-4 py-3"
          >
            {messages.map((msg) => {
              if (msg.role === 'user') {
                return (
                  <div key={msg.id} className="flex justify-end">
                    <div
                      data-testid="chat-message-user"
                      className="max-w-[85%] rounded-[4px] border border-hijau bg-kertas-gelap px-3.5 py-2.5 text-sm text-tinta"
                    >
                      <p className="whitespace-pre-line break-words">{msg.text}</p>
                    </div>
                  </div>
                );
              }

              const meta =
                msg.jenis_hasil && msg.jenis_hasil !== 'terjawab'
                  ? RESULT_META[msg.jenis_hasil]
                  : null;
              const showEscalate = shouldShowEscalation(msg.jenis_hasil);
              const escalationHref = showEscalate
                ? buildEscalationHref(whatsappDigits, contactEmail, locale, msg.relatedQuestion)
                : null;

              return (
                <div key={msg.id} className="flex justify-start">
                  <div
                    data-testid="chat-message-bot"
                    data-result-type={msg.jenis_hasil ?? 'sapaan'}
                    className="max-w-[90%] rounded-[4px] border border-garis bg-white px-3.5 py-2.5 text-sm text-tinta"
                  >
                    {meta && (
                      <p className={`mb-1.5 text-xs font-semibold ${meta.textClass}`}>
                        {t(locale, meta.key)}
                      </p>
                    )}

                    <p className="whitespace-pre-line break-words leading-relaxed">{msg.text}</p>

                    {escalationHref && (
                      <div className="mt-3 border-t border-garis pt-2.5">
                        <a
                          href={escalationHref}
                          target={escalationHref.startsWith('https://') ? '_blank' : undefined}
                          rel={
                            escalationHref.startsWith('https://')
                              ? 'noopener noreferrer'
                              : undefined
                          }
                          data-testid="chat-escalate-wa"
                          className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-[4px] border border-ungu bg-kertas px-3 py-1.5 text-xs font-semibold text-ungu transition-colors duration-150 hover:bg-ungu hover:text-kertas"
                        >
                          <span>{t(locale, 'chatContactManager')}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sending && (
              <div className="flex justify-start">
                <div
                  data-testid="chat-typing"
                  className="rounded-[4px] border border-garis bg-white px-3.5 py-2 text-xs font-medium text-tinta-redup"
                >
                  {t(locale, 'chatTyping')}
                </div>
              </div>
            )}
          </div>

          {/* Form Input */}
          <form onSubmit={handleFormSubmit} className="border-t border-garis bg-kertas-gelap p-3">
            {validationError && (
              <div
                role="alert"
                data-testid="chat-error"
                className="mb-2 flex items-start gap-2 rounded-[4px] border border-merah bg-kertas px-2.5 py-2 text-xs font-medium text-merah"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="flex items-end gap-2">
              <div className="min-w-0 flex-1">
                <label htmlFor="chat-widget-input" className="sr-only">
                  {t(locale, 'chatInputLabel')}
                </label>
                <textarea
                  id="chat-widget-input"
                  ref={inputRef}
                  data-testid="chat-input"
                  rows={2}
                  value={inputValue}
                  onChange={(e) => {
                    setInputValue(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  onKeyDown={handleKeyDown}
                  placeholder={t(locale, 'chatPlaceholder')}
                  className="block w-full resize-none rounded-[4px] border border-garis bg-kertas px-3 py-2 text-sm text-tinta placeholder:text-tinta-redup focus:border-hijau focus:outline-none"
                />
              </div>

              <button
                type="submit"
                data-testid="chat-submit"
                disabled={sending}
                aria-label={t(locale, 'chatSendQuestion')}
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-[4px] bg-hijau px-3.5 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap disabled:opacity-60"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>{t(locale, 'chatSend')}</span>
              </button>
            </div>

            <div className="mt-1.5 flex items-center justify-between text-[11px] text-tinta-redup">
              <span>{t(locale, 'chatEnterToSend')}</span>
              <span
                className={`tabular-nums ${
                  inputValue.trim().length > CHAT_MAX_MESSAGE_LENGTH
                    ? 'font-semibold text-merah'
                    : ''
                }`}
              >
                {inputValue.trim().length}/{CHAT_MAX_MESSAGE_LENGTH}
              </span>
            </div>
          </form>
        </section>
      )}

      {/* Tombol Mengambang */}
      <button
        type="button"
        data-testid="chat-toggle"
        ref={launcher}
        disabled={!ready}
        hidden={!ready}
        aria-controls={open ? 'chat-widget-panel' : undefined}
        aria-expanded={open}
        aria-label={t(locale, open ? 'chatCloseAssistant' : 'chatOpenAssistant')}
        onClick={() => setOpen((prev) => !prev)}
        className="hidden:hidden fixed bottom-4 right-4 z-40 inline-flex h-11 min-h-[44px] items-center gap-2 whitespace-nowrap rounded-[4px] border border-hijau-gelap bg-hijau px-4 py-2 text-sm font-semibold text-kertas transition-colors duration-150 hover:bg-hijau-gelap"
      >
        {open ? (
          <>
            <X className="h-4 w-4 shrink-0" />
            <span>{t(locale, 'chatCloseButton')}</span>
          </>
        ) : (
          <>
            <MessageSquare className="h-4 w-4 shrink-0" />
            <span>{t(locale, 'chatOpenButton')}</span>
          </>
        )}
      </button>
    </>
  );
}

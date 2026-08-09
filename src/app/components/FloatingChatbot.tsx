import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageCircle, X, Send, Mic } from 'lucide-react';
import type { Lang } from '../i18n/uiStrings';
import {
  CHATBOT_SUGGESTIONS,
  buildWelcomeMessage,
  computeReplyDelayMs,
  formatBotReply,
  generateChatbotReply,
  loadUserChatContext,
} from '../chatbot/chatbotBrain';

interface Message {
  id: number;
  text: string;
  sender: 'user' | 'bot';
  time: string;
}

function nowTime(): string {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

export function FloatingChatbot({ language = 'en' }: { language?: Lang }) {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [suggestionsVisible, setSuggestionsVisible] = useState(true);
  const idRef = useRef(1);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void; abort?: () => void } | null>(null);
  /** Last scheme card key — for follow-ups (“documents”, “yes”, “helpline”) */
  const lastSchemeKeyRef = useRef<string | null>(null);

  const [messages, setMessages] = useState<Message[]>(() => {
    const ctx = loadUserChatContext();
    return [
      {
        id: 1,
        text: buildWelcomeMessage(ctx),
        sender: 'bot',
        time: nowTime(),
      },
    ];
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const appendBot = useCallback((text: string) => {
    idRef.current += 1;
    setMessages(prev => [
      ...prev,
      { id: idRef.current, text, sender: 'bot', time: nowTime() },
    ]);
  }, []);

  const appendUser = useCallback((text: string) => {
    idRef.current += 1;
    setMessages(prev => [
      ...prev,
      { id: idRef.current, text, sender: 'user', time: nowTime() },
    ]);
  }, []);

  const sendWithText = useCallback(
    (raw: string) => {
      const trimmed = raw.trim();
      if (!trimmed) return;

      setSuggestionsVisible(false);
      appendUser(trimmed);
      setMessage('');

      const ctx = loadUserChatContext();
      const reply = generateChatbotReply(trimmed, ctx, {
        lastSchemeKey: lastSchemeKeyRef.current,
      });
      const delay = computeReplyDelayMs(reply.text, trimmed);

      setIsTyping(true);
      window.setTimeout(() => {
        setIsTyping(false);
        appendBot(reply.text);
        lastSchemeKeyRef.current = reply.schemeKey;
      }, delay);
    },
    [appendBot, appendUser]
  );

  const handleSend = () => {
    sendWithText(message);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const startVoiceInput = useCallback(() => {
    if (typeof window === 'undefined' || !window.isSecureContext) {
      appendBot(
        'Voice needs a secure page (HTTPS or localhost). You can still type your question below.'
      );
      return;
    }

    const Win = window as typeof window & {
      SpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult: ((e: Event) => void) | null;
        onerror: ((e: Event) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
      webkitSpeechRecognition?: new () => {
        lang: string;
        interimResults: boolean;
        continuous: boolean;
        maxAlternatives: number;
        onresult: ((e: Event) => void) | null;
        onerror: ((e: Event) => void) | null;
        onend: (() => void) | null;
        start: () => void;
        stop: () => void;
      };
    };

    const SR = Win.SpeechRecognition ?? Win.webkitSpeechRecognition;
    if (!SR) {
      appendBot('Voice input works best in Chrome or Edge. Please type your question.');
      return;
    }

    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }

    const recognition = new SR();
    recognition.lang = language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: Event) => {
      const ev = event as unknown as {
        results: { 0: { 0: { transcript: string } } };
      };
      const transcript = ev.results[0][0].transcript?.trim() ?? '';
      setIsVoiceRecording(false);
      recognitionRef.current = null;
      if (transcript) sendWithText(transcript);
    };

    recognition.onerror = (event: Event) => {
      setIsVoiceRecording(false);
      recognitionRef.current = null;
      const code =
        typeof event === 'object' &&
        event !== null &&
        'error' in event &&
        typeof (event as { error?: string }).error === 'string'
          ? (event as { error: string }).error
          : '';
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        appendBot('Microphone permission is off. Allow the mic for this site, or type your question.');
      } else if (code && code !== 'aborted') {
        appendBot('Could not hear that clearly. Please try again or type your question.');
      }
    };

    recognition.onend = () => {
      setIsVoiceRecording(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    setIsVoiceRecording(true);
    try {
      recognition.start();
    } catch {
      setIsVoiceRecording(false);
      recognitionRef.current = null;
      appendBot('Could not start voice input. Please type your question.');
    }
  }, [appendBot, language, sendWithText]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        /* ignore */
      }
    };
  }, []);

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            exit={{ scale: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 z-50 cursor-pointer"
            aria-label="Open Jan Sampark chat"
            style={{
              width: 60,
              height: 60,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
              border: 'none',
              boxShadow: '0 8px 30px rgba(245,158,11,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <MessageCircle size={28} color="#0F172A" />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 z-50 flex flex-col"
            role="dialog"
            aria-label="Jan Sampark chat"
            style={{
              width: 380,
              maxWidth: '90vw',
              height: 560,
              maxHeight: '85vh',
              background: '#1E293B',
              borderRadius: 20,
              border: '1.5px solid rgba(245,158,11,0.3)',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
            }}
          >
            <div
              style={{
                borderBottom: '1.5px solid #334155',
                background: 'linear-gradient(135deg, #1E3A8A, #3B82F6)',
                borderTopLeftRadius: 20,
                borderTopRightRadius: 20,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: '50%',
                    background: 'rgba(245,158,11,0.2)',
                    border: '2px solid #F59E0B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <MessageCircle size={20} color="#F59E0B" />
                </div>
                <div>
                  <h3 style={{ color: '#F8FAFC', fontSize: 16, fontWeight: 700, margin: 0 }}>Jan Sampark</h3>
                  <p style={{ color: '#94A3B8', fontSize: 11, margin: 0 }}>Schemes, documents & helplines</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: 'none',
                  borderRadius: 8,
                  padding: 6,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={20} color="#F8FAFC" />
              </button>
            </div>

            <div
              style={{
                flex: 1,
                overflowY: 'auto',
                padding: 16,
                background: '#0F172A',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                minHeight: 0,
              }}
            >
              {messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  }}
                >
                  <div
                    style={{
                      maxWidth: '88%',
                      borderRadius: 16,
                      padding: '10px 16px',
                      background:
                        msg.sender === 'user'
                          ? 'linear-gradient(135deg, #F59E0B, #FBBF24)'
                          : '#1E293B',
                      border: msg.sender === 'bot' ? '1px solid #334155' : 'none',
                    }}
                  >
                    {msg.sender === 'bot' ? (
                      <div
                        style={{
                          color: '#F8FAFC',
                          fontSize: 13,
                          lineHeight: 1.55,
                          fontWeight: 400,
                        }}
                        dangerouslySetInnerHTML={{ __html: formatBotReply(msg.text) }}
                      />
                    ) : (
                      <p
                        style={{
                          color: '#0F172A',
                          fontSize: 13,
                          lineHeight: 1.5,
                          whiteSpace: 'pre-wrap',
                          fontWeight: 600,
                          margin: 0,
                        }}
                      >
                        {msg.text}
                      </p>
                    )}
                    <span
                      style={{
                        color: msg.sender === 'user' ? '#1E293B' : '#64748B',
                        fontSize: 10,
                        marginTop: 6,
                        display: 'block',
                      }}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                  <div
                    style={{
                      borderRadius: 16,
                      padding: '12px 18px',
                      background: '#1E293B',
                      border: '1px solid #334155',
                      display: 'flex',
                      gap: 5,
                      alignItems: 'center',
                    }}
                    aria-hidden
                  >
                    {[0, 1, 2].map(i => (
                      <span
                        key={i}
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: '50%',
                          background: '#64748B',
                          animation: `chatbotDot 1s ease-in-out ${i * 0.15}s infinite`,
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {suggestionsVisible && (
              <div
                style={{
                  padding: '8px 12px',
                  borderTop: '1px solid #334155',
                  borderBottom: '1px solid #334155',
                  background: '#0F172A',
                }}
              >
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {CHATBOT_SUGGESTIONS.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => sendWithText(s)}
                      style={{
                        background: 'rgba(59,130,246,0.12)',
                        border: '1px solid rgba(59,130,246,0.35)',
                        borderRadius: 999,
                        padding: '5px 10px',
                        fontSize: 11,
                        color: '#60A5FA',
                        fontWeight: 500,
                        cursor: 'pointer',
                        fontFamily: 'inherit',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                padding: 12,
                background: '#1E293B',
                borderBottomLeftRadius: 20,
                borderBottomRightRadius: 20,
              }}
            >
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
                <textarea
                  placeholder="Try: PM Kisan, Ayushman, scholarships…"
                  value={message}
                  onChange={e => {
                    setMessage(e.target.value);
                    if (e.target.value.trim().length > 0) setSuggestionsVisible(false);
                  }}
                  onKeyDown={handleKeyDown}
                  rows={1}
                  aria-label="Message"
                  style={{
                    flex: 1,
                    minHeight: 40,
                    maxHeight: 100,
                    resize: 'none',
                    background: '#0F172A',
                    border: '1.5px solid #334155',
                    borderRadius: 12,
                    padding: '10px 12px',
                    color: '#F8FAFC',
                    fontSize: 13,
                    outline: 'none',
                    fontFamily: 'inherit',
                    lineHeight: 1.4,
                  }}
                />
                <button
                  type="button"
                  onClick={startVoiceInput}
                  disabled={isVoiceRecording || isTyping}
                  title={language === 'hi' ? 'बोलकर पूछें' : 'Speak your question'}
                  aria-label="Voice input"
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: isVoiceRecording ? 'rgba(220,38,38,0.35)' : 'rgba(245,158,11,0.15)',
                    border: `1.5px solid ${isVoiceRecording ? '#dc2626' : '#F59E0B'}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: isTyping ? 'not-allowed' : 'pointer',
                    flexShrink: 0,
                    opacity: isTyping ? 0.5 : 1,
                  }}
                >
                  <Mic size={18} color={isVoiceRecording ? '#fca5a5' : '#F59E0B'} />
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isTyping || !message.trim()}
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 12,
                    background: 'linear-gradient(135deg, #F59E0B, #FBBF24)',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 4px 15px rgba(245,158,11,0.3)',
                    cursor: message.trim() && !isTyping ? 'pointer' : 'not-allowed',
                    flexShrink: 0,
                    opacity: message.trim() && !isTyping ? 1 : 0.45,
                  }}
                  aria-label="Send"
                >
                  <Send size={18} color="#0F172A" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @keyframes chatbotDot {
          0%, 80%, 100% { opacity: 0.35; transform: scale(0.85); }
          40% { opacity: 1; transform: scale(1); }
        }
        .chatbot-message a { color: #38bdf8; }
      `}</style>
    </>
  );
}

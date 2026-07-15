import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff, Volume2, AlertTriangle, RefreshCw } from 'lucide-react';
import type { ChatMessage, RolePlay } from '../types';

// Custom SpeechRecognition interface for cross-browser compatibility
interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

const ROLE_PLAY_OPTIONS: { value: RolePlay; label: string; emoji: string }[] = [
  { value: 'free', label: 'Free Conversation', emoji: '💬' },
  { value: 'barista', label: 'Barista', emoji: '☕' },
  { value: 'taxi', label: 'Taxi Driver', emoji: '🚕' },
  { value: 'job_interview', label: 'Job Interview', emoji: '💼' },
];

const hasSpeechRecognition =
  typeof window !== 'undefined' &&
  ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

function speakSpanish(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'es-ES';
  utterance.rate = 0.9;

  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find((v) => v.lang.startsWith('es'));
  if (esVoice) utterance.voice = esVoice;

  window.speechSynthesis.speak(utterance);
}

interface ChatTabProps {
  onWordLearned?: (word: string) => void;
}

export default function ChatTab({ onWordLearned }: ChatTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [scenario, setScenario] = useState<RolePlay>('free');
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const startListening = () => {
    if (!hasSpeechRecognition) return;
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0][0].transcript;
      setInput((prev) => prev + transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setIsListening(false);
  };

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const allMessages = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: allMessages, scenario }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.status}`);
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: data.spanish || '',
        spanish: data.spanish,
        pronunciation: data.pronunciation,
        english: data.english,
        correction: data.correction || null,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);

      if (onWordLearned && data.spanish) {
        const firstWord = data.spanish.split(/\s+/)[0].replace(/[¿?¡!.,]/g, '');
        if (firstWord) onWordLearned(firstWord);
      }
    } catch (err) {
      setError(String(err));
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => {
    setMessages([]);
    setError(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '12px' }}>
      {/* Controls row */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
        <select
          id="scenario-select"
          value={scenario}
          onChange={(e) => setScenario(e.target.value as RolePlay)}
          className="input-field"
          style={{ maxWidth: '220px', padding: '0.5rem 0.75rem' }}
        >
          {ROLE_PLAY_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.emoji} {o.label}
            </option>
          ))}
        </select>

        <button
          onClick={clearChat}
          className="btn-ghost"
          title="Clear chat"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '0.5rem 0.75rem' }}
        >
          <RefreshCw size={14} />
          <span>Clear</span>
        </button>
      </div>

      {/* Speech warning */}
      {!hasSpeechRecognition && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(251,191,36,0.08)',
            border: '1px solid rgba(251,191,36,0.25)',
            borderRadius: '10px',
            padding: '0.6rem 0.9rem',
            fontSize: '0.82rem',
            color: 'hsl(38,95%,72%)',
          }}
        >
          <AlertTriangle size={14} />
          <span>Speech recognition requires Chrome or Edge. Mic is disabled.</span>
        </div>
      )}

      {/* Empty state */}
      {messages.length === 0 && (
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            opacity: 0.6,
          }}
        >
          <span style={{ fontSize: '3rem' }}>🌮</span>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: '300px' }}>
            ¡Hola! I'm Sofía, your Spanish tutor. Type or speak to start a conversation.
          </p>
        </div>
      )}

      {/* Messages */}
      <div
        id="chat-messages"
        style={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          paddingRight: '4px',
        }}
      >
        {messages.map((msg) => (
          <React.Fragment key={msg.id}>
            {msg.role === 'user' ? (
              <div className="bubble-user fade-in">
                <p style={{ fontSize: '0.95rem' }}>{msg.content}</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div className="bubble-assistant fade-in">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '3px' }}>
                        {msg.spanish}
                      </p>
                      <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '3px' }}>
                        {msg.pronunciation}
                      </p>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                        {msg.english}
                      </p>
                    </div>
                    {msg.spanish && (
                      <button
                        onClick={() => speakSpanish(msg.spanish!)}
                        title="Listen"
                        style={{
                          background: 'rgba(200,95,60,0.15)',
                          border: '1px solid rgba(200,95,60,0.3)',
                          borderRadius: '8px',
                          padding: '5px',
                          cursor: 'pointer',
                          color: 'var(--terracotta-light)',
                          flexShrink: 0,
                        }}
                      >
                        <Volume2 size={14} />
                      </button>
                    )}
                  </div>
                </div>

                {msg.correction && (
                  <div className="correction-box fade-in">
                    <p style={{ fontSize: '0.75rem', fontWeight: 700, color: 'hsl(38,95%,72%)', marginBottom: '5px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      ✏️ Correction
                    </p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '3px' }}>
                      <span style={{ textDecoration: 'line-through', color: '#f87171' }}>
                        {msg.correction.original}
                      </span>
                      {' → '}
                      <span style={{ color: '#4ade80', fontWeight: 600 }}>
                        {msg.correction.corrected}
                      </span>
                    </p>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {msg.correction.explanation}
                    </p>
                  </div>
                )}
              </div>
            )}
          </React.Fragment>
        ))}

        {/* Typing indicator */}
        {isLoading && (
          <div className="bubble-assistant fade-in">
            <div style={{ display: 'flex', gap: '5px', alignItems: 'center', padding: '4px 0' }}>
              <div className="typing-dot" />
              <div className="typing-dot" />
              <div className="typing-dot" />
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: '10px',
              padding: '0.65rem 1rem',
              fontSize: '0.85rem',
              color: '#fca5a5',
            }}
          >
            ⚠️ {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input row */}
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <input
          id="chat-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type your Spanish message…"
          className="input-field"
          disabled={isLoading}
          style={{ flex: 1 }}
        />

        {hasSpeechRecognition && (
          <button
            id="mic-btn"
            onClick={isListening ? stopListening : startListening}
            title={isListening ? 'Stop listening' : 'Speak in Spanish'}
            className={isListening ? 'btn-accent mic-active' : 'btn-ghost'}
            style={{ padding: '0.65rem', borderRadius: '12px', flexShrink: 0 }}
          >
            {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
        )}

        <button
          id="send-btn"
          onClick={sendMessage}
          disabled={!input.trim() || isLoading}
          className="btn-accent"
          style={{ padding: '0.65rem', borderRadius: '12px', flexShrink: 0 }}
          title="Send"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
}

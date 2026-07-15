import { useState } from 'react';
import { ArrowLeftRight, Loader2, Volume2 } from 'lucide-react';
import type { TranslationResult, TranslationDirection } from '../types';

function speakSpanish(text: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'es-ES';
  u.rate = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find((v) => v.lang.startsWith('es'));
  if (esVoice) u.voice = esVoice;
  window.speechSynthesis.speak(u);
}

export default function TranslateTab() {
  const [text, setText] = useState('');
  const [direction, setDirection] = useState<TranslationDirection>('en-es');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fromLabel = direction === 'en-es' ? 'English' : 'Spanish';
  const toLabel = direction === 'en-es' ? 'Spanish' : 'English';

  const translate = async () => {
    if (!text.trim()) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), direction }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data: TranslationResult = await res.json();
      setResult(data);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const toggleDirection = () => {
    setDirection((d) => (d === 'en-es' ? 'es-en' : 'en-es'));
    setResult(null);
    setText('');
  };

  const spanishText = direction === 'en-es' ? result?.translation : text;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '700px', margin: '0 auto', width: '100%' }}>
      {/* Direction toggle */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
        <span
          style={{
            fontWeight: 600,
            fontSize: '0.9rem',
            color: direction === 'en-es' ? 'var(--terracotta-light)' : 'var(--text-secondary)',
          }}
        >
          🇬🇧 English
        </span>
        <button
          id="direction-toggle"
          onClick={toggleDirection}
          className="btn-ghost"
          style={{ display: 'flex', alignItems: 'center', gap: '5px', padding: '0.4rem 0.75rem', borderRadius: '999px' }}
        >
          <ArrowLeftRight size={15} />
        </button>
        <span
          style={{
            fontWeight: 600,
            fontSize: '0.9rem',
            color: direction === 'es-en' ? 'var(--terracotta-light)' : 'var(--text-secondary)',
          }}
        >
          🇪🇸 Spanish
        </span>
      </div>

      {/* Text input */}
      <div>
        <label
          htmlFor="translate-input"
          style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}
        >
          {fromLabel} text
        </label>
        <textarea
          id="translate-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={`Type ${fromLabel} text here…`}
          className="input-field"
          rows={4}
          style={{ resize: 'vertical' }}
        />
      </div>

      {/* Translate button */}
      <button
        id="translate-btn"
        onClick={translate}
        disabled={!text.trim() || isLoading}
        className="btn-accent"
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '0.75rem', fontSize: '1rem' }}
      >
        {isLoading ? (
          <>
            <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
            Translating…
          </>
        ) : (
          `Translate to ${toLabel}`
        )}
      </button>

      {/* Error */}
      {error && (
        <div
          style={{
            background: 'rgba(239,68,68,0.08)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: '10px',
            padding: '0.75rem 1rem',
            color: '#fca5a5',
            fontSize: '0.85rem',
          }}
        >
          ⚠️ {error}
        </div>
      )}

      {/* Result */}
      {result && (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Translation card */}
          <div
            className="glass"
            style={{ borderRadius: '16px', padding: '1.5rem' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '8px' }}>
                  {toLabel} Translation
                </p>
                <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>
                  {result.translation}
                </p>
                <p style={{ fontStyle: 'italic', color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                  {result.pronunciation}
                </p>
              </div>
              {spanishText && (
                <button
                  onClick={() => speakSpanish(spanishText)}
                  title="Listen in Spanish"
                  style={{
                    background: 'rgba(200,95,60,0.12)',
                    border: '1px solid rgba(200,95,60,0.3)',
                    borderRadius: '10px',
                    padding: '8px',
                    cursor: 'pointer',
                    color: 'var(--terracotta-light)',
                    flexShrink: 0,
                  }}
                >
                  <Volume2 size={18} />
                </button>
              )}
            </div>
          </div>

          {/* Word breakdown table */}
          {result.breakdown && result.breakdown.length > 0 && (
            <div>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
                Word-by-Word Breakdown
              </p>
              <div
                style={{
                  background: 'var(--warm-dark-2)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  overflow: 'hidden',
                }}
              >
                <table
                  id="breakdown-table"
                  style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}
                >
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)' }}>
                      <th style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>Word</th>
                      <th style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>Meaning</th>
                      <th style={{ padding: '10px 14px', textAlign: 'left', color: 'var(--text-secondary)', fontWeight: 600 }}>Note</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.breakdown.map((row, i) => (
                      <tr
                        key={i}
                        style={{ borderBottom: i < result.breakdown.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none' }}
                      >
                        <td style={{ padding: '10px 14px', fontWeight: 600, color: 'var(--terracotta-light)' }}>{row.word}</td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-primary)' }}>{row.meaning}</td>
                        <td style={{ padding: '10px 14px', color: 'var(--text-secondary)', fontStyle: 'italic' }}>{row.note || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

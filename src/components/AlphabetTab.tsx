import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { SPANISH_ALPHABET, type AlphabetEntry } from '../lib/alphabet';

function speakLetter(entry: AlphabetEntry) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();

  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find((v) => v.lang.startsWith('es'));

  const speakText = (text: string) => {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES';
    u.rate = 0.85;
    if (esVoice) u.voice = esVoice;
    window.speechSynthesis.speak(u);
  };

  speakText(entry.letter);
  setTimeout(() => speakText(entry.exampleWord), 700);
}

export default function AlphabetTab() {
  const [active, setActive] = useState<string | null>(null);

  const handleClick = (entry: AlphabetEntry) => {
    setActive(entry.letter);
    speakLetter(entry);
    setTimeout(() => setActive(null), 1200);
  };

  return (
    <div>
      <div style={{ marginBottom: '24px', textAlign: 'center' }}>
        <h2
          className="gradient-text"
          style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '8px', fontFamily: "'Playfair Display', serif" }}
        >
          El Alfabeto Español
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Tap any letter to hear its name and an example word
        </p>
      </div>

      <div
        id="alphabet-grid"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
          gap: '12px',
        }}
      >
        {SPANISH_ALPHABET.map((entry) => (
          <button
            key={entry.letter}
            id={`letter-${entry.letter}`}
            onClick={() => handleClick(entry)}
            className="alphabet-card"
            style={{
              border: active === entry.letter
                ? '1px solid var(--terracotta)'
                : undefined,
              background: active === entry.letter
                ? 'rgba(200,95,60,0.12)'
                : undefined,
              cursor: 'pointer',
              width: '100%',
            }}
          >
            <div
              className="gradient-text"
              style={{ fontSize: '2.2rem', fontWeight: 800, fontFamily: "'Playfair Display', serif", lineHeight: 1 }}
            >
              {entry.letter}
            </div>
            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--text-primary)',
                marginTop: '6px',
                marginBottom: '2px',
              }}
            >
              {entry.exampleWord}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              {entry.exampleMeaning}
            </div>
            <div style={{ marginTop: '8px', color: 'var(--terracotta-light)', opacity: 0.7 }}>
              <Volume2 size={13} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

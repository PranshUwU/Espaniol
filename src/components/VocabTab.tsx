import { useState } from 'react';
import { Volume2, CheckCircle, Circle, Loader2, Sparkles } from 'lucide-react';
import { PRESET_DECKS, type Deck } from '../lib/presetDecks';
import type { FlashcardWord } from '../types';

function speakWord(word: string) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(word);
  u.lang = 'es-ES';
  u.rate = 0.85;
  const voices = window.speechSynthesis.getVoices();
  const esVoice = voices.find((v) => v.lang.startsWith('es'));
  if (esVoice) u.voice = esVoice;
  window.speechSynthesis.speak(u);
}

interface FlipCardProps {
  card: FlashcardWord;
  isLearned: boolean;
  onToggleLearned: () => void;
}

function FlipCard({ card, isLearned, onToggleLearned }: FlipCardProps) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div className="perspective" style={{ height: '180px' }}>
      <div
        className={`card-inner ${flipped ? 'flipped' : ''}`}
        style={{ height: '100%' }}
        onClick={() => setFlipped((f) => !f)}
      >
        {/* Front */}
        <div className="card-face flashcard" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', textAlign: 'center' }}>
          <p className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '6px' }}>
            {card.word}
          </p>
          <p style={{ fontSize: '0.8rem', fontStyle: 'italic', color: 'var(--text-secondary)', marginBottom: '12px' }}>
            {card.pronunciation}
          </p>
          <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', opacity: 0.6 }}>Tap to flip</p>
          <div
            style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => speakWord(card.word)}
              title="Pronounce"
              style={{ background: 'rgba(200,95,60,0.12)', border: '1px solid rgba(200,95,60,0.25)', borderRadius: '8px', padding: '4px 6px', cursor: 'pointer', color: 'var(--terracotta-light)' }}
            >
              <Volume2 size={13} />
            </button>
            <button
              onClick={onToggleLearned}
              title={isLearned ? 'Mark as not learned' : 'Mark as learned'}
              style={{ background: isLearned ? 'rgba(74,222,128,0.12)' : 'rgba(255,255,255,0.05)', border: `1px solid ${isLearned ? 'rgba(74,222,128,0.3)' : 'rgba(255,255,255,0.1)'}`, borderRadius: '8px', padding: '4px 6px', cursor: 'pointer', color: isLearned ? '#4ade80' : 'var(--text-secondary)' }}
            >
              {isLearned ? <CheckCircle size={13} /> : <Circle size={13} />}
            </button>
          </div>
        </div>

        {/* Back */}
        <div className="card-face back flashcard" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '1.25rem', textAlign: 'center', background: 'rgba(200,95,60,0.06)', borderColor: 'rgba(200,95,60,0.2)' }}>
          <p style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' }}>
            {card.meaning}
          </p>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>English meaning</p>
        </div>
      </div>
    </div>
  );
}

interface VocabTabProps {
  onWordLearned: (word: string) => void;
  onWordUnlearned: (word: string) => void;
  learnedWords: string[];
}

export default function VocabTab({ onWordLearned, onWordUnlearned, learnedWords }: VocabTabProps) {
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(PRESET_DECKS[0]);
  const [customCards, setCustomCards] = useState<FlashcardWord[] | null>(null);
  const [customTopic, setCustomTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeDeck = customCards
    ? { id: 'custom', name: customTopic, icon: '✨', cards: customCards }
    : selectedDeck;

  const generateCustomDeck = async () => {
    if (!customTopic.trim()) return;
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: customTopic, count: 10 }),
      });
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data: FlashcardWord[] = await res.json();
      setCustomCards(data);
      setSelectedDeck(null);
    } catch (err) {
      setError(String(err));
    } finally {
      setIsGenerating(false);
    }
  };

  const selectPreset = (deck: Deck) => {
    setSelectedDeck(deck);
    setCustomCards(null);
    setCustomTopic('');
    setError(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      {/* Preset deck selector */}
      <div>
        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
          Preset Decks
        </p>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {PRESET_DECKS.map((deck) => (
            <button
              key={deck.id}
              id={`deck-${deck.id}`}
              onClick={() => selectPreset(deck)}
              className={selectedDeck?.id === deck.id && !customCards ? 'btn-accent' : 'btn-ghost'}
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              {deck.icon} {deck.name}
            </button>
          ))}
        </div>
      </div>

      {/* Custom topic */}
      <div>
        <p style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '10px' }}>
          Generate Custom Deck
        </p>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            id="custom-topic-input"
            type="text"
            value={customTopic}
            onChange={(e) => setCustomTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && generateCustomDeck()}
            placeholder="e.g. Animals, Colors, Sports…"
            className="input-field"
            style={{ flex: 1 }}
          />
          <button
            id="generate-deck-btn"
            onClick={generateCustomDeck}
            disabled={!customTopic.trim() || isGenerating}
            className="btn-accent"
            style={{ display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}
          >
            {isGenerating ? <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} /> : <Sparkles size={16} />}
            {isGenerating ? 'Generating…' : 'Generate'}
          </button>
        </div>
        {error && (
          <p style={{ color: '#fca5a5', fontSize: '0.83rem', marginTop: '8px' }}>⚠️ {error}</p>
        )}
      </div>

      {/* Deck header */}
      {activeDeck && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
            <span style={{ fontSize: '1.4rem' }}>{activeDeck.icon}</span>
            <div>
              <h3 style={{ fontWeight: 700, fontSize: '1.05rem' }}>{activeDeck.name}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem' }}>
                {activeDeck.cards.length} cards · {activeDeck.cards.filter(c => learnedWords.includes(c.word)).length} learned
              </p>
            </div>
          </div>

          <div
            id="flashcard-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
              gap: '14px',
            }}
          >
            {activeDeck.cards.map((card, i) => (
              <FlipCard
                key={`${activeDeck.id}-${i}`}
                card={card}
                isLearned={learnedWords.includes(card.word)}
                onToggleLearned={() => {
                  if (learnedWords.includes(card.word)) {
                    onWordUnlearned(card.word);
                  } else {
                    onWordLearned(card.word);
                  }
                }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

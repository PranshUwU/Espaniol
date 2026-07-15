import { useState, useEffect } from 'react';
import {
  MessageSquare,
  BookOpen,
  CreditCard,
  Languages,
  Flame,
  GraduationCap,
  Moon,
  Sun,
} from 'lucide-react';
import ChatTab from './components/ChatTab';
import AlphabetTab from './components/AlphabetTab';
import VocabTab from './components/VocabTab';
import TranslateTab from './components/TranslateTab';
import { useProgress } from './hooks/useProgress';
import type { TabId } from './types';
import './index.css';

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'chat', label: 'Chat', icon: <MessageSquare size={20} /> },
  { id: 'alphabet', label: 'Alphabet', icon: <BookOpen size={20} /> },
  { id: 'vocab', label: 'Vocab', icon: <CreditCard size={20} /> },
  { id: 'translate', label: 'Translate', icon: <Languages size={20} /> },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chat');
  const [darkMode, setDarkMode] = useState(true);
  const { progress, addLearnedWord, removeLearnedWord } = useProgress();

  // Load voices on mount (browsers need this trigger)
  useEffect(() => {
    if (window.speechSynthesis) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Apply dark/light to body
  useEffect(() => {
    document.body.style.background = darkMode
      ? 'var(--warm-dark)'
      : 'hsl(42, 30%, 94%)';
    document.body.style.color = darkMode
      ? 'var(--text-primary)'
      : 'hsl(220, 20%, 15%)';
  }, [darkMode]);

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header
        className="glass-strong"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          padding: '0.75rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.6rem' }}>🌮</span>
          <div>
            <h1
              className="gradient-text"
              style={{
                fontSize: '1.2rem',
                fontWeight: 800,
                fontFamily: "'Playfair Display', serif",
                lineHeight: 1.1,
              }}
            >
              Spanish Tutor
            </h1>
            <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              with Sofía · AI Powered
            </p>
          </div>
        </div>

        {/* Stats + dark mode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {/* Streak */}
          <div
            className="badge"
            title="Day streak"
          >
            <Flame size={12} />
            <span>{progress.streak}</span>
          </div>

          {/* Words learned */}
          <div
            className="badge"
            title="Words learned"
            style={{ background: 'rgba(74,222,128,0.1)', color: '#4ade80', borderColor: 'rgba(74,222,128,0.25)' }}
          >
            <GraduationCap size={12} />
            <span>{progress.wordsLearned.length}</span>
          </div>

          {/* Dark mode toggle */}
          <button
            id="dark-mode-toggle"
            onClick={() => setDarkMode((d) => !d)}
            className="btn-ghost"
            style={{ padding: '0.4rem', borderRadius: '10px', display: 'flex', alignItems: 'center' }}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* ── Tab Bar ────────────────────────────────────────────────────────── */}
      <nav
        className="glass"
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: '4px',
          padding: '8px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            id={`tab-${tab.id}`}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </nav>

      {/* ── Main content ───────────────────────────────────────────────────── */}
      <main
        style={{
          flex: 1,
          padding: '24px 20px',
          maxWidth: '900px',
          width: '100%',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        {activeTab === 'chat' && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 160px)' }}>
            <ChatTab onWordLearned={addLearnedWord} />
          </div>
        )}

        {activeTab === 'alphabet' && <AlphabetTab />}

        {activeTab === 'vocab' && (
          <VocabTab
            onWordLearned={addLearnedWord}
            onWordUnlearned={removeLearnedWord}
            learnedWords={progress.wordsLearned}
          />
        )}

        {activeTab === 'translate' && <TranslateTab />}
      </main>

      {/* ── Footer ─────────────────────────────────────────────────────────── */}
      <footer
        style={{
          textAlign: 'center',
          padding: '1rem',
          color: 'var(--text-secondary)',
          fontSize: '0.75rem',
          borderTop: '1px solid rgba(255,255,255,0.05)',
        }}
      >
        Powered by Gemini Flash · Built with ❤️ for Spanish learners
      </footer>
    </div>
  );
}

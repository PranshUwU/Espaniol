export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  spanish?: string;
  pronunciation?: string;
  english?: string;
  correction?: Correction | null;
  timestamp: Date;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export interface FlashcardWord {
  word: string;
  pronunciation: string;
  meaning: string;
}

export interface TranslationResult {
  translation: string;
  pronunciation: string;
  breakdown: WordBreakdown[];
}

export interface WordBreakdown {
  word: string;
  meaning: string;
  note: string;
}

export interface UserProgress {
  streak: number;
  lastVisit: string;
  wordsLearned: string[];
}

export type TabId = 'chat' | 'alphabet' | 'vocab' | 'translate';

export type RolePlay =
  | 'free'
  | 'barista'
  | 'taxi'
  | 'job_interview';

export type TranslationDirection = 'es-en' | 'en-es';

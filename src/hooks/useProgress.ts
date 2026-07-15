import { useState, useEffect, useCallback } from 'react';
import type { UserProgress } from '../types';

const STORAGE_KEY = 'spanish-tutor-progress';

const todayStr = () => new Date().toISOString().slice(0, 10);

const getInitialProgress = (): UserProgress => ({
  streak: 0,
  lastVisit: '',
  wordsLearned: [],
});

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(getInitialProgress);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    const today = todayStr();

    if (!raw) {
      const initial: UserProgress = { streak: 1, lastVisit: today, wordsLearned: [] };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      setProgress(initial);
      return;
    }

    const saved: UserProgress = JSON.parse(raw);
    const last = saved.lastVisit;

    if (last === today) {
      // Already visited today — no streak change
      setProgress(saved);
      return;
    }

    const lastDate = new Date(last);
    const todayDate = new Date(today);
    const diffDays = Math.round(
      (todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    let newStreak = saved.streak;
    if (diffDays === 1) {
      newStreak = saved.streak + 1; // consecutive day
    } else if (diffDays > 1) {
      newStreak = 1; // streak broken
    }

    const updated: UserProgress = { ...saved, streak: newStreak, lastVisit: today };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setProgress(updated);
  }, []);

  const addLearnedWord = useCallback((word: string) => {
    setProgress(prev => {
      if (prev.wordsLearned.includes(word)) return prev;
      const updated: UserProgress = {
        ...prev,
        wordsLearned: [...prev.wordsLearned, word],
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeLearnedWord = useCallback((word: string) => {
    setProgress(prev => {
      const updated: UserProgress = {
        ...prev,
        wordsLearned: prev.wordsLearned.filter(w => w !== word),
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { progress, addLearnedWord, removeLearnedWord };
}

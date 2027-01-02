import { useCallback, useEffect, useState } from 'react';

export interface LatinProgress {
  masteredIds: string[];
  struggledIds: string[];
  completedSentences: string[];
  quizHistory: { at: number; score: number; total: number }[];
  streak: number;
}

const LATIN_STORAGE_KEY = 'thestudyhub_minerva_v1';

const DEFAULT_LATIN_PROGRESS: LatinProgress = {
  masteredIds: [],
  struggledIds: [],
  completedSentences: [],
  quizHistory: [],
  streak: 0,
};

export function useLatinProgress() {
  const [state, setState] = useState<LatinProgress>(() => {
    try {
      const raw = localStorage.getItem(LATIN_STORAGE_KEY);
      if (!raw) return DEFAULT_LATIN_PROGRESS;
      const parsed = JSON.parse(raw);
      return {
        masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
        struggledIds: Array.isArray(parsed.struggledIds) ? parsed.struggledIds : [],
        completedSentences: Array.isArray(parsed.completedSentences) ? parsed.completedSentences : [],
        quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
        streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      };
    } catch {
      return DEFAULT_LATIN_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(LATIN_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota
    }
  }, [state]);

  const toggleMastered = useCallback((id: string) => {
    setState((s) => {
      const has = s.masteredIds.includes(id);
      return {
        ...s,
        masteredIds: has ? s.masteredIds.filter((x) => x !== id) : [...s.masteredIds, id],
        struggledIds: has ? s.struggledIds : s.struggledIds.filter((x) => x !== id),
      };
    });
  }, []);

  const toggleStruggled = useCallback((id: string) => {
    setState((s) => {
      const has = s.struggledIds.includes(id);
      return {
        ...s,
        struggledIds: has ? s.struggledIds.filter((x) => x !== id) : [...s.struggledIds, id],
        masteredIds: has ? s.masteredIds : s.masteredIds.filter((x) => x !== id),
      };
    });
  }, []);

  const toggleSentenceDone = useCallback((sentenceId: string) => {
    setState((s) => {
      const has = s.completedSentences.includes(sentenceId);
      return {
        ...s,
        completedSentences: has
          ? s.completedSentences.filter((x) => x !== sentenceId)
          : [...s.completedSentences, sentenceId],
      };
    });
  }, []);

  const recordQuiz = useCallback((score: number, total: number) => {
    setState((s) => ({
      ...s,
      streak: score >= Math.ceil(total * 0.7) ? s.streak + 1 : 0,
      quizHistory: [...s.quizHistory.slice(-19), { at: Date.now(), score, total }],
    }));
  }, []);

  return {
    progress: state,
    toggleMastered,
    toggleStruggled,
    toggleSentenceDone,
    recordQuiz,
  };
}

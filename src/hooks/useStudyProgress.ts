import { useCallback, useEffect, useState } from 'react';
import type { VisualSettings } from '../data/types';

export interface StudyProgress {
  masteredIds: string[];
  struggledIds: string[];
  completedSentences: string[];
  quizHistory: { at: number; score: number; total: number }[];
  streak: number;
  visual: VisualSettings;
}

const STORAGE_KEY = 'thestudyhub_athena_v3';

export const DEFAULT_VISUAL: VisualSettings = {
  palette: 'obsidian',
  greekStyle: 'serif',
};

const DEFAULT_PROGRESS: StudyProgress = {
  masteredIds: [],
  struggledIds: [],
  completedSentences: [],
  quizHistory: [],
  streak: 0,
  visual: DEFAULT_VISUAL,
};

export function useStudyProgress() {
  const [state, setState] = useState<StudyProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('thestudyhub_athena_v2');
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw);
      return {
        ...DEFAULT_PROGRESS,
        masteredIds: Array.isArray(parsed.masteredIds) ? parsed.masteredIds : [],
        struggledIds: Array.isArray(parsed.struggledIds) ? parsed.struggledIds : [],
        completedSentences: Array.isArray(parsed.completedSentences) ? parsed.completedSentences : [],
        quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
        streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
        visual: {
          palette:
            parsed.visual?.palette === 'emerald' || parsed.visual?.palette === 'crimson'
              ? parsed.visual.palette
              : 'obsidian',
          greekStyle: parsed.visual?.greekStyle === 'sans' ? 'sans' : 'serif',
        },
      };
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota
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

  const updateVisual = useCallback((patch: Partial<VisualSettings>) => {
    setState((s) => ({
      ...s,
      visual: { ...s.visual, ...patch },
    }));
  }, []);

  return {
    progress: state,
    toggleMastered,
    toggleStruggled,
    toggleSentenceDone,
    recordQuiz,
    updateVisual,
  };
}

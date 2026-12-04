import { useCallback, useEffect, useRef, useState } from 'react';
import type { RoundPhase, RoundWordEntry, TimerMode, WordOutcome } from '../types/game';
import { playSound } from '../utils/sound';

export function shuffleWords(words: string[]): string[] {
  const copy = [...words];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  if (clamped < 60) return `${clamped}s`;
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

interface UseGameRoundOptions {
  words: string[];
  durationSeconds: number;
  timerMode?: TimerMode;
  bonusSecondsPerCorrect?: 0 | 3 | 5;
  soundEnabled: boolean;
  onFinish?: (history: RoundWordEntry[]) => void;
}

export function useGameRound({
  words,
  durationSeconds,
  timerMode = 'countdown',
  bonusSecondsPerCorrect = 0,
  soundEnabled,
  onFinish,
}: UseGameRoundOptions) {
  const [phase, setPhase] = useState<RoundPhase>('prepare');
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(durationSeconds);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [bonusBadge, setBonusBadge] = useState<number | null>(null);
  const [deckWords, setDeckWords] = useState<string[]>(() => shuffleWords(words));
  const [wordIndex, setWordIndex] = useState(0);
  const [history, setHistory] = useState<RoundWordEntry[]>([]);
  const [flashOutcome, setFlashOutcome] = useState<WordOutcome | null>(null);

  const historyRef = useRef<RoundWordEntry[]>([]);
  const flashTimerRef = useRef<number | null>(null);
  const bonusTimerRef = useRef<number | null>(null);
  const finishedCalledRef = useRef(false);

  // Sync displayed duration if user adjusts round length on the Prepare screen
  useEffect(() => {
    if (phase === 'prepare') {
      setTimeLeft(durationSeconds);
    }
  }, [durationSeconds, phase]);

  const completeRound = useCallback(() => {
    if (finishedCalledRef.current) return;
    finishedCalledRef.current = true;
    setIsPaused(false);
    playSound('bell', soundEnabled);
    setPhase('finished');
    onFinish?.(historyRef.current);
  }, [onFinish, soundEnabled]);

  const startCountdown = useCallback(() => {
    const shuffled = shuffleWords(words);
    setDeckWords(shuffled);
    setWordIndex(0);
    historyRef.current = [];
    setHistory([]);
    setCountdown(3);
    setTimeLeft(durationSeconds);
    setElapsedSeconds(0);
    setIsPaused(false);
    setBonusBadge(null);
    setFlashOutcome(null);
    finishedCalledRef.current = false;
    setPhase('countdown');
    playSound('tick', soundEnabled);
  }, [durationSeconds, soundEnabled, words]);

  const resetRound = useCallback(() => {
    if (flashTimerRef.current) {
      window.clearTimeout(flashTimerRef.current);
      flashTimerRef.current = null;
    }
    if (bonusTimerRef.current) {
      window.clearTimeout(bonusTimerRef.current);
      bonusTimerRef.current = null;
    }
    finishedCalledRef.current = false;
    historyRef.current = [];
    setHistory([]);
    setFlashOutcome(null);
    setBonusBadge(null);
    setIsPaused(false);
    setElapsedSeconds(0);
    setTimeLeft(durationSeconds);
    setPhase('prepare');
  }, [durationSeconds]);

  const togglePause = useCallback(() => {
    if (phase !== 'playing') return;
    playSound('click', soundEnabled);
    setIsPaused((p) => !p);
  }, [phase, soundEnabled]);

  // Countdown 3 -> 2 -> 1 -> playing
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      playSound('go', soundEnabled);
      setPhase('playing');
      return;
    }
    const id = window.setTimeout(() => {
      const next = countdown - 1;
      setCountdown(next);
      if (next > 0) playSound('tick', soundEnabled);
    }, 850);
    return () => window.clearTimeout(id);
  }, [countdown, phase, soundEnabled]);

  // Active timer: countdown OR untimed elapsed stopwatch
  useEffect(() => {
    if (phase !== 'playing' || isPaused) return;

    if (timerMode === 'countdown' && timeLeft <= 0) {
      completeRound();
      return;
    }

    const id = window.setInterval(() => {
      setElapsedSeconds((e) => e + 1);
      if (timerMode === 'countdown') {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            window.clearInterval(id);
            return 0;
          }
          if (prev <= 6) {
            playSound('tick', soundEnabled);
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => window.clearInterval(id);
  }, [completeRound, isPaused, phase, soundEnabled, timeLeft, timerMode]);

  const recordOutcome = useCallback(
    (outcome: WordOutcome) => {
      if (phase !== 'playing' || isPaused || flashOutcome !== null) return;
      const currentWord = deckWords[wordIndex];
      if (!currentWord) return;

      playSound(outcome, soundEnabled);
      const nextHistory = [...historyRef.current, { word: currentWord, outcome }];
      historyRef.current = nextHistory;
      setHistory(nextHistory);
      setFlashOutcome(outcome);

      if (outcome === 'correct' && timerMode === 'countdown' && bonusSecondsPerCorrect > 0) {
        setTimeLeft((prev) => prev + bonusSecondsPerCorrect);
        setBonusBadge(bonusSecondsPerCorrect);
        if (bonusTimerRef.current) window.clearTimeout(bonusTimerRef.current);
        bonusTimerRef.current = window.setTimeout(() => setBonusBadge(null), 900);
      }

      flashTimerRef.current = window.setTimeout(() => {
        setFlashOutcome(null);
        setWordIndex((prev) => {
          const next = prev + 1;
          if (next >= deckWords.length) {
            setDeckWords(shuffleWords(words));
            return 0;
          }
          return next;
        });
      }, 480);
    },
    [bonusSecondsPerCorrect, deckWords, flashOutcome, isPaused, phase, soundEnabled, timerMode, wordIndex, words]
  );

  return {
    phase,
    countdown,
    timeLeft,
    elapsedSeconds,
    isPaused,
    bonusBadge,
    currentWord: deckWords[wordIndex] ?? '',
    history,
    flashOutcome,
    startCountdown,
    recordOutcome,
    togglePause,
    finishEarly: completeRound,
    resetRound,
  };
}

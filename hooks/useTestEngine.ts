'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  TEST_ROWS,
  FALLBACK_SIZES,
  generateRowLetters,
  evaluateRow,
  computeFinalResult,
} from '@/services/visionLogic';
import type { SnellenLetter, RowResult, LetterResult } from '@/types/test';
import type { Phase } from '@/types/test';
import { LETTERS_PER_ROW, MAX_CONSECUTIVE_FAILS, RESULTS_STORAGE_KEY } from '@/lib/constants';

type LetterResultSlot = { correct: boolean | null };

const FEEDBACK_MS = 600;
const SKIP_FEEDBACK_MS = 500;
const ROW_TRANSITION_MS = 1800;
const FINAL_REDIRECT_MS = 1200;

function emptyRowResults(): LetterResultSlot[] {
  return Array.from({ length: LETTERS_PER_ROW }, () => ({ correct: null }));
}

export function useTestEngine() {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>('ready');
  const [rowIndex, setRowIndex] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [currentLetters, setCurrentLetters] = useState<SnellenLetter[]>(() =>
    generateRowLetters(LETTERS_PER_ROW),
  );
  const [letterResults, setLetterResults] = useState<LetterResultSlot[]>(() => emptyRowResults());
  const [completedRows, setCompletedRows] = useState<RowResult[]>([]);
  const [consecutiveFails, setConsecutiveFails] = useState(0);
  const [lastResult, setLastResult] = useState<{ correct: boolean; letter: string } | null>(null);

  // Refs: synchronous mirrors for race-condition-free reads inside timeouts
  const isProcessingRef = useRef(false);
  const letterResultsRef = useRef<LetterResultSlot[]>(emptyRowResults());
  const pendingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const redirectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseRef = useRef<Phase>(phase);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  // Cleanup any pending timers on unmount
  useEffect(() => {
    return () => {
      if (pendingTimeoutRef.current) clearTimeout(pendingTimeoutRef.current);
      if (redirectTimeoutRef.current) clearTimeout(redirectTimeoutRef.current);
    };
  }, []);

  const currentRow = TEST_ROWS[rowIndex];
  const fontSizePx = FALLBACK_SIZES[currentRow.denominator] ?? 48;

  const startTest = useCallback(() => {
    const fresh = emptyRowResults();
    letterResultsRef.current = fresh;
    isProcessingRef.current = false;
    setCurrentLetters(generateRowLetters(LETTERS_PER_ROW));
    setLetterIndex(0);
    setLetterResults(fresh);
    setPhase('testing');
  }, []);

  const finishRow = useCallback(
    (results: LetterResult[]) => {
      const { score, passed } = evaluateRow(results);
      const rowResult: RowResult = {
        row: currentRow,
        letters: currentLetters,
        results,
        score,
        passed,
      };
      const newCompleted = [...completedRows, rowResult];
      setCompletedRows(newCompleted);

      const newFails = passed ? 0 : consecutiveFails + 1;
      setConsecutiveFails(newFails);

      if (newFails >= MAX_CONSECUTIVE_FAILS || rowIndex + 1 >= TEST_ROWS.length) {
        const finalData = {
          rows: newCompleted,
          ...computeFinalResult(newCompleted),
          timestamp: Date.now(),
          eye: 'both' as const,
        };
        localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(finalData));
        setPhase('done');
        redirectTimeoutRef.current = setTimeout(() => {
          router.push('/results');
        }, FINAL_REDIRECT_MS);
        // Lock stays engaged — the component will unmount on navigation
      } else {
        setPhase('row-result');
        pendingTimeoutRef.current = setTimeout(() => {
          const fresh = emptyRowResults();
          letterResultsRef.current = fresh;
          setCurrentLetters(generateRowLetters(LETTERS_PER_ROW));
          setLetterIndex(0);
          setLetterResults(fresh);
          setRowIndex((r) => r + 1);
          setPhase('testing');
          isProcessingRef.current = false;
        }, ROW_TRANSITION_MS);
      }
    },
    [completedRows, consecutiveFails, currentLetters, currentRow, rowIndex, router],
  );

  const recordAndMaybeFinish = useCallback(
    (correct: boolean, spokenLetter: string) => {
      // Mutate ref synchronously
      const next = [...letterResultsRef.current];
      next[letterIndex] = { correct };
      letterResultsRef.current = next;

      setLetterResults(next);
      setLastResult({ correct, letter: currentLetters[letterIndex] });

      const feedbackMs = spokenLetter ? FEEDBACK_MS : SKIP_FEEDBACK_MS;

      pendingTimeoutRef.current = setTimeout(() => {
        setLastResult(null);

        if (letterIndex + 1 >= LETTERS_PER_ROW) {
          const fullResults: LetterResult[] = currentLetters.map((l, i) => ({
            expected: l,
            spoken: i === letterIndex ? spokenLetter : '',
            correct: (letterResultsRef.current[i]?.correct ?? false) as boolean,
          }));
          finishRow(fullResults);
          // Do NOT release the lock here; finishRow's row-transition timeout will.
        } else {
          setLetterIndex((i) => i + 1);
          isProcessingRef.current = false;
        }
      }, feedbackMs);
    },
    [currentLetters, letterIndex, finishRow],
  );

  const handleLetterInput = useCallback(
    (letter: string) => {
      if (isProcessingRef.current) return;
      if (phaseRef.current !== 'testing') return;
      const expected = currentLetters[letterIndex];
      if (!expected) return;

      isProcessingRef.current = true;
      const upper = letter.toUpperCase();
      const correct = upper === expected;
      recordAndMaybeFinish(correct, upper);
    },
    [currentLetters, letterIndex, recordAndMaybeFinish],
  );

  const skipLetter = useCallback(() => {
    if (isProcessingRef.current) return;
    if (phaseRef.current !== 'testing') return;
    const expected = currentLetters[letterIndex];
    if (!expected) return;

    isProcessingRef.current = true;
    recordAndMaybeFinish(false, '');
  }, [currentLetters, letterIndex, recordAndMaybeFinish]);

  return {
    phase,
    rowIndex,
    letterIndex,
    currentLetters,
    letterResults,
    completedRows,
    lastResult,
    currentRow,
    fontSizePx,
    startTest,
    handleLetterInput,
    skipLetter,
  };
}

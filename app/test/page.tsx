'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TEST_ROWS,
  FALLBACK_SIZES,
  generateRowLetters,
  evaluateRow,
  computeFinalResult,
  type SnellenLetter,
  type RowResult,
  type LetterResult,
} from '@/services/visionLogic';
import LetterDisplay from '@/components/test/LetterDisplay';
import ProgressBar from '@/components/test/ProgressBar';
import Link from 'next/link';
import { ArrowRight, Check, X, Eye, Mic, MicOff } from 'lucide-react';

type Phase = 'ready' | 'testing' | 'row-result' | 'done';

const LETTERS_PER_ROW = 5;
const MAX_CONSECUTIVE_FAILS = 2;

type SpeechRecognitionInstance = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: LocalSpeechRecognitionEvent) => void) | null;
  onerror: ((event: LocalSpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type LocalSpeechRecognitionEvent = {
  results: {
    [index: number]: {
      [resultIndex: number]: { transcript: string };
    };
    length: number;
  };
  resultIndex: number;
};

type LocalSpeechRecognitionErrorEvent = {
  error: string;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

declare global {
  interface Window {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  }
}

function normalizeSpeech(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseVoiceInput(text: string): { type: 'letter'; value: string } | { type: 'skip' } | null {
  const normalized = normalizeSpeech(text);
  if (!normalized) return null;

  const skipCommands = new Set(['omitir', 'pasar', 'no se', 'nose', 'salta', 'saltar']);
  if (skipCommands.has(normalized)) return { type: 'skip' };

  const letterMap: Record<string, string> = {
    a: 'A',
    be: 'B',
    b: 'B',
    ce: 'C',
    c: 'C',
    de: 'D',
    d: 'D',
    e: 'E',
    efe: 'F',
    f: 'F',
    ge: 'G',
    g: 'G',
    hache: 'H',
    h: 'H',
    i: 'I',
    jota: 'J',
    j: 'J',
    ka: 'K',
    k: 'K',
    ele: 'L',
    l: 'L',
    eme: 'M',
    m: 'M',
    ene: 'N',
    n: 'N',
    o: 'O',
    pe: 'P',
    p: 'P',
    cu: 'Q',
    q: 'Q',
    erre: 'R',
    r: 'R',
    ese: 'S',
    s: 'S',
    te: 'T',
    t: 'T',
    u: 'U',
    uve: 'V',
    v: 'V',
    'doble u': 'W',
    dobleu: 'W',
    w: 'W',
    equis: 'X',
    x: 'X',
    ye: 'Y',
    y: 'Y',
    zeta: 'Z',
    z: 'Z',
  };

  if (letterMap[normalized]) return { type: 'letter', value: letterMap[normalized] };

  const token = normalized.split(' ')[0];
  if (token && letterMap[token]) return { type: 'letter', value: letterMap[token] };

  return null;
}

export default function TestPage() {
  const router = useRouter();

  const [phase, setPhase] = useState<Phase>('ready');
  const [rowIndex, setRowIndex] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [currentLetters, setCurrentLetters] = useState<SnellenLetter[]>([]);
  const [letterResults, setLetterResults] = useState<{ correct: boolean | null }[]>([]);
  const [completedRows, setCompletedRows] = useState<RowResult[]>([]);
  const [fontSizePx, setFontSizePx] = useState(96);
  const [consecutiveFails, setConsecutiveFails] = useState(0);
  const [lastResult, setLastResult] = useState<{ correct: boolean; letter: string } | null>(null);
  const [micSupported, setMicSupported] = useState(false);
  const [micListening, setMicListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const currentRow = TEST_ROWS[rowIndex];

  useEffect(() => {
    const denom = currentRow.denominator;
    setFontSizePx(FALLBACK_SIZES[denom] ?? 48);
  }, [rowIndex, currentRow.denominator]);

  useEffect(() => {
    const supported = Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
    setMicSupported(supported);
  }, []);

  useEffect(() => {
    if (phase === 'testing') {
      const letters = generateRowLetters(LETTERS_PER_ROW);
      setCurrentLetters(letters);
      setLetterIndex(0);
      setLetterResults(Array(LETTERS_PER_ROW).fill({ correct: null }));
    }
  }, [rowIndex, phase]);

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
        localStorage.setItem('dvt_result', JSON.stringify(finalData));
        setPhase('done');
        setTimeout(() => router.push('/results'), 1200);
      } else {
        setPhase('row-result');
        setTimeout(() => {
          setRowIndex((r) => r + 1);
          setPhase('testing');
        }, 1800);
      }
    },
    [completedRows, consecutiveFails, currentLetters, currentRow, rowIndex, router],
  );

  const handleLetterInput = useCallback(
    (letter: string) => {
      const expected = currentLetters[letterIndex];
      if (!expected) return;

      const correct = letter.toUpperCase() === expected;
      setLastResult({ correct, letter: expected });
      setLetterResults((prev) => {
        const next = [...prev];
        next[letterIndex] = { correct };
        return next;
      });

      setTimeout(() => {
        setLastResult(null);
        if (letterIndex + 1 >= LETTERS_PER_ROW) {
          const fullResults: LetterResult[] = currentLetters.map((l, i) => ({
            expected: l,
            spoken: i === letterIndex ? letter.toUpperCase() : '',
            correct: i === letterIndex ? correct : ((letterResults[i]?.correct ?? false) as boolean),
          }));
          finishRow(fullResults);
        } else {
          setLetterIndex((i) => i + 1);
        }
      }, 600);
    },
    [currentLetters, letterIndex, letterResults, finishRow],
  );

  const skipLetter = useCallback(() => {
    const expected = currentLetters[letterIndex];
    if (!expected) return;

    setLastResult({ correct: false, letter: expected });
    setLetterResults((prev) => {
      const next = [...prev];
      next[letterIndex] = { correct: false };
      return next;
    });

    setTimeout(() => {
      setLastResult(null);
      if (letterIndex + 1 >= LETTERS_PER_ROW) {
        const fullResults: LetterResult[] = currentLetters.map((l, i) => ({
          expected: l,
          spoken: '',
          correct: i < letterIndex ? (letterResults[i]?.correct ?? false) as boolean : false,
        }));
        finishRow(fullResults);
      } else {
        setLetterIndex((i) => i + 1);
      }
    }, 500);
  }, [currentLetters, letterIndex, letterResults, finishRow]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (phase !== 'testing') return;
      const key = e.key.toUpperCase();
      if (key.length === 1 && /[A-Z]/.test(key)) {
        handleLetterInput(key);
      } else if (e.key === 'Escape') {
        skipLetter();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, handleLetterInput, skipLetter]);

  const handleMicInput = useCallback(
    (transcript: string) => {
      const parsed = parseVoiceInput(transcript);
      if (!parsed) return;
      if (parsed.type === 'skip') {
        skipLetter();
        return;
      }
      handleLetterInput(parsed.value);
    },
    [handleLetterInput, skipLetter],
  );

  const toggleMic = useCallback(() => {
    if (!micSupported || phase !== 'testing') return;

    if (micListening) {
      setMicListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    setMicError(null);
    const recognition = new SpeechRecognition();
    recognition.lang = 'es-ES';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const result = event.results[event.resultIndex]?.[0]?.transcript ?? '';
      handleMicInput(result);
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setMicError('Activa permiso de microfono para usar voz.');
      } else if (event.error !== 'no-speech') {
        setMicError('No se pudo reconocer la voz. Intenta de nuevo.');
      }
      setMicListening(false);
    };

    recognition.onend = () => {
      setMicListening(false);
    };

    try {
      setMicListening(true);
      recognition.start();
    } catch {
      setMicListening(false);
      setMicError('No se pudo iniciar el microfono.');
    }
  }, [micListening, micSupported, phase, handleMicInput]);

  // ─── Render phases ───────────────────────────────────────────────────────────

  if (phase === 'ready') {
    return (
      <div className="flex-1 flex flex-col bg-background">
        <TestHeader step={2} />
        <div className="flex-1 flex items-center justify-center px-6 py-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 28 }}
            className="max-w-md w-full text-center bg-card border border-border rounded-3xl p-10 shadow-card"
          >
            <div className="w-20 h-20 rounded-full bg-foreground flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Eye className="w-10 h-10 text-background" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-3 tracking-tight">¿Listo para comenzar?</h2>
            <p className="text-muted-foreground text-sm leading-relaxed mb-8">
              Veras una letra. Pulsa esa letra en tu teclado.
              Usa{' '}
              <kbd className="bg-secondary border border-border px-1.5 py-0.5 rounded text-[11px] font-mono">Esc</kbd>
              {' '}para omitir.
            </p>
            <button
              onClick={() => setPhase('testing')}
              className="group w-full inline-flex items-center justify-center gap-2 bg-primary text-primary-foreground font-semibold py-4 rounded-xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] text-base"
            >
              Comenzar test
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.div>
        </div>
      </div>
    );
  }

  if (phase === 'done') {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="text-center"
        >
          <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
            <Check className="w-10 h-10 text-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Test completado</h2>
          <p className="text-muted-foreground text-sm mt-1">Calculando resultados…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-background">
      <TestHeader step={2} />

      <main className="flex-1 flex flex-col max-w-3xl mx-auto w-full px-4 py-6">
        {/* Progress */}
        <div className="mb-8">
          <ProgressBar currentRow={rowIndex + 1} totalRows={TEST_ROWS.length} acuity={currentRow.acuity} />
        </div>

        {/* Letter area */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {phase === 'row-result' ? (
              <motion.div
                key="row-result"
                initial={{ opacity: 0, scale: 0.88 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.88 }}
                transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                className="text-center"
              >
                {completedRows[completedRows.length - 1]?.passed ? (
                  <>
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                      <Check className="w-8 h-8 text-foreground" />
                    </div>
                    <p className="text-foreground font-semibold text-lg">¡Bien hecho!</p>
                    <p className="text-sm text-muted-foreground mt-1">Seguimos.</p>
                  </>
                ) : (
                  <>
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-3">
                      <X className="w-8 h-8 text-foreground" />
                    </div>
                    <p className="text-foreground font-semibold text-lg">Difícil de leer</p>
                    <p className="text-sm text-muted-foreground mt-1">Seguimos.</p>
                  </>
                )}
              </motion.div>
            ) : (
              <motion.div
                key={`row-${rowIndex}`}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ type: 'spring', stiffness: 280, damping: 28 }}
                className="flex flex-col items-center gap-8 w-full"
              >
                {/* Acuity label */}
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground tracking-widest uppercase">{currentRow.acuity}</span>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-xs text-muted-foreground">Linea actual</span>
                </div>

                {/* Letters */}
                <div className="w-full flex items-center justify-center" style={{ minHeight: fontSizePx * 1.6 }}>
                  {currentLetters.length > 0 && (
                    <LetterDisplay
                      letters={currentLetters}
                      currentIndex={letterIndex}
                      results={letterResults}
                      fontSizePx={fontSizePx}
                    />
                  )}
                </div>

                {/* Letter progress dots */}
                <div className="flex gap-2">
                  {Array.from({ length: LETTERS_PER_ROW }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-all duration-200 ${
                        i < letterIndex
                          ? letterResults[i]?.correct
                            ? 'bg-foreground'
                            : 'bg-muted-foreground/40'
                          : i === letterIndex
                          ? 'bg-foreground scale-125'
                          : 'bg-border'
                      }`}
                    />
                  ))}
                </div>

                {/* Feedback flash */}
                <AnimatePresence>
                  {lastResult && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className={`px-5 py-2 rounded-full font-semibold text-sm ${
                        lastResult.correct
                          ? 'bg-secondary text-foreground'
                          : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {lastResult.correct ? `✓ Correcto — ${lastResult.letter}` : `✗ Incorrecto — era ${lastResult.letter}`}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Keyboard hint */}
                <div className="flex flex-col items-center gap-3">
                  {micSupported && (
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        micListening
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'bg-card text-foreground border-border hover:bg-secondary'
                      }`}
                    >
                      {micListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                      {micListening ? 'Escuchando...' : 'Usar microfono'}
                    </button>
                  )}

                  {micError && <p className="text-[11px] text-muted-foreground">{micError}</p>}

                  <p className="text-xs text-muted-foreground text-center">
                    Teclado: pulsa letra ·{' '}
                    <kbd className="bg-secondary border border-border px-1 py-0.5 rounded text-[10px] font-mono">Esc</kbd>
                    {' '}omitir
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}

function TestHeader({ step }: { step: number }) {
  return (
    <div className="max-w-3xl mx-auto w-full px-6 pt-6">
      <div className="flex items-center justify-between">
        <Link href="/instructions" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
          </svg>
          Instrucciones
        </Link>
        <div className="flex items-center gap-2">
            <span className="step-pill">Paso {step} de 2</span>
          <div className="flex gap-1">
            {[0, 1].map((i) => (
              <div key={i} className={`h-1.5 rounded-full transition-all ${i < step ? 'w-6 bg-foreground' : 'w-3 bg-border'}`} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

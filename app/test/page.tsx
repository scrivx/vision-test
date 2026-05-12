'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TEST_ROWS } from '@/services/visionLogic';
import { LETTERS_PER_ROW } from '@/lib/constants';
import { useTestEngine } from '@/hooks/useTestEngine';
import { useVoiceInput } from '@/hooks/useVoiceInput';
import LetterDisplay from '@/components/test/LetterDisplay';
import ProgressBar from '@/components/test/ProgressBar';
import Link from 'next/link';
import { ArrowRight, Check, X, Eye, Mic, MicOff } from 'lucide-react';

export default function TestPage() {
  const {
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
  } = useTestEngine();

  const { micListening, micError, micSupported, toggleMic } = useVoiceInput({
    phase,
    onLetter: handleLetterInput,
    onSkip: skipLetter,
  });

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (phase !== 'testing') return;
      const key = e.key.toUpperCase();
      if (key.length === 1 && /[A-Z]/.test(key)) handleLetterInput(key);
      else if (e.key === 'Escape') skipLetter();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [phase, handleLetterInput, skipLetter]);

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
              Verás una letra. Pulsa esa letra en tu teclado. Usa{' '}
              <kbd className="bg-secondary border border-border px-1.5 py-0.5 rounded text-[11px] font-mono">Esc</kbd>
              {' '}para omitir.
            </p>
            <button
              onClick={startTest}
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
        <div className="mb-8">
          <ProgressBar currentRow={rowIndex + 1} totalRows={TEST_ROWS.length} acuity={currentRow.acuity} />
        </div>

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
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-muted-foreground tracking-widest uppercase">{currentRow.acuity}</span>
                  <span className="w-1 h-1 rounded-full bg-border" />
                  <span className="text-xs text-muted-foreground">Línea actual</span>
                </div>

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

                <AnimatePresence>
                  {lastResult && (
                    <motion.div
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className={`px-5 py-2 rounded-full font-semibold text-sm ${
                        lastResult.correct ? 'bg-secondary text-foreground' : 'bg-secondary text-muted-foreground'
                      }`}
                    >
                      {lastResult.correct
                        ? `✓ Correcto — ${lastResult.letter}`
                        : `✗ Incorrecto — era ${lastResult.letter}`}
                    </motion.div>
                  )}
                </AnimatePresence>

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
                      {micListening ? 'Escuchando...' : 'Usar micrófono'}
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

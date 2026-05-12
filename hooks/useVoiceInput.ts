'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import type { Phase } from '@/types/test';
import type { SpeechRecognitionInstance, SpeechRecognitionConstructor } from '@/types/speech';

function normalizeSpeech(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const LETTER_MAP: Record<string, string> = {
  a: 'A', be: 'B', b: 'B', ce: 'C', c: 'C', de: 'D', d: 'D', e: 'E',
  efe: 'F', f: 'F', ge: 'G', g: 'G', hache: 'H', h: 'H', i: 'I',
  jota: 'J', j: 'J', ka: 'K', k: 'K', ele: 'L', l: 'L', eme: 'M', m: 'M',
  ene: 'N', n: 'N', o: 'O', pe: 'P', p: 'P', cu: 'Q', q: 'Q',
  erre: 'R', r: 'R', ese: 'S', s: 'S', te: 'T', t: 'T', u: 'U',
  uve: 'V', v: 'V', 'doble u': 'W', dobleu: 'W', w: 'W',
  equis: 'X', x: 'X', ye: 'Y', y: 'Y', zeta: 'Z', z: 'Z',
};

const SKIP_COMMANDS = new Set(['omitir', 'pasar', 'no se', 'nose', 'salta', 'saltar']);

function parseVoiceInput(text: string): { type: 'letter'; value: string } | { type: 'skip' } | null {
  const normalized = normalizeSpeech(text);
  if (!normalized) return null;
  if (SKIP_COMMANDS.has(normalized)) return { type: 'skip' };
  if (LETTER_MAP[normalized]) return { type: 'letter', value: LETTER_MAP[normalized] };
  const token = normalized.split(' ')[0];
  if (token && LETTER_MAP[token]) return { type: 'letter', value: LETTER_MAP[token] };
  return null;
}

interface UseVoiceInputOptions {
  phase: Phase;
  onLetter: (letter: string) => void;
  onSkip: () => void;
}

export function useVoiceInput({ phase, onLetter, onSkip }: UseVoiceInputOptions) {
  const [micListening, setMicListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const manualStopRef = useRef(false);
  const phaseRef = useRef<Phase>(phase);
  const onLetterRef = useRef(onLetter);
  const onSkipRef = useRef(onSkip);

  useEffect(() => { phaseRef.current = phase; }, [phase]);
  useEffect(() => { onLetterRef.current = onLetter; }, [onLetter]);
  useEffect(() => { onSkipRef.current = onSkip; }, [onSkip]);

  const micSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  const handleTranscript = useCallback((transcript: string) => {
    if (phaseRef.current !== 'testing') return;
    const parsed = parseVoiceInput(transcript);
    if (!parsed) return;
    if (parsed.type === 'skip') onSkipRef.current();
    else onLetterRef.current(parsed.value);
  }, []);

  const stopMic = useCallback(() => {
    manualStopRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.onend = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.stop();
      } catch {
        // ignore — instance may already be stopped
      }
      recognitionRef.current = null;
    }
    setMicListening(false);
  }, []);

  const startMic = useCallback(() => {
    if (!micSupported) return;
    if (phaseRef.current !== 'testing') return;
    if (recognitionRef.current) return;

    const Ctor: SpeechRecognitionConstructor | undefined =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Ctor) return;

    setMicError(null);
    manualStopRef.current = false;

    const recognition = new Ctor();
    recognition.lang = 'es-ES';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i]?.[0]?.transcript ?? '';
        if (transcript) handleTranscript(transcript);
      }
    };

    recognition.onerror = (event) => {
      if (event.error === 'not-allowed') {
        setMicError('Activa el permiso de micrófono para usar voz.');
        manualStopRef.current = true;
      } else if (event.error === 'aborted') {
        // user-initiated stop, no message
      } else if (event.error !== 'no-speech') {
        setMicError('No se pudo reconocer la voz. Intenta de nuevo.');
      }
      // For 'no-speech', onend will fire and we'll auto-restart below.
    };

    recognition.onend = () => {
      const current = recognitionRef.current;
      if (manualStopRef.current || phaseRef.current !== 'testing' || current !== recognition) {
        if (current === recognition) recognitionRef.current = null;
        setMicListening(false);
        return;
      }
      // Auto-restart for continuous-feeling listening
      try {
        recognition.start();
      } catch {
        recognitionRef.current = null;
        setMicListening(false);
      }
    };

    recognitionRef.current = recognition;
    setMicListening(true);

    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setMicListening(false);
      setMicError('No se pudo iniciar el micrófono.');
    }
  }, [micSupported, handleTranscript]);

  const toggleMic = useCallback(() => {
    if (micListening) stopMic();
    else startMic();
  }, [micListening, startMic, stopMic]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopMic();
    };
  }, [stopMic]);

  // Auto-stop when phase leaves 'testing'
  useEffect(() => {
    if (phase !== 'testing' && recognitionRef.current) {
      stopMic();
    }
  }, [phase, stopMic]);

  return { micListening, micError, micSupported, toggleMic };
}

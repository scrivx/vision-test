'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import type { TestResult } from '@/types/test';
import Link from 'next/link';
import { RefreshCw, Home, Info, BarChart3, CheckCircle, Eye, AlertTriangle } from 'lucide-react';

const levelConfig: Record<
  TestResult['level'],
  { label: string; icon: React.ReactNode; chipClass: string; heroClass: string }
> = {
  excellent: {
    label: 'Excelente',
    icon: <CheckCircle className="w-10 h-10" />,
    chipClass: 'status-chip-success',
    heroClass: 'bg-emerald-50/80',
  },
  good: {
    label: 'Bueno',
    icon: <Eye className="w-10 h-10" />,
    chipClass: 'status-chip-success',
    heroClass: 'bg-cyan-50/80',
  },
  moderate: {
    label: 'Moderado',
    icon: <AlertTriangle className="w-10 h-10" />,
    chipClass: 'status-chip-warning',
    heroClass: 'bg-amber-50/80',
  },
  low: {
    label: 'Bajo',
    icon: <AlertTriangle className="w-10 h-10" />,
    chipClass: 'status-chip-alert',
    heroClass: 'bg-rose-50/80',
  },
  'very-low': {
    label: 'Muy bajo',
    icon: <AlertTriangle className="w-10 h-10" />,
    chipClass: 'status-chip-alert',
    heroClass: 'bg-rose-100/80',
  },
};

function AcuityMeter({ denominator }: { denominator: number }) {
  const max = 200;
  const min = 15;
  const percent = Math.max(0, Math.min(100, ((max - denominator) / (max - min)) * 100));

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative h-40 w-3 bg-border rounded-full overflow-hidden">
        <motion.div
          className="absolute bottom-0 left-0 right-0 rounded-full bg-foreground"
          initial={{ height: 0 }}
          animate={{ height: `${percent}%` }}
          transition={{ duration: 1.2, delay: 0.5, ease: 'easeOut' }}
        />
      </div>
      <span className="text-[10px] text-muted-foreground font-medium tracking-wide">Agudeza</span>
    </div>
  );
}

export default function ResultsPage() {
  const router = useRouter();
  const [result] = useState<TestResult | null>(() => {
    if (typeof window === 'undefined') return null;
    try {
      const raw = localStorage.getItem('dvt_result');
      return raw ? (JSON.parse(raw) as TestResult) : null;
    } catch {
      return null;
    }
  });
  const acuityRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!result) router.replace('/');
  }, [result, router]);

  useEffect(() => {
    if (!result) return;

    // Animate the acuity counter from a high value down to actual result
    const start = Math.min(result.finalDenominator + 120, result.finalDenominator * 2.5);
    const obj = { v: start };

    const tween = gsap.to(obj, {
      v: result.finalDenominator,
      duration: 1.6,
      ease: 'power2.out',
      delay: 0.5,
      onUpdate() {
        if (acuityRef.current) {
          acuityRef.current.textContent = `20/${Math.round(obj.v)}`;
        }
      },
    });

    return () => { tween.kill(); };
  }, [result]);

  if (!result) {
    return (
      <div className="flex-1 flex items-center justify-center bg-background">
        <div className="w-8 h-8 rounded-full border-2 border-foreground border-t-transparent animate-spin" />
      </div>
    );
  }

  const cfg = levelConfig[result.level];
  const passedRows = result.rows.filter((r) => r.passed);
  const totalCorrect = result.rows.reduce((s, r) => s + r.results.filter((l) => l.correct).length, 0);
  const totalLetters = result.rows.reduce((s, r) => s + r.results.length, 0);
  const accuracy = totalLetters > 0 ? Math.round((totalCorrect / totalLetters) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col bg-background">
      {/* Date indicator */}
      <div className="max-w-4xl mx-auto w-full px-6 pt-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
            <Home className="w-4 h-4" />
            Inicio
          </Link>
          <span className="text-xs text-muted-foreground">
            {new Date(result.timestamp).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-10">

        {/* Hero result card */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 26 }}
          className={`rounded-3xl p-8 mb-6 text-center border border-border ${cfg.heroClass}`}
        >
          <div>
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-card text-foreground border-4 border-border mx-auto mb-5">
              {cfg.icon}
            </div>

            <div className="flex items-center justify-center gap-8 mb-4">
              <AcuityMeter denominator={result.finalDenominator} />
              <div>
                <p className="text-sm text-muted-foreground font-medium mb-1">Agudeza visual estimada</p>
                <p
                  ref={acuityRef}
                  className="text-7xl font-black text-foreground tracking-tight leading-none mb-3"
                >
                  {result.finalAcuity}
                </p>
                <span className={`inline-block px-4 py-1.5 rounded-full text-sm font-semibold ${cfg.chipClass}`}>
                  Nivel: {cfg.label}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground max-w-sm mx-auto">
              Resultado orientativo. No sustituye una evaluación clínica profesional.
            </p>
          </div>
        </motion.div>

        {/* Stats row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 26 }}
          className="grid grid-cols-3 gap-3 mb-6"
        >
          {[
            { label: 'Filas superadas', value: `${passedRows.length}/${result.rows.length}` },
            { label: 'Letras correctas', value: `${totalCorrect}/${totalLetters}` },
            { label: 'Precisión', value: `${accuracy}%` },
          ].map((s) => (
            <div key={s.label} className="surface-card-vivid p-4 text-center">
              <div className="text-2xl font-bold text-foreground">{s.value}</div>
              <div className="text-xs text-muted-foreground mt-0.5">{s.label}</div>
            </div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">

          {/* Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, type: 'spring', stiffness: 260, damping: 26 }}
            className="surface-card-vivid p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              Recomendaciones personalizadas
            </h3>
            <ul className="space-y-3">
              {result.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <div className="w-5 h-5 rounded-full bg-secondary flex items-center justify-center shrink-0 mt-0.5">
                    <svg className="w-3 h-3 text-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
                    </svg>
                  </div>
                  {rec}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Row breakdown */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, type: 'spring', stiffness: 260, damping: 26 }}
            className="surface-card-vivid p-6"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              Desempeño por fila
            </h3>
            <div className="space-y-2">
              {result.rows.map((row, i) => (
                <div key={i} className="flex items-center gap-3">
                   <span className="text-xs font-bold text-muted-foreground w-12 shrink-0">{row.row.acuity}</span>
                  <div className="flex-1 flex gap-1">
                    {row.results.map((r, j) => (
                      <div
                        key={j}
                        className={`flex-1 h-5 rounded text-[9px] font-bold flex items-center justify-center ${
                           r.correct ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20 text-muted-foreground'
                         }`}
                        title={r.expected}
                      >
                        {r.expected}
                      </div>
                    ))}
                  </div>
                  <span className={`text-xs font-semibold shrink-0 ${row.passed ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {row.passed ? '✓' : '✗'}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Disclaimer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.45 }}
          className="surface-card-soft bg-amber-50/70 p-5 mb-8"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Aviso legal:</strong> Este resultado es orientativo. Si tienes dudas, síntomas o cambios recientes en tu visión, consulta a un profesional.
            </p>
          </div>
        </motion.div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <Link
            href="/test"
            className="group inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl transition-all hover:scale-[1.02] active:scale-[0.98]"
            onClick={() => localStorage.removeItem('dvt_result')}
          >
            <RefreshCw className="w-4 h-4" />
            Volver a evaluar
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-card border border-border text-muted-foreground hover:text-foreground font-semibold px-6 py-3 rounded-xl transition-all hover:scale-[1.02]"
          >
            <Home className="w-4 h-4" />
            Volver al inicio
          </Link>
        </motion.div>
      </main>
    </div>
  );
}

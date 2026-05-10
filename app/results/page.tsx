'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import type { TestResult } from '@/services/visionLogic';
import Link from 'next/link';
import { RefreshCw, Home, Info, BarChart3, CheckCircle, Eye, AlertTriangle } from 'lucide-react';

const levelConfig: Record<
  TestResult['level'],
  { label: string; icon: React.ReactNode }
> = {
  excellent: {
    label: 'Excelente',
    icon: <CheckCircle className="w-10 h-10" />,
  },
  good: {
    label: 'Bueno',
    icon: <Eye className="w-10 h-10" />,
  },
  moderate: {
    label: 'Moderado',
    icon: <AlertTriangle className="w-10 h-10" />,
  },
  low: {
    label: 'Bajo',
    icon: <AlertTriangle className="w-10 h-10" />,
  },
  'very-low': {
    label: 'Muy bajo',
    icon: <AlertTriangle className="w-10 h-10" />,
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
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(true);
  const acuityRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem('dvt_result');
      if (raw) {
        setResult(JSON.parse(raw) as TestResult);
      } else {
        router.replace('/');
      }
    } catch {
      router.replace('/');
    }
    setLoading(false);
  }, [router]);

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

  if (loading || !result) {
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
          className="rounded-3xl p-8 mb-6 text-center relative overflow-hidden border border-border bg-secondary"
        >
          <div className="absolute inset-0 opacity-[0.03]">
            <div className="absolute top-0 right-0 w-72 h-72 rounded-full bg-foreground transform translate-x-16 -translate-y-16" />
          </div>

          <div className="relative z-10">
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
                <span className="inline-block px-4 py-1.5 rounded-full text-sm font-semibold bg-card text-foreground border border-border">
                  {result.levelLabel}
                </span>
              </div>
            </div>

            <p className="text-xs text-muted-foreground max-w-xs mx-auto">
              Estimacion visual, no diagnostico.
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
            <div key={s.label} className="bg-card border border-border rounded-2xl p-4 text-center shadow-card">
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
            className="bg-card border border-border rounded-2xl p-6 shadow-card"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-muted-foreground" />
              Recomendaciones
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
            className="bg-card border border-border rounded-2xl p-6 shadow-card"
          >
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-muted-foreground" />
              Detalle por fila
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
                          r.correct ? 'bg-foreground text-background' : 'bg-muted-foreground/20 text-muted-foreground'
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
          className="bg-secondary border border-border rounded-2xl p-5 mb-8"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Aviso legal:</strong> Resultado orientativo. Si tienes dudas, consulta a un profesional.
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
            className="group inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold px-6 py-3 rounded-xl shadow-md transition-all hover:scale-[1.02] active:scale-[0.98]"
            onClick={() => localStorage.removeItem('dvt_result')}
          >
            <RefreshCw className="w-4 h-4" />
            Repetir test
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-card border border-border text-muted-foreground hover:text-foreground font-semibold px-6 py-3 rounded-xl shadow-card hover:shadow-card-hover transition-all hover:scale-[1.02]"
          >
            <Home className="w-4 h-4" />
            Volver al inicio
          </Link>
        </motion.div>
      </main>
    </div>
  );
}

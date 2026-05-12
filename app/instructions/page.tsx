'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { EyeClosed, AudioLines, MonitorCog, ArrowRight, Info } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: <MonitorCog className="w-8 h-8" />,
    title: 'Distancia',
    description: 'Colócate a 3 metros de la pantalla.',
    detail: '3 m / 10 ft',
  },
  {
    number: '02',
    icon: <EyeClosed className="w-8 h-8" />,
    title: 'Un ojo',
    description: 'Cubre un ojo sin presionarlo.',
    detail: 'Luego cambia de ojo',
  },
  {
    number: '03',
    icon: <AudioLines className="w-8 h-8" />,
    title: 'Entrada',
    description: 'Responde con teclado o micrófono. Esc para omitir.',
    detail: 'Voz opcional',
  },
];

export default function InstructionsPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.anim-hero', { opacity: 0, y: 24, duration: 0.6 })
        .from('.anim-step', { y: 32, stagger: 0.1, duration: 0.65 }, '-=0.3')
        .from('.anim-disclaimer', { opacity: 0, y: 16, duration: 0.55 }, '-=0.2')
        .from('.anim-cta', { opacity: 0, y: 12, scale: 0.97, duration: 0.5 }, '-=0.25');
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={containerRef} className="flex-1 flex flex-col bg-background">
      <div className="max-w-4xl mx-auto w-full px-6 pt-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-sm font-medium">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
            </svg>
            Inicio
          </Link>
          <div className="flex items-center gap-2">
            <span className="step-pill">Paso 1 de 2</span>
            <div className="flex gap-1">
              {[0, 1].map((i) => (
                <div key={i} className={`h-1.5 rounded-full transition-all ${i === 0 ? 'w-6 bg-foreground' : 'w-3 bg-border'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
        <div className="anim-hero text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary text-primary-foreground shadow-lg mb-6">
            <Info className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3 tracking-tight">Prepara tu prueba visual</h1>
          <p className="text-muted-foreground max-w-xl mx-auto leading-relaxed">
            Sigue estas 3 indicaciones para obtener un resultado más claro y confiable.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {steps.map((step) => (
            <div
              key={step.number}
              className="anim-step surface-card-vivid p-6 flex flex-col items-center text-center gap-3 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-primary/10 text-primary">
                {step.icon}
              </div>
              <h3 className="font-semibold text-foreground">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">
                {step.detail}
              </span>
            </div>
          ))}
        </div>

        <div className="anim-disclaimer surface-card-soft bg-amber-50/70 p-5 mb-10">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-amber-700 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">Aviso importante</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Esta prueba ofrece una <strong className="text-foreground">estimación orientativa</strong> y no sustituye un diagnóstico médico profesional.
              </p>
            </div>
          </div>
        </div>

        <div className="anim-cta text-center">
          <Link
            href="/test"
            className="group inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-base px-8 py-4 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Iniciar prueba
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="text-xs text-muted-foreground mt-3">Siguiente paso: evaluación visual</p>
        </div>
      </main>
    </div>
  );
}

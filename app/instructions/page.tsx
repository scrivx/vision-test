'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { EyeClosed, AudioLines, MonitorCog, ArrowRight, Info } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: <MonitorCog className="w-6 h-6" />,
    title: 'Distancia',
    description: 'Siéntate a 3 metros de la pantalla.',
    detail: '3 m / 10 ft',
  },
  {
    number: '02',
    icon: <EyeClosed className="w-6 h-6" />,
    title: 'Un ojo',
    description: 'Cubre un ojo sin presionarlo.',
    detail: 'Luego cambia de ojo',
  },
  {
    number: '03',
    icon: <AudioLines className="w-6 h-6" />,
    title: 'Entrada',
    description: 'Usa teclado o microfono. Esc para omitir.',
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
      {/* Step indicator */}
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
        {/* Title */}
        <div className="anim-hero text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-foreground text-background shadow-lg mb-6">
            <Info className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-3 tracking-tight">Antes de comenzar</h1>
          <p className="text-muted-foreground max-w-md mx-auto leading-relaxed">
            Solo 3 indicaciones y empezamos.
          </p>
        </div>

        {/* Steps grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
          {steps.map((step) => (
            <div
              key={step.number}
              className="anim-step surface-card p-6 hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-xl flex items-center justify-center bg-secondary text-foreground">
                  {step.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold tracking-[0.15em] text-muted-foreground uppercase mb-1 block">{step.number}</span>
                  <h3 className="font-semibold text-foreground mb-1.5">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-3">{step.description}</p>
                  <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground">
                    {step.detail}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Disclaimer */}
        <div className="anim-disclaimer surface-card bg-secondary/45 p-5 mb-10">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
            </svg>
            <div>
              <p className="text-sm font-semibold text-foreground mb-1">Aviso importante</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Es una <strong className="text-foreground">estimacion</strong>, no un diagnostico medico.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="anim-cta text-center">
          <Link
            href="/test"
            className="group inline-flex items-center gap-2 bg-primary text-primary-foreground font-semibold text-base px-8 py-4 rounded-xl shadow-md transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
          >
            Empezar test
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="text-xs text-muted-foreground mt-3">Siguiente: test visual</p>
        </div>
      </main>
    </div>
  );
}

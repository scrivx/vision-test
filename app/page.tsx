'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScanEye, ArrowRight, Timer, House, ShieldCheck } from 'lucide-react';

const highlights = [
  { icon: Timer, title: 'Rápido', desc: 'Completa la evaluación inicial en menos de 5 minutos.' },
  { icon: House, title: 'Práctico', desc: 'Solo necesitas una pantalla, distancia cómoda y tu teclado.' },
  {
    icon: ShieldCheck,
    title: 'Orientativo',
    desc: 'Recibe una referencia visual inicial. No sustituye una consulta profesional.',
  },
];

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.anim-icon', { opacity: 0, scale: 0.85, duration: 0.5 })
        .from(
          '.anim-word',
          { opacity: 0, y: 44, stagger: 0.07, duration: 0.75 },
          '-=0.2',
        )
        .from('.anim-sub', { opacity: 0, y: 22, duration: 0.6 }, '-=0.4')
        .from('.anim-cta', { opacity: 0, y: 14, duration: 0.5 }, '-=0.3')
        .from('.anim-feature', { opacity: 0, y: 24, stagger: 0.08, duration: 0.55 }, '-=0.25');
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative flex flex-1 flex-col items-center justify-center overflow-hidden bg-background px-6 py-20 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-3xl flex flex-col items-center text-center">

        <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
          <span className="anim-word inline-block">Conoce el estado</span>{' '}
          <span className="anim-word inline-block">de tu visión</span>{' '}
          <span className="anim-word inline-block text-primary">en pocos minutos</span>
        </h1>

        <p className="anim-sub mb-10 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Prueba visual guiada, clara y 100% online para obtener una primera referencia de tu agudeza visual. Sin registros ni descargas.
        </p>

        <div className="anim-cta mb-16">
          <Link
            href="/instructions"
            className="group inline-flex h-14 items-center justify-center rounded-xl bg-primary px-10 font-semibold text-primary-foreground transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <span className="mr-2">Iniciar prueba</span>
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="anim-feature surface-card flex flex-col items-center text-center gap-3 p-6"
            >
              <item.icon className="w-10 h-10 text-primary" />
              <p className="font-semibold text-base text-foreground">{item.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

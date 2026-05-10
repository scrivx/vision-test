'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import gsap from 'gsap';
import { ScanEye, ArrowRight, Timer, House, ShieldCheck } from 'lucide-react';
import MovingGrid from '@/components/ui/MovingGrid';

export default function LandingPage() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero reveal timeline
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.from('.anim-badge', { opacity: 0, y: 18, duration: 0.65 })
        .from(
          '.anim-word',
          { opacity: 0, y: 44, stagger: 0.07, duration: 0.75 },
          '-=0.35',
        )
        .from('.anim-sub', { opacity: 0, y: 22, duration: 0.6 }, '-=0.4')
        .from(
          '.anim-cta',
          { opacity: 0, y: 14, scale: 0.97, duration: 0.55 },
          '-=0.35',
        );
    }, containerRef);

    return () => ctx.revert();
  }, []);

  return (
      <div
      ref={containerRef}
      className="flex-1 flex flex-col items-center justify-center px-6 py-20 sm:py-24 relative overflow-hidden bg-background"
    >
      {/* Animata UI Moving Grid Background */}
      <MovingGrid />

      {/* Hero Content */}
      <div className="max-w-6xl mx-auto relative z-10">
        {/* Badge */}
        <div className="anim-badge inline-flex items-center gap-2 bg-card/90 text-secondary-foreground border border-border/70 px-4 py-1.5 rounded-full text-sm font-medium mb-8 shadow-sm">
          <ScanEye className="w-4 h-4" />
          Test visual en casa
        </div>

        <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-center">
          <div className="text-center lg:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground leading-tight tracking-tight mb-5">
              <span className="anim-word inline-block">Mide tu vision</span>{' '}
              <span className="anim-word inline-block">en casa</span>{' '}
              <span className="anim-word inline-block text-primary">en minutos</span>
            </h1>

            <p className="anim-sub text-base sm:text-lg text-muted-foreground max-w-2xl leading-relaxed mb-10">
              2 pasos, menos de 5 minutos y sin registro.
            </p>

            <div className="anim-cta flex flex-col sm:flex-row items-center lg:items-start gap-4">
              <Link
                href="/instructions"
                className="group relative inline-flex h-14 items-center justify-center overflow-hidden rounded-xl bg-primary px-8 font-semibold text-primary-foreground transition-all hover:scale-[1.02] active:scale-[0.98] shadow-md shadow-primary/20"
              >
                <span className="mr-2">Comenzar test</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <span className="text-muted-foreground text-sm font-medium">
                Sin cuenta, sin descargas
              </span>
            </div>
          </div>

          <div className="anim-cta surface-card p-6 sm:p-7">
            <p className="text-sm font-semibold text-foreground mb-4">Por que es facil de usar</p>
            <div className="space-y-3">
              {[
                { icon: Timer, title: 'Rapido', desc: '4-5 minutos.' },
                { icon: House, title: 'Simple', desc: 'Pantalla y teclado.' },
                { icon: ShieldCheck, title: 'Orientativo', desc: 'No reemplaza consulta.' },
              ].map((item) => (
                <div key={item.title} className="rounded-xl border border-border/70 bg-secondary/30 p-3.5 flex items-start gap-3">
                  <item.icon className="w-4 h-4 mt-0.5 text-primary" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">{item.title}</p>
                    <p className="text-xs text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

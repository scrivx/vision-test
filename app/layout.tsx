import type { Metadata, Viewport } from 'next';
import { Manrope } from 'next/font/google';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Digital Vision Test — Estimación de agudeza visual',
  description:
    'Herramienta de estimación visual interactiva. Realiza un test de agudeza visual aproximado desde casa con reconocimiento de voz. No es un diagnóstico médico.',
  keywords: ['test visual', 'agudeza visual', 'optometría', 'visión'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={manrope.variable}>
      <body className="min-h-screen flex flex-col antialiased">
        <Navbar />
        <main className="flex-1 flex flex-col relative w-full">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}

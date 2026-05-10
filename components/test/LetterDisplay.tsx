'use client';

import { motion, AnimatePresence } from 'framer-motion';
import type { SnellenLetter } from '@/services/visionLogic';

interface LetterDisplayProps {
  letters: SnellenLetter[];
  currentIndex: number;
  results: { correct: boolean | null }[];
  fontSizePx: number;
}

export default function LetterDisplay({ letters, currentIndex, results, fontSizePx }: LetterDisplayProps) {
  return (
    <div className="flex items-center justify-center gap-[0.2em] w-full">
      <AnimatePresence mode="wait">
        {letters.map((letter, i) => {
          const result = results[i];
          const isCurrent = i === currentIndex;
          const isDone = i < currentIndex;

          let letterColor = 'hsl(0 0% 10%)'; // foreground
          let bgColor = 'transparent';
          let ringClass = '';

          if (isDone && result) {
            letterColor = result.correct === true ? 'hsl(0 0% 10%)' : 'hsl(0 0% 55%)';
            bgColor = result.correct === true ? 'hsl(0 0% 96%)' : 'hsl(0 0% 93%)';
          } else if (isCurrent) {
            bgColor = 'hsl(0 0% 96%)';
            ringClass = 'ring-2 ring-[hsl(0_0%_10%)] ring-offset-2';
          }

          return (
            <motion.span
              key={`${letter}-${i}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, type: 'spring', stiffness: 300, damping: 25 }}
              className={`snellen-letter inline-flex items-center justify-center rounded-xl transition-all ${ringClass}`}
              style={{
                fontSize: fontSizePx,
                color: letterColor,
                backgroundColor: bgColor,
                width: fontSizePx * 1.2,
                height: fontSizePx * 1.4,
              }}
            >
              {letter}
            </motion.span>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

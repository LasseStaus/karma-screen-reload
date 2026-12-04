'use client';

import { easings } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';
import type { CSSProperties, ReactNode } from 'react';

const TONES = {
  yellow: 'bg-reload-primary text-black',
  green: 'bg-[#1f6b45] text-reload-secondary',
  red: 'bg-[#c62a22] text-reload-secondary',
};

type Props = {
  tone?: keyof typeof TONES;
  children: ReactNode;
  delay: number;
  duration?: number;
  exitDuration?: number;
  className?: string;
  style?: CSSProperties;
};

export function Tag({
  children,
  delay,
  duration = 0.5,
  exitDuration = 0.35,
  tone,
  className,
  style,
}: Props) {
  return (
    <motion.div
      className={cn('inline-block whitespace-nowrap', tone && TONES[tone], className)}
      style={style}
      initial={{ clipPath: 'inset(0% 100% 0% 0%)' }}
      animate={{
        clipPath: 'inset(0% 0% 0% 0%)',
        transition: { delay, duration, ease: easings.inOut },
      }}
      exit={{
        clipPath: 'inset(0% 0% 0% 100%)',
        transition: { duration: exitDuration, ease: easings.inOut },
      }}
    >
      <motion.span
        className="block"
        initial={{ opacity: 0, x: '-0.5em' }}
        animate={{
          opacity: 1,
          x: 0,
          transition: {
            delay: delay + duration * 0.4,
            duration: duration * 0.9,
            ease: easings.out,
          },
        }}
      >
        {children}
      </motion.span>
    </motion.div>
  );
}

'use client';

import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface RevealCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

const EASE_OUT = [0.23, 1, 0.32, 1] as const;

export function RevealCard({
  children,
  className,
  delay = 0,
}: RevealCardProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 14, scale: 0.985 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.38, ease: EASE_OUT, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

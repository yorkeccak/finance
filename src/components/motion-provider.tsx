'use client';

import { LazyMotion } from 'framer-motion';

const loadFeatures = () => import('@/lib/motion-features').then((mod) => mod.default);

/** Loads the animation engine after the first render instead of with it. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={loadFeatures}>{children}</LazyMotion>;
}

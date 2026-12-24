'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import { HERO_SEEN_KEY } from '@/lib/boot-script';

/**
 * First-land intro. A restrained line-art skyline on the app's own background
 * with the wordmark in the homepage title's typography, fading and blending
 * straight into the app. Shows once per browser (localStorage), respects
 * reduced motion.
 *
 * It is part of the server HTML and runs on CSS animations (globals.css), so it
 * does not wait for JavaScript. The boot script hides it for returning visitors.
 */
export function HeroSplash() {
  const [done, setDone] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const markSeen = useCallback(() => {
    try {
      window.localStorage.setItem(HERO_SEEN_KEY, '1');
    } catch {
      // localStorage may be unavailable (private mode, blocked); ignore.
    }
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (document.documentElement.classList.contains('hero-seen')) {
      setDone(true);
      return;
    }
    // The intro can finish before hydration on a slow connection.
    if (getComputedStyle(root).visibility === 'hidden') {
      markSeen();
      setDone(true);
      return;
    }

    const dismiss = () => {
      markSeen();
      setDismissed(true);
    };
    const onAnimationEnd = (event: AnimationEvent) => {
      if (event.target !== root) return;
      markSeen();
      setDone(true);
    };

    root.addEventListener('animationend', onAnimationEnd);
    window.addEventListener('keydown', dismiss);
    window.addEventListener('pointerdown', dismiss);
    window.addEventListener('wheel', dismiss, { passive: true });
    window.addEventListener('touchmove', dismiss, { passive: true });
    return () => {
      root.removeEventListener('animationend', onAnimationEnd);
      window.removeEventListener('keydown', dismiss);
      window.removeEventListener('pointerdown', dismiss);
      window.removeEventListener('wheel', dismiss);
      window.removeEventListener('touchmove', dismiss);
    };
  }, [markSeen]);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      role="presentation"
      aria-hidden="true"
      data-dismissed={dismissed || undefined}
      className="hero-splash fixed inset-0 z-[9999] overflow-hidden bg-background"
    >
      {/* Full-bleed line-art skyline (its warm-white field matches the app
          background, so the splash blends seamlessly); slow settle-in.
          Inverted in dark mode so it reads light-on-dark. */}
      <div className="hero-splash-art absolute inset-0">
        {/* Lazy, so returning visitors (splash hidden) never download it here. */}
        <Image
          src="/assets/hero/hero-illustration-a.png"
          alt=""
          fill
          loading="lazy"
          sizes="100vw"
          className="object-cover object-bottom dark:invert dark:hue-rotate-180"
        />
      </div>

      {/* Wordmark uses the homepage title's typography. */}
      <div className="absolute inset-x-0 top-[28%] flex flex-col items-center px-6 text-center">
        <div className="hero-splash-title text-5xl sm:text-7xl font-light tracking-tight text-foreground">
          Finance
        </div>
        <p className="hero-splash-tagline mt-4 text-sm sm:text-base font-light text-muted-foreground">
          Real-time financial research with deep, cited analysis
        </p>
      </div>
    </div>
  );
}

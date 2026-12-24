import type { PostHog } from 'posthog-js';

let instance: PostHog | undefined;
let loading: Promise<void> | undefined;
const queue: ((posthog: PostHog) => void)[] = [];

/** Runs `fn` with PostHog now if it has loaded, otherwise as soon as it has. */
export function withPostHog(fn: (posthog: PostHog) => void) {
  if (typeof window === 'undefined') return;
  if (instance) fn(instance);
  else if (queue.length < 100) queue.push(fn);
}

export function loadPostHog() {
  if (loading) return;
  loading = import('posthog-js')
    .then(({ default: posthog }) => {
      posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY!, {
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
        person_profiles: 'identified_only', // Only create profiles for logged-in users
        capture_pageview: true,
        capture_pageleave: true,
        session_recording: {
          maskAllInputs: true, // Mask sensitive inputs
          maskTextSelector: '.sensitive', // Mask elements with this class
        },
        autocapture: false, // Disable to save quota - only track what we need
      });
      instance = posthog;
      for (const fn of queue.splice(0)) fn(posthog);
    })
    .catch(() => {
      loading = undefined;
    });
}

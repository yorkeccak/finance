'use client';

import { lazy, useState, type ComponentProps, type ComponentType } from 'react';
import { whenIdle } from '@/lib/when-idle';

/**
 * Splits a component into its own chunk and preloads it once the page is idle.
 * Render it inside a Suspense boundary.
 */
export function lazyWhenIdle<T extends ComponentType<any>>(load: () => Promise<T>) {
  let loaded: T | undefined;
  const loadAndKeep = () =>
    load().then((component) => {
      loaded = component;
      return { default: component };
    });
  const Lazy = lazy(loadAndKeep);
  whenIdle(() => {
    loadAndKeep().catch(() => {}); // rendering it retries and reports the error
  });

  return function LazyWhenIdle(props: ComponentProps<T>) {
    // Fixed per instance: switching component type later would remount it.
    const [Component] = useState<ComponentType<ComponentProps<T>>>(
      () => (loaded ?? Lazy) as ComponentType<ComponentProps<T>>,
    );
    return <Component {...props} />;
  };
}

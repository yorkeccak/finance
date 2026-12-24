'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/stores/use-auth-store';
import { whenIdle } from '@/lib/when-idle';

const hasAuthCookie = () => /(^|; )sb-[^=]+-auth-token/.test(document.cookie);

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const initialize = useAuthStore((state) => state.initialize);
  const loading = useAuthStore((state) => state.loading);

  useEffect(() => {
    const signedOut =
      process.env.NEXT_PUBLIC_APP_MODE !== 'self-hosted' && !hasAuthCookie();
    if (signedOut) {
      // No session to restore: settle now and load the auth client when idle.
      useAuthStore.getState().setLoading(false);
      whenIdle(initialize);
    } else {
      initialize();
    }
  }, [initialize]);

  // The boot script hides "Log in" when an auth cookie exists; show it once we know.
  useEffect(() => {
    if (!loading) document.documentElement.classList.remove('boot-session');
  }, [loading]);

  return <>{children}</>;
}

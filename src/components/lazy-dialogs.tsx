'use client';

import { Suspense, useState, type ComponentType } from 'react';
import { lazyWhenIdle } from '@/lib/lazy-when-idle';

/** Mounts a dialog on first open, then keeps it mounted so it can animate out. */
function mountOnOpen<P extends { open: boolean }>(Dialog: ComponentType<P>) {
  return function MountOnOpen(props: P) {
    const [opened, setOpened] = useState(props.open);
    if (props.open && !opened) setOpened(true);
    if (!opened) return null;
    return (
      <Suspense fallback={null}>
        <Dialog {...props} />
      </Suspense>
    );
  };
}

export const AuthModal = mountOnOpen(
  lazyWhenIdle(() => import('@/components/auth/auth-modal').then((mod) => mod.AuthModal)),
);

export const SettingsModal = mountOnOpen(
  lazyWhenIdle(() => import('@/components/user/settings-modal').then((mod) => mod.SettingsModal)),
);

export const EnterpriseContactModal = mountOnOpen(
  lazyWhenIdle(() =>
    import('@/components/enterprise/enterprise-contact-modal').then((mod) => mod.EnterpriseContactModal),
  ),
);

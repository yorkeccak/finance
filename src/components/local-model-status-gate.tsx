'use client';

import dynamic from 'next/dynamic';

// Local models exist only in self-hosted mode; other builds skip the code and its polling.
const SelfHostedStatus =
  process.env.NEXT_PUBLIC_APP_MODE === 'self-hosted'
    ? dynamic(() => import('@/components/local-model-status').then((mod) => mod.LocalModelStatus))
    : null;

export function LocalModelStatus() {
  return SelfHostedStatus ? <SelfHostedStatus /> : null;
}

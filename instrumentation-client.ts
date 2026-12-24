import { loadPostHog } from './src/lib/posthog';
import { whenIdle } from './src/lib/when-idle';

whenIdle(loadPostHog);

/** Runs `callback` once the page has loaded and the browser is idle. */
export function whenIdle(callback: () => void) {
  if (typeof window === 'undefined') return;
  const schedule = () => {
    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(callback, { timeout: 4000 });
    } else {
      setTimeout(callback, 1);
    }
  };
  if (document.readyState === 'complete') schedule();
  else window.addEventListener('load', schedule, { once: true });
}

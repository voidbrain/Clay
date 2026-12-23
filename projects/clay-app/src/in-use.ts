/*
 * Tells the server that this page is in use (F-022-T02), at once and each minute while its tab is visible, so that
 * 𖣂 NERV does not stop an installed Clay as unused. Call it in a component's constructor.
 */
import { DOCUMENT, DestroyRef, inject, signal, type Signal } from '@angular/core';

const MINUTE = 60_000;

/** True while the server does not answer: Clay has stopped. */
export function clayStopped(): Signal<boolean> {
  const doc = inject(DOCUMENT);
  const stopped = signal(false);
  const ping = () => {
    if (doc.visibilityState !== 'visible') return;
    fetch('/app/ping', { method: 'POST' }).then(
      () => stopped.set(false),
      () => stopped.set(true),
    );
  };
  ping();
  const timer = setInterval(ping, MINUTE);
  doc.addEventListener('visibilitychange', ping);
  inject(DestroyRef).onDestroy(() => {
    clearInterval(timer);
    doc.removeEventListener('visibilitychange', ping);
  });
  return stopped.asReadonly();
}

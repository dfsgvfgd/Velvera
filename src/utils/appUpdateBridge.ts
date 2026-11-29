type SwUpdateHandler = () => Promise<void> | void;

let registeredSwUpdateHandler: SwUpdateHandler | null = null;
let reloadInProgress = false;

export function setSwUpdateHandler(handler: SwUpdateHandler): void {
  registeredSwUpdateHandler = handler;
}

export function resetSwUpdateGuardForTest(): void {
  reloadInProgress = false;
}

/**
 * Clears stale Cache Storage & refreshes Service Worker while strictly preserving
 * all localStorage progress and custom mobile button settings.
 */
export async function applyPendingUpdateAndReload(): Promise<void> {
  if (typeof window === 'undefined' || reloadInProgress) return;
  reloadInProgress = true;

  try {
    if ('caches' in window) {
      const cacheKeys = await window.caches.keys();
      await Promise.all(cacheKeys.map((key) => window.caches.delete(key)));
    }
  } catch {
    // Ignore cache API errors in restricted contexts
  }

  try {
    if (registeredSwUpdateHandler) {
      await registeredSwUpdateHandler();
    } else if ('serviceWorker' in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(
        regs.map(async (reg) => {
          if (reg.waiting) {
            reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          }
          await reg.update().catch(() => {});
        })
      );
    }
  } catch {
    // Proceed to hard page reload even if SW update call throws
  }

  try {
    await fetch(`./?v=${Date.now()}`, { cache: 'reload' }).catch(() => {});
  } catch {
    // Ignore network prefetch error before reload
  }

  window.location.reload();
}

/**
 * smartIdle.ts — Dual-Gate Page Settling and Synchronization Engine.
 *
 * Replaces dumb, fixed setTimeout() pauses with dynamic event-driven settling.
 * Monitors DOM mutations and loading indicators so the agent captures the next
 * perception frame the exact millisecond the web application finishes rendering.
 */

export interface IdleResult {
  settled: boolean;
  elapsedMs: number;
  mutationCount: number;
}

/**
 * Checks if known loading spinners or progress bars are active on the page.
 */
export function hasActiveLoadingIndicator(doc: Document = document): boolean {
  try {
    const indicators = doc.querySelectorAll(
      '[aria-busy="true"], .spinner, .loading, .loader, [data-loading="true"], [role="progressbar"], .skeleton, .is-loading'
    );
    for (const el of indicators) {
      if (typeof window !== 'undefined' && typeof window.getComputedStyle === 'function') {
        const style = window.getComputedStyle(el as HTMLElement);
        if (style.display !== 'none' && style.visibility !== 'hidden' && parseFloat(style.opacity || '1') > 0.1) {
          return true;
        }
      } else {
        return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

/**
 * Waits for active finite CSS transitions and Web Animations to finish.
 * Infinite animations (e.g. perpetual CSS spinners) are ignored so settling never hangs.
 */
export async function waitForAnimationsSettled(doc: Document = document, maxWaitMs = 300): Promise<boolean> {
  if (typeof doc === 'undefined' || typeof doc.getAnimations !== 'function') {
    return true;
  }
  try {
    const anims = doc.getAnimations();
    const finiteAnims = anims.filter((anim) => {
      if (anim.playState !== 'running') return false;
      const timing = anim.effect?.getTiming?.();
      if (!timing) return false;
      if (timing.iterations === Infinity || (typeof timing.duration === 'string' && timing.duration === 'Infinity')) {
        return false;
      }
      return true;
    });

    if (finiteAnims.length === 0) return true;

    await Promise.race([
      Promise.all(finiteAnims.map((a) => a.finished.catch(() => {}))),
      new Promise((resolve) => setTimeout(resolve, maxWaitMs)),
    ]);
    return true;
  } catch {
    return true;
  }
}

/**
 * Dynamically waits until the page settles (no DOM mutations for `quietWindowMs` AND no active spinner AND animations settled),
 * or until `maxTimeoutMs` is reached.
 */
export function waitForPageIdle(opts: {
  quietWindowMs?: number;
  maxTimeoutMs?: number;
} = {}): Promise<IdleResult> {
  const quietWindowMs = opts.quietWindowMs ?? 300;
  const maxTimeoutMs = opts.maxTimeoutMs ?? 2500;
  const startTime = Date.now();

  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return resolve({ settled: true, elapsedMs: 0, mutationCount: 0 });
    }

    let mutationCount = 0;
    let quietTimer: any = null;
    let maxTimer: any = null;
    let observer: MutationObserver | null = null;

    const cleanup = () => {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (quietTimer) clearTimeout(quietTimer);
      if (maxTimer) clearTimeout(maxTimer);
    };

    const tryComplete = (settled: boolean) => {
      cleanup();
      resolve({
        settled,
        elapsedMs: Date.now() - startTime,
        mutationCount,
      });
    };

    const resetQuietTimer = () => {
      if (quietTimer) clearTimeout(quietTimer);
      quietTimer = setTimeout(async () => {
        // If an explicit spinner/loader is still active, give it a bit more time
        if (hasActiveLoadingIndicator()) {
          resetQuietTimer();
          return;
        }

        // Ensure finite layout / opacity animations have settled
        await waitForAnimationsSettled(document, 250);
        tryComplete(true);
      }, quietWindowMs);
    };

    try {
      observer = new MutationObserver(() => {
        mutationCount++;
        resetQuietTimer();
      });

      const root = document.body || document.documentElement;
      if (root) {
        observer.observe(root, {
          childList: true,
          subtree: true,
          attributes: true,
          characterData: true,
        });
      }
    } catch {
      // If observer setup fails, fall back to simple timer
    }

    // Maximum timeout ceiling to ensure the agent loop never stalls indefinitely
    maxTimer = setTimeout(() => {
      tryComplete(false);
    }, maxTimeoutMs);

    // Initial quiet timer trigger
    resetQuietTimer();
  });
}


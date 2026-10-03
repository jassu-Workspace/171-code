/**
 * cdpDispatcher.ts — Native Operating-System Level Event Dispatching via Chrome DevTools Protocol (CDP).
 *
 * Dispatches genuine hardware-level mouse clicks and keystrokes using `chrome.debugger`.
 * These events carry `isTrusted: true` and cannot be blocked or detected as synthetic
 * by modern anti-bot frameworks, React 18+ event delegations, or Monaco editors.
 *
 * Graceful fallback: If CDP cannot attach (e.g. DevTools already open or permission denied),
 * functions return false so the caller immediately falls back to synthetic DOM execution.
 */

declare const chrome: any;

const attachedTabs = new Set<number>();
const inFlightRequestsByTab = new Map<number, number>();

// Register global CDP event listener for network tracking once
if (typeof chrome !== 'undefined' && chrome?.debugger?.onEvent) {
  try {
    chrome.debugger.onEvent.addListener((source: { tabId?: number }, method: string) => {
      if (!source?.tabId) return;
      const tabId = source.tabId;
      const current = inFlightRequestsByTab.get(tabId) || 0;
      if (method === 'Network.requestWillBeSent') {
        inFlightRequestsByTab.set(tabId, current + 1);
      } else if (method === 'Network.loadingFinished' || method === 'Network.loadingFailed') {
        inFlightRequestsByTab.set(tabId, Math.max(0, current - 1));
      }
    });
  } catch {
    // Non-extension test environments
  }
}

/**
 * Check if the chrome.debugger API is available in the current runtime environment.
 */
export function isCdpSupported(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome?.debugger?.attach);
}

/**
 * Attaches the Chrome debugger to a tab if not already attached.
 */
export async function attachCdp(tabId: number): Promise<boolean> {
  if (!isCdpSupported() || !tabId) return false;
  if (attachedTabs.has(tabId)) return true;

  return new Promise<boolean>((resolve) => {
    try {
      chrome.debugger.attach({ tabId }, '1.3', () => {
        if (chrome.runtime.lastError) {
          console.warn(`[cdpDispatcher] Failed to attach CDP to tab ${tabId}:`, chrome.runtime.lastError.message);
          resolve(false);
        } else {
          attachedTabs.add(tabId);
          inFlightRequestsByTab.set(tabId, 0);
          // Enable DOM, Input, and Network domains for full hardware clicks & network-idle tracking
          chrome.debugger.sendCommand({ tabId }, 'DOM.enable', {}, () => {});
          chrome.debugger.sendCommand({ tabId }, 'Network.enable', {}, () => {});
          resolve(true);
        }
      });
    } catch (err) {
      console.warn('[cdpDispatcher] Exception during attach:', err);
      resolve(false);
    }
  });
}

/**
 * Detaches the Chrome debugger from a tab.
 */
export async function detachCdp(tabId: number): Promise<void> {
  inFlightRequestsByTab.delete(tabId);
  if (!attachedTabs.has(tabId) || !isCdpSupported()) return;

  return new Promise<void>((resolve) => {
    try {
      chrome.debugger.detach({ tabId }, () => {
        attachedTabs.delete(tabId);
        resolve();
      });
    } catch {
      attachedTabs.delete(tabId);
      resolve();
    }
  });
}

/**
 * Waits for zero in-flight network requests (Network Idle) via CDP if attached.
 */
export async function waitForCdpNetworkIdle(tabId: number, quietPeriodMs = 250, timeoutMs = 2000): Promise<boolean> {
  if (!isCdpSupported() || !attachedTabs.has(tabId)) {
    return true; // No CDP attached, let smartIdle MutationObserver handle it
  }
  const start = Date.now();
  let quietSince: number | null = null;
  while (Date.now() - start < timeoutMs) {
    const inFlight = inFlightRequestsByTab.get(tabId) || 0;
    if (inFlight === 0) {
      if (quietSince === null) {
        quietSince = Date.now();
      } else if (Date.now() - quietSince >= quietPeriodMs) {
        return true;
      }
    } else {
      quietSince = null;
    }
    await new Promise((r) => setTimeout(r, 50));
  }
  return true;
}

/**
 * Dispatches a native hardware mouse click at (x, y) coordinates with isTrusted: true.
 */
export async function dispatchCdpClick(tabId: number, x: number, y: number): Promise<boolean> {
  const attached = await attachCdp(tabId);
  if (!attached) return false;

  return new Promise<boolean>((resolve) => {
    try {
      // 1. Move to coordinate
      chrome.debugger.sendCommand(
        { tabId },
        'Input.dispatchMouseEvent',
        {
          type: 'mouseMoved',
          x: Math.round(x),
          y: Math.round(y),
        },
        () => {
          // 2. Mouse Press (left button)
          chrome.debugger.sendCommand(
            { tabId },
            'Input.dispatchMouseEvent',
            {
              type: 'mousePressed',
              button: 'left',
              x: Math.round(x),
              y: Math.round(y),
              clickCount: 1,
            },
            () => {
              // 3. Mouse Release after brief physical press duration
              setTimeout(() => {
                chrome.debugger.sendCommand(
                  { tabId },
                  'Input.dispatchMouseEvent',
                  {
                    type: 'mouseReleased',
                    button: 'left',
                    x: Math.round(x),
                    y: Math.round(y),
                    clickCount: 1,
                  },
                  () => {
                    resolve(true);
                  }
                );
              }, 40);
            }
          );
        }
      );
    } catch (err) {
      console.warn('[cdpDispatcher] Error dispatching click:', err);
      resolve(false);
    }
  });
}

/**
 * Dispatches a JavaScript expression in the tab's Main World execution context via CDP Runtime.evaluate.
 * Completely bypasses CSP (Content Security Policy) restrictions.
 */
export async function dispatchCdpEvaluate(tabId: number, expression: string): Promise<any> {
  const attached = await attachCdp(tabId);
  if (!attached) return null;

  return new Promise<any>((resolve) => {
    try {
      chrome.debugger.sendCommand(
        { tabId },
        'Runtime.evaluate',
        {
          expression,
          returnByValue: true,
          awaitPromise: true,
        },
        (result: any) => {
          if (chrome.runtime.lastError) {
            console.warn('[cdpDispatcher] Error in Runtime.evaluate:', chrome.runtime.lastError.message);
            resolve(null);
          } else if (result?.exceptionDetails) {
            console.warn('[cdpDispatcher] Runtime.evaluate exception:', result.exceptionDetails);
            resolve(null);
          } else {
            resolve(result?.result?.value ?? null);
          }
        }
      );
    } catch (err) {
      console.warn('[cdpDispatcher] Exception during Runtime.evaluate:', err);
      resolve(null);
    }
  });
}

/**
 * Clears any active DOM / window text selection on the tab to guarantee no lingering blue highlighting.
 */
export async function dispatchCdpClearSelection(tabId: number): Promise<void> {
  await dispatchCdpEvaluate(
    tabId,
    `(() => {
      try {
        if (window.getSelection) window.getSelection()?.removeAllRanges();
        if (document.getSelection) document.getSelection()?.removeAllRanges();
      } catch (e) {}
    })()`
  );
}

/**
 * Atomically replaces the code in on-page editors (Monaco, Ace, CodeMirror 5/6)
 * via direct Main-World API access over CDP, bypassing CSP entirely.
 */
export async function dispatchCdpCodeEditorSet(tabId: number, code: string): Promise<boolean> {
  const attached = await attachCdp(tabId);
  if (!attached) return false;

  const expression = `(() => {
    try {
      // 1. Monaco Editor (getModels or getEditors)
      if (typeof window !== 'undefined' && (window as any).monaco?.editor) {
        const monaco = (window as any).monaco;
        const models = monaco.editor.getModels?.();
        if (models && models.length > 0) {
          models[0].setValue(${JSON.stringify(code)});
          return { success: true, editor: 'monaco-model' };
        }
        const editors = monaco.editor.getEditors?.();
        if (editors && editors.length > 0 && typeof editors[0].setValue === 'function') {
          editors[0].setValue(${JSON.stringify(code)});
          return { success: true, editor: 'monaco-editor' };
        }
      }

      // 2. Ace Editor (Gradstreet, Cloud9, etc.)
      const aceEls = document.querySelectorAll('.ace_editor');
      for (let i = 0; i < aceEls.length; i++) {
        const el = aceEls[i] as any;
        const ed = el.env?.editor || ((window as any).ace?.edit ? (window as any).ace.edit(el) : null);
        if (ed && typeof ed.setValue === 'function') {
          ed.setValue(${JSON.stringify(code)}, -1);
          if (typeof ed.clearSelection === 'function') ed.clearSelection();
          return { success: true, editor: 'ace' };
        }
      }

      // 3. CodeMirror 5
      const cm5 = document.querySelector('.CodeMirror') as any;
      if (cm5 && cm5.CodeMirror && typeof cm5.CodeMirror.setValue === 'function') {
        cm5.CodeMirror.setValue(${JSON.stringify(code)});
        return { success: true, editor: 'codemirror5' };
      }

      // 4. CodeMirror 6
      const cm6 = document.querySelector('.cm-editor') as any;
      if (cm6 && cm6.cmView?.view) {
        const view = cm6.cmView.view;
        view.dispatch({
          changes: { from: 0, to: view.state.doc.length, insert: ${JSON.stringify(code)} }
        });
        return { success: true, editor: 'codemirror6' };
      }

      // 5. Dedicated editor textarea fallback (Ace / Monaco / CM)
      const ta = document.querySelector('.ace_text-input, .monaco-editor textarea.inputarea, .cm-editor textarea') as HTMLTextAreaElement | null;
      if (ta) {
        ta.focus();
        ta.select();
        ta.value = ${JSON.stringify(code)};
        ta.dispatchEvent(new Event('input', { bubbles: true }));
        ta.dispatchEvent(new Event('change', { bubbles: true }));
        return { success: true, editor: 'editor-textarea' };
      }
    } catch (e) {
      return { success: false, error: String(e) };
    } finally {
      try {
        if (window.getSelection) window.getSelection()?.removeAllRanges();
      } catch (e) {}
    }
    return { success: false };
  })()`;

  const evalResult = await dispatchCdpEvaluate(tabId, expression);
  if (evalResult && evalResult.success) {
    await dispatchCdpClearSelection(tabId);
    return true;
  }
  return false;
}

/**
 * Dispatches native hardware Control+A (or Meta+A) followed by Backspace via CDP
 * to cleanly purge existing text inside any focused editor or input element.
 */
export async function dispatchCdpSelectAllAndDelete(tabId: number): Promise<boolean> {
  const attached = await attachCdp(tabId);
  if (!attached) return false;

  const sendKey = (params: any) =>
    new Promise<void>((res) => {
      try {
        chrome.debugger.sendCommand({ tabId }, 'Input.dispatchKeyEvent', params, () => res());
      } catch {
        res();
      }
    });

  try {
    // 1. Press Control+A (modifiers: 2 = Control)
    await sendKey({
      type: 'rawKeyDown',
      windowsVirtualKeyCode: 65,
      code: 'KeyA',
      key: 'a',
      modifiers: 2,
    });
    await sendKey({
      type: 'keyUp',
      windowsVirtualKeyCode: 65,
      code: 'KeyA',
      key: 'a',
      modifiers: 0,
    });

    // 2. Press Backspace (windowsVirtualKeyCode: 8)
    await sendKey({
      type: 'rawKeyDown',
      windowsVirtualKeyCode: 8,
      code: 'Backspace',
      key: 'Backspace',
      modifiers: 0,
    });
    await sendKey({
      type: 'keyUp',
      windowsVirtualKeyCode: 8,
      code: 'Backspace',
      key: 'Backspace',
      modifiers: 0,
    });

    // 3. Clear any document-level blue selection that may have leaked
    await dispatchCdpClearSelection(tabId);
    return true;
  } catch (err) {
    console.warn('[cdpDispatcher] Error in dispatchCdpSelectAllAndDelete:', err);
    return false;
  }
}

/**
 * Dispatches native keyboard text insertion via CDP.
 * When options.replace is true, dispatches Control+A + Backspace first to ensure
 * existing text or default comments (# Write your code here) are completely wiped.
 */
export async function dispatchCdpType(
  tabId: number,
  text: string,
  options?: { replace?: boolean }
): Promise<boolean> {
  const attached = await attachCdp(tabId);
  if (!attached) return false;

  if (options?.replace) {
    await dispatchCdpSelectAllAndDelete(tabId);
  }

  return new Promise<boolean>((resolve) => {
    try {
      // Use Input.insertText for fast, reliable character insertion without clipboard dependencies
      chrome.debugger.sendCommand(
        { tabId },
        'Input.insertText',
        { text },
        () => {
          if (chrome.runtime.lastError) {
            console.warn('[cdpDispatcher] Error in insertText:', chrome.runtime.lastError.message);
            resolve(false);
          } else {
            // Guarantee no blue selection remains
            void dispatchCdpClearSelection(tabId);
            resolve(true);
          }
        }
      );
    } catch (err) {
      console.warn('[cdpDispatcher] Error dispatching typing:', err);
      resolve(false);
    }
  });
}


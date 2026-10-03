import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  isCdpSupported,
  attachCdp,
  detachCdp,
  dispatchCdpClick,
  dispatchCdpType,
  dispatchCdpEvaluate,
  dispatchCdpCodeEditorSet,
  dispatchCdpSelectAllAndDelete,
  dispatchCdpClearSelection,
} from '../../src/utils/cdpDispatcher';

describe('cdpDispatcher — Native Hardware Event Dispatching via Chrome DevTools Protocol', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('detects when CDP is unsupported or chrome is undefined', () => {
    // In Node / Vitest mock environment where chrome.debugger is not present
    expect(isCdpSupported()).toBe(false);
  });

  it('gracefully returns false/null when CDP cannot attach', async () => {
    const attached = await attachCdp(123);
    expect(attached).toBe(false);

    const clickResult = await dispatchCdpClick(123, 100, 200);
    expect(clickResult).toBe(false);

    const typeResult = await dispatchCdpType(123, 'hello');
    expect(typeResult).toBe(false);

    const evalResult = await dispatchCdpEvaluate(123, '1 + 1');
    expect(evalResult).toBeNull();

    const editorSetResult = await dispatchCdpCodeEditorSet(123, 'import sys');
    expect(editorSetResult).toBe(false);

    const selectDeleteResult = await dispatchCdpSelectAllAndDelete(123);
    expect(selectDeleteResult).toBe(false);

    // Should resolve cleanly without throwing
    await expect(dispatchCdpClearSelection(123)).resolves.toBeUndefined();
  });
});

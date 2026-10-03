import { describe, it, expect, vi } from 'vitest';

vi.mock('wxt/browser', () => ({
  browser: {
    runtime: {
      getURL: (path: string) => `chrome-extension://mock-id${path}`,
    },
  },
}));

vi.mock('@mediapipe/tasks-vision', () => ({
  FaceLandmarker: class {},
  FilesetResolver: { forVisionTasks: async () => ({}) },
}));

// content/index.ts ends with `export default defineContentScript(...)` (a WXT
// build-time global). Stub it so the module evaluates in vitest.
(globalThis as unknown as Record<string, unknown>).defineContentScript = (cfg: unknown) => cfg;

const content = await import('../../src/entrypoints/content/index');
const { getCodingContext, handleCodeEditor } = content;

function fakeDoc(opts: {
  monacoText?: string;
  bridgeValue?: string;
  cmText?: string;
}): Document {
  const store: Record<string, string> = {};
  if (opts.bridgeValue !== undefined) store['data-zt-monaco'] = opts.bridgeValue;
  const monacoEl =
    opts.monacoText !== undefined
      ? ({ innerText: '', textContent: opts.monacoText } as unknown as Element)
      : null;
  const cmEl =
    opts.cmText !== undefined
      ? ({ innerText: opts.cmText, textContent: opts.cmText } as unknown as Element)
      : null;
  const scriptStub = { textContent: '', remove() {} };
  return {
    querySelector: (sel: string) => {
      if (sel === '.monaco-editor') return monacoEl;
      if (sel === '.cm-editor, .cm-content') return cmEl;
      if (sel === '.ace_editor') return null;
      return null;
    },
    createElement: () => scriptStub,
    head: { appendChild() {} },
    documentElement: {
      setAttribute() {},
      getAttribute: (k: string) => store[k] || '',
      removeAttribute() {},
    },
  } as unknown as Document;
}

describe('getCodingContext — assessment-page perception', () => {
  it('returns empty string on non-coding pages (zero-cost fast path)', () => {
    const out = getCodingContext([fakeDoc({})], 'Search results page with buttons and links');
    expect(out).toBe('');
  });

  it('emits CODING CONTEXT with editor code and verdict signals on editor pages', () => {
    const body =
      'Palindrome Number\nDetermine whether an integer is a palindrome.\n' +
      'Example 1: Input: x = 121 Output: true\n' +
      'Accepted Runtime: 60 ms\n' +
      'Run Code Submit Solution';
    const out = getCodingContext(
      [fakeDoc({ monacoText: 'class Solution:\n    def isPalindrome(self, x: int) -> bool:' })],
      body
    );
    expect(out).toContain('CODING CONTEXT');
    expect(out).toContain('isPalindrome');
    expect(out).toContain('Accepted');
  });

  it('prefers the Main-World bridge value over rendered lines when present', () => {
    const out = getCodingContext(
      [fakeDoc({ monacoText: 'stale rendered', bridgeValue: 'def fresh():\n    pass' })],
      'question text'
    );
    expect(out).toContain('def fresh');
    expect(out).not.toContain('stale rendered');
  });
});

describe('handleCodeEditor — verified code writing', () => {
  it('loudly refuses empty code instead of silently no-op-ing', async () => {
    const el = {
      classList: { contains: () => false },
      closest: () => null,
    } as unknown as Element;
    const res = await handleCodeEditor(el, '   ');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/Empty code/);
  });

  it('atomically sets Ace Editor via env.editor instance and clears selection', async () => {
    let capturedVal = '';
    let selectionCleared = false;
    const fakeAceEl = {
      classList: { contains: (cls: string) => cls === 'ace_editor' },
      closest: (sel: string) => (sel.includes('ace_editor') ? fakeAceEl : null),
      scrollIntoView: vi.fn(),
      env: {
        editor: {
          setValue: (val: string) => {
            capturedVal = val;
          },
          clearSelection: () => {
            selectionCleared = true;
          },
        },
      },
      ownerDocument: {
        defaultView: {
          getSelection: () => ({ removeAllRanges: vi.fn() }),
        },
      },
    } as unknown as Element;

    const code = 'import sys\nprint("gradstreet solve")';
    const res = await handleCodeEditor(fakeAceEl, code);
    expect(res.success).toBe(true);
    expect(capturedVal).toBe(code);
    expect(selectionCleared).toBe(true);
  });
});

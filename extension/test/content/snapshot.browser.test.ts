import { afterEach, describe, expect, it } from 'vitest';
import { StaleError, frameState, rectsForRange, snapshotPage } from '../../src/content/snapshot';
import { domSensitiveType } from '../../src/pii/dom-rules';
import type { PiiType } from '../../src/shared/pii-types';

const mount = (html: string) => {
  document.body.innerHTML = html;
  return document.body;
};
afterEach(() => {
  document.body.innerHTML = '';
});

describe('snapshotPage', () => {
  it('joins inline siblings into one text run', () => {
    mount('<p id="p">Call 98765 <b>43210</b></p>');
    const snap = snapshotPage(document, window);
    expect(snap.runs.map((r) => r.text)).toContain('Call 98765 43210');
    expect(snap.runs.find((r) => r.text === 'Call 98765 43210')?.blockTag).toBe('p');
  });

  it('reads input values', () => {
    mount('<label for="e">Email</label><input id="e" type="email">');
    const input = document.getElementById('e') as HTMLInputElement;
    input.value = 'priya@example.in';
    const el = snapshotPage(document, window).elements.find((e) => e.tag === 'input');
    expect(el?.value).toBe('priya@example.in');
    expect(el?.label).toBe('Email');
    expect(el?.editable).toBe(true);
  });

  it('never reads password value', () => {
    mount('<form><input id="pw" type="password"><button>Go</button></form>');
    (document.getElementById('pw') as HTMLInputElement).value = 'hunter2';
    const snap = snapshotPage(document, window);
    expect(JSON.stringify(snap)).not.toContain('hunter2');
    const pw = snap.elements.find((e) => e.inputType === 'password');
    expect(pw?.domType).toBe('PASSWORD');
    expect(snap.elements.find((e) => e.tag === 'button')?.formHasSecret).toBe(true);
  });

  it('pierces open shadow root', () => {
    const host = mount('<div id="host"></div>').querySelector('#host')!;
    host.attachShadow({ mode: 'open' }).innerHTML = '<button>Shadow btn</button><p>secret 98765 43210</p>';
    const snap = snapshotPage(document, window);
    expect(snap.elements.some((e) => e.label === 'Shadow btn')).toBe(true);
    expect(snap.runs.some((r) => r.text.includes('98765 43210'))).toBe(true);
  });

  it('skips display:none and offscreen', () => {
    mount(
      '<button style="display:none">Hidden</button>' +
        '<button style="position:absolute;top:9000px">Far</button>' +
        '<button>Seen</button>',
    );
    const labels = snapshotPage(document, window).elements.map((e) => e.label);
    expect(labels).toEqual(['Seen']);
  });

  it('marks img and canvas as opaque', () => {
    mount(
      '<img width="50" height="40" src="data:image/gif;base64,R0lGODlhAQABAAAAACw=">' +
        '<canvas width="60" height="30"></canvas>',
    );
    const kinds = snapshotPage(document, window).opaque.map((o) => o.kind);
    expect(kinds).toEqual(['img', 'canvas']);
  });

  it('assigns stable e<n> ids and tags nodes', () => {
    mount('<a href="#">One</a><button>Two</button>');
    const snap = snapshotPage(document, window);
    expect(snap.elements.map((e) => e.id)).toEqual(['e1', 'e2']);
    expect(document.querySelector('[data-veilsight-id="e2"]')?.textContent).toBe('Two');
  });

  it('rectsForRange returns non-empty rects covering the span', () => {
    mount('<p style="font:16px monospace">Call 98765 <b>43210</b> today</p>');
    const snap = snapshotPage(document, window);
    const run = snap.runs.find((r) => r.text.includes('98765'))!;
    const start = run.text.indexOf('98765');
    const rects = rectsForRange(run.id, start, start + '98765 43210'.length);
    expect(rects.length).toBeGreaterThan(0);
    const width = rects.reduce((s, r) => s + r.w, 0);
    expect(width).toBeGreaterThan(80); // 11 monospace chars at 16px ≈ 106px
  });
});

describe('review fixes', () => {
  it('scans readonly and disabled input values (C2)', () => {
    mount('<label for="a">Contact</label><input id="a" readonly value="ramesh@x.com"><input aria-label="Phone" disabled value="98765 43210">');
    const els = snapshotPage(document, window).elements;
    expect(els.map((e) => e.text)).toEqual(['ramesh@x.com', '98765 43210']);
  });

  it('keeps long textarea values whole for detection (I6)', () => {
    mount('<textarea aria-label="Notes"></textarea>');
    (document.querySelector('textarea')!).value = `${'x'.repeat(800)} call 98765 43210`;
    expect(snapshotPage(document, window).elements[0]!.text).toContain('98765 43210');
  });

  it('walks closed shadow roots when the platform exposes them (I7)', () => {
    const host = mount('<div id="h"></div>').querySelector('#h')!;
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = '<p>secret 98765 43210</p>';
    const snap = snapshotPage(document, window, { shadowRootOf: (el) => (el === host ? root : el.shadowRoot) });
    expect(snap.runs.some((r) => r.text.includes('98765 43210'))).toBe(true);
  });

  it('falls back to el.shadowRoot when the shadow-root API throws (chrome.dom rejects SVG elements)', () => {
    mount('<svg><circle r="2"></circle></svg><p>visible text</p>');
    const snap = snapshotPage(document, window, {
      shadowRootOf: (el) => {
        if (!(el instanceof HTMLElement)) throw new Error('Error in invocation of dom.openOrClosedShadowRoot');
        return el.shadowRoot;
      },
    });
    expect(snap.runs.some((r) => r.text.includes('visible text'))).toBe(true);
  });

  it('refuses rects when the run text changed since the snapshot (C3)', () => {
    mount('<p id="p">Call 98765 43210</p>');
    const snap = snapshotPage(document, window);
    const run = snap.runs[0]!;
    document.getElementById('p')!.firstChild!.textContent = 'Call 12345 67890 now';
    expect(() => rectsForRange(run.id, 5, 16)).toThrow(StaleError);
  });

  it('refuses rects when the layout moved since the snapshot (C3)', () => {
    mount('<div id="spacer" style="height:10px"></div><p>Call 98765 43210</p>');
    const run = snapshotPage(document, window).runs[0]!;
    (document.getElementById('spacer') as HTMLElement).style.height = '60px';
    expect(() => rectsForRange(run.id, 5, 16)).toThrow(StaleError);
  });

  it('refuses rects for an unknown run (C3)', () => {
    mount('<p>x</p>');
    snapshotPage(document, window);
    expect(() => rectsForRange('r999', 0, 1)).toThrow(StaleError);
  });

  it('frame state changes on DOM mutation, input and pinch-zoom data is reported (I1, C4)', async () => {
    mount('<p id="p">hello</p><input aria-label="q">');
    const snap = snapshotPage(document, window);
    expect(snap.state.zoom[0]).toBe(1);
    expect(frameState(window)).toEqual(snap.state);
    document.getElementById('p')!.textContent = 'changed';
    await Promise.resolve();
    expect(frameState(window).epoch).toBeGreaterThan(snap.state.epoch);
    const before = frameState(window).epoch;
    document.querySelector('input')!.dispatchEvent(new Event('input', { bubbles: true }));
    expect(frameState(window).epoch).toBeGreaterThan(before);
  });
});

describe('domSensitiveType', () => {
  const el = (html: string) => mount(html).firstElementChild!;
  it.each<[string, PiiType | null]>([
    ['<input type="password">', 'PASSWORD'],
    ['<input autocomplete="cc-number">', 'CARD'],
    ['<input autocomplete="cc-csc">', 'CVV'],
    ['<input autocomplete="cc-exp-month">', 'CARD_EXPIRY'],
    ['<input autocomplete="billing email">', 'EMAIL'],
    ['<input autocomplete="tel-national">', 'PHONE'],
    ['<input autocomplete="bday">', 'DOB'],
    ['<input autocomplete="address-line1">', 'ADDRESS'],
    ['<input autocomplete="postal-code">', 'PINCODE'],
    ['<input autocomplete="given-name">', 'PERSON'],
    ['<input autocomplete="one-time-code">', 'OTP'],
    ['<input name="aadhaar_no">', 'AADHAAR'],
    ['<input placeholder="PAN number">', 'PAN'],
    ['<input id="otp">', 'OTP'],
    ['<input aria-label="CVV">', 'CVV'],
    ['<input name="ifsc">', 'IFSC'],
    ['<input name="upi_vpa">', 'UPI'],
    ['<input name="account-number">', 'BANK_ACCOUNT'],
    ['<input name="search">', null],
    ['<input name="company">', null],
  ])('%s → %s', (html, type) => {
    expect(domSensitiveType(el(html))).toBe(type);
  });
});

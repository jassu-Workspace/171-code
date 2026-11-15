import { domSensitiveType } from '../pii/dom-rules';
import type { Box } from '../shared/geometry';
import type { PiiType } from '../shared/pii-types';

export type ElementInfo = {
  id: string;
  role: string;
  tag: string;
  label: string;
  text: string;
  value: string;
  bbox: Box;
  editable: boolean;
  domType: PiiType | null;
  inputType: string | null;
  formHasSecret: boolean;
};
/** `blockTag`: tag of the block container (label, button, p, …), so UI chrome can be told from content. */
export type TextRun = { id: string; text: string; rects: Box[]; blockTag: string };
export type OpaqueRegion = { id: string; kind: 'img' | 'canvas' | 'video' | 'svg' | 'iframe' | 'pdf'; bbox: Box };
export type PageSnapshot = {
  url_origin: string;
  title: string;
  viewport: [number, number];
  dpr: number;
  scroll: [number, number];
  elements: ElementInfo[];
  runs: TextRun[];
  opaque: OpaqueRegion[];
};

export const ID_ATTR = 'data-veilsight-id';
const MAX_ELEMENTS = 2000;
const INTERACTIVE =
  'a[href],button,input:not([type=hidden]),select,textarea,summary,[contenteditable=""],[contenteditable=true],[onclick],' +
  '[role=button],[role=link],[role=checkbox],[role=radio],[role=tab],[role=menuitem],[role=option],[role=combobox],[role=textbox],[role=switch]';
const SKIP_TEXT = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEMPLATE', 'TEXTAREA', 'SELECT', 'OPTION', 'SVG']);
const SECRET_TYPES: ReadonlySet<PiiType> = new Set(['PASSWORD', 'CARD', 'CVV', 'OTP']);
const NON_TEXT_INPUTS = new Set(['button', 'submit', 'reset', 'checkbox', 'radio', 'image', 'file', 'range', 'color']);

/** Text-node layout of each run, kept in the content script so rects can be computed later. */
const runNodes = new Map<string, { node: Text; start: number }[]>();
/** Element ids of the last snapshot. A map (not a selector) so elements inside shadow roots resolve too. */
const idToElement = new Map<string, Element>();

export const elementById = (id: string): Element | undefined => idToElement.get(id);

const toBox = (r: DOMRect): Box => ({ x: r.left, y: r.top, w: r.width, h: r.height });

function inViewport(r: DOMRect, win: Window): boolean {
  return r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < win.innerHeight && r.left < win.innerWidth;
}

function isVisible(el: Element, win: Window): boolean {
  if (!inViewport(el.getBoundingClientRect(), win)) return false;
  return el.checkVisibility({ opacityProperty: true, visibilityProperty: true });
}

function implicitRole(el: Element): string {
  const explicit = el.getAttribute('role');
  if (explicit) return explicit;
  const tag = el.tagName.toLowerCase();
  if (tag === 'a') return 'link';
  if (tag === 'button' || tag === 'summary') return 'button';
  if (tag === 'select') return 'combobox';
  if (tag === 'textarea') return 'textbox';
  if (tag === 'input') {
    const t = (el as HTMLInputElement).type;
    if (t === 'checkbox' || t === 'radio') return t;
    if (NON_TEXT_INPUTS.has(t)) return 'button';
    return 'textbox';
  }
  if ((el as HTMLElement).isContentEditable) return 'textbox';
  return 'generic';
}

const clean = (s: string, max: number) => s.replace(/\s+/g, ' ').trim().slice(0, max);

function labelOf(el: Element): string {
  const aria = el.getAttribute('aria-label');
  if (aria) return clean(aria, 200);
  const labels = (el as HTMLInputElement).labels;
  if (labels && labels.length > 0) return clean(Array.from(labels, (l) => l.textContent ?? '').join(' '), 200);
  for (const a of ['placeholder', 'title', 'alt']) {
    const v = el.getAttribute(a);
    if (v) return clean(v, 200);
  }
  if (el instanceof HTMLInputElement && NON_TEXT_INPUTS.has(el.type)) return clean(el.value, 200);
  return clean((el as HTMLElement).innerText ?? el.textContent ?? '', 200);
}

function editableOf(el: Element): boolean {
  if (el instanceof HTMLInputElement) return !NON_TEXT_INPUTS.has(el.type) && !el.disabled && !el.readOnly;
  if (el instanceof HTMLTextAreaElement) return !el.disabled && !el.readOnly;
  if (el instanceof HTMLSelectElement) return !el.disabled;
  return (el as HTMLElement).isContentEditable;
}

function valueOf(el: Element): string {
  if (el instanceof HTMLInputElement) return el.type === 'password' || NON_TEXT_INPUTS.has(el.type) ? '' : el.value;
  if (el instanceof HTMLTextAreaElement) return el.value;
  if (el instanceof HTMLSelectElement) return el.selectedOptions[0]?.text ?? '';
  return '';
}

function formHasSecret(el: Element): boolean {
  const form = el.closest('form');
  if (!form) return false;
  for (const f of Array.from(form.querySelectorAll('input,textarea,select'))) {
    const t = domSensitiveType(f);
    if (t && SECRET_TYPES.has(t)) return true;
  }
  return false;
}

function opaqueKind(el: Element): OpaqueRegion['kind'] | null {
  const tag = el.tagName.toLowerCase();
  if (tag === 'img' || tag === 'canvas' || tag === 'video' || tag === 'iframe') return tag;
  if (tag === 'svg') return el.querySelector('text') ? 'svg' : null;
  if ((tag === 'embed' || tag === 'object') && /pdf/i.test(el.getAttribute('type') ?? '')) return 'pdf';
  return null;
}

function blockAncestor(node: Node, win: Window): Element | null {
  let el: Element | null = node.parentElement;
  while (el) {
    const d = win.getComputedStyle(el).display;
    if (!d.startsWith('inline') && d !== 'contents') return el;
    const root = el.getRootNode();
    el = el.parentElement ?? (root instanceof ShadowRoot ? root.host : null);
  }
  return null;
}

/** Visible elements, text runs and opaque regions of the current viewport. Tags interactive nodes with `data-veilsight-id`. */
export function snapshotPage(doc: Document, win: Window): PageSnapshot {
  cleanupSnapshot(doc);
  const elements: ElementInfo[] = [];
  const opaque: OpaqueRegion[] = [];
  const groups = new Map<Element | null, { node: Text; start: number }[]>();
  const groupText = new Map<Element | null, string>();

  const visit = (root: Node): void => {
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let n: Node | null = walker.nextNode(); n; n = walker.nextNode()) {
      if (n.nodeType === Node.TEXT_NODE) {
        const t = n as Text;
        const parent = t.parentElement;
        if (!parent || SKIP_TEXT.has(parent.tagName.toUpperCase()) || !t.data.trim()) continue;
        const r = doc.createRange();
        r.selectNodeContents(t);
        if (!inViewport(r.getBoundingClientRect(), win) || !isVisible(parent, win)) continue;
        const block = blockAncestor(t, win);
        const prev = groupText.get(block) ?? '';
        const list = groups.get(block) ?? [];
        list.push({ node: t, start: prev.length });
        groups.set(block, list);
        groupText.set(block, prev + t.data);
        continue;
      }
      const el = n as Element;
      if (el.shadowRoot) visit(el.shadowRoot);
      const kind = opaqueKind(el);
      if (kind && isVisible(el, win)) {
        opaque.push({ id: `o${opaque.length + 1}`, kind, bbox: toBox(el.getBoundingClientRect()) });
      }
      if (elements.length < MAX_ELEMENTS && el.matches(INTERACTIVE) && isVisible(el, win)) {
        const id = `e${elements.length + 1}`;
        el.setAttribute(ID_ATTR, id);
        idToElement.set(id, el);
        elements.push({
          id,
          role: implicitRole(el),
          tag: el.tagName.toLowerCase(),
          label: labelOf(el),
          text: clean(el instanceof HTMLElement && !editableOf(el) ? el.innerText : valueOf(el), 500),
          value: valueOf(el),
          bbox: toBox(el.getBoundingClientRect()),
          editable: editableOf(el),
          domType: domSensitiveType(el),
          inputType: el instanceof HTMLInputElement ? el.type : null,
          formHasSecret: formHasSecret(el),
        });
      }
    }
  };
  visit(doc.body ?? doc.documentElement);

  runNodes.clear();
  const runs: TextRun[] = [];
  for (const [block, nodes] of groups) {
    const id = `r${runs.length + 1}`;
    runNodes.set(id, nodes);
    const rects = nodes.flatMap(({ node }) => {
      const r = doc.createRange();
      r.selectNodeContents(node);
      return Array.from(r.getClientRects(), toBox);
    });
    runs.push({ id, text: groupText.get(block) ?? '', rects, blockTag: block?.tagName.toLowerCase() ?? 'body' });
  }

  return {
    url_origin: win.location.origin,
    title: doc.title,
    viewport: [win.innerWidth, win.innerHeight],
    dpr: win.devicePixelRatio,
    scroll: [win.scrollX, win.scrollY],
    elements,
    runs,
    opaque,
  };
}

/** Viewport rects (CSS px) covering characters [start, end) of a text run from the last snapshot. */
export function rectsForRange(runId: string, start: number, end: number): Box[] {
  const nodes = runNodes.get(runId);
  if (!nodes) return [];
  const out: Box[] = [];
  for (const { node, start: s } of nodes) {
    const a = Math.max(start, s);
    const b = Math.min(end, s + node.data.length);
    if (a >= b) continue;
    const r = node.ownerDocument.createRange();
    r.setStart(node, a - s);
    r.setEnd(node, b - s);
    for (const rect of Array.from(r.getClientRects())) if (rect.width > 0 && rect.height > 0) out.push(toBox(rect));
  }
  return out;
}

export function cleanupSnapshot(doc: Document): void {
  for (const el of Array.from(doc.querySelectorAll(`[${ID_ATTR}]`))) el.removeAttribute(ID_ATTR);
  for (const el of idToElement.values()) el.removeAttribute(ID_ATTR);
  idToElement.clear();
  runNodes.clear();
}

/**
 * domExtractor.ts — Enterprise-Grade DOM Perception & Element Indexing Engine.
 *
 * Implements deterministic browser element extraction with:
 * 1. Universal Categorized DOM Algorithms (E-Commerce, Forms/Auth, Coding, Travel, Tables, Social, Exam, GIS).
 * 2. Deep Shadow-Root Piercing (traverses open Web Component shadow trees).
 * 3. Canonical Bubble-Up Deduplication (collapses nested div/button/svg/span into 1 anchor).
 * 4. Semantic Label & Container Binding (resolves <label>, ARIA, and visual card/section groups).
 * 5. Tiered Viewport Frustum Culling (Zone 1 on-screen, Zone 2 near-buffer, Zone 3 off-screen).
 * 6. Code editor & Monaco awareness.
 */

import {
  classifyPageArchetypes,
  enrichElementWithArchetypes,
  PageArchetype,
  ArchetypeClassification,
} from './domAlgorithms';

export * from './domAlgorithms';

export interface IndexedElement {
  agentId: string;
  tag: string;
  meta: string;
  text: string;
  element: Element;
  rect: DOMRect;
  zone?: 'zone1' | 'zone2' | 'zone3';
  label?: string;
  group?: string;
}

export interface ExtractionResult {
  elements: IndexedElement[];
  offscreenCount: number;
  archetypes: Set<PageArchetype>;
}

/**
 * Checks whether an element is currently within the active viewport (plus optional vertical buffer).
 */
export function isElementInViewport(el: Element, verticalBufferPx = 300): boolean {
  if (typeof window === 'undefined' || !el || typeof el.getBoundingClientRect !== 'function') {
    return true;
  }
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 800;
  const vw = window.innerWidth || document.documentElement.clientWidth || 1200;

  return (
    rect.bottom >= -verticalBufferPx &&
    rect.top <= vh + verticalBufferPx &&
    rect.right >= 0 &&
    rect.left <= vw &&
    rect.width > 2 &&
    rect.height > 2
  );
}

/**
 * Classifies an element into a 3-tier viewport frustum zone:
 * - zone1: Visible on screen (top >= -50px, bottom <= vh + 50px)
 * - zone2: Near buffer (below zone 1 up to 2 * vh)
 * - zone3: Far off-screen (beyond 2 * vh or above -50px)
 */
export function classifyViewportZone(rect: DOMRect, vhOverride?: number): 'zone1' | 'zone2' | 'zone3' {
  if (!rect) return 'zone1';
  const vh = vhOverride || (typeof window !== 'undefined' ? window.innerHeight || document.documentElement.clientHeight : 800) || 800;

  if (rect.bottom >= -50 && rect.top <= vh + 50) {
    return 'zone1';
  }
  if (rect.top > vh + 50 && rect.top <= 2 * vh) {
    return 'zone2';
  }
  return 'zone3';
}

/**
 * Checks if an element is visible to a human user (not display:none, opacity:0, or zero-dimension).
 */
export function isVisible(el: Element): boolean {
  if (typeof window === 'undefined' || !el) return true;
  if (typeof HTMLElement !== 'undefined' && !(el instanceof HTMLElement || el instanceof SVGElement)) return false;

  const style = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(el) : null;
  if (style) {
    if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') <= 0.05) {
      return false;
    }
  }

  if (typeof el.getBoundingClientRect === 'function') {
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
  }

  return true;
}

/**
 * Selector for interactive elements of interest.
 */
export const INTERACTIVE_SELECTOR = [
  'button',
  'a[href]',
  'input:not([type="hidden"])',
  'textarea',
  'select',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="option"]',
  '[role="combobox"]',
  '[contenteditable="true"]',
  '.monaco-editor',
  '.cm-editor',
  '[data-type="code-editor"]',
  '#compile_btn',
  '#submit_btn',
].join(', ');

const ELEMENT_NODE_TYPE = typeof Node !== 'undefined' ? Node.ELEMENT_NODE : 1;
const DOC_FRAG_NODE_TYPE = typeof Node !== 'undefined' ? Node.DOCUMENT_FRAGMENT_NODE : 11;

/**
 * Recursively queries elements piercing through open ShadowRoot trees.
 */
export function querySelectorAllDeep(
  root: Document | Element | ShadowRoot,
  selector: string,
  maxDepth = 8
): Element[] {
  if (!root) return [];
  const results: Element[] = [];

  function walk(node: any, depth: number) {
    if (depth > maxDepth || !node) return;
    if (node.nodeType === ELEMENT_NODE_TYPE) {
      const el = node as Element;
      try {
        if (typeof el.matches === 'function' && el.matches(selector)) {
          results.push(el);
        }
      } catch {
        // invalid selector or SVG anomaly
      }

      // Pierce open shadow root if present
      const shadow = (el as any).shadowRoot;
      if (shadow && (shadow.nodeType === DOC_FRAG_NODE_TYPE || shadow.nodeType === 11)) {
        walk(shadow, depth + 1);
      }
    }

    if (node.children && Array.isArray(node.children)) {
      for (const ch of node.children) {
        walk(ch, depth + 1);
      }
    } else {
      let child = node.firstChild;
      while (child) {
        walk(child, depth + 1);
        child = child.nextSibling;
      }
    }
  }

  walk(root, 0);
  return results;
}

/**
 * Resolves visual labels and container group context for an element,
 * incorporating both base proximity rules and domain archetype algorithms.
 */
export function resolveSemanticContext(
  el: Element,
  activeArchetypes?: Set<PageArchetype>
): { label?: string; group?: string } {
  let label: string | undefined;
  let group: string | undefined;

  if (!el || typeof el.getAttribute !== 'function') {
    return { label, group };
  }

  // 1. Explicit ARIA label or labelledby
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel && ariaLabel.trim()) {
    label = ariaLabel.trim().slice(0, 50);
  } else {
    const labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy && typeof document !== 'undefined') {
      const labelNodes = labelledBy
        .split(/\s+/)
        .map((id) => document.getElementById(id))
        .filter(Boolean);
      if (labelNodes.length > 0) {
        const text = labelNodes.map((n) => (n?.textContent || '').trim()).join(' ').trim();
        if (text) label = text.slice(0, 50);
      }
    }
  }

  // 2. HTML <label for="id"> if element has an ID
  if (!label && el.id && typeof document !== 'undefined') {
    try {
      const escapedId =
        typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
          ? CSS.escape(el.id)
          : el.id.replace(/["\\]/g, '\\$&');
      const explicitLabel = document.querySelector(`label[for="${escapedId}"]`);
      if (explicitLabel && explicitLabel.textContent) {
        label = explicitLabel.textContent.trim().replace(/\s+/g, ' ').slice(0, 50);
      }
    } catch {
      // CSS escape fallback
    }
  }

  // 3. Proximity: Check enclosing <label> or previous sibling text
  if (!label) {
    let parent = el.parentElement;
    if (parent && parent.tagName.toLowerCase() === 'label') {
      const clone = parent.cloneNode(true) as HTMLElement;
      const inputs = clone.querySelectorAll('input, select, textarea, button');
      inputs.forEach((i) => i.remove());
      const labelText = (clone.textContent || '').trim().replace(/\s+/g, ' ');
      if (labelText) label = labelText.slice(0, 50);
    } else if (el.previousElementSibling) {
      const prev = el.previousElementSibling;
      const prevTag = prev.tagName.toLowerCase();
      if (['label', 'span', 'p', 'th', 'dt', 'strong'].includes(prevTag)) {
        const prevText = (prev.textContent || '').trim().replace(/\s+/g, ' ');
        if (prevText && prevText.length < 60) {
          label = prevText;
        }
      }
    }
  }

  // 4. Container Grouping: Search up to 4 ancestors for card titles, legends, or headings
  let current: Element | null = el.parentElement;
  let depth = 0;
  while (current && depth < 4) {
    const tag = current.tagName.toLowerCase();
    if (['article', 'fieldset', 'tr', 'li'].includes(tag) || current.classList?.contains?.('card') || current.classList?.contains?.('product')) {
      const heading = current.querySelector('h1, h2, h3, h4, h5, h6, legend, th, .card-title, .product-title');
      if (heading && heading !== el) {
        const headingText = (heading.textContent || '').trim().replace(/\s+/g, ' ');
        if (headingText && headingText.length > 0) {
          group = headingText.slice(0, 60);
          break;
        }
      }
    }
    current = current.parentElement;
    depth++;
  }

  // 5. Apply Specialized Domain Archetype Algorithms if active
  if (activeArchetypes && activeArchetypes.size > 0) {
    const domain = enrichElementWithArchetypes(el, activeArchetypes);
    if (domain.label && !label) label = domain.label;
    if (domain.group) group = domain.group;
  }

  return { label, group };
}

/**
 * Extracts and tags interactive elements with deep deduplication and categorized archetype algorithms.
 */
export function extractInteractiveElements(
  root: Document | Element = document,
  options: {
    maxElements?: number;
    viewportFilter?: boolean;
    deepShadow?: boolean;
    tieredFrustum?: boolean;
    zone1Cap?: number;
    zone2Cap?: number;
    activeArchetypes?: Set<PageArchetype>;
  } = {}
): IndexedElement[] {
  const maxElements = options.maxElements ?? 300;
  const viewportFilter = options.viewportFilter ?? true;
  const deepShadow = options.deepShadow ?? false;
  const tieredFrustum = options.tieredFrustum ?? false;
  const zone1Cap = options.zone1Cap ?? 60;
  const zone2Cap = options.zone2Cap ?? 20;

  // Auto-detect page archetypes if not explicitly supplied
  const archetypes = options.activeArchetypes || classifyPageArchetypes(root).archetypes;

  let rawElements: Element[] = [];
  if (deepShadow && typeof Node !== 'undefined') {
    rawElements = querySelectorAllDeep(root, INTERACTIVE_SELECTOR);
  } else if (typeof root.querySelectorAll === 'function') {
    rawElements = Array.from(root.querySelectorAll(INTERACTIVE_SELECTOR));
  }

  const indexed: IndexedElement[] = [];
  const processedSet = new Set<Element>();

  let counter = 1;
  let zone1Count = 0;
  let zone2Count = 0;

  for (const el of rawElements) {
    if (indexed.length >= maxElements) break;

    // Visibility & Viewport Filtering
    if (!isVisible(el)) continue;
    if (viewportFilter && !isElementInViewport(el)) continue;

    // Deduplication: If an ancestor interactive element is already indexed, skip child
    let current: Element | null = el.parentElement;
    let hasIndexedAncestor = false;
    while (current && current !== root) {
      if (processedSet.has(current)) {
        hasIndexedAncestor = true;
        break;
      }
      current = current.parentElement;
    }
    if (hasIndexedAncestor) continue;

    const rect = typeof el.getBoundingClientRect === 'function'
      ? el.getBoundingClientRect()
      : ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0 } as DOMRect);

    const zone = classifyViewportZone(rect);

    // Tiered Frustum Culling
    if (tieredFrustum) {
      if (zone === 'zone1') {
        if (zone1Count >= zone1Cap) continue;
        zone1Count++;
      } else if (zone === 'zone2') {
        if (zone2Count >= zone2Cap) continue;
        zone2Count++;
      } else {
        // zone3 is dropped
        continue;
      }
    }

    const agentId = el.getAttribute('data-agent-id') || `agent-${counter++}`;
    if (typeof el.setAttribute === 'function') {
      el.setAttribute('data-agent-id', agentId);
    }
    processedSet.add(el);

    const tag = el.tagName.toLowerCase();
    let meta = '';
    let text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 80);

    // 1. Semantic Context Enrichment
    const { label, group } = resolveSemanticContext(el, archetypes);
    if (label) meta += ` label="${label}"`;
    if (group) meta += ` group="${group}"`;

    // 2. Domain-Specific Archetype Metadata
    const domainMeta = enrichElementWithArchetypes(el, archetypes);
    if (domainMeta.extraMeta) {
      meta += ` ${domainMeta.extraMeta}`;
    }

    if (tag === 'input' || (typeof HTMLInputElement !== 'undefined' && el instanceof HTMLInputElement)) {
      const inputEl = el as HTMLInputElement;
      meta += ` type="${inputEl.type || 'text'}"`;
      if (inputEl.placeholder) meta += ` placeholder="${inputEl.placeholder.slice(0, 40)}"`;
      if (inputEl.value) text = `value="${inputEl.value.slice(0, 40)}"`;
    } else if (tag === 'button' || el.getAttribute('role') === 'button') {
      meta += ' role="button"';
      if (el.id) meta += ` id="${el.id}"`;
      if (Boolean((el as any).disabled)) meta += ' disabled="true"';
    } else if (el.classList?.contains?.('monaco-editor') || el.getAttribute('data-type') === 'code-editor') {
      meta += ' data-type="code-editor"';
      if (el.id) meta += ` id="${el.id}"`;
    }

    indexed.push({
      agentId,
      tag,
      meta: meta.trim(),
      text,
      element: el,
      rect,
      zone,
      label,
      group,
    });
  }

  return indexed;
}

/**
 * Formats indexed elements into a lean prompt-friendly string.
 */
export function formatInteractiveSummary(
  elements: IndexedElement[],
  options: { offscreenCount?: number } = {}
): string {
  const lines = elements.map((item) => {
    const metaPart = item.meta ? ` ${item.meta}` : '';
    return `[${item.agentId}] <${item.tag}${metaPart}> ${item.text}`;
  });

  if (options.offscreenCount && options.offscreenCount > 0) {
    lines.push(`--- OFF-SCREEN: ${options.offscreenCount} elements below fold. Action "scroll" to view ---`);
  }

  return lines.join('\n');
}

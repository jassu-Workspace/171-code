import { describe, it, expect } from 'vitest';
import {
  extractInteractiveElements,
  formatInteractiveSummary,
  isElementInViewport,
  isVisible,
  classifyViewportZone,
} from '../../src/utils/domExtractor';

function createMockElement(opts: {
  tag: string;
  id?: string;
  text?: string;
  type?: string;
  disabled?: boolean;
  parent?: any;
  role?: string;
}) {
  const attrs: Record<string, string> = {};
  if (opts.role) attrs['role'] = opts.role;
  if (opts.id) attrs['id'] = opts.id;
  const el: any = {
    tagName: opts.tag.toUpperCase(),
    id: opts.id || '',
    textContent: opts.text || '',
    type: opts.type || (opts.tag === 'input' ? 'text' : undefined),
    disabled: opts.disabled ?? false,
    parentElement: opts.parent || null,
    getAttribute: (name: string) => attrs[name] ?? null,
    setAttribute: (name: string, val: string) => { attrs[name] = val; },
    classList: { contains: () => false },
    getBoundingClientRect: () => ({ top: 10, bottom: 50, left: 10, right: 100, width: 90, height: 40 }),
  };
  return el;
}

describe('domExtractor — Enterprise DOM Perception & Indexing', () => {
  it('tags and extracts interactive buttons and inputs', () => {
    const btn1 = createMockElement({ tag: 'button', id: 'run-btn', text: 'Run Code' });
    const btn2 = createMockElement({ tag: 'button', id: 'submit-btn', text: 'Submit Solution', disabled: true });
    const input1 = createMockElement({ tag: 'input', id: 'username', text: 'testuser' });

    const mockDoc: any = {
      querySelectorAll: () => [btn1, btn2, input1],
    };

    const elements = extractInteractiveElements(mockDoc, { viewportFilter: false });
    expect(elements.length).toBe(3);

    expect(elements[0].agentId).toBe('agent-1');
    expect(elements[0].tag).toBe('button');
    expect(elements[0].text).toBe('Run Code');

    expect(elements[1].agentId).toBe('agent-2');
    expect(elements[1].meta).toContain('disabled="true"');

    expect(elements[2].agentId).toBe('agent-3');
    expect(elements[2].tag).toBe('input');
  });

  it('deduplicates nested clickables (prevents inner icon/span duplicate IDs)', () => {
    const parentBtn = createMockElement({ tag: 'button', id: 'nested-btn', text: 'Submit' });
    const childSpan = createMockElement({ tag: 'span', text: 'Submit', parent: parentBtn, role: 'button' });

    const mockDoc: any = {
      querySelectorAll: () => [parentBtn, childSpan],
    };

    const elements = extractInteractiveElements(mockDoc, { viewportFilter: false });
    // Should tag the parent button ONLY, not inner span
    expect(elements.length).toBe(1);
    expect(elements[0].tag).toBe('button');
    expect(elements[0].text).toContain('Submit');
  });

  it('formats elements into a lean prompt-friendly summary', () => {
    const btn1 = createMockElement({ tag: 'button', id: 'compile_btn', text: 'Run' });
    const btn2 = createMockElement({ tag: 'button', id: 'submit_btn', text: 'Submit' });

    const mockDoc: any = {
      querySelectorAll: () => [btn1, btn2],
    };

    const elements = extractInteractiveElements(mockDoc, { viewportFilter: false });
    const summary = formatInteractiveSummary(elements);

    expect(summary).toContain('[agent-1] <button role="button" id="compile_btn"> Run');
    expect(summary).toContain('[agent-2] <button role="button" id="submit_btn"> Submit');
  });

  it('classifies viewport zones accurately', () => {
    // Zone 1: within 800px viewport
    const z1 = classifyViewportZone({ top: 100, bottom: 200, left: 0, right: 100, width: 100, height: 100 } as any, 800);
    expect(z1).toBe('zone1');

    // Zone 2: near buffer (between 850px and 1600px)
    const z2 = classifyViewportZone({ top: 1000, bottom: 1100, left: 0, right: 100, width: 100, height: 100 } as any, 800);
    expect(z2).toBe('zone2');

    // Zone 3: far offscreen (> 1600px)
    const z3 = classifyViewportZone({ top: 2500, bottom: 2600, left: 0, right: 100, width: 100, height: 100 } as any, 800);
    expect(z3).toBe('zone3');
  });

  it('binds semantic label and container group context to elements', () => {
    const headingEl = { tagName: 'H3', textContent: 'Shipping Details' };
    const cardEl: any = {
      tagName: 'DIV',
      classList: { contains: (c: string) => c === 'card' },
      querySelector: () => headingEl,
      parentElement: null,
    };

    const inputEl = createMockElement({ tag: 'input', id: 'zip', text: '' });
    inputEl.parentElement = cardEl;
    inputEl.getAttribute = (name: string) => (name === 'aria-label' ? 'Postal Code' : null);

    const mockDoc: any = {
      querySelectorAll: () => [inputEl],
    };

    const elements = extractInteractiveElements(mockDoc, { viewportFilter: false });
    expect(elements.length).toBe(1);
    expect(elements[0].label).toBe('Postal Code');
    expect(elements[0].group).toBe('Shipping Details');
    expect(elements[0].meta).toContain('label="Postal Code"');
    expect(elements[0].meta).toContain('group="Shipping Details"');
  });

  it('supports tiered frustum culling to drop zone3 offscreen clutter', () => {
    const elZone1 = createMockElement({ tag: 'button', id: 'b1', text: 'OnScreen' });
    elZone1.getBoundingClientRect = () => ({ top: 50, bottom: 100, left: 0, right: 100, width: 100, height: 50 });

    const elZone3 = createMockElement({ tag: 'button', id: 'b2', text: 'FarOffScreen' });
    elZone3.getBoundingClientRect = () => ({ top: 3000, bottom: 3050, left: 0, right: 100, width: 100, height: 50 });

    const mockDoc: any = {
      querySelectorAll: () => [elZone1, elZone3],
    };

    const elements = extractInteractiveElements(mockDoc, {
      viewportFilter: false,
      tieredFrustum: true,
      zone1Cap: 10,
      zone2Cap: 5,
    });

    // Only zone 1 should be kept; zone 3 is dropped
    expect(elements.length).toBe(1);
    expect(elements[0].text).toBe('OnScreen');
  });
});

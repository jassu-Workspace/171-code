import { describe, it, expect, beforeEach } from 'vitest';
import { SessionTabRegistry } from '../../src/utils/tabManager';

describe('SessionTabRegistry — Multi-Tab & Popup Coordination Engine', () => {
  let registry: SessionTabRegistry;

  beforeEach(() => {
    registry = new SessionTabRegistry();
  });

  it('initializes primary tab correctly', () => {
    registry.init(101, 1, 'https://leetcode.com/problems/two-sum', 'Two Sum - LeetCode');
    expect(registry.getTabCount()).toBe(1);
    expect(registry.getPrimaryTabId()).toBe(101);
    expect(registry.getActiveTabId()).toBe(101);

    const primary = registry.getTab(101);
    expect(primary).toBeDefined();
    expect(primary?.isPrimary).toBe(true);
    expect(primary?.title).toBe('Two Sum - LeetCode');
  });

  it('registers child popups and preserves primary designation', () => {
    registry.init(101, 1, 'https://leetcode.com/problems/two-sum', 'Two Sum - LeetCode');
    const child = registry.registerTab(
      202,
      1,
      'https://docs.python.org/3/',
      'Python 3 Documentation',
      101
    );

    expect(registry.getTabCount()).toBe(2);
    expect(child.isPrimary).toBe(false);
    expect(child.openerTabId).toBe(101);
    expect(registry.getPrimaryTabId()).toBe(101);
  });

  it('updates existing tab properties upon re-registration', () => {
    registry.init(101, 1, 'https://example.com', 'Example');
    registry.registerTab(101, 1, 'https://example.com/updated', 'Updated Example');

    const tab = registry.getTab(101);
    expect(tab?.url).toBe('https://example.com/updated');
    expect(tab?.title).toBe('Updated Example');
  });

  it('resolves tabs flexibly via numeric ID, title keyword, or relative index', () => {
    registry.init(101, 1, 'https://leetcode.com/problems/two-sum', 'Two Sum - LeetCode');
    registry.registerTab(202, 1, 'https://docs.python.org/3/', 'Python 3 Documentation', 101);

    // Numeric ID
    expect(registry.resolveTab(101)).toBe(101);
    expect(registry.resolveTab('202')).toBe(202);

    // Alias keywords
    expect(registry.resolveTab('primary')).toBe(101);
    expect(registry.resolveTab('main')).toBe(101);

    // Title / URL substring
    expect(registry.resolveTab('python')).toBe(202);
    expect(registry.resolveTab('leetcode')).toBe(101);
    expect(registry.resolveTab('docs.python')).toBe(202);

    // 1-based relative index
    expect(registry.resolveTab('1')).toBe(101); // Primary is first
    expect(registry.resolveTab('2')).toBe(202);

    // Unknown query
    expect(registry.resolveTab('nonexistent-site-xyz')).toBeNull();
  });

  it('safely falls back to primary tab when an active child tab is closed', () => {
    registry.init(101, 1, 'https://leetcode.com', 'LeetCode');
    registry.registerTab(202, 1, 'https://popup.com', 'Popup', 101);

    // Activate child tab
    registry.setActiveTab(202);
    expect(registry.getActiveTabId()).toBe(202);

    // Close child tab
    const fallbackTabId = registry.unregisterTab(202);
    expect(fallbackTabId).toBe(101);
    expect(registry.getActiveTabId()).toBe(101);
    expect(registry.getTabCount()).toBe(1);
    expect(registry.hasTab(202)).toBe(false);
  });

  it('formats open tabs payload accurately for VLM transmission', () => {
    registry.init(101, 1, 'https://leetcode.com', 'LeetCode');
    registry.registerTab(202, 1, 'https://docs.python.org', 'Python Docs', 101);

    const payload = registry.getOpenTabsPayload();
    expect(payload.length).toBe(2);
    expect(payload[0]).toEqual({
      tabId: 101,
      title: 'LeetCode',
      url: 'https://leetcode.com',
      active: true,
      isPrimary: true,
    });
    expect(payload[1]).toEqual({
      tabId: 202,
      title: 'Python Docs',
      url: 'https://docs.python.org',
      active: false,
      isPrimary: false,
    });
  });

  it('attaches and triggers mock browser event listeners', () => {
    let createdCb: ((tab: any) => void) | undefined;
    let updatedCb: ((tabId: number, changeInfo: any, tab: any) => void) | undefined;
    let removedCb: ((tabId: number) => void) | undefined;

    const mockBrowser: any = {
      tabs: {
        onCreated: {
          addListener: (fn: any) => { createdCb = fn; },
          removeListener: () => {},
        },
        onUpdated: {
          addListener: (fn: any) => { updatedCb = fn; },
          removeListener: () => {},
        },
        onRemoved: {
          addListener: (fn: any) => { removedCb = fn; },
          removeListener: () => {},
        },
        onActivated: {
          addListener: () => {},
          removeListener: () => {},
        },
      },
    };

    registry.init(101, 1, 'https://leetcode.com', 'LeetCode');
    registry.attachListeners(mockBrowser);

    // Simulate child tab created
    createdCb?.({ id: 303, openerTabId: 101, url: 'https://child.com', title: 'Child' });
    expect(registry.hasTab(303)).toBe(true);

    // Simulate tab updated
    updatedCb?.(303, { title: 'Updated Child Title' }, {});
    expect(registry.getTab(303)?.title).toBe('Updated Child Title');

    // Simulate tab closed with onTabClosed callback
    let closedReportedTab = -1;
    let fallbackReportedTab = -1;
    const mockBrowserWithCallback: any = {
      tabs: {
        onCreated: { addListener: (fn: any) => {}, removeListener: () => {} },
        onUpdated: { addListener: (fn: any) => {}, removeListener: () => {} },
        onRemoved: { addListener: (fn: any) => { removedCb = fn; }, removeListener: () => {} },
        onActivated: { addListener: () => {}, removeListener: () => {} },
      },
    };
    registry.detachListeners(mockBrowser);
    registry.init(101, 1, 'https://leetcode.com', 'LeetCode');
    registry.registerTab(404, 1, 'https://popup.com', 'Popup', 101);
    registry.setActiveTab(404);
    registry.attachListeners(
      mockBrowserWithCallback,
      undefined,
      (closedId, fallbackId) => {
        closedReportedTab = closedId;
        fallbackReportedTab = fallbackId;
      }
    );

    removedCb?.(404);
    expect(closedReportedTab).toBe(404);
    expect(fallbackReportedTab).toBe(101);
    expect(registry.getActiveTabId()).toBe(101);

    // Clean teardown
    registry.detachListeners(mockBrowserWithCallback);
  });
});

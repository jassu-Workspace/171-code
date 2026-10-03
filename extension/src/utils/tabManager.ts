/**
 * SessionTabRegistry — Multi-Tab & Popup Coordination Engine
 *
 * Tracks all tabs and popups affiliated with an active agentic session.
 * Features:
 * - Primary vs child popup/tab tracking with opener correlation
 * - Automatic listener integration (onCreatedNavigationTarget, onCreated, onUpdated, onRemoved)
 * - Safe fallback to primary tab when child tabs are closed
 * - Tab resolution by numeric ID, relative rank ("primary", "1", "2"), or title/URL fuzzy match
 * - Server payload generation for VLM multi-tab situational awareness
 */

export interface SessionTabInfo {
  tabId: number;
  windowId: number;
  url: string;
  title: string;
  isPrimary: boolean;
  openerTabId?: number;
  createdAt: number;
  lastActiveAt: number;
}

export interface CompactTabPayload {
  tabId: number;
  title: string;
  url: string;
  active: boolean;
  isPrimary: boolean;
}

export class SessionTabRegistry {
  private tabs = new Map<number, SessionTabInfo>();
  private primaryTabId: number = -1;
  private currentActiveTabId: number = -1;
  private listenersAttached = false;

  // Stored listener references for clean teardown
  private onCreatedTargetListener?: (details: any) => void;
  private onTabCreatedListener?: (tab: any) => void;
  private onTabUpdatedListener?: (tabId: number, changeInfo: any, tab: any) => void;
  private onTabRemovedListener?: (tabId: number) => void;
  private onTabActivatedListener?: (activeInfo: any) => void;

  /**
   * Initialize registry with the primary session tab.
   */
  public init(primaryTabId: number, windowId = 0, url = '', title = ''): void {
    this.primaryTabId = primaryTabId;
    this.currentActiveTabId = primaryTabId;
    this.tabs.clear();

    const info: SessionTabInfo = {
      tabId: primaryTabId,
      windowId,
      url,
      title,
      isPrimary: true,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };
    this.tabs.set(primaryTabId, info);
  }

  /**
   * Register or update a tab in the session.
   */
  public registerTab(
    tabId: number,
    windowId = 0,
    url = '',
    title = '',
    openerTabId?: number
  ): SessionTabInfo {
    const existing = this.tabs.get(tabId);
    if (existing) {
      if (url) existing.url = url;
      if (title) existing.title = title;
      if (windowId) existing.windowId = windowId;
      if (openerTabId !== undefined) existing.openerTabId = openerTabId;
      existing.lastActiveAt = Date.now();
      return existing;
    }

    const isPrimary = this.tabs.size === 0 || tabId === this.primaryTabId;
    const info: SessionTabInfo = {
      tabId,
      windowId,
      url,
      title,
      isPrimary,
      openerTabId,
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
    };

    if (isPrimary) {
      this.primaryTabId = tabId;
    }

    this.tabs.set(tabId, info);
    return info;
  }

  /**
   * Remove a tab from the registry.
   * If the closed tab was currently active, returns the fallback tabId to switch to.
   */
  public unregisterTab(tabId: number): number {
    this.tabs.delete(tabId);

    if (this.currentActiveTabId === tabId) {
      // Fallback: prefer primary tab if still present
      if (this.tabs.has(this.primaryTabId)) {
        this.currentActiveTabId = this.primaryTabId;
      } else {
        // Otherwise pick the most recently active remaining tab
        let bestTabId = -1;
        let bestActiveTime = -1;
        for (const [id, info] of this.tabs.entries()) {
          if (info.lastActiveAt > bestActiveTime) {
            bestActiveTime = info.lastActiveAt;
            bestTabId = id;
          }
        }
        this.currentActiveTabId = bestTabId;
      }
    }

    return this.currentActiveTabId;
  }

  /**
   * Set the currently active tab in this session.
   */
  public setActiveTab(tabId: number): boolean {
    const tab = this.tabs.get(tabId);
    if (!tab) return false;
    this.currentActiveTabId = tabId;
    tab.lastActiveAt = Date.now();
    return true;
  }

  public getActiveTabId(): number {
    return this.currentActiveTabId;
  }

  public getPrimaryTabId(): number {
    return this.primaryTabId;
  }

  public getTab(tabId: number): SessionTabInfo | undefined {
    return this.tabs.get(tabId);
  }

  public hasTab(tabId: number): boolean {
    return this.tabs.has(tabId);
  }

  public getTabCount(): number {
    return this.tabs.size;
  }

  /**
   * Returns a snapshot of all registered tabs sorted with primary first,
   * then by recency of activation.
   */
  public getSnapshot(): SessionTabInfo[] {
    return Array.from(this.tabs.values()).sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return b.lastActiveAt - a.lastActiveAt;
    });
  }

  /**
   * Generates a compact payload representing open tabs for POST /api/step.
   */
  public getOpenTabsPayload(): CompactTabPayload[] {
    return this.getSnapshot().map((t) => ({
      tabId: t.tabId,
      title: t.title || 'Untitled Tab',
      url: t.url || 'about:blank',
      active: t.tabId === this.currentActiveTabId,
      isPrimary: t.isPrimary,
    }));
  }

  /**
   * Resolve a tab target string into a known tabId.
   * Supports:
   * - Numeric ID: "1234" -> 1234
   * - "primary" / "main" / "parent" -> primaryTabId
   * - 1-based relative index: "1", "2" -> matches snapshot index
   * - Fuzzy match on title or url
   */
  public resolveTab(query: string | number): number | null {
    if (typeof query === 'number') {
      return this.tabs.has(query) ? query : null;
    }

    const q = (query || '').trim().toLowerCase();
    if (!q) return null;

    if (q === 'primary' || q === 'main' || q === 'parent' || q === 'home') {
      return this.primaryTabId !== -1 ? this.primaryTabId : null;
    }

    // Direct numeric parse
    const num = parseInt(q, 10);
    if (!isNaN(num)) {
      if (this.tabs.has(num)) return num;

      // Check if it's a 1-based rank (e.g. "Tab 1", "Tab 2")
      const snapshot = this.getSnapshot();
      if (num >= 1 && num <= snapshot.length) {
        return snapshot[num - 1].tabId;
      }
    }

    // Title / URL substring search
    for (const [id, info] of this.tabs.entries()) {
      if (
        info.title.toLowerCase().includes(q) ||
        info.url.toLowerCase().includes(q)
      ) {
        return id;
      }
    }

    return null;
  }

  /**
   * Attach browser event listeners to dynamically monitor child tabs and popups.
   */
  public attachListeners(
    browserObj: any,
    onTabReady?: (tabId: number) => void,
    onTabClosed?: (closedTabId: number, fallbackTabId: number) => void
  ): void {
    if (this.listenersAttached) return;
    this.listenersAttached = true;

    // 1. Detect popup/child target creation via webNavigation if available
    try {
      if (typeof chrome !== 'undefined' && chrome.webNavigation?.onCreatedNavigationTarget) {
        this.onCreatedTargetListener = (details: any) => {
          if (details && details.tabId && details.sourceTabId) {
            if (this.tabs.has(details.sourceTabId)) {
              this.registerTab(
                details.tabId,
                0,
                details.url || '',
                '',
                details.sourceTabId
              );
            }
          }
        };
        chrome.webNavigation.onCreatedNavigationTarget.addListener(this.onCreatedTargetListener);
      }
    } catch {
      // ignore webNavigation errors
    }

    // 2. Track tab creation via browser.tabs.onCreated
    try {
      if (browserObj?.tabs?.onCreated) {
        this.onTabCreatedListener = (tab: any) => {
          if (tab && tab.id) {
            const opener = tab.openerTabId;
            if (opener && this.tabs.has(opener)) {
              this.registerTab(
                tab.id,
                tab.windowId || 0,
                tab.url || '',
                tab.title || '',
                opener
              );
            }
          }
        };
        browserObj.tabs.onCreated.addListener(this.onTabCreatedListener);
      }
    } catch {
      // ignore
    }

    // 3. Track URL & title updates
    try {
      if (browserObj?.tabs?.onUpdated) {
        this.onTabUpdatedListener = (tabId: number, changeInfo: any, tab: any) => {
          if (this.tabs.has(tabId)) {
            const entry = this.tabs.get(tabId)!;
            if (changeInfo.url) entry.url = changeInfo.url;
            if (changeInfo.title) entry.title = changeInfo.title;
            if (tab?.windowId) entry.windowId = tab.windowId;

            if (changeInfo.status === 'complete' && onTabReady) {
              onTabReady(tabId);
            }
          }
        };
        browserObj.tabs.onUpdated.addListener(this.onTabUpdatedListener);
      }
    } catch {
      // ignore
    }

    // 4. Track tab removal / closures
    try {
      if (browserObj?.tabs?.onRemoved) {
        this.onTabRemovedListener = (tabId: number) => {
          if (this.tabs.has(tabId)) {
            const fallbackTabId = this.unregisterTab(tabId);
            if (onTabClosed) {
              onTabClosed(tabId, fallbackTabId);
            }
          }
        };
        browserObj.tabs.onRemoved.addListener(this.onTabRemovedListener);
      }
    } catch {
      // ignore
    }

    // 5. Track tab activation
    try {
      if (browserObj?.tabs?.onActivated) {
        this.onTabActivatedListener = (activeInfo: any) => {
          if (activeInfo && activeInfo.tabId && this.tabs.has(activeInfo.tabId)) {
            this.setActiveTab(activeInfo.tabId);
          }
        };
        browserObj.tabs.onActivated.addListener(this.onTabActivatedListener);
      }
    } catch {
      // ignore
    }
  }

  /**
   * Detach all browser event listeners.
   */
  public detachListeners(browserObj: any): void {
    if (!this.listenersAttached) return;
    this.listenersAttached = false;

    try {
      if (
        typeof chrome !== 'undefined' &&
        chrome.webNavigation?.onCreatedNavigationTarget &&
        this.onCreatedTargetListener
      ) {
        chrome.webNavigation.onCreatedNavigationTarget.removeListener(this.onCreatedTargetListener);
      }
    } catch {
      // ignore
    }

    try {
      if (browserObj?.tabs?.onCreated && this.onTabCreatedListener) {
        browserObj.tabs.onCreated.removeListener(this.onTabCreatedListener);
      }
    } catch {
      // ignore
    }

    try {
      if (browserObj?.tabs?.onUpdated && this.onTabUpdatedListener) {
        browserObj.tabs.onUpdated.removeListener(this.onTabUpdatedListener);
      }
    } catch {
      // ignore
    }

    try {
      if (browserObj?.tabs?.onRemoved && this.onTabRemovedListener) {
        browserObj.tabs.onRemoved.removeListener(this.onTabRemovedListener);
      }
    } catch {
      // ignore
    }

    try {
      if (browserObj?.tabs?.onActivated && this.onTabActivatedListener) {
        browserObj.tabs.onActivated.removeListener(this.onTabActivatedListener);
      }
    } catch {
      // ignore
    }
  }
}

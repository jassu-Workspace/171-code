/**
 * cloudDevOpsAlgorithm.ts — Cloud Computing, Infrastructure & DevOps Consoles.
 *
 * Specializes in cloud infrastructure portals (AWS, GCP, Azure, Kubernetes, Cloudflare, Vercel):
 * 1. Maps cloud resource instance statuses ("Running", "Terminated", "Healthy", "Degraded").
 * 2. Tracks active cloud region, account, and cluster context.
 * 3. Identifies terminal/shell emulators (xterm.js) and resource action triggers.
 */

export interface CloudResourceContext {
  isCloudResource: boolean;
  resourceId?: string;
  resourceType?: string;
  statusBadge?: 'running' | 'stopped' | 'error' | 'pending' | 'healthy';
  region?: string;
  action?: 'start' | 'stop' | 'deploy' | 'delete' | 'restart' | 'terminal';
}

export function extractCloudContext(el: Element): CloudResourceContext | null {
  if (!el || typeof el.getAttribute !== 'function') return null;

  const row = typeof el.closest === 'function'
    ? el.closest('tr, [role="row"], .awsui-table-row, [class*="resource-row" i], .k8s-row')
    : null;

  const text = (el.textContent || '').toLowerCase();
  const aria = (el.getAttribute('aria-label') || '').toLowerCase();
  const cls = (el.className && typeof el.className === 'string' ? el.className : '').toLowerCase();

  // 1. Detect Status Badges
  let statusBadge: 'running' | 'stopped' | 'error' | 'pending' | 'healthy' | undefined;
  if (text.includes('running') || text.includes('active') || cls.includes('status-running') || cls.includes('badge-success')) {
    statusBadge = 'running';
  } else if (text.includes('stopped') || text.includes('terminated') || cls.includes('status-stopped')) {
    statusBadge = 'stopped';
  } else if (text.includes('error') || text.includes('crashloop') || text.includes('failed') || cls.includes('badge-danger')) {
    statusBadge = 'error';
  } else if (text.includes('pending') || text.includes('creating') || cls.includes('badge-warning')) {
    statusBadge = 'pending';
  } else if (text.includes('healthy') || text.includes('ready')) {
    statusBadge = 'healthy';
  }

  if (!statusBadge && row && typeof row.querySelector === 'function') {
    const badgeEl = row.querySelector(
      '.status-running, .badge-success, .status-stopped, .badge-danger, .badge-warning, [class*="status" i], [class*="badge" i]'
    );
    if (badgeEl) {
      const bText = (badgeEl.textContent || '').toLowerCase();
      const bCls = (badgeEl.className && typeof badgeEl.className === 'string' ? badgeEl.className : '').toLowerCase();
      if (bText.includes('running') || bText.includes('active') || bCls.includes('status-running') || bCls.includes('badge-success')) statusBadge = 'running';
      else if (bText.includes('stopped') || bText.includes('terminated') || bCls.includes('status-stopped')) statusBadge = 'stopped';
      else if (bText.includes('error') || bText.includes('crashloop') || bText.includes('failed') || bCls.includes('badge-danger')) statusBadge = 'error';
      else if (bText.includes('pending') || bText.includes('creating') || bCls.includes('badge-warning')) statusBadge = 'pending';
      else if (bText.includes('healthy') || bText.includes('ready')) statusBadge = 'healthy';
    }
  }

  // 2. Detect Resource Action
  let action: 'start' | 'stop' | 'deploy' | 'delete' | 'restart' | 'terminal' | undefined;
  if (aria.includes('restart') || text === 'restart' || text === 'reboot') action = 'restart';
  else if (aria.includes('start') || text === 'start' || text === 'launch') action = 'start';
  else if (aria.includes('stop') || text === 'stop' || text === 'terminate') action = 'stop';
  else if (aria.includes('deploy') || text === 'deploy') action = 'deploy';
  else if (aria.includes('delete') || text === 'delete') action = 'delete';
  else if (aria.includes('connect') || aria.includes('terminal') || cls.includes('terminal')) action = 'terminal';

  // 3. Extract Resource ID & Region from row or header
  let resourceId: string | undefined;
  let region: string | undefined;

  if (row) {
    const idEl = row.querySelector('a[href*="instance"], [class*="resource-id" i], code, td:first-child');
    if (idEl) resourceId = (idEl.textContent || '').trim().slice(0, 30);
  }

  if (typeof document !== 'undefined') {
    const regionEl = document.querySelector(
      '#nav-regionMenu, [data-testid="region-selector"], [class*="region-picker" i]'
    );
    if (regionEl) region = (regionEl.textContent || '').trim().slice(0, 25);
  }

  if (statusBadge || action || resourceId || region) {
    return {
      isCloudResource: true,
      resourceId: resourceId || undefined,
      statusBadge,
      region: region || undefined,
      action,
    };
  }

  return null;
}

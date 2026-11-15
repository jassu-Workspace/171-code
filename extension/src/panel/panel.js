// @ts-check
// Side panel entry: wires the panel UI to the real extension (tab, worker, planner, storage, dashboard).
import { api } from '../platform/browser';
import { TelemetryHub } from '../shared/telemetry';
import { mountPanel } from './app.js';
import { extensionRunner } from './controller';
import { extensionStore } from './store';

const root = document.getElementById('app');
if (!root) throw new Error('missing #app');

void mountPanel(root, {
  store: extensionStore,
  runner: extensionRunner,
  hub: new TelemetryHub(),
  // Own window: a tab in the page's window would hide the page the agent is capturing.
  openDashboard: () =>
    void api.windows.create({ url: api.runtime.getURL('dashboard/dashboard.html'), type: 'popup', width: 1360, height: 900 }),
  checkServer: async (url) => {
    try {
      const r = await fetch(`${url}/healthz`, { cache: 'no-store', credentials: 'omit' });
      return r.ok;
    } catch {
      return false;
    }
  },
});

// @ts-check
// Dashboard entry: listens to the side panel's telemetry channel and re-renders on every update.
import { subscribe } from '../shared/telemetry';
import { createDashboard } from './render.js';

const root = document.getElementById('dashboard');
if (!root) throw new Error('missing #dashboard');

const dash = createDashboard(root);
dash.update({ status: { state: 'idle', steps: 0 }, steps: [], log: [] });
subscribe((snap) => dash.update(snap));

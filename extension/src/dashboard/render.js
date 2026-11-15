// @ts-check
/**
 * VeilSight system monitor. Renders a telemetry Snapshot (from the side panel) into KPI tiles, charts,
 * the local-vs-sent screenshot pair with detection boxes, and tables. All data is local to this browser.
 */
import { fmt, hBars, lineChart, stackedBars } from './charts.js';

/** @typedef {import('../shared/telemetry').Snapshot} Snapshot */
/** @typedef {import('../shared/telemetry').StepRecord} StepRecord */

const PHASES = [
  { key: 'observe', label: 'Observe', color: 'var(--s1)' },
  { key: 'analyze', label: 'Analyze', color: 'var(--s2)' },
  { key: 'redact', label: 'Redact', color: 'var(--s3)' },
  { key: 'gate', label: 'Leak gate', color: 'var(--s4)' },
  { key: 'server', label: 'Planner', color: 'var(--s5)' },
];
const ON_DEVICE = ['observe', 'analyze', 'redact', 'gate'];
const STATE_LABEL = { idle: 'Idle', running: 'Running', done: 'Done', stopped: 'Stopped', blocked: 'Blocked', failed: 'Failed' };

/**
 * @param {string} tag
 * @param {string} [cls]
 * @param {...(Node | string)} children
 */
function h(tag, cls, ...children) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  for (const c of children) el.append(c);
  return el;
}

const mb = (/** @type {number} */ b) => `${(b / 1e6).toFixed(1)} MB`;
const kb = (/** @type {number} */ b) => `${(b / 1024).toFixed(1)} KB`;
const time = (/** @type {number} */ t) => new Date(t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
const sumOf = (/** @type {Record<string, number>} */ t, /** @type {string[]} */ keys) => keys.reduce((a, k) => a + (t[k] ?? 0), 0);

/**
 * @param {string} label
 * @param {string} value
 * @param {string} [sub]
 * @param {string} [tone]
 */
function kpi(label, value, sub, tone) {
  const el = h('div', 'kpi card', h('div', 'kpi-label', label), h('div', 'kpi-value', value));
  if (sub) el.append(h('div', 'kpi-sub', sub));
  if (tone) el.dataset.tone = tone;
  return el;
}

/** @param {StepRecord['action']} a */
const actionText = (a) => (a ? `${a.type}${a.element_id ? ` ${a.element_id}` : ''}${a.direction ? ` ${a.direction}` : ''}` : '—');

/** @param {HTMLElement} root */
export function createDashboard(root) {
  /** @type {string[]} */
  let urls = [];
  /** @type {number | null} null = follow the latest step */
  let pinned = null;
  /** @type {Snapshot | null} */
  let last = null;

  root.classList.add('dash');

  /** @param {Snapshot} snap */
  function update(snap) {
    last = snap;
    for (const u of urls) URL.revokeObjectURL(u);
    urls = [];
    const st = snap.status;
    const steps = snap.steps;
    const lastStep = steps.at(-1);

    const pill = h('span', 'pill status-pill', STATE_LABEL[st.state]);
    pill.dataset.state = st.state;
    const header = h('header', 'dash-top',
      h('div', 'dash-brand', h('strong', undefined, 'VeilSight'), h('span', 'muted', 'System monitor')),
      h('div', 'dash-run', pill, h('span', 'dash-goal', st.goal ? `“${st.goal}”` : 'No task yet'), lastStep ? h('span', 'muted mono', lastStep.origin) : ''));
    if (steps.length === 0) {
      root.replaceChildren(header, h('section', 'empty-state card',
        h('h2', undefined, 'Waiting for a run'),
        h('p', 'muted', 'Open the VeilSight side panel and run a task. This page updates live while the agent works — nothing here leaves your browser.')));
      return;
    }

    // ---- KPIs ----------------------------------------------------------------------------------
    const last1 = /** @type {StepRecord} */ (lastStep);
    const detTotal = steps.reduce((a, s) => a + s.detections.length, 0);
    const backends = Object.values(snap.engine?.ep ?? last1.ep);
    const gpu = backends.filter((b) => b === 'webgpu').length;
    const blocked = st.state === 'blocked';
    const kpis = h('section', 'kpis',
      kpi('Steps', String(st.steps || steps.length), st.state === 'running' ? 'in progress' : (st.summary ?? '')),
      kpi('Last step', `${fmt(last1.totalMs)} ms`, 'capture → action'),
      kpi('On-device time', `${fmt(sumOf(last1.timings, ON_DEVICE))} ms`, 'observe + analyze + redact + gate'),
      kpi('Planner time', `${fmt(last1.timings.server ?? 0)} ms`, 'network + model'),
      kpi('Panel memory', last1.heapBytes !== undefined ? mb(last1.heapBytes) : 'n/a', 'JS heap of the side panel'),
      kpi('Models on device', mb(snap.engine?.modelBytes ?? last1.modelBytes), gpu ? `${gpu}/${backends.length} on WebGPU` : `${backends.length} on WASM`),
      kpi('PII hidden', String(detTotal), `${last1.detections.length} in the last step · counted per step`),
      kpi('Leak gate', blocked ? 'Blocked' : 'Passed', blocked ? 'request was not sent' : 'no raw PII in any request', blocked ? 'bad' : 'good'),
      kpi('Planner confidence', last1.confidence !== undefined ? `${Math.round(last1.confidence * 100)}%` : 'n/a', actionText(last1.action)),
    );

    // ---- screenshots ---------------------------------------------------------------------------
    const withImages = steps.filter((s) => s.sent);
    const shown = withImages.find((s) => s.n === pinned) ?? withImages.at(-1) ?? last1;
    const picker = h('div', 'shot-picker');
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'Choose step');
    for (const s of withImages) {
      const b = h('button', 'chip', `Step ${s.n}`);
      b.setAttribute('type', 'button');
      b.setAttribute('aria-pressed', String(s.n === shown.n));
      b.addEventListener('click', () => {
        pinned = s.n === withImages.at(-1)?.n ? null : s.n;
        if (last) update(last);
      });
      picker.append(b);
    }
    const shots = h('div', 'shots');
    shots.append(figure('Local capture', 'stays on this device', 'local', shown.original, shown, true));
    shots.append(figure('Sent to the planner', `${kb(shown.imageBytes)} JPEG · ${shown.redactions.length} redactions`, 'sent', shown.sent, shown, false));
    const shotSection = h('section', 'card pad',
      h('div', 'section-head', h('h2', undefined, 'What the agent saw — and what it sent'), picker),
      shots,
      h('p', 'muted small', `${shown.detections.length} detections · ${shown.elements} interactive elements described as text · ${kb(shown.requestBytes)} request`));

    // ---- charts --------------------------------------------------------------------------------
    const latency = stackedBars({
      id: 'latency', title: 'Latency by phase', unit: 'ms', keys: PHASES,
      caption: 'Each bar is one step. The first four phases run on this device.',
      data: steps.map((s) => ({ label: `Step ${s.n}`, values: s.timings })),
    });
    /** @type {Record<string, number>} */
    const byType = {};
    for (const s of steps) for (const d of s.detections) byType[d.type] = (byType[d.type] ?? 0) + 1;
    const pii = hBars({
      id: 'pii', title: 'PII hidden by type', caption: 'All detections in this run (DOM, rules, NER, OCR, faces).', color: 'var(--s1)',
      items: Object.entries(byType).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value || a.label.localeCompare(b.label)),
    });
    const heap = steps.filter((s) => s.heapBytes !== undefined);
    const memory = heap.length
      ? lineChart({ id: 'memory', title: 'Side panel memory (MB)', caption: 'JS heap after each step. Model weights live in the worker and are counted above.', color: 'var(--s1)', unit: 'MB', digits: 1, points: heap.map((s) => ({ label: `Step ${s.n}`, value: (s.heapBytes ?? 0) / 1e6 })) })
      : null;
    /** @type {Record<string, number>} */
    const bySource = {};
    for (const s of steps) for (const d of s.detections) bySource[d.source] = (bySource[d.source] ?? 0) + 1;
    const sources = hBars({
      id: 'sources', title: 'Detections by source', caption: 'Which on-device detector found the PII.', color: 'var(--s3)',
      items: Object.entries(bySource).map(([label, value]) => ({ label: SOURCE_LABEL[label] ?? label, value })).sort((a, b) => b.value - a.value),
    });

    // ---- tables --------------------------------------------------------------------------------
    const stepsTable = h('table', 'data-table');
    stepsTable.dataset.table = 'steps';
    const headRow = h('tr');
    for (const c of ['Step', 'Time', 'Action', 'Policy', 'Conf.', 'On-device', 'Planner', 'Total', 'Redactions', 'Request']) headRow.append(h('th', undefined, c));
    const tbody = h('tbody');
    for (const s of steps) {
      const tr = h('tr');
      tr.append(
        h('td', 'num', String(s.n)), h('td', 'num', time(s.at)), h('td', 'mono', actionText(s.action)),
        verdictCell(s.verdict), h('td', 'num', s.confidence !== undefined ? `${Math.round(s.confidence * 100)}%` : '—'),
        h('td', 'num', `${fmt(sumOf(s.timings, ON_DEVICE))} ms`), h('td', 'num', `${fmt(s.timings.server ?? 0)} ms`),
        h('td', 'num', `${fmt(s.totalMs)} ms`), h('td', 'num', String(s.redactions.length)), h('td', 'num', kb(s.requestBytes)),
      );
      tbody.append(tr);
    }
    stepsTable.append(h('thead', undefined, headRow), tbody);

    const engineList = h('dl', 'kv');
    for (const [model, ep] of Object.entries(snap.engine?.ep ?? last1.ep)) {
      const badge = h('span', `badge ${ep === 'webgpu' ? 'badge-gpu' : ''}`, ep === 'webgpu' ? 'WebGPU' : 'WASM');
      engineList.append(h('dt', undefined, MODEL_LABEL[model] ?? model), h('dd', undefined, badge));
    }

    const activity = h('ol', 'activity');
    for (const e of snap.log.slice(-60)) {
      const li = h('li', undefined, h('time', 'muted mono', time(e.at)), h('span', undefined, e.text));
      li.dataset.tone = e.tone;
      activity.append(li);
    }

    const json = h('pre', 'json mono');
    json.textContent = JSON.stringify(last1.request, null, 2);

    root.replaceChildren(
      header,
      kpis,
      shotSection,
      h('section', 'grid-2', latency, pii),
      h('section', 'grid-2', memory ?? sources, memory ? sources : h('div')),
      h('section', 'card pad', h('h2', undefined, 'Steps'), h('div', 'table-wrap', stepsTable)),
      h('section', 'grid-2',
        h('div', 'card pad', h('h2', undefined, 'On-device models'), engineList),
        h('div', 'card pad', h('h2', undefined, 'Activity'), activity)),
      h('section', 'card pad', h('details', undefined, h('summary', undefined, 'Last request body (as sent, image omitted)'), json)),
    );
  }

  /**
   * @param {string} title
   * @param {string} sub
   * @param {string} kind
   * @param {Blob | undefined} blob
   * @param {StepRecord} step
   * @param {boolean} overlay
   */
  function figure(title, sub, kind, blob, step, overlay) {
    const fig = h('figure', `shot shot-${kind}`, h('figcaption', undefined, h('strong', undefined, title), h('span', 'muted', sub)));
    const frame = h('div', 'shot-frame');
    if (blob) {
      const url = URL.createObjectURL(blob);
      urls.push(url);
      const img = /** @type {HTMLImageElement} */ (h('img'));
      img.src = url;
      img.alt = title;
      frame.append(img);
      if (overlay) frame.append(overlayFor(step));
    } else {
      frame.append(h('p', 'muted', 'Image not kept for this step.'));
    }
    fig.append(frame);
    return fig;
  }

  return { update };
}

const SOURCE_LABEL = /** @type {Record<string, string>} */ ({ dom: 'Page markup', rule: 'Pattern rules', ner: 'NER model', ocr: 'Text in images', face: 'Face detector' });
const MODEL_LABEL = /** @type {Record<string, string>} */ ({ faces: 'Face detector (YuNet)', ocrDet: 'Text detector (PP-OCRv5)', ocrRec: 'Text recognizer (PP-OCRv5)', ner: 'PII NER (BERT-small)' });

/** @param {string | undefined} v */
function verdictCell(v) {
  const td = h('td');
  if (!v) {
    td.textContent = '—';
    return td;
  }
  const b = h('span', `badge badge-${v}`, v === 'allow' ? 'Allowed' : v === 'confirm' ? 'Asked you' : 'Rejected');
  td.append(b);
  return td;
}

/**
 * SVG boxes over the local capture: what the device found (in frame pixels, scaled by viewBox).
 * @param {StepRecord} step
 */
function overlayFor(step) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'overlay');
  svg.setAttribute('viewBox', `0 0 ${step.frame.w} ${step.frame.h}`);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  for (const d of step.detections) {
    const [x, y, w, hh] = d.box;
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('x', String(x));
    r.setAttribute('y', String(y));
    r.setAttribute('width', String(w));
    r.setAttribute('height', String(hh));
    r.setAttribute('class', `det det-${d.source}`);
    const t = document.createElementNS(NS, 'title');
    t.textContent = `${d.type} (${SOURCE_LABEL[d.source] ?? d.source})`;
    r.append(t);
    svg.append(r);
  }
  return svg;
}

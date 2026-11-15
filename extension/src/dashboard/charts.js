// @ts-check
/**
 * Small SVG charts for the monitor. Mark rules (dataviz skill): thin marks, 2px surface gaps between
 * segments, 4px rounded data ends anchored at the baseline, recessive grid, legend + table view,
 * hover/focus tooltip. Text uses ink tokens, never the series color.
 */

const SVG = 'http://www.w3.org/2000/svg';

/**
 * @param {string} tag
 * @param {Record<string, string | number>} attrs
 * @returns {SVGElement}
 */
function s(tag, attrs) {
  const el = document.createElementNS(SVG, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

/**
 * @param {string} tag
 * @param {string} [cls]
 * @param {string} [text]
 */
function h(tag, cls, text) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text !== undefined) el.textContent = text;
  return el;
}

/** @param {number} v */
export function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 3 ? 3 : n <= 4 ? 4 : n <= 5 ? 5 : n <= 6 ? 6 : n <= 8 ? 8 : 10) * p;
}

/** @param {number} n */
export const fmt = (n) => Math.round(n).toLocaleString('en-US');

/** Rect whose top corners are rounded (the data end); the baseline end stays square. */
function topRounded(/** @type {number} */ x, /** @type {number} */ y, /** @type {number} */ w, /** @type {number} */ hh, /** @type {number} */ r) {
  const rr = Math.max(0, Math.min(r, w / 2, hh));
  return `M${x},${y + hh}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + hh}Z`;
}

/**
 * Tooltip shared by a chart. Follows the pointer; also shown on keyboard focus.
 * @param {HTMLElement} host
 */
function tooltip(host) {
  const tip = h('div', 'tooltip');
  tip.setAttribute('role', 'status');
  tip.hidden = true;
  host.append(tip);
  return {
    /**
     * @param {string[]} lines
     * @param {number} x
     * @param {number} y
     */
    show(lines, x, y) {
      tip.replaceChildren(...lines.map((l, i) => h('div', i === 0 ? 'tip-title' : 'tip-row', l)));
      tip.hidden = false;
      const box = host.getBoundingClientRect();
      tip.style.left = `${Math.min(Math.max(8, x - box.left + 12), box.width - 180)}px`;
      tip.style.top = `${Math.max(8, y - box.top - 12)}px`;
    },
    hide() {
      tip.hidden = true;
    },
  };
}

/**
 * @typedef {{ key: string; label: string; color: string }} SeriesKey
 * @typedef {{ label: string; values: Record<string, number> }} StackedDatum
 */

/**
 * Stacked bar per category (e.g. per step), values in `unit`.
 * @param {{ id: string; title: string; caption: string; keys: SeriesKey[]; data: StackedDatum[]; unit: string }} opts
 */
export function stackedBars(opts) {
  const W = 640, H = 220, L = 52, R = 8, T = 10, B = 26;
  const fig = h('figure', 'chart card');
  fig.dataset.chart = opts.id;
  const head = h('figcaption', 'chart-head');
  const toggle = h('button', 'btn btn-ghost chart-toggle', 'Table');
  toggle.setAttribute('type', 'button');
  toggle.setAttribute('aria-pressed', 'false');
  head.append(h('div', 'chart-title', opts.title), toggle);
  fig.append(head, h('p', 'chart-caption muted', opts.caption));

  const legend = h('ul', 'legend');
  for (const k of opts.keys) {
    const li = h('li', undefined, k.label);
    li.style.setProperty('--swatch', k.color);
    legend.append(li);
  }

  const body = h('div', 'chart-body');
  const tip = tooltip(body);
  const totals = opts.data.map((d) => opts.keys.reduce((sum, k) => sum + (d.values[k.key] ?? 0), 0));
  const max = niceMax(Math.max(0, ...totals));
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `${opts.title}. Table view available.` });
  const plotH = H - T - B;
  const y = (/** @type {number} */ v) => T + plotH - (v / max) * plotH;
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: i === 0 ? 'axis' : 'grid' }));
    const t = s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' });
    t.textContent = fmt(v);
    svg.append(t);
  }
  const n = Math.max(1, opts.data.length);
  const slot = (W - L - R) / n;
  const bw = Math.min(42, slot * 0.62);
  opts.data.forEach((d, i) => {
    const g = s('g', { 'data-bar': i, class: 'bar' });
    const x = L + slot * i + (slot - bw) / 2;
    let acc = 0;
    const present = opts.keys.filter((k) => (d.values[k.key] ?? 0) > 0);
    const topKey = present.at(-1)?.key;
    for (const k of opts.keys) {
      const v = d.values[k.key] ?? 0;
      if (v <= 0) continue;
      const y0 = y(acc);
      const y1 = y(acc + v);
      acc += v;
      const hh = Math.max(0, y0 - y1 - (k.key === topKey ? 0 : 2)); // 2px surface gap between segments
      const seg = s('path', {
        d: k.key === topKey ? topRounded(x, y1, bw, hh, 4) : `M${x},${y1 + 2}h${bw}v${hh}h${-bw}Z`,
        fill: k.color,
        'data-seg': k.key,
        tabindex: 0,
        'aria-label': `${d.label}, ${k.label}: ${fmt(v)} ${opts.unit}`,
      });
      /** @param {number} cx @param {number} cy */
      const showTip = (cx, cy) => tip.show([d.label, `${k.label}: ${fmt(v)} ${opts.unit}`, `Total: ${fmt(totals[i] ?? 0)} ${opts.unit}`], cx, cy);
      seg.addEventListener('pointerenter', (ev) => showTip(/** @type {PointerEvent} */ (ev).clientX, /** @type {PointerEvent} */ (ev).clientY));
      seg.addEventListener('pointermove', (ev) => showTip(/** @type {PointerEvent} */ (ev).clientX, /** @type {PointerEvent} */ (ev).clientY));
      seg.addEventListener('pointerleave', () => tip.hide());
      seg.addEventListener('focus', () => {
        const r = /** @type {SVGGraphicsElement} */ (seg).getBoundingClientRect();
        showTip(r.right, r.top);
      });
      seg.addEventListener('blur', () => tip.hide());
      g.append(seg);
    }
    svg.append(g);
    if (n <= 16 || i % Math.ceil(n / 16) === 0) {
      const t = s('text', { x: x + bw / 2, y: H - 8, 'text-anchor': 'middle', class: 'tick' });
      t.textContent = d.label.replace(/^Step /, '');
      svg.append(t);
    }
  });
  body.append(svg);

  const table = h('table', 'data-table');
  table.hidden = true;
  const thead = h('thead');
  const hr = h('tr');
  hr.append(h('th', undefined, ''), ...opts.keys.map((k) => h('th', undefined, k.label)), h('th', undefined, 'Total'));
  thead.append(hr);
  const tbody = h('tbody');
  opts.data.forEach((d, i) => {
    const tr = h('tr');
    tr.append(h('th', undefined, d.label), ...opts.keys.map((k) => h('td', undefined, fmt(d.values[k.key] ?? 0))), h('td', undefined, fmt(totals[i] ?? 0)));
    tbody.append(tr);
  });
  table.append(thead, tbody);
  toggle.addEventListener('click', () => {
    const on = table.hidden;
    table.hidden = !on;
    body.hidden = on;
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? 'Chart' : 'Table';
  });
  fig.append(legend, body, table);
  return fig;
}

/**
 * Horizontal bars, one series (single hue), sorted by value. Direct value labels; no legend needed.
 * @param {{ id: string; title: string; caption: string; items: { label: string; value: number }[]; color: string }} opts
 */
export function hBars(opts) {
  const fig = h('figure', 'chart card');
  fig.dataset.chart = opts.id;
  fig.append(h('figcaption', 'chart-head', ''), h('p', 'chart-caption muted', opts.caption));
  fig.querySelector('.chart-head')?.append(h('div', 'chart-title', opts.title));
  const max = Math.max(1, ...opts.items.map((i) => i.value));
  const list = h('div', 'hbars');
  if (opts.items.length === 0) list.append(h('p', 'muted', 'Nothing detected yet.'));
  for (const it of opts.items) {
    const row = h('div', 'hbar');
    row.dataset.row = it.label;
    const track = h('div', 'hbar-track');
    const fill = h('div', 'hbar-fill');
    fill.style.width = `${(it.value / max) * 100}%`;
    fill.style.background = opts.color;
    track.append(fill);
    row.append(h('span', 'hbar-label', it.label), track, h('span', 'hbar-value', fmt(it.value)));
    list.append(row);
  }
  fig.append(list);
  return fig;
}

/**
 * Single-series line (2px) with markers, e.g. memory per step. The title names the series; no legend.
 * @param {{ id: string; title: string; caption: string; points: { label: string; value: number }[]; color: string; unit: string; digits?: number }} opts
 */
export function lineChart(opts) {
  const W = 640, H = 180, L = 52, R = 12, T = 12, B = 24;
  const fig = h('figure', 'chart card');
  fig.dataset.chart = opts.id;
  fig.append(h('figcaption', 'chart-head'), h('p', 'chart-caption muted', opts.caption));
  fig.querySelector('.chart-head')?.append(h('div', 'chart-title', opts.title));
  const body = h('div', 'chart-body');
  const tip = tooltip(body);
  const digits = opts.digits ?? 0;
  const max = niceMax(Math.max(0, ...opts.points.map((p) => p.value)));
  const svg = s('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': opts.title });
  const plotH = H - T - B;
  const y = (/** @type {number} */ v) => T + plotH - (v / max) * plotH;
  const n = opts.points.length;
  const x = (/** @type {number} */ i) => L + (n <= 1 ? (W - L - R) / 2 : ((W - L - R) * i) / (n - 1));
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    svg.append(s('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), class: i === 0 ? 'axis' : 'grid' }));
    const t = s('text', { x: L - 8, y: y(v) + 4, 'text-anchor': 'end', class: 'tick' });
    t.textContent = v.toFixed(v < 10 && max < 10 ? 1 : 0);
    svg.append(t);
  }
  if (n > 1) {
    svg.append(s('path', { d: opts.points.map((p, i) => `${i ? 'L' : 'M'}${x(i)},${y(p.value)}`).join(''), fill: 'none', stroke: opts.color, 'stroke-width': 2 }));
  }
  opts.points.forEach((p, i) => {
    const dot = s('circle', { cx: x(i), cy: y(p.value), r: 4, fill: opts.color, stroke: 'var(--surface)', 'stroke-width': 2, tabindex: 0, 'aria-label': `${p.label}: ${p.value.toFixed(digits)} ${opts.unit}` });
    const show = (/** @type {number} */ cx, /** @type {number} */ cy) => tip.show([p.label, `${p.value.toFixed(digits)} ${opts.unit}`], cx, cy);
    dot.addEventListener('pointerenter', (ev) => show(/** @type {PointerEvent} */ (ev).clientX, /** @type {PointerEvent} */ (ev).clientY));
    dot.addEventListener('pointerleave', () => tip.hide());
    dot.addEventListener('focus', () => {
      const r = /** @type {SVGGraphicsElement} */ (dot).getBoundingClientRect();
      show(r.right, r.top);
    });
    dot.addEventListener('blur', () => tip.hide());
    svg.append(dot);
  });
  body.append(svg);
  fig.append(body);
  return fig;
}

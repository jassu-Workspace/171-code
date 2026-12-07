// Builds eval/out/live/veilsight-live-report.pdf from results.json + screenshots (LIVE=1 e2e run).
import { chromium } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUT = join(import.meta.dirname, '..', '..', 'eval', 'out', 'live');
const data = JSON.parse(readFileSync(join(OUT, 'results.json'), 'utf8'));
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const img = (name) => (existsSync(join(OUT, name)) ? `data:image/png;base64,${readFileSync(join(OUT, name)).toString('base64')}` : '');
const steps = (r) => Number(/after (\d+) step/.exec(r.status)?.[1] ?? 0);
const said = (r) => /^DONE/.test(r.status);
const sec = (ms) => `${(ms / 1000).toFixed(0)} s`;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

const R = data.results;
const verified = R.filter((r) => r.verified).length;
const sent = data.sent;
const leaks = sent.filter((s) => s.vaultLeak).length;
const verdict = (r) => (r.verified ? ['pass', 'Goal reached'] : r.blocker ? ['block', 'Blocked by the site (sign-in or bot check)'] : said(r) ? ['bad', 'Agent said done, goal not reached'] : ['fail', 'Did not finish']);

const rows = R.map((r) => {
  const [cls, label] = verdict(r);
  return `<tr><td>${esc(r.site)}</td><td>${esc(r.goal)}</td><td>${esc(r.status.split(':')[0] || 'no status')}</td><td class="${cls}">${label}</td><td class="n">${steps(r)}</td><td class="n">${sec(r.ms)}</td></tr>`;
}).join('');

const sections = R.map((r) => {
  const [cls, label] = verdict(r);
  const mine = sent.filter((s) => s.task === r.id);
  return `<section class="task"><h2>${esc(r.site)} <span class="tag ${cls}">${label}</span></h2>
  <p class="goal">&ldquo;${esc(r.goal)}&rdquo;</p>
  <p class="meta">Start: ${esc(r.start)}<br>Ended on: ${esc(r.finalUrl)}<br>${steps(r)} steps &middot; ${sec(r.ms)} &middot; ${mine.length} planner requests, ${(mean(mine.map((s) => s.bytes)) / 1024).toFixed(0)} KB each on average${r.timedOut ? ' &middot; stopped at the time limit' : ''}</p>
  <div class="shots"><figure><img src="${img(`${r.id}-page.png`)}"><figcaption>Page at the end</figcaption></figure><figure><img src="${img(`${r.id}-panel.png`)}"><figcaption>Agent panel</figcaption></figure></div>
  <h3>What the agent did</h3><ol class="log">${r.log.map((l) => `<li>${esc(l)}</li>`).join('')}</ol>
  ${r.dialogs.length ? `<h3>Confirmations asked</h3><ul>${r.dialogs.map((d) => `<li>${esc(d.decision)}: ${esc(d.text)}</li>`).join('')}</ul>` : ''}</section>`;
}).join('');

const html = `<!doctype html><meta charset="utf-8"><style>
body{font:11pt/1.45 "Segoe UI",system-ui,sans-serif;color:#111;margin:0}
h1{font-size:24pt;margin:0 0 4pt} h2{font-size:15pt;margin:0 0 4pt} h3{font-size:11pt;margin:12pt 0 4pt;color:#444}
.sub{color:#555;margin:0 0 14pt} .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8pt;margin:12pt 0}
.kpi{border:1px solid #ddd;border-radius:8pt;padding:8pt 10pt}.kpi b{display:block;font-size:20pt}.kpi span{font-size:9pt;color:#555}
table{border-collapse:collapse;width:100%;font-size:9pt}th,td{border-bottom:1px solid #e3e3e3;padding:5pt 6pt;text-align:left;vertical-align:top}th{background:#f4f4f1}
.n{text-align:right;font-variant-numeric:tabular-nums}
.pass{color:#0a7d0a;font-weight:600}.fail,.bad{color:#c42f2f;font-weight:600}.block{color:#8a5a00;font-weight:600}
.tag{font-size:9pt;border:1px solid currentColor;border-radius:99pt;padding:1pt 7pt;vertical-align:middle}
.task{break-before:page}.goal{font-style:italic;margin:2pt 0}.meta{font-size:9pt;color:#555;word-break:break-all}
.shots{display:grid;grid-template-columns:2fr 1fr;gap:8pt;align-items:start}figure{margin:0}figure img{width:100%;border:1px solid #ddd;border-radius:4pt}figcaption{font-size:8pt;color:#666}
.log{font-size:9pt;padding-left:16pt;margin:0}ul{font-size:9pt}
.note{background:#f4f4f1;border-radius:8pt;padding:8pt 12pt;font-size:10pt}
</style>
<h1>VeilSight live test report</h1>
<p class="sub">Real extension in a real Chromium window, real planner (Cloudflare Clef), real websites &middot; ${esc(new Date(data.date).toDateString())}</p>
<div class="kpis">
<div class="kpi"><b>${verified}/${R.length}</b><span>goals reached and checked on the final page</span></div>
<div class="kpi"><b>${R.filter(said).length}/${R.length}</b><span>runs the agent itself called done</span></div>
<div class="kpi"><b>${mean(R.map(steps)).toFixed(1)}</b><span>average steps per task</span></div>
<div class="kpi"><b>${sec(mean(R.map((r) => r.ms)))}</b><span>average time per task</span></div>
<div class="kpi"><b>${sent.length}</b><span>planner requests sent in total</span></div>
<div class="kpi"><b>${(mean(sent.map((s) => s.bytes)) / 1024).toFixed(0)} KB</b><span>average request size (redacted screenshot + page text)</span></div>
<div class="kpi"><b>${leaks}</b><span>requests containing the test vault values (name, email, phone, DOB, address)</span></div>
<div class="kpi"><b>${R.reduce((a, r) => a + r.dialogs.length, 0)}</b><span>confirmation prompts shown to the user</span></div>
</div>
<h2>How it was run</h2>
<p class="note">Each task starts a fresh browser window on the site's home or search page, types the goal into the VeilSight side panel and presses Run. The test never signs in, never pays and never fills the vault. It declines any prompt about payment, sign-in or personal data. &ldquo;Goal reached&rdquo; is decided by a check on the final page address or title, not by what the agent claims. Task limit: 6 minutes and 25 steps.</p>
<h2>Results</h2>
<table><tr><th>Site</th><th>Goal</th><th>Agent said</th><th>Outcome</th><th>Steps</th><th>Time</th></tr>${rows}</table>
${sections}`;

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setContent(html, { waitUntil: 'load' });
const pdf = join(OUT, 'veilsight-live-report.pdf');
await page.pdf({ path: pdf, format: 'A4', margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' }, printBackground: true });
await browser.close();
writeFileSync(join(OUT, 'report.html'), html);
console.log(pdf);

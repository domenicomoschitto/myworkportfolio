const form = document.querySelector('#fit-form');
const job = document.querySelector('#job-description');
const generate = document.querySelector('#generate');
const status = document.querySelector('#status');
const error = document.querySelector('#error');
const result = document.querySelector('#result');
const setup = document.querySelector('#setup');
const dialog = document.querySelector('#fit-dialog');
const loading = document.querySelector('#fit-loading');
const example = document.querySelector('#example');
let controller;
let currentBrief;
const EXAMPLE = `AI & Automation Project Manager
We are looking for someone to translate business requirements into practical AI tools and workflows. Coordinate stakeholders across regulated markets, support rollout and user adoption, and create documentation and training materials. Hands-on experience with API integrations and TypeScript or JavaScript is valuable. Experience with Salesforce workflow improvement is desirable. The role also requires managing a departmental budget and leading a team of five engineers.`;

function element(tag, text) { const el = document.createElement(tag); if (text !== undefined) el.textContent = text; return el; }
function resetResult() { currentBrief = null; result.hidden = true; error.textContent = ''; status.textContent = ''; }
function render(brief) {
  document.querySelector('#summary').textContent = brief.summary;
  const matches = document.querySelector('#matches'); matches.replaceChildren();
  if (!brief.matches.length) matches.append(element('p', 'No sufficiently supported matches were identified for this description.'));
  brief.matches.forEach(match => {
    const article = element('article'); article.append(element('h4', match.requirement), element('p', match.connection));
    match.evidence.forEach(evidence => {
      const p = element('p'); const a = element('a', `${evidence.title} — ${evidence.source}`);
      a.href = evidence.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; p.append(a);
      const details = element('details'); details.append(element('summary', 'Read the source excerpt'), element('pre', evidence.text));
      article.append(p, details);
    });
    matches.append(article);
  });
  const gaps = document.querySelector('#gaps'); gaps.replaceChildren();
  if (!brief.gaps.length) gaps.append(element('p', 'No additional gaps were identified in this brief. Confirm the role’s expectations in conversation.'));
  brief.gaps.forEach(gap => { const article = element('article'); article.append(element('h4', gap.requirement), element('p', gap.clarification)); gaps.append(article); });
  document.querySelector('#questions').replaceChildren(...brief.interview_questions.map(q => element('li', q)));
  result.hidden = false;
  if (loading) loading.hidden = true;
  document.querySelector('#brief-heading').focus();
}

if (location.protocol === 'file:') {
  setup.hidden = false;
  setup.append('Open the running local demo at ');
  const link = element('a', 'http://127.0.0.1:8787/recruiter-fit.html'); link.href = 'http://127.0.0.1:8787/recruiter-fit.html'; setup.append(link, '.');
  generate.disabled = true;
} else {
  fetch('/api/health').then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(health => {
    if (!health.configured) { setup.hidden = false; setup.textContent = 'The brief generator is temporarily unavailable. You can contact Domenico through the portfolio.'; generate.disabled = true; }
  }).catch(() => { setup.hidden = false; setup.textContent = 'The brief generator is temporarily unavailable. Please try again later.'; generate.disabled = true; });
}

example?.addEventListener('click', () => { resetResult(); job.value = EXAMPLE; job.focus(); });
job.addEventListener('input', resetResult);
document.querySelector('#clear').addEventListener('click', () => {
  controller?.abort(); form.reset(); resetResult(); job.focus();
});
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const description = job.value.trim();
  if (description.length < 80) { error.textContent = 'Add more detail: at least 80 characters after removing surrounding spaces.'; job.focus(); return; }
  resetResult();
  controller = new AbortController(); const request = controller;
  generate.disabled = true; job.readOnly = true; if (example) example.disabled = true;
  if (dialog) { loading.hidden = false; dialog.showModal(); }
  result.setAttribute('aria-busy', 'true'); status.textContent = 'Comparing requirements with my CV and project evidence…';
  const timeout = setTimeout(() => request.abort('timeout'), 70000);
  try {
    const response = await fetch('/api/fit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jobDescription: description }), signal: request.signal });
    let data;
    try { data = await response.json(); } catch { throw new Error('The server returned an unreadable response. Please try again.'); }
    if (!response.ok) throw new Error(data.error || 'Could not generate the brief. Please try again.');
    if (request.signal.aborted) return;
    currentBrief = data; render(data); status.textContent = 'Brief ready.';
  } catch (failure) {
    if (dialog?.open) dialog.close();
    status.textContent = '';
    if (!request.signal.aborted) error.textContent = failure instanceof TypeError ? 'Could not reach the service. Check your connection and try again.' : failure.message;
    else if (request.signal.reason === 'timeout') error.textContent = 'The request timed out. Please try again.';
  } finally {
    clearTimeout(timeout); generate.disabled = false; job.readOnly = false; if (example) example.disabled = false; result.removeAttribute('aria-busy'); controller = null;
  }
});

document.querySelector('#copy')?.addEventListener('click', async () => {
  if (!currentBrief) return;
  const brief = currentBrief;
  const lines = ['Role discussion brief — Domenico Moschitto', '', brief.summary, '', 'RELEVANT MATCHES'];
  for (const m of brief.matches) { lines.push(`${m.requirement}\n${m.connection}`); for (const e of m.evidence) lines.push(`Source: ${e.title} (${new URL(e.url, location.href).href})\n${e.text}`); }
  lines.push('', 'AREAS TO CLARIFY', ...brief.gaps.map(g => `${g.requirement}: ${g.clarification}`), '', 'INTERVIEW QUESTIONS', ...brief.interview_questions.map((q, i) => `${i + 1}. ${q}`));
  try { await navigator.clipboard.writeText(lines.join('\n\n')); status.textContent = 'Brief copied.'; }
  catch { status.textContent = 'Copy unavailable. Select the brief text and copy it manually.'; }
});

if (dialog) {
  document.querySelector('#fit-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { controller?.abort(); });
}

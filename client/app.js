'use strict';

// ── Constants ────────────────────────────────────────────────────────────────

const SEV = {
  1: { label: 'P1 Critical', short: 'P1', color: 'sev-1' },
  2: { label: 'P2 High',     short: 'P2', color: 'sev-2' },
  3: { label: 'P3 Medium',   short: 'P3', color: 'sev-3' },
  4: { label: 'P4 Low',      short: 'P4', color: 'sev-4' },
};

const STATUS = {
  open:          'Open',
  investigating: 'Investigating',
  identified:    'Identified',
  resolving:     'Resolving',
  resolved:      'Resolved',
  closed:        'Closed',
};

const STATUS_FLOW = ['open', 'investigating', 'identified', 'resolving', 'resolved', 'closed'];

const SERVICES = [
  'API', 'Database', 'Frontend', 'Payment API',
  'Worker Service', 'Load Balancer', 'CDN', 'Auth Service', 'Infrastructure',
];

// ── Mock Data ────────────────────────────────────────────────────────────────

const T = Date.now();
const M = 60_000;
const H = 3_600_000;

const MOCK = [
  {
    id: 'INC-001',
    title: 'Database Connection Pool Exhausted',
    description: 'Production database rejecting new connections — pool at 100/100. Write operations failing for end users. Read replicas unaffected. Likely a connection leak introduced in the v2.4.1 deploy at 14:00 UTC.',
    severity: 1, status: 'investigating',
    services: ['API', 'Database'],
    createdAt: ts(T - 15 * M), updatedAt: ts(T - 5 * M), resolvedAt: null,
    timeline: [
      event('created',        'suresh@ops.io', 'Incident created', T - 15 * M),
      event('status_changed', 'suresh@ops.io', 'Status changed: Open → Investigating', T - 11 * M),
      event('note',           'suresh@ops.io', 'Pool confirmed at 100/100. Rolling restart of API pods initiated. Reviewing connection handling in job-processor.', T - 5 * M),
    ],
  },
  {
    id: 'INC-002',
    title: 'Payment Gateway Timeout Spikes',
    description: 'Payment API returning timeout errors at ~8% rate over the past 45 minutes. Stripe webhook delivery also delayed. Checkout flow affected for ~15% of users attempting purchase.',
    severity: 2, status: 'identified',
    services: ['Payment API', 'API'],
    createdAt: ts(T - 48 * M), updatedAt: ts(T - 20 * M), resolvedAt: null,
    timeline: [
      event('created',        'alert-bot',     'Incident created via alert rule', T - 48 * M),
      event('status_changed', 'suresh@ops.io', 'Status changed: Open → Investigating', T - 40 * M),
      event('note',           'suresh@ops.io', 'Stripe status page shows degraded performance in us-east-1. Not a local issue — monitoring upstream.', T - 32 * M),
      event('status_changed', 'suresh@ops.io', 'Status changed: Investigating → Identified', T - 20 * M),
    ],
  },
  {
    id: 'INC-003',
    title: 'CDN Edge Nodes Serving Stale Assets',
    description: 'EU edge nodes in Frankfurt, Amsterdam, and Dublin serving assets from v2.4.0 after cache invalidation failed on deploy. Users on those PoPs see outdated JS bundle. Workaround: hard refresh.',
    severity: 3, status: 'resolving',
    services: ['CDN', 'Frontend'],
    createdAt: ts(T - 2.5 * H), updatedAt: ts(T - 30 * M), resolvedAt: null,
    timeline: [
      event('created',        'suresh@ops.io', 'Incident created', T - 2.5 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Open → Investigating', T - 2.2 * H),
      event('note',           'suresh@ops.io', 'Confirmed 3 PoPs affected: FRA, AMS, DUB. Manual cache purge issued via CDN API.', T - 1.5 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Investigating → Identified', T - 1.2 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Identified → Resolving', T - 30 * M),
    ],
  },
  {
    id: 'INC-004',
    title: 'SSL Certificate Expiry Warning — api.example.com',
    description: 'TLS certificate for api.example.com expires in 6 days. Auto-renewal via ACM failed — likely IAM permission issue on the renewal role. Manual renewal required.',
    severity: 4, status: 'open',
    services: ['Load Balancer', 'Infrastructure'],
    createdAt: ts(T - 4 * H), updatedAt: ts(T - 4 * H), resolvedAt: null,
    timeline: [
      event('created', 'cert-monitor', 'Incident created via certificate expiry monitor', T - 4 * H),
    ],
  },
  {
    id: 'INC-005',
    title: 'Memory Leak in Background Worker Service',
    description: 'Worker pods consuming 95%+ memory and triggering OOM kills every ~3 hours. Root cause: unclosed Redis subscription in job-processor.js (L847). Fix shipped in v2.4.2.',
    severity: 2, status: 'resolved',
    services: ['Worker Service'],
    createdAt: ts(T - 26 * H), updatedAt: ts(T - 18 * H), resolvedAt: ts(T - 18 * H),
    timeline: [
      event('created',        'suresh@ops.io', 'Incident created', T - 26 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Open → Investigating', T - 25 * H),
      event('note',           'suresh@ops.io', 'Heap dump confirms memory not released in job-processor.js L847. Redis client not calling .unsubscribe() on job completion.', T - 23 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Investigating → Identified', T - 22 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Identified → Resolving', T - 20 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Resolving → Resolved', T - 18 * H),
      event('note',           'suresh@ops.io', 'Resolution: v2.4.2 deployed. Memory usage back to baseline (<40%). Monitoring 24hrs. Added unit test for Redis teardown.', T - 18 * H),
    ],
  },
  {
    id: 'INC-006',
    title: 'DNS Propagation Delay After Zone Update',
    description: 'New staging.example.com subdomain took 4+ hours to propagate globally. Caused by a high TTL (3600s) on the zone. Resolved by dropping TTL and manually nudging resolvers.',
    severity: 4, status: 'closed',
    services: ['Infrastructure'],
    createdAt: ts(T - 72 * H), updatedAt: ts(T - 60 * H), resolvedAt: ts(T - 60 * H),
    timeline: [
      event('created',        'suresh@ops.io', 'Incident created', T - 72 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Open → Investigating', T - 71.5 * H),
      event('note',           'suresh@ops.io', 'TTL was 3600s. Dropped to 60s and re-pushed records. Propagation expected within 1h.', T - 70 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Investigating → Resolved', T - 60 * H),
      event('status_changed', 'suresh@ops.io', 'Status changed: Resolved → Closed', T - 48 * H),
    ],
  },
];

function ts(ms) { return new Date(ms).toISOString(); }
function event(type, actor, content, ms) {
  return { id: 'e' + ms, type, actor, content, timestamp: ts(ms) };
}

// ── State ────────────────────────────────────────────────────────────────────

const state = {
  incidents: MOCK,
  view: 'dashboard',
  selectedId: null,
  modal: null,
  filters: { severity: '', status: '', service: '' },
  form: { severity: 1, services: [] },
  nextNum: 7,
  selectedStatus: null,
};

// ── Utilities ────────────────────────────────────────────────────────────────

function esc(s) {
  if (!s) return '';
  return String(s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;');
}

function timeAgo(iso) {
  const d = Math.floor((Date.now() - new Date(iso)) / 1000);
  if (d < 60) return 'just now';
  if (d < 3600) return Math.floor(d / 60) + 'm ago';
  if (d < 86400) return Math.floor(d / 3600) + 'h ago';
  return Math.floor(d / 86400) + 'd ago';
}

function fmtUtc(iso) {
  return new Date(iso).toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function newId() {
  return 'INC-' + String(state.nextNum++).padStart(3, '0');
}

function eid() { return 'e' + Date.now() + Math.random(); }

function activeInc() {
  return state.incidents.filter(i => !['resolved', 'closed'].includes(i.status));
}

function archivedInc() {
  return state.incidents.filter(i => ['resolved', 'closed'].includes(i.status));
}

function getInc(id) { return state.incidents.find(i => i.id === id); }

function critCount() { return activeInc().filter(i => i.severity === 1).length; }

function nextStatuses(current) {
  const idx = STATUS_FLOW.indexOf(current);
  if (idx < 0 || idx >= STATUS_FLOW.length - 1) return [];
  return STATUS_FLOW.slice(idx + 1).filter(s => s !== 'resolved' && s !== 'closed');
}

// ── Navigation ───────────────────────────────────────────────────────────────

function nav(view, id = null) {
  if (view === 'create') state.form = { severity: 1, services: [] };
  state.view = view;
  state.selectedId = id;
  render();
}

// ── Render ───────────────────────────────────────────────────────────────────

function render() {
  renderSidebar();
  renderMain();
}

function renderSidebar() {
  const crit = critCount();
  const v = state.view;
  document.getElementById('sidebar').innerHTML = `
    <div class="flex items-center gap-2 px-4 py-5 border-b border-navy-700">
      <div class="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">⚡</div>
      <div>
        <div class="text-sm font-semibold text-ink-primary leading-tight">Incident Monitor</div>
        <div class="text-[10px] font-mono text-ink-tertiary">v1.0 · ops</div>
      </div>
    </div>

    <nav class="flex-1 p-2 flex flex-col gap-0.5 overflow-y-auto">
      <div class="text-[10px] font-semibold text-ink-tertiary uppercase tracking-widest px-2 pt-3 pb-1">Monitor</div>
      <div class="nav-item ${v === 'dashboard' ? 'active' : ''}" onclick="nav('dashboard')">
        <span class="text-base w-5 text-center">⚠</span>
        <span>Active Incidents</span>
        ${crit ? `<span class="ml-auto bg-red-500 text-white text-[10px] font-bold font-mono px-1.5 py-0.5 rounded-full">${crit}</span>` : ''}
      </div>
      <div class="nav-item ${v === 'archive' ? 'active' : ''}" onclick="nav('archive')">
        <span class="text-base w-5 text-center">✓</span>
        <span>Resolved Archive</span>
      </div>
      <div class="text-[10px] font-semibold text-ink-tertiary uppercase tracking-widest px-2 pt-4 pb-1">Actions</div>
      <div class="nav-item ${v === 'create' ? 'active' : ''}" onclick="nav('create')">
        <span class="text-base w-5 text-center font-light">+</span>
        <span>New Incident</span>
      </div>
    </nav>

    <div class="px-4 py-3 border-t border-navy-700">
      <div class="flex items-center gap-2 text-[11px] font-mono text-ink-tertiary">
        <div class="sys-dot ${crit ? 'crit' : ''}"></div>
        <span>${crit ? `${crit} critical open` : 'All systems monitored'}</span>
      </div>
    </div>
  `;
}

function renderMain() {
  const el = document.getElementById('main');
  const views = {
    dashboard: renderDashboard,
    detail:    renderDetail,
    create:    renderCreate,
    archive:   renderArchive,
  };
  el.innerHTML = (views[state.view] || renderDashboard)();
}

// Shared badge/pill builders
function sevBadge(s) {
  return `<span class="sev-badge ${SEV[s].color}">${SEV[s].label}</span>`;
}

function statusPill(s) {
  return `<span class="status-pill status-${s}"><span class="status-pip"></span>${STATUS[s]}</span>`;
}

// ── Dashboard ─────────────────────────────────────────────────────────────────

function renderDashboard() {
  const all = activeInc();
  const f = state.filters;

  const rows = all
    .filter(i => {
      if (f.severity && i.severity !== +f.severity) return false;
      if (f.status   && i.status   !== f.status)    return false;
      if (f.service  && !i.services.includes(f.service)) return false;
      return true;
    })
    .sort((a, b) => a.severity - b.severity || new Date(b.createdAt) - new Date(a.createdAt));

  const counts = [1, 2, 3, 4].map(s => ({ s, n: all.filter(i => i.severity === s).length }));
  const sevColors = { 1: 'text-red-400', 2: 'text-orange-400', 3: 'text-yellow-400', 4: 'text-blue-400' };
  const sevIcons  = { 1: '🔴', 2: '🟠', 3: '🟡', 4: '🔵' };
  const allSvcs   = [...new Set(all.flatMap(i => i.services))].sort();

  const hasFilter = f.severity || f.status || f.service;

  return `
    <div class="page-hdr">
      <div class="flex items-start justify-between mb-4">
        <div>
          <h1 class="text-xl font-bold text-ink-primary tracking-tight">Active Incidents</h1>
          <p class="text-[12px] font-mono text-ink-tertiary mt-0.5">${all.length} open · ${rows.length} shown</p>
        </div>
        <button class="btn btn-primary" onclick="nav('create')">+ New Incident</button>
      </div>
      <div class="flex items-center gap-2 pb-3">
        <span class="text-[11px] text-ink-tertiary font-medium">Filter:</span>
        <select class="filter-select" onchange="setFilter('severity', this.value)">
          <option value="">All Severities</option>
          ${[1,2,3,4].map(s => `<option value="${s}" ${f.severity==s?'selected':''}>${SEV[s].label}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="setFilter('status', this.value)">
          <option value="">All Statuses</option>
          ${STATUS_FLOW.slice(0,4).map(s => `<option value="${s}" ${f.status===s?'selected':''}>${STATUS[s]}</option>`).join('')}
        </select>
        <select class="filter-select" onchange="setFilter('service', this.value)">
          <option value="">All Services</option>
          ${allSvcs.map(s => `<option value="${s}" ${f.service===s?'selected':''}>${s}</option>`).join('')}
        </select>
        ${hasFilter ? `<button class="btn btn-ghost" onclick="clearFilters()">✕ Clear</button>` : ''}
      </div>
    </div>

    <div class="grid grid-cols-4 gap-3 px-7 py-5">
      ${counts.map(({ s, n }) => `
        <div class="bg-navy-900 border border-navy-700 rounded-lg p-4 flex items-center gap-3 sev-card-${s} cursor-pointer hover:border-navy-600 transition-colors" onclick="setFilter('severity','${s}')">
          <span class="text-2xl">${sevIcons[s]}</span>
          <div>
            <div class="text-2xl font-bold font-mono sev-num-${s} leading-none">${n}</div>
            <div class="text-[11px] text-ink-secondary mt-0.5">${['','Critical','High','Medium','Low'][s]}</div>
          </div>
        </div>
      `).join('')}
    </div>

    <div class="px-7 pb-7">
      <div class="inc-table bg-navy-900">
        <div class="inc-table-head">
          <div>ID</div><div>Incident</div><div>Severity</div><div>Status</div><div>Age</div>
        </div>
        ${rows.length === 0
          ? `<div class="py-16 text-center">
               <div class="text-4xl mb-3">${hasFilter ? '🔍' : '✓'}</div>
               <div class="text-sm font-semibold text-ink-secondary">${hasFilter ? 'No incidents match your filters' : 'No active incidents'}</div>
               <div class="text-xs text-ink-tertiary mt-1">${hasFilter ? 'Try adjusting or clearing filters' : 'All quiet on the production front'}</div>
             </div>`
          : rows.map(i => `
            <div class="inc-row view-enter" onclick="nav('detail','${i.id}')">
              <div class="text-[11px] font-mono text-ink-tertiary">${i.id}</div>
              <div class="min-w-0">
                <div class="text-[13px] font-medium text-ink-primary truncate">${esc(i.title)}</div>
                <div class="text-[11px] text-ink-tertiary mt-0.5">${i.services.join(', ')}</div>
              </div>
              <div>${sevBadge(i.severity)}</div>
              <div>${statusPill(i.status)}</div>
              <div class="text-[11px] font-mono text-ink-tertiary">${timeAgo(i.createdAt)}</div>
            </div>
          `).join('')}
      </div>
    </div>
  `;
}

// ── Detail ────────────────────────────────────────────────────────────────────

function renderDetail() {
  const i = getInc(state.selectedId);
  if (!i) return `<div class="p-8 text-ink-secondary">Incident not found.</div>`;

  const active  = !['resolved', 'closed'].includes(i.status);
  const backView = active ? 'dashboard' : 'archive';
  const backLabel = active ? 'Active Incidents' : 'Archive';
  const nextSt  = nextStatuses(i.status);

  const tlItems = [...i.timeline].reverse().map((e, idx) => `
    <div class="timeline-item tl-enter" style="animation-delay:${idx * 0.04}s">
      <div class="tl-rail">
        <div class="tl-dot ${e.type}"></div>
        <div class="tl-line"></div>
      </div>
      <div class="flex-1 min-w-0 pb-1">
        <div class="text-[10px] font-semibold text-ink-tertiary uppercase tracking-wider">
          ${{ created:'Opened', status_changed:'Status Change', note:'Note', resolved:'Resolved' }[e.type] || e.type}
        </div>
        <div class="text-[13px] text-ink-secondary mt-0.5 leading-relaxed">${esc(e.content)}</div>
        <div class="text-[10px] font-mono text-ink-tertiary mt-1 flex gap-2">
          <span>${fmtUtc(e.timestamp)}</span>
          <span>·</span>
          <span>${esc(e.actor)}</span>
        </div>
      </div>
    </div>
  `).join('');

  return `
    <div class="page-hdr">
      <div class="mb-4">
        <button class="btn btn-ghost mb-2 -ml-2" onclick="nav('${backView}')">← ${backLabel}</button>
        <h1 class="text-xl font-bold text-ink-primary tracking-tight leading-snug">${esc(i.title)}</h1>
        <p class="text-[11px] font-mono text-ink-tertiary mt-1">${i.id} · Opened ${fmtUtc(i.createdAt)}</p>
        <div class="flex flex-wrap items-center gap-2 mt-3 mb-3">
          ${sevBadge(i.severity)}
          ${statusPill(i.status)}
          ${i.services.map(s => `<span class="info-chip">⚙ ${esc(s)}</span>`).join('')}
          ${i.resolvedAt ? `<span class="info-chip">✓ resolved ${timeAgo(i.resolvedAt)}</span>` : ''}
        </div>
      </div>
    </div>

    <div class="px-7 py-6 max-w-3xl view-enter">

      <div class="flex flex-wrap gap-2 mb-6 pb-6 border-b border-navy-700">
        ${nextSt.length > 0 ? `<button class="btn btn-secondary" onclick="openModal('status','${i.id}')">⟳ Update Status</button>` : ''}
        <button class="btn btn-secondary" onclick="openModal('note','${i.id}')">+ Add Note</button>
        ${active && i.status !== 'resolved'
          ? `<button class="btn btn-success" onclick="openModal('resolve','${i.id}')">✓ Resolve Incident</button>`
          : ''}
        ${i.status === 'resolved'
          ? `<button class="btn btn-secondary" onclick="doClose('${i.id}')">Archive</button>`
          : ''}
      </div>

      <div class="text-[11px] font-semibold text-ink-tertiary uppercase tracking-widest mb-2">Description</div>
      <div class="bg-navy-900 border border-navy-700 rounded-lg p-4 text-[13px] text-ink-secondary leading-relaxed mb-6">
        ${esc(i.description) || '<span class="italic text-ink-tertiary">No description provided.</span>'}
      </div>

      <div class="text-[11px] font-semibold text-ink-tertiary uppercase tracking-widest mb-3">
        Timeline <span class="normal-case font-normal">(${i.timeline.length} events)</span>
      </div>
      <div class="flex flex-col">${tlItems}</div>
    </div>
  `;
}

// ── Create ─────────────────────────────────────────────────────────────────────

function renderCreate() {
  const { severity, services } = state.form;
  const sevOpts = [
    { s: 1, label: 'P1 Critical', desc: 'Full outage / data loss',    col: 'sev-1' },
    { s: 2, label: 'P2 High',     desc: 'Major degradation',          col: 'sev-2' },
    { s: 3, label: 'P3 Medium',   desc: 'Partial / workaround exists',col: 'sev-3' },
    { s: 4, label: 'P4 Low',      desc: 'Minor / minimal impact',     col: 'sev-4' },
  ];

  return `
    <div class="page-hdr">
      <div class="mb-4">
        <button class="btn btn-ghost mb-1 -ml-2" onclick="nav('dashboard')">← Back</button>
        <h1 class="text-xl font-bold text-ink-primary tracking-tight">New Incident</h1>
        <p class="text-[12px] font-mono text-ink-tertiary mt-0.5">Open an incident to start tracking</p>
      </div>
    </div>

    <div class="px-7 py-6 max-w-xl view-enter">
      <form id="create-form" onsubmit="doCreate(event)">

        <div class="mb-5">
          <label class="block text-[12px] font-semibold text-ink-secondary mb-1.5">
            Title <span class="text-red-400">*</span>
          </label>
          <input id="f-title" class="form-input" type="text"
            placeholder="What is broken and how?" required maxlength="120">
          <p class="text-[11px] text-ink-tertiary mt-1">Be specific — system, symptom, scope</p>
        </div>

        <div class="mb-5">
          <label class="block text-[12px] font-semibold text-ink-secondary mb-1.5">Description</label>
          <textarea id="f-desc" class="form-textarea"
            placeholder="What do you know so far? Scope, impact, initial observations…"></textarea>
        </div>

        <div class="mb-5">
          <label class="block text-[12px] font-semibold text-ink-secondary mb-2">
            Severity <span class="text-red-400">*</span>
          </label>
          <div class="grid grid-cols-4 gap-2">
            ${sevOpts.map(({ s, label, desc }) => `
              <div class="sev-opt ${severity === s ? `sel-${s}` : ''}" data-sev="${s}" onclick="pickSev(${s})">
                <div class="text-[12px] font-semibold ${severity === s ? `sev-badge ${SEV[s].color}` : 'text-ink-secondary'}" style="background:none;border:none;padding:0">
                  ${label}
                </div>
                <div class="text-[10px] text-ink-tertiary mt-1">${desc}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="mb-7">
          <label class="block text-[12px] font-semibold text-ink-secondary mb-2">Affected Services</label>
          <div class="grid grid-cols-3 gap-2">
            ${SERVICES.map(s => `
              <div class="svc-chip ${services.includes(s) ? 'on' : ''}" onclick="toggleSvc('${s}')">
                <span class="text-[10px]">${services.includes(s) ? '✓' : '○'}</span>
                ${esc(s)}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="flex gap-2">
          <button type="submit" class="btn btn-primary">⚡ Open Incident</button>
          <button type="button" class="btn btn-secondary" onclick="nav('dashboard')">Cancel</button>
        </div>
      </form>
    </div>
  `;
}

// ── Archive ───────────────────────────────────────────────────────────────────

function renderArchive() {
  const all = archivedInc().sort(
    (a, b) => new Date(b.resolvedAt || b.updatedAt) - new Date(a.resolvedAt || a.updatedAt)
  );
  const f = state.filters;
  const allSvcs = [...new Set(all.flatMap(i => i.services))].sort();

  const rows = all.filter(i => !f.service || i.services.includes(f.service));

  return `
    <div class="page-hdr">
      <div class="flex items-start justify-between mb-4">
        <div>
          <h1 class="text-xl font-bold text-ink-primary tracking-tight">Resolved Archive</h1>
          <p class="text-[12px] font-mono text-ink-tertiary mt-0.5">${all.length} resolved incidents</p>
        </div>
        <button class="btn btn-primary" onclick="nav('create')">+ New Incident</button>
      </div>
      <div class="flex items-center gap-2 pb-3">
        <span class="text-[11px] text-ink-tertiary font-medium">Service:</span>
        <select class="filter-select" onchange="setFilter('service', this.value)">
          <option value="">All Services</option>
          ${allSvcs.map(s => `<option value="${s}" ${f.service===s?'selected':''}>${s}</option>`).join('')}
        </select>
        ${f.service ? `<button class="btn btn-ghost" onclick="clearFilters()">✕ Clear</button>` : ''}
      </div>
    </div>

    <div class="px-3 py-2 text-[12px] text-ink-tertiary border-b border-navy-800 bg-navy-950">
      Resolved incidents are read-only. Open any to add post-mortem notes.
    </div>

    <div class="px-7 py-5">
      <div class="inc-table bg-navy-900">
        <div class="inc-table-head arc-table-head">
          <div>ID</div><div>Incident</div><div>Severity</div><div>Status</div><div>Resolved</div>
        </div>
        ${rows.length === 0
          ? `<div class="py-16 text-center">
               <div class="text-4xl mb-3">📁</div>
               <div class="text-sm font-semibold text-ink-secondary">No archived incidents yet</div>
               <div class="text-xs text-ink-tertiary mt-1">Resolved incidents will appear here</div>
             </div>`
          : rows.map(i => `
            <div class="inc-row arc-row view-enter" onclick="nav('detail','${i.id}')">
              <div class="text-[11px] font-mono text-ink-tertiary">${i.id}</div>
              <div class="min-w-0">
                <div class="text-[13px] font-medium text-ink-primary truncate">${esc(i.title)}</div>
                <div class="text-[11px] text-ink-tertiary mt-0.5">${i.services.join(', ')}</div>
              </div>
              <div>${sevBadge(i.severity)}</div>
              <div>${statusPill(i.status)}</div>
              <div class="text-[11px] font-mono text-ink-tertiary">
                ${i.resolvedAt ? timeAgo(i.resolvedAt) : timeAgo(i.updatedAt)}
              </div>
            </div>
          `).join('')}
      </div>
    </div>
  `;
}

// ── Modal ─────────────────────────────────────────────────────────────────────

function openModal(type, id) {
  state.modal = { type, id };
  state.selectedStatus = null;
  renderModal();
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal() {
  state.modal = null;
  state.selectedStatus = null;
  document.getElementById('modal-overlay').classList.add('hidden');
}

function renderModal() {
  const { type, id } = state.modal;
  const i = getInc(id);
  const box = document.getElementById('modal');

  if (type === 'status') {
    const opts = nextStatuses(i.status);
    box.innerHTML = `
      <div class="text-base font-bold text-ink-primary mb-1">Update Status</div>
      <div class="text-[12px] text-ink-tertiary mb-4">
        Currently: ${statusPill(i.status)}
      </div>
      <div class="flex flex-col gap-2 mb-5">
        ${opts.map(s => `
          <div class="status-opt" id="sopt-${s}" onclick="pickStatus('${s}')">
            ${statusPill(s)}
            <span class="ml-auto text-[11px] text-ink-tertiary">
              ${{ investigating:'Actively working on it', identified:'Root cause known', resolving:'Fix in progress' }[s] || ''}
            </span>
          </div>
        `).join('')}
      </div>
      <div class="flex justify-end gap-2">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="doStatus('${id}')">Update</button>
      </div>
    `;
  }

  else if (type === 'note') {
    box.innerHTML = `
      <div class="text-base font-bold text-ink-primary mb-4">Add Note</div>
      <div class="mb-5">
        <label class="block text-[12px] font-semibold text-ink-secondary mb-1.5">Note <span class="text-red-400">*</span></label>
        <textarea id="m-note" class="form-textarea" style="min-height:120px"
          placeholder="What's happening? What did you find? What did you try?"></textarea>
      </div>
      <div class="flex justify-end gap-2">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-primary" onclick="doNote('${id}')">Add Note</button>
      </div>
    `;
    setTimeout(() => document.getElementById('m-note')?.focus(), 40);
  }

  else if (type === 'resolve') {
    box.innerHTML = `
      <div class="text-base font-bold text-ink-primary mb-1">Resolve Incident</div>
      <p class="text-[13px] text-ink-secondary mb-4">Mark this incident as resolved and optionally record a resolution summary.</p>
      <div class="mb-5">
        <label class="block text-[12px] font-semibold text-ink-secondary mb-1.5">Resolution Summary</label>
        <textarea id="m-res" class="form-textarea"
          placeholder="Root cause? What fixed it? Any follow-up actions?"></textarea>
      </div>
      <div class="flex justify-end gap-2">
        <button class="btn btn-secondary" onclick="closeModal()">Cancel</button>
        <button class="btn btn-success" onclick="doResolve('${id}')">✓ Mark Resolved</button>
      </div>
    `;
    setTimeout(() => document.getElementById('m-res')?.focus(), 40);
  }
}

// ── Actions ───────────────────────────────────────────────────────────────────

function pickStatus(s) {
  state.selectedStatus = s;
  document.querySelectorAll('.status-opt').forEach(el => el.classList.remove('sel'));
  document.getElementById('sopt-' + s)?.classList.add('sel');
}

function doStatus(id) {
  if (!state.selectedStatus) { toast('Select a status first', 'err'); return; }
  const i = getInc(id);
  const prev = i.status;
  i.status = state.selectedStatus;
  i.updatedAt = now();
  i.timeline.push({ id: eid(), type: 'status_changed', actor: 'you',
    content: `Status changed: ${STATUS[prev]} → ${STATUS[i.status]}`,
    timestamp: now() });
  closeModal();
  toast(`Status → ${STATUS[i.status]}`);
  nav('detail', id);
}

function doNote(id) {
  const content = document.getElementById('m-note')?.value?.trim();
  if (!content) { toast('Note cannot be empty', 'err'); return; }
  const i = getInc(id);
  i.updatedAt = now();
  i.timeline.push({ id: eid(), type: 'note', actor: 'you', content, timestamp: now() });
  closeModal();
  toast('Note added');
  nav('detail', id);
}

function doResolve(id) {
  const summary = document.getElementById('m-res')?.value?.trim();
  const i = getInc(id);
  const prev = i.status;
  i.status = 'resolved';
  i.resolvedAt = now();
  i.updatedAt = now();
  i.timeline.push({ id: eid(), type: 'status_changed', actor: 'you',
    content: `Status changed: ${STATUS[prev]} → Resolved`, timestamp: now() });
  if (summary) {
    i.timeline.push({ id: eid(), type: 'note', actor: 'you',
      content: `Resolution: ${summary}`, timestamp: now() });
  }
  closeModal();
  toast('Incident resolved ✓');
  nav('detail', id);
}

function doClose(id) {
  const i = getInc(id);
  const prev = i.status;
  i.status = 'closed';
  i.updatedAt = now();
  i.timeline.push({ id: eid(), type: 'status_changed', actor: 'you',
    content: `Status changed: ${STATUS[prev]} → Closed`, timestamp: now() });
  toast('Incident archived');
  nav('archive');
}

function doCreate(e) {
  e.preventDefault();
  const title = document.getElementById('f-title')?.value?.trim();
  const desc  = document.getElementById('f-desc')?.value?.trim() || '';
  if (!title) { toast('Title is required', 'err'); return; }
  const id = newId();
  const t  = now();
  state.incidents.unshift({
    id, title, description: desc,
    severity: state.form.severity,
    status: 'open',
    services: state.form.services.length ? [...state.form.services] : ['Unknown'],
    createdAt: t, updatedAt: t, resolvedAt: null,
    timeline: [{ id: eid(), type: 'created', actor: 'you', content: 'Incident created', timestamp: t }],
  });
  state.form = { severity: 1, services: [] };
  toast(`${id} opened`);
  nav('detail', id);
}

function pickSev(s) {
  state.form.severity = s;
  document.querySelectorAll('.sev-opt').forEach(el => {
    const elS = +el.dataset.sev;
    el.className = `sev-opt${elS === s ? ` sel-${s}` : ''}`;
    const lbl = el.querySelector('div');
    if (lbl) {
      lbl.style.background = '';
      lbl.style.border = '';
      lbl.style.padding = '0';
    }
  });
  document.querySelectorAll('.svc-chip').forEach(el => {
    // re-check service chips are still accurate
  });
}

function toggleSvc(s) {
  const idx = state.form.services.indexOf(s);
  if (idx === -1) state.form.services.push(s);
  else state.form.services.splice(idx, 1);
  document.querySelectorAll('.svc-chip').forEach(el => {
    const name = el.textContent.trim().slice(1).trim(); // strip the icon char
    const on = state.form.services.includes(name);
    el.className = `svc-chip${on ? ' on' : ''}`;
    el.innerHTML = `<span class="text-[10px]">${on ? '✓' : '○'}</span> ${esc(name)}`;
  });
}

function setFilter(key, val) {
  state.filters[key] = val;
  renderMain();
}

function clearFilters() {
  state.filters = { severity: '', status: '', service: '' };
  renderMain();
}

function now() { return new Date().toISOString(); }

// ── Toast ─────────────────────────────────────────────────────────────────────

function toast(msg, type = 'ok') {
  document.querySelector('.toast')?.remove();
  const el = document.createElement('div');
  el.className = `toast ${type}`;
  el.innerHTML = `<span>${type === 'ok' ? '✓' : '!'}</span> ${esc(msg)}`;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// ── Init ──────────────────────────────────────────────────────────────────────

function init() {
  render();
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && state.modal) closeModal(); });
  document.getElementById('modal-overlay').addEventListener('click', e => {
    if (e.target === e.currentTarget) closeModal();
  });
}

document.addEventListener('DOMContentLoaded', init);
